import test,{before,after,beforeEach} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import {doc,setDoc,getDoc,getDocs,writeBatch,collection,query,where} from 'firebase/firestore';
import {totals} from '../../panel/domain.mjs';

const project='demo-lda-a01-proof',uid='owner-proof';
if(process.env.LDA_A01_PROOF!=='local-only'||process.env.FIRESTORE_EMULATOR_HOST!=='127.0.0.1:8083')throw Error('Solo se admite el emulador aislado de A01.');
let env;
before(async()=>{env=await initializeTestEnvironment({projectId:project,firestore:{host:'127.0.0.1',port:8083,rules:await readFile(new URL('./a01-proof.rules',import.meta.url),'utf8')}});});
after(async()=>{await env?.cleanup();});
const own=()=>env.authenticatedContext(uid).firestore();
const path=suffix=>`proof/${uid}/${suffix}`;
beforeEach(async()=>{
 await env.clearFirestore();
 await env.withSecurityRulesDisabled(async ctx=>{
  const db=ctx.firestore(),batch=writeBatch(db);
  batch.set(doc(db,'proofAccess',uid),{enabled:true});
  batch.set(doc(db,path('head/state')),{version:0,operationId:'seed'});
  batch.set(doc(db,path('targets/invoice')),{kind:'invoices',status:'pendiente',groupId:'g'});
  batch.set(doc(db,path('groups/g')),{targetId:'invoice',direction:'income',total:10000,paid:0,refunded:0,version:0,operationId:'seed'});
  await batch.commit();
 });
});
async function operation({id=crypto.randomUUID(),amount=2500,type='payment',originalId='',targetId='invoice',date='2026-11-27',direction='income'}={}){
 const db=own(),head=(await getDoc(doc(db,path('head/state')))).data(),group=(await getDoc(doc(db,path('groups/g')))).data();
 const paymentId='p-'+id,balanceId=type==='refund'?originalId:paymentId;
 const original=type==='refund'?(await getDoc(doc(db,path('balances/'+originalId)))).data():null;
 const payment={id:paymentId,operationId:id,groupId:'g',targetId,type,amount,direction,originalId,date,reason:type==='refund'?'Motivo ficticio':''};
 const receipt={operationId:id,paymentId,balanceId,groupId:'g',type,amount,version:head.version+1,actor:uid};
 return {id,paymentId,rows:[
  [path('head/state'),{version:head.version+1,operationId:id}],
  [path('groups/g'),{...group,version:group.version+1,operationId:id,paid:group.paid+(type==='payment'?amount:0),refunded:group.refunded+(type==='refund'?amount:0)}],
  [path('payments/'+paymentId),payment],
  [path('balances/'+balanceId),type==='payment'?{paymentId,groupId:'g',amount,refunded:0,version:1,operationId:id}:{...original,refunded:original.refunded+amount,version:original.version+1,operationId:id}],
  [path('receipts/'+id),receipt]
 ]};
}
async function send(op,db=own(),omit=''){
 const batch=writeBatch(db);
 for(const [key,value]of op.rows){if(omit&&key.includes('/'+omit+'/'))continue;batch.set(doc(db,key),structuredClone(value));}
 return batch.commit();
}
async function group(){return (await getDoc(doc(own(),path('groups/g')))).data();}

test('A01 aislado: cobro y reembolso actualizan cinco documentos juntos y conservan el pago original',async()=>{
 const pay=await operation({id:'pay'});await assertSucceeds(send(pay));
 await assertSucceeds(send(await operation({id:'refund',type:'refund',originalId:pay.paymentId,amount:1000})));
 assert.equal((await group()).paid,2500);assert.equal((await group()).refunded,1000);
 assert.equal((await getDoc(doc(own(),path('payments/'+pay.paymentId)))).data().amount,2500);
 assert.equal((await getDoc(doc(own(),path('balances/'+pay.paymentId)))).data().refunded,1000);
});
for(const [label,options]of [
 ['importe cero',{amount:0}],['importe negativo',{amount:-1}],['fracción de centavo',{amount:1.5}],
 ['importe fuera del entero seguro',{amount:Number.MAX_SAFE_INTEGER+1}],['sobrepago',{amount:10001}],
 ['destino inexistente',{targetId:'missing'}],['dirección alterada',{direction:'expense'}],['fecha imposible',{date:'2026-02-30'}]
])test('A01 aislado: rechaza '+label+' sin guardar una parte',async()=>{
 const op=await operation(options);await assertFails(send(op));assert.equal((await group()).paid,0);
 assert.equal((await getDoc(doc(own(),path('receipts/'+op.id)))).exists(),false);
});
for(const omit of ['payments','groups','balances','receipts','head'])test('A01 aislado: no admite operación sin '+omit,async()=>{
 const op=await operation();await assertFails(send(op,own(),omit));assert.equal((await group()).paid,0);
});
for(const status of ['borrador','anulada','cancelado'])test('A01 aislado: bloquea cobro de destino '+status,async()=>{
 await env.withSecurityRulesDisabled(ctx=>setDoc(doc(ctx.firestore(),path('targets/invoice')),{kind:'invoices',status,groupId:'g'}));
 await assertFails(send(await operation()));
});
test('A01 aislado: no admite destino cruzado, total manipulado ni historial con entradas fantasma',async()=>{
 const crossed=await operation();crossed.rows.find(([key])=>key.endsWith('/payments/'+crossed.paymentId))[1].groupId='other';await assertFails(send(crossed));
 const forged=await operation();forged.rows.find(([key])=>key.endsWith('/groups/g'))[1].total=20000;await assertFails(send(forged));
 const ghost=await operation();ghost.rows.at(-1)[1].phantomIds=['not-written'];await assertFails(send(ghost));
});
test('A01 aislado: cuenta ajena, sin sesión y acceso retirado no escriben',async()=>{
 const op=await operation();
 await assertFails(send(op,env.authenticatedContext('other-proof').firestore()));await assertFails(send(op,env.unauthenticatedContext().firestore()));
 await env.withSecurityRulesDisabled(ctx=>setDoc(doc(ctx.firestore(),'proofAccess',uid),{enabled:false}));
 await assertFails(send(op));
});
test('A01 aislado: dos pestañas no pueden aplicar dos cobros sobre la misma versión',async()=>{
 const first=await operation({amount:6000}),second=await operation({amount:6000});
 const results=await Promise.allSettled([send(first),send(second)]);
 assert.equal(results.filter(result=>result.status==='fulfilled').length,1);assert.equal((await group()).paid,6000);
});
test('A01 aislado: reembolso está limitado al pago concreto, incluso con otros cobros',async()=>{
 const first=await operation({id:'first'});await send(first);await send(await operation({amount:5000}));
 await send(await operation({type:'refund',originalId:first.paymentId,amount:1500}));
 await assertFails(send(await operation({type:'refund',originalId:first.paymentId,amount:1500})));
 assert.equal((await group()).refunded,1500);
 const wrong=await operation({type:'refund',originalId:first.paymentId,amount:500,date:'2026-11-26'});await assertFails(send(wrong));
});
test('A01 aislado: respuesta perdida se comprueba con el mismo recibo; repetir el lote no duplica dinero',async()=>{
 const intent=await operation({id:'stable-intent'});await send(intent);
 const receipt=(await getDoc(doc(own(),path('receipts/'+intent.id)))).data();assert.equal(receipt.paymentId,intent.paymentId);
 await assertFails(send(intent));assert.equal((await group()).paid,2500);
 await assertFails(setDoc(doc(own(),path('payments/'+intent.paymentId)),{...intent.rows[2][1],amount:1}));
});
test('A01 aislado: el mismo contrato conserva la dirección de una compra y admite su devolución',async()=>{
 await env.withSecurityRulesDisabled(async ctx=>{
  await setDoc(doc(ctx.firestore(),path('groups/g')),{targetId:'invoice',direction:'expense',total:10000,paid:0,refunded:0,version:0,operationId:'seed'});
  await setDoc(doc(ctx.firestore(),path('targets/invoice')),{kind:'purchases',status:'recibida',groupId:'g'});
 });
 const pay=await operation({direction:'expense'});await send(pay);
 await send(await operation({type:'refund',originalId:pay.paymentId,amount:500,direction:'expense'}));
 assert.equal((await group()).paid-(await group()).refunded,2000);
});
test('A01 aislado: anular conserva el cobro, bloquea cobros nuevos y permite reembolsar el original',async()=>{
 const pay=await operation();await send(pay);
 await env.withSecurityRulesDisabled(ctx=>setDoc(doc(ctx.firestore(),path('targets/invoice')),{kind:'invoices',status:'anulada',groupId:'g'}));
 await assertFails(send(await operation({amount:1000})));
 await send(await operation({type:'refund',originalId:pay.paymentId,amount:2500}));
 assert.equal((await group()).paid,2500);assert.equal((await group()).refunded,2500);
});

const calc=suffix=>`totals/${uid}/${suffix}`;
async function line(id,input){
 const db=own(),sumRef=doc(db,calc('sums/draft')),sum=(await getDoc(sumRef)).data();
 const old=(await getDoc(doc(db,calc('lines/'+id)))).data();
 const data={draftId:'draft',unitPrice:input.price,unitCents:Math.round(input.price*100),quantity:input.quantity,
  total:Math.round(input.quantity*Math.round(input.price*100)),version:(old?.version||0)+1,operationId:crypto.randomUUID()};
 return {rows:[[calc('lines/'+id),data],[calc('sums/draft'),{...sum,count:sum.count+(old?0:1),subtotal:sum.subtotal-(old?.total||0)+data.total,version:sum.version+1,lineId:id,operationId:data.operationId}]]};
}
async function startSum(){await setDoc(doc(own(),calc('sums/draft')),{draftId:'draft',count:0,subtotal:0,version:0,lineId:'',operationId:'',sealed:false,issuedId:''});}
async function issue(lines,options={}){
 const sum=(await getDoc(doc(own(),calc('sums/draft')))).data();
 const input={discountType:'fixed',discount:0,shipping:0,taxPercent:0,advanceType:'fixed',advance:0,...options};
 const expected=totals({lines,...input}),operationId=crypto.randomUUID();
 return {expected,rows:[[calc('sums/draft'),{...sum,sealed:true,issuedId:'invoice',operationId,version:sum.version+1}],
  [calc('issued/invoice'),{sumId:'draft',operationId,subtotal:expected.subtotal,...input,discountCents:expected.discount,taxCents:expected.tax,total:expected.total,advanceCents:expected.advance}]]};
}
test('A01 aislado: proyección de líneas y cierre coinciden con totals actual para decimales, descuentos, impuesto y envío',async()=>{
 await startSum();const inputs=[{quantity:0.1,price:0.05},{quantity:1.005,price:1},{quantity:2,price:0.005},{quantity:3.3333,price:12.345}];
 for(let i=0;i<inputs.length;i++)await assertSucceeds(send(await line('line-'+i,inputs[i])));
 const op=await issue(inputs,{discountType:'percent',discount:7.5,shipping:0.005,taxPercent:18,advanceType:'percent',advance:30});
 await assertSucceeds(send(op));assert.equal((await getDoc(doc(own(),calc('issued/invoice')))).data().total,op.expected.total);
 await assertFails(send(await line('line-0',{quantity:1,price:100})));
});
test('A01 aislado: no se puede inventar subtotal, omitir una línea o alterar el cálculo al emitir',async()=>{
 await startSum();const op=await line('one',{quantity:2,price:10});
 await assertFails(send({rows:[op.rows[1]]}));await assertFails(send({rows:[op.rows[0]]}));
 const wrong=structuredClone(op);wrong.rows[1][1].subtotal++;await assertFails(send(wrong));
 await send(op);const issued=await issue([{quantity:2,price:10}]);issued.rows[1][1].total++;await assertFails(send(issued));
 assert.equal((await getDoc(doc(own(),calc('sums/draft')))).data().sealed,false);
});
test('A01 aislado: editar una línea cambia el subtotal por la diferencia y conserva el número de líneas',async()=>{
 await startSum();await send(await line('one',{quantity:2,price:10}));await send(await line('one',{quantity:3,price:5}));
 const sum=(await getDoc(doc(own(),calc('sums/draft')))).data();assert.equal(sum.count,1);assert.equal(sum.subtotal,1500);
 await send(await issue([{quantity:3,price:5}],{discount:1.005,advance:1.005}));
});
test('A01 aislado: diez conjuntos adicionales conservan redondeo, precisión y el extremo entero seguro',async()=>{
 const prices=[0.005,0.015,1.005,2.675,99.999,1/3,999999.995,0,1e12,1e12],quantities=[0.1,1.5,3.3333,0,2,1,0.0001,1e12,90.0719925474099,0.01];
 for(let i=0;i<prices.length;i++){
  await env.clearFirestore();await env.withSecurityRulesDisabled(ctx=>setDoc(doc(ctx.firestore(),'proofAccess',uid),{enabled:true}));
  await startSum();const lines=[{quantity:quantities[i],price:prices[i]},{quantity:i===8?0:3.3333,price:0.015}];
  for(let j=0;j<lines.length;j++)await send(await line('line-'+j,lines[j]));
  const closed=await issue(lines,{discountType:'percent',discount:i===8?50:7.5,taxPercent:18,advanceType:'percent',advance:25,shipping:0.005});
  await assertSucceeds(send(closed));
  assert.equal((await getDoc(doc(own(),calc('issued/invoice')))).data().total,closed.expected.total);
 }
});

test('A01 aislado: confirma límite global de accesos de reglas con lecturas distintas',async()=>{
 await env.withSecurityRulesDisabled(async ctx=>{const batch=writeBatch(ctx.firestore());for(const id of ['one','two','three'])for(const key of 'abcdefgh')batch.set(doc(ctx.firestore(),`budgetFixtures/${uid}/${id}/${key}`),{ok:true});await batch.commit();});
 const db=own(),large=writeBatch(db);for(const id of ['one','two','three'])large.set(doc(db,`budget/${uid}/writes/${id}`),{fixture:true});await assertFails(large.commit());
 const small=writeBatch(db);for(const id of ['one','two'])small.set(doc(db,`budget/${uid}/writes/${id}`),{fixture:true});await assertSucceeds(small.commit());
});

test('A01 aislado: 400 filas y recibos se preparan sin visibilidad parcial; solo se publican completas',async()=>{
 const db=own(),base=`stage/${uid}`;
 await env.withSecurityRulesDisabled(ctx=>setDoc(doc(ctx.firestore(),base+'/active/state'),{generation:'old',count:0,version:0}));
 await setDoc(doc(db,base+'/builds/new'),{generation:'new',count:0,expected:400,lastRow:'',version:0,status:'building'});
 const visible=async()=>{const active=(await getDoc(doc(db,base+'/active/state'))).data();return getDocs(query(collection(db,base+'/rows'),where('generation','==',active.generation)));};
 for(let i=0;i<400;i++){
  const id='new_original-'+i,batch=writeBatch(db);
  batch.set(doc(db,base+'/rows/'+id),{generation:'new',ordinal:i,payload:{id:'original-'+i,kind:'clients',name:'Cliente ficticio'}});
  batch.set(doc(db,base+'/receipts/'+id),{rowId:id,generation:'new',ordinal:i,actor:uid});
  batch.set(doc(db,base+'/builds/new'),{generation:'new',count:i+1,expected:400,lastRow:id,version:i+1,status:i===399?'ready':'building'});
  await batch.commit();
  if(i===199){
   assert.equal((await visible()).size,0);
   await assertFails(setDoc(doc(db,base+'/active/state'),{generation:'new',count:400,version:1}));
   await assertFails(getDoc(doc(db,base+'/rows/'+id)));
  }
 }
 assert.equal((await visible()).size,0);await setDoc(doc(db,base+'/active/state'),{generation:'new',count:400,version:1});assert.equal((await visible()).size,400);
 const receipts=await getDocs(collection(db,base+'/receipts'));assert.equal(receipts.size,400);
 await assertFails(setDoc(doc(db,base+'/rows/new_original-0'),{generation:'new',ordinal:0,payload:{id:'original-0',kind:'clients',name:'Alterado'}}));
});

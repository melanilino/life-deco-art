import test,{before,after,beforeEach} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {initializeTestEnvironment,assertFails} from '@firebase/rules-unit-testing';
import {doc,getDoc,getDocs,collection,setDoc,runTransaction,writeBatch} from 'firebase/firestore';
import {emptyState,applyCommand,paid,balance} from '../../panel/domain.mjs';
import {financialWriter,financialPlan,committedValue} from '../../panel/financial-contract.mjs';
import {mixedFinancialState} from '../fixtures/financial-state.mjs';
import {buildFinancialLedger} from '../../panel/financial-ledger.mjs';
import {rehearseFinancialMigration} from '../../scripts/financial-migration-local.mjs';
import {freshStartPlan,applyFreshStart} from '../../scripts/hub-fresh-start.mjs';

if(process.env.FIRESTORE_EMULATOR_HOST!=='127.0.0.1:8085'||process.env.GCLOUD_PROJECT!=='demo-lda-a01-contract')throw Error('Solo emulador aislado de A01.');
const uid='owner-fixture',base=`panelData/${uid}`;let env,ownerDb;
before(async()=>{env=await initializeTestEnvironment({projectId:'demo-lda-a01-contract',firestore:{host:'127.0.0.1',port:8085,rules:await readFile(new URL('../../panel/firestore.rules',import.meta.url),'utf8')}});});
after(async()=>{await env?.cleanup();});
beforeEach(async()=>{ownerDb=null;await env.clearFirestore();await env.withSecurityRulesDisabled(async ctx=>{
 await setDoc(doc(ctx.firestore(),'panelAccess',uid),{enabled:true});
 await setDoc(doc(ctx.firestore(),base,'migration','checkpoint'),{sourceVersion:0,recordIds:[],digest:'0'.repeat(64)});
});});
const db=()=>ownerDb??=env.authenticatedContext(uid).firestore();
const writer=(database=db(),extra={})=>financialWriter({db:database,uid,doc,getDoc,runTransaction,...extra});
async function load(database=db()){
 const h=(await getDoc(doc(database,base,'meta','state'))).data()||emptyState();
 const docs=await getDocs(collection(database,base,'records'));
 return {...emptyState(),version:h.version,counters:h.counters,settings:h.settings,records:Object.fromEntries(docs.docs.flatMap(d=>{const r=committedValue(d.data(),h.version);return r?[[d.id,r]]:[];}))};
}
function change(s,cmd,id=crypto.randomUUID()){
 const out=applyCommand(s,cmd,{id,at:'2026-11-27T12:00:00.000Z'});
 out.history={...out.history,actor:{uid,email:''},version:out.state.version,intent:createHash('sha256').update(JSON.stringify(cmd)).digest('hex'),result:out.result};return out;
}
async function perform(cmd){const s=await load(),out=change(s,cmd);await writer().persist(s,out.state,out.history);return {...out,state:await load()};}

test('A01 contrato: escritura real y recibo completos, sin ruta antigua permisiva',async()=>{
 const out=await perform({action:'save',kind:'clients',data:{name:'Ficticio'}});
 assert.equal(out.state.version,1);assert.equal(out.state.records[out.result].name,'Ficticio');
 assert.equal((await getDocs(collection(db(),base,'history'))).size,1);
 await assertFails(setDoc(doc(db(),base,'records','bypass'),{id:'bypass',kind:'clients',name:'Sin prueba'}));
 const resource=await perform({action:'save',kind:'resources',data:{name:'Recurso heredado ficticio',clientId:null,value:'Campo preparado'}});
 assert.equal(resource.state.records[resource.result].clientId,null);assert.equal(resource.state.records[resource.result].value,'Campo preparado');
});
test('A01 contrato: total certificado, cobro y reembolso con saldo exacto',async()=>{
 const client=(await perform({action:'save',kind:'clients',data:{name:'Ficticio'}})).result;
 const invoice=(await perform({action:'save',kind:'invoices',data:{name:'Factura ficticia',clientId:client,lines:[{description:'Ficticio',quantity:2,price:100}]}})).result;
 await perform({action:'issue',id:invoice});
 const payment=(await perform({action:'payment',target:invoice,amount:50,date:'2026-11-27',method:'Efectivo'})).result;
 const result=await perform({action:'payment',target:invoice,type:'refund',originalId:payment,amount:20,reason:'Ficticio',date:'2026-11-27'});
 assert.equal(paid(result.state,invoice),3000);assert.equal(balance(result.state,result.state.records[invoice]),17000);
 const group=committedValue((await getDoc(doc(db(),base,'financeGroups',invoice))).data(),result.state.version);
 assert.equal(group.paidCents-group.refundedCents,3000);assert.equal(group.totalCents,20000);
});
test('A01 contrato: cuenta ajena y sin sesión no preparan ni publican operaciones',async()=>{
 const s=emptyState(),out=change(s,{action:'save',kind:'clients',data:{name:'Ficticio'}});
 for(const ctx of [env.authenticatedContext('other-fixture'),env.unauthenticatedContext()])await assert.rejects(writer(ctx.firestore()).persist(s,out.state,out.history));
 assert.equal((await load()).version,0);
});
test('A01 contrato: cargos administrativos conservan tasa y gasto pagado',async()=>{
 const account=(await perform({action:'admin-subscription',data:{name:'Plataforma ficticia',cost:10,currency:'USD',frequency:'mensual',renewal:'2026-11-27',status:'activo'}})).result;
 const result=await perform({action:'admin-charge',id:account,data:{mode:'new',period:'2026-11-27',date:'2026-11-27',amount:10,rate:60,rateDate:'2026-11-27',method:'Tarjeta'}});
 assert.equal(result.state.records[account].charges[0].dopAmount,600);
 assert.equal(Object.values(result.state.records).filter(r=>r.kind==='payments').length,1);
});
test('A01 contrato: recuperación mixta de 400 registros conserva cifras y contadores',async()=>{
 const source=mixedFinancialState().state,before=emptyState(),after={...source,version:1},changed=Object.keys(source.records);
 const receipt={id:'restore-fixture',at:'2026-11-27T12:00:00.000Z',action:'restore-missing',target:'',changed,before:{},after:source.records,actor:{uid,email:''},version:1,intent:'a'.repeat(64),result:null};
 const interrupted=interruptedAfter((path,d)=>path.endsWith('/progress/state')&&d.phase==='records'&&d.records===200);
 await assert.rejects(interrupted.persist(before,after,receipt),/INTERRUPTED/);
 assert.deepEqual(await load(),before);assert.equal((await getDocs(collection(db(),base,'history'))).size,0);
 await writer().finish(receipt.id);
 const actual=await load(),left=buildFinancialLedger(actual),right=buildFinancialLedger(after);
 assert.equal(Object.keys(actual.records).length,400);assert.deepEqual(actual.counters,source.counters);
 for(const key of ['groups','paymentBalances','legacyExpenses'])assert.deepEqual(left[key],right[key]);
});
function interruptedAfter(predicate){
 let interrupted=false;
 return writer(db(),{runTransaction:async(database,fn)=>{
  let stop=false;const out=await runTransaction(database,tx=>fn({get:r=>tx.get(r),delete:r=>tx.delete(r),set:(r,d)=>{if(!interrupted&&predicate(r.path,d))stop=true;tx.set(r,d);}}));
  if(stop){interrupted=true;throw Error('INTERRUPTED_AFTER_PREPARE');}return out;
 }});
}
test('A01 contrato: preparación interrumpida no se publica; cancelarla no consume numeración',async()=>{
 const client=(await perform({action:'save',kind:'clients',data:{name:'Ficticio'}})).result,s=await load();
 const cmd={action:'save',kind:'invoices',data:{name:'Factura ficticia',clientId:client,lines:[{description:'Ficticio',quantity:1,price:100}]}};
 const out=change(s,cmd),fault=interruptedAfter((path,d)=>path.endsWith('/progress/state')&&d.phase==='records'&&d.records===1);
 await assert.rejects(fault.persist(s,out.state,out.history),/INTERRUPTED/);
 assert.deepEqual(await load(),s);assert.equal((await getDocs(collection(db(),base,'history'))).size,1);
 await writer().cancel(out.history.id);assert.deepEqual(await load(),s);
 assert.equal((await getDoc(doc(db(),base,'meta','state'))).data().pendingId,'');
 const retried=await perform(cmd);assert.equal(retried.state.records[retried.result].number,'FAC-0001');
 await assert.rejects(writer().cancel(retried.history.id),/ya se confirmó/);
});
test('A01 contrato: migración verificada conserva registros y saldos anteriores',async()=>{
 const source=mixedFinancialState(40).state;
 await env.withSecurityRulesDisabled(async ctx=>{
  const {records,...h}=source;await setDoc(doc(ctx.firestore(),base,'meta','state'),h);
  for(const [id,r]of Object.entries(records))await setDoc(doc(ctx.firestore(),base,'records',id),r);
  await setDoc(doc(ctx.firestore(),base,'migration','checkpoint'),{sourceVersion:source.version,recordIds:Object.keys(records),digest:'b'.repeat(64)});
 });
 await writer().migrate(source);const actual=await load();
 assert.deepEqual(actual.records,source.records);assert.deepEqual(actual.counters,source.counters);assert.equal(actual.version,source.version+1);
 const a=buildFinancialLedger(actual),b=buildFinancialLedger(source);assert.deepEqual(a.groups,b.groups);
});
async function rawBegin(before,after,plan){
 const id=plan.receipt.id,database=db(),raw=(await getDoc(doc(database,base,'meta','state'))).data();
 await runTransaction(database,async tx=>{
  tx.set(doc(database,base,'financeOperations',id),plan);
  tx.set(doc(database,base,'financeHeads',id),{version:plan.receipt.version,counters:after.counters,settings:after.settings,operationId:id,financialContract:2,pendingId:''});
  tx.set(doc(database,base,'financeOperations',id,'progress','state'),{phase:'groups',prepared:0,paid:0,records:0,groups:0,balances:0});
  tx.set(doc(database,base,'meta','state'),{version:before.version,counters:before.counters,settings:before.settings,operationId:raw?.operationId||'',financialContract:raw?.financialContract||0,pendingId:id});
 });
}
async function invoiceFixture(){
 const client=(await perform({action:'save',kind:'clients',data:{name:'Ficticio'}})).result;
 const invoice=(await perform({action:'save',kind:'invoices',data:{name:'Factura ficticia',clientId:client,lines:[{description:'Ficticio',quantity:1,price:100}]}})).result;
 await perform({action:'issue',id:invoice});return {client,invoice};
}
test('A01 contrato: escrituras maliciosas saltan el dominio y aun así no cobran importes o destinos inválidos',async()=>{
 const {client,invoice}=await invoiceFixture();
 for(const patch of [{amount:10001},{amount:0},{amount:-1},{amount:1.5},{direction:'expense'},{date:'2026-02-30'},{type:'other'}]){
  const source=await load(),out=change(source,{action:'payment',target:invoice,amount:10,date:'2026-11-27',method:'Efectivo'}),plan=financialPlan(source,out.state,out.history);
  Object.assign(plan.receipt.after[out.result],patch);
  await rawBegin(source,out.state,plan);await assert.rejects(writer().finish(plan.receipt.id));
  assert.deepEqual(await load(),source);await writer().cancel(plan.receipt.id);
 }
 const source=await load(),out=change(source,{action:'payment',target:invoice,amount:10,date:'2026-11-27',method:'Efectivo'}),plan=financialPlan(source,out.state,out.history);
 plan.receipt.after[out.result].target=client;plan.groupIds=[client];
 await rawBegin(source,out.state,plan);await assert.rejects(writer().finish(plan.receipt.id));await writer().cancel(plan.receipt.id);
 assert.deepEqual(await load(),source);
});
test('A01 contrato: el reembolso no puede tomar dinero de otro pago original',async()=>{
 const {invoice}=await invoiceFixture();
 const original=(await perform({action:'payment',target:invoice,amount:50,date:'2026-11-27',method:'Efectivo'})).result;
 await perform({action:'payment',target:invoice,amount:30,date:'2026-11-27',method:'Efectivo'});
 const source=await load(),out=change(source,{action:'payment',target:invoice,type:'refund',originalId:original,amount:10,reason:'Ficticio',date:'2026-11-27'}),plan=financialPlan(source,out.state,out.history);
 plan.receipt.after[out.result].amount=6000;await rawBegin(source,out.state,plan);
 await assert.rejects(writer().finish(plan.receipt.id));assert.equal(paid(await load(),invoice),8000);await writer().cancel(plan.receipt.id);
 const blank=change(source,{action:'payment',target:invoice,type:'refund',originalId:original,amount:10,reason:'Ficticio',date:'2026-11-27'}),blankPlan=financialPlan(source,blank.state,blank.history);
 blankPlan.receipt.after[blank.result].reason='\n\t ';await rawBegin(source,blank.state,blankPlan);await assert.rejects(writer().finish(blankPlan.receipt.id));await writer().cancel(blankPlan.receipt.id);
 const valid=await perform({action:'payment',target:invoice,type:'refund',originalId:original,amount:10,reason:'Línea 1\nLínea 2\nLínea 3',date:'2026-11-27'});assert.equal(paid(valid.state,invoice),7000);
});
test('A01 contrato: dos pestañas no cobran ambas sobre el mismo saldo',async()=>{
 const {invoice}=await invoiceFixture(),source=await load(),cmd={action:'payment',target:invoice,amount:60,date:'2026-11-27',method:'Efectivo'};
 const a=change(source,cmd),b=change(source,cmd);
 const results=await Promise.allSettled([writer().persist(source,a.state,a.history),writer().persist(source,b.state,b.history)]);
 assert.equal(results.filter(r=>r.status==='fulfilled').length,1);assert.equal(paid(await load(),invoice),6000);
});
async function seedLegacy(state){
 await env.withSecurityRulesDisabled(async ctx=>{
  const {records,...h}=state;await setDoc(doc(ctx.firestore(),base,'meta','state'),h);
  const rows=Object.entries(records);for(let start=0;start<rows.length;start+=200){const batch=writeBatch(ctx.firestore());for(const [id,r]of rows.slice(start,start+200))batch.set(doc(ctx.firestore(),base,'records',id),r);await batch.commit();}
 });
}
test('inicio limpio: vaciado administrativo atómico y primer recorrido financiero con SDK/reglas reales',async()=>{
 const source=mixedFinancialState(40).state;delete source.counters.purchases;await seedLegacy(source);
 await env.withSecurityRulesDisabled(async ctx=>{
  await setDoc(doc(ctx.firestore(),'marketingSubscribers','old-test'),{record:JSON.stringify({status:'subscribed',email:'fixture@example.invalid'})});
  await setDoc(doc(ctx.firestore(),'marketingSettings','welcome'),{record:JSON.stringify({enabled:false})});
 });
 const project='demo-lda-a01-contract',database='(default)',endpoint='http://127.0.0.1:8085',documents=[];
 for(const path of [`${base}/records`,`${base}/meta`,`${base}/migration`,`${base}/history`,'panelAccess','marketingSubscribers','marketingSettings']){
  const response=await fetch(`${endpoint}/v1/projects/${project}/databases/${database}/documents/${path}?pageSize=1000`,{headers:{Authorization:'Bearer owner'}});
  assert.equal(response.ok,true);const page=await response.json();assert.equal(page.nextPageToken,undefined);documents.push(...(page.documents||[]));
 }
 const input={project,database,uid,documents},plan=freshStartPlan(input);
 await applyFreshStart(input,{endpoint,expectedDigest:plan.digest,tokenProvider:async()=>'owner'});
 const clean=await load();assert.equal(Object.keys(clean.records).length,0);assert.deepEqual(clean.settings,source.settings);
 assert.deepEqual(clean.counters,{quotes:0,orders:0,invoices:0,purchases:0});assert.equal(clean.version,source.version+1);
 assert.equal((await getDoc(doc(db(),base,'meta','state'))).data().financialContract,2);
 await env.withSecurityRulesDisabled(async ctx=>{
  assert.equal((await getDoc(doc(ctx.firestore(),'panelAccess',uid))).data().enabled,true);
  assert.equal((await getDocs(collection(ctx.firestore(),'marketingSubscribers'))).size,0);
  assert.equal(JSON.parse((await getDoc(doc(ctx.firestore(),'marketingSettings','welcome'))).data().record).enabled,false);
  assert.equal(JSON.parse((await getDoc(doc(ctx.firestore(),'marketingSettings','query-index'))).data().record).ready,true);
 });
 const client=(await perform({action:'save',kind:'clients',data:{name:'Cliente ficticio nuevo'}})).result;
 const quote=(await perform({action:'save',kind:'quotes',data:{name:'Cotización ficticia',clientId:client,lines:[{description:'Ficticio',quantity:1,price:100}]}})).result;
 await perform({action:'issue',id:quote});await perform({action:'approve',id:quote});
 const invoice=(await perform({action:'convert',id:quote,kind:'invoices'})).result;await perform({action:'issue',id:invoice});
 const next=await perform({action:'payment',target:invoice,amount:25,date:'2026-11-28',method:'Efectivo'});
 assert.equal(next.state.records[quote].number,'COT-0001');assert.equal(next.state.records[invoice].number,'FAC-0001');
 assert.equal(paid(next.state,invoice),2500);assert.equal(balance(next.state,next.state.records[invoice]),7500);
});

test('A01 contrato: inventario administrativo de 600 registros se activa completo sin reescribirlos',async()=>{
 const {state:source,ids}=mixedFinancialState(600);await seedLegacy(source);
 let result;await env.withSecurityRulesDisabled(async ctx=>{
  result=await rehearseFinancialMigration({db:ctx.firestore(),uid,doc,getDoc,getDocs,collection,runTransaction,onPrepared:async()=>assert.deepEqual(await load(),source)});
 });
 const actual=await load();assert.equal(result.records,600);assert.equal(actual.version,source.version+1);
 assert.deepEqual(actual.records,source.records);assert.deepEqual(actual.counters,source.counters);
 assert.equal((await getDoc(doc(db(),base,'records',ids.client))).data()._financialSlot,undefined);
 const paidBefore=paid(actual,ids.replacement),next=await perform({action:'payment',target:ids.replacement,amount:10,date:'2026-11-27',method:'Efectivo'});
 assert.equal(paid(next.state,ids.replacement),paidBefore+1000);assert.equal(next.state.version,source.version+2);
});
test('A01 contrato: interrupción o cambio del inventario no activa una migración parcial',async()=>{
 const source=mixedFinancialState(40).state;await seedLegacy(source);
 await env.withSecurityRulesDisabled(async ctx=>{
  await assert.rejects(rehearseFinancialMigration({db:ctx.firestore(),uid,doc,getDoc,getDocs,collection,runTransaction,onPrepared:async()=>{throw Error('CUT_INTERRUPTED');}}),/CUT_INTERRUPTED/);
  assert.deepEqual(await load(),source);
  await assert.rejects(rehearseFinancialMigration({db:ctx.firestore(),uid,doc,getDoc,getDocs,collection,runTransaction,onPrepared:async()=>{
   const client=Object.values(source.records).find(r=>r.kind==='clients');await setDoc(doc(ctx.firestore(),base,'records',client.id),{...client,notes:'Cambio ficticio concurrente'});
  }}),/inventario cambió/);
 });
 assert.equal((await load()).version,source.version);assert.equal((await getDocs(collection(db(),base,'history'))).size,0);
 await assertFails(setDoc(doc(db(),base,'migration','checkpoint'),{enabled:true}));
});
test('A01 contrato: no se omiten filas de historial ni se publica sin terminar todos los certificados',async()=>{
 const source=await load(),out=change(source,{action:'save',kind:'clients',data:{name:'Ficticio'}}),plan=await writer().begin(source,out.state,out.history);
 const p=doc(db(),base,'financeOperations',plan.receipt.id,'progress','state');
 const first=(await getDoc(p)).data();await setDoc(p,{...first,phase:'payments'});await setDoc(p,{...first,phase:'records'});
 await assertFails(setDoc(p,{...first,phase:'records',records:1}));
 await assertFails(setDoc(p,{...first,phase:'ready',records:1}));
 const head=(await getDoc(doc(db(),base,'financeHeads',plan.receipt.id))).data(),batch=writeBatch(db());
 batch.set(doc(db(),base,'meta','state'),head);batch.set(doc(db(),base,'history',plan.receipt.id),plan.receipt);
 await assertFails(batch.commit());assert.deepEqual(await load(),source);await writer().cancel(plan.receipt.id);
});
test('A01 contrato: ni el subtotal ni el saldo inicial son importes libres del navegador',async()=>{
 const client=(await perform({action:'save',kind:'clients',data:{name:'Ficticio'}})).result,source=await load();
 const out=change(source,{action:'save',kind:'invoices',data:{name:'Ficticio',clientId:client,lines:[{description:'Ficticio',quantity:1,price:100}]}}),plan=await writer().begin(source,out.state,out.history),op=plan.receipt.id,id=out.result;
 const c=doc(db(),base,'financeOperations',op,'calculations',id);await setDoc(c,{index:0,subtotal:0});
 await assertFails(setDoc(c,{index:1,subtotal:20000}));await setDoc(c,{index:1,subtotal:10000});
 const p=doc(db(),base,'financeOperations',op,'progress','state'),progress=(await getDoc(p)).data(),batch=writeBatch(db());
 batch.set(doc(db(),base,'financeOperations',op,'groupWork',id),{schema:2,targetId:id,kind:'invoices',direction:'income',totalCents:20000,components:{subtotal:20000,discount:0,shipping:0,tax:0,total:20000,advance:0},paidCents:0,refundedCents:0,linkedOrderId:'',currentInvoiceId:'',lastPaymentDate:'',lastPaymentId:''});
 batch.set(p,{...progress,prepared:1});await assertFails(batch.commit());
 assert.deepEqual(await load(),source);await writer().finish(op);assert.equal(balance(await load(),out.state.records[id]),10000);
});
test('A01 contrato: acceso revocado durante la preparación impide confirmar o avanzar',async()=>{
 const source=await load(),out=change(source,{action:'save',kind:'clients',data:{name:'Ficticio'}});await writer().begin(source,out.state,out.history);
 await env.withSecurityRulesDisabled(ctx=>setDoc(doc(ctx.firestore(),'panelAccess',uid),{enabled:false}));
 await assert.rejects(writer().finish(out.history.id));
 await env.withSecurityRulesDisabled(async ctx=>assert.deepEqual(await load(ctx.firestore()),source));
 await env.withSecurityRulesDisabled(ctx=>setDoc(doc(ctx.firestore(),'panelAccess',uid),{enabled:true}));
 await writer().finish(out.history.id);assert.equal((await load()).version,1);
});
test('A01 contrato: una factura emitida no vuelve a borrador para alterar importes históricos',async()=>{
 const {invoice}=await invoiceFixture(),source=await load(),after=structuredClone(source);after.version++;
 after.records[invoice].status='borrador';
 const id=crypto.randomUUID(),receipt={id,at:'2026-11-27T12:00:00Z',action:'forged-status',target:invoice,changed:[invoice],before:{[invoice]:source.records[invoice]},after:{[invoice]:after.records[invoice]},actor:{uid,email:''},version:after.version,intent:'a'.repeat(64),result:invoice};
 const plan=financialPlan(source,after,receipt);await rawBegin(source,after,plan);await assert.rejects(writer().finish(id));
 assert.deepEqual(await load(),source);await writer().cancel(id);
});
test('A01 contrato: editar notas y fecha de un pedido facturado conserva sus importes y su crédito',async()=>{
 const client=(await perform({action:'save',kind:'clients',data:{name:'Ficticio'}})).result;
 const order=(await perform({action:'save',kind:'orders',data:{name:'Pedido ficticio',clientId:client,lines:[{description:'Pieza',quantity:1,price:100}]}})).result;
 const advance=(await perform({action:'payment',target:order,amount:25,date:'2026-11-27',method:'Efectivo'})).result;
 const invoice=(await perform({action:'save',kind:'invoices',data:{name:'Factura ficticia',clientId:client,orderId:order,lines:[{description:'Pieza',quantity:1,price:100}]}})).result;
 await perform({action:'issue',id:invoice});
 const edited=await perform({action:'save',kind:'orders',id:order,data:{name:'Pedido renombrado',notes:'Notas ficticias',due:'2026-12-01'}});
 assert.equal(edited.state.records[order].notes,'Notas ficticias');assert.equal(paid(edited.state,invoice),2500);
 const delivered=await perform({action:'order-progress',id:order,stage:'entregado'});assert.equal(delivered.state.records[order].stage,'entregado');
 await perform({action:'order-progress',id:order,stage:'cancelado',reason:'Cancelación ficticia'});
 const resource=(await perform({action:'save',kind:'resources',data:{name:'Adjunto ficticio'}})).result;
 const attached=await perform({action:'attach',id:invoice,resourceId:resource});assert.deepEqual(attached.state.records[invoice].resourceIds,[resource]);
 const refunded=await perform({action:'payment',target:order,type:'refund',originalId:advance,amount:5,reason:'Ficticio',date:'2026-11-27'});
 assert.equal(paid(refunded.state,invoice),2000);
});

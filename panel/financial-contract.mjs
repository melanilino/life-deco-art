import {emptyState,totals} from './domain.mjs';
import {buildFinancialLedger} from './financial-ledger.mjs';

export const contractVersion=2;
const financialKinds=new Set(['orders','invoices','purchases','expenses']);
const numbered=new Set(['quotes','orders','invoices','purchases']);
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function committedValue(raw,version){
 if(!raw)return null;
 if(raw._financialSlot!==2||Object.hasOwn(raw,'id'))return raw;
 return raw.version<=version?raw.value:raw.previous;
}
export function financialSlot(value,previous,version,operationId,record=false){
 return {_financialSlot:2,value,previous:previous??null,version,operationId,...(record?{kind:value.kind,clientId:value.clientId===undefined?'':value.clientId,previousClientId:previous?.clientId===undefined?'':previous.clientId}:{})};
}
function primitiveGroup(g){const {effectivePaidCents,balanceCents,...rest}=g;return rest;}
export function financialPlan(before,after,receipt,{migration=false}={}){
 const old=migration?{groups:{},paymentBalances:{}}:buildFinancialLedger(before),next=buildFinancialLedger(after);
 const changed=receipt.changed;
 const paymentIds=changed.filter(id=>after.records[id]?.kind==='payments'&&(migration||!before.records[id]));
 // Settle each original and its refunds together. Processing all gross payments
 // first would falsely reject a valid history that later collected money again.
 const originals=paymentIds.filter(id=>after.records[id].type==='payment').sort();
 const refunds=paymentIds.filter(id=>after.records[id].type==='refund').sort();
 const ordered=[...refunds.filter(id=>!paymentIds.includes(after.records[id].originalId))];
 for(const id of originals)ordered.push(id,...refunds.filter(r=>after.records[r].originalId===id));
 paymentIds.splice(0,paymentIds.length,...ordered);
 const groupIds=new Set(changed.filter(id=>financialKinds.has(after.records[id]?.kind)));
 for(const id of paymentIds)groupIds.add(after.records[id].target);
 for(const [id,g]of Object.entries(next.groups))if(!equal(primitiveGroup(g),primitiveGroup(old.groups[id]||{})))groupIds.add(id);
 for(const id of [...groupIds]){
  const g=next.groups[id];if(!g)throw Error('Falta el documento financiero de la operación.');
  if(g.linkedOrderId)groupIds.add(g.linkedOrderId);
  if(old.groups[id]?.linkedOrderId)groupIds.add(old.groups[id].linkedOrderId);
 }
 const balanceIds=[...new Set(paymentIds.map(id=>after.records[id].type==='refund'?after.records[id].originalId:id))].sort();
 const calcIds=changed.filter(id=>['quotes','invoices','orders'].includes(after.records[id]?.kind));
 const accountIds=changed.filter(id=>after.records[id]?.kind==='accounts');
 const plan={schema:2,mode:migration?'migration':receipt.action==='restore-missing'?'restore':'command',sourceVersion:before.version,
  receipt:structuredClone(receipt),groupIds:[...groupIds].sort(),balanceIds,paymentIds,calcIds,accountIds};
 if(new TextEncoder().encode(JSON.stringify(plan)).length>1000000)throw Error('La operación supera el tamaño de un documento de Firestore. Conserva el formulario y divide los registros.');
 return plan;
}

/** Client-only protocol. Every step is separately enforced by the Hub Rules.
 * Pending slots resolve to their previous value until the final head commit.
 * No service credentials, external fetch, scheduler or mail provider exists here.
 */
export function financialWriter({db,doc,getDoc,runTransaction,uid,checkSession=()=>{}}){
 const base=`panelData/${uid}`,path=(...parts)=>doc(db,base,...parts);
 const read=async(...parts)=>{checkSession();const value=await getDoc(path(...parts));checkSession();return value.exists()?value.data():null;};
 const transaction=fn=>runTransaction(db,async tx=>{checkSession();const out=await fn(tx);checkSession();return out;});
 const progressPath=id=>path('financeOperations',id,'progress','state');
 const workPath=(id,kind,key)=>path('financeOperations',id,kind,key);
 const payload=(plan,id)=>plan.receipt.after[id];
 const nextRecord=async(plan,id)=>payload(plan,id)||committedValue(await read('records',id),plan.sourceVersion);
 const groupBefore=async(plan,id)=>plan.mode==='migration'?null:committedValue(await read('financeGroups',id),plan.sourceVersion);
 const initialProgress=()=>({phase:'groups',prepared:0,paid:0,records:0,groups:0,balances:0});

 async function begin(before,after,receipt,options={}){
  const plan=financialPlan(before,after,receipt,options),id=receipt.id;
  const head={version:after.version,counters:after.counters,settings:after.settings,operationId:id,financialContract:2,pendingId:''};
  return transaction(async tx=>{
   const existing=await tx.get(path('financeOperations',id));
   if(existing.exists()){
    const previous=existing.data();
    if(previous.receipt.intent!==receipt.intent||previous.receipt.actor.uid!==uid)throw Error('La intención pendiente pertenece a otra operación.');
    return previous;
   }
   const raw=(await tx.get(path('meta','state'))).data(),version=raw?.version||0;
   if(version!==before.version)throw Error('Los datos cambiaron en otra ventana. Actualiza el panel antes de guardar.');
   if(raw?.pendingId)throw Error('Hay un guardado pendiente. Actualiza el panel para completar esa operación antes de guardar otra.');
   tx.set(path('financeOperations',id),plan);tx.set(path('financeHeads',id),head);
   tx.set(progressPath(id),initialProgress());
   tx.set(path('meta','state'),{version,counters:before.counters,settings:before.settings,operationId:raw?.operationId||'',financialContract:raw?.financialContract||0,pendingId:id});
   return plan;
  });
 }
 async function calculate(plan,id){
  const target=payload(plan,id),lines=target.lines||[],ref=workPath(plan.receipt.id,'calculations',id);
  while(true){
   const done=await transaction(async tx=>{
    const snap=await tx.get(ref);
    if(!snap.exists()){tx.set(ref,{index:0,subtotal:0});return false;}
    const previous=snap.data();if(previous.index===lines.length)return true;
    const line=lines[previous.index],unitCents=Math.round(Number(line.price??0)*100),amount=Math.round(Number(line.quantity??0)*unitCents);
    tx.set(ref,{index:previous.index+1,subtotal:previous.subtotal+amount});return false;
   });if(done)return;
  }
 }
 async function prepareGroup(plan,index){
  const id=plan.groupIds[index],target=await nextRecord(plan,id),old=await groupBefore(plan,id);
  const totalCents=target.kind==='purchases'?Math.round(Number(target.total??0)*100):target.kind==='expenses'?Math.round(Number(target.amount??0)*100):totals(target).total;
  let currentInvoiceId=old?.currentInvoiceId||'';
  if(target.kind==='orders'){
   if(currentInvoiceId){const invoice=await nextRecord(plan,currentInvoiceId);if(!invoice||['borrador','anulada'].includes(invoice.status))currentInvoiceId='';}
   for(const invoice of Object.values(plan.receipt.after))if(invoice.kind==='invoices'&&invoice.advanceOrderId===id&&!['borrador','anulada'].includes(invoice.status)){
    if(currentInvoiceId&&currentInvoiceId!==invoice.id)throw Error('El anticipo ya pertenece a otra factura activa.');currentInvoiceId=invoice.id;
   }
  }
  const value={schema:2,targetId:id,kind:target.kind,direction:['orders','invoices'].includes(target.kind)||target.direction==='income'?'income':'expense',
   totalCents,components:['orders','invoices'].includes(target.kind)?totals(target):null,paidCents:old?.paidCents||0,refundedCents:old?.refundedCents||0,linkedOrderId:target.kind==='invoices'?target.advanceOrderId||'':'',currentInvoiceId,lastPaymentDate:old?.lastPaymentDate||'',lastPaymentId:''};
  await transaction(async tx=>{
   const ref=progressPath(plan.receipt.id),p=(await tx.get(ref)).data();
   if(p.phase!=='groups'||p.prepared!==index)return;
   tx.set(workPath(plan.receipt.id,'groupWork',id),value);tx.set(ref,{...p,prepared:index+1});
  });
 }
 async function processPayment(plan,index){
  const op=plan.receipt.id,id=plan.paymentIds[index],payment=payload(plan,id),balanceId=payment.type==='refund'?payment.originalId:id;
  await transaction(async tx=>{
   const progressRef=progressPath(op),p=(await tx.get(progressRef)).data();if(p.phase!=='payments'||p.paid!==index)return;
   const groupRef=workPath(op,'groupWork',payment.target),group=(await tx.get(groupRef)).data();
   const balanceRef=workPath(op,'balanceWork',balanceId),existing=await tx.get(balanceRef);
   let balance=existing.exists()?existing.data():null;
   if(!balance&&payment.type==='refund')balance=committedValue((await tx.get(path('paymentBalances',balanceId))).data(),plan.sourceVersion);
   if(payment.type==='payment')balance={schema:2,paymentId:id,groupId:payment.target,amountCents:payment.amount,refundedCents:0};
   else {if(!balance)throw Error('Falta el pago original del reembolso.');balance={...balance,refundedCents:balance.refundedCents+payment.amount};}
   tx.set(groupRef,{...group,paidCents:group.paidCents+(payment.type==='payment'?payment.amount:0),refundedCents:group.refundedCents+(payment.type==='refund'?payment.amount:0),lastPaymentDate:payment.type==='payment'&&payment.date>group.lastPaymentDate?payment.date:group.lastPaymentDate,lastPaymentId:id});
   tx.set(balanceRef,{...balance,lastPaymentId:id});
   tx.set(workPath(op,'paymentProofs',id),{index,paymentId:id});tx.set(progressRef,{...p,paid:index+1});
  });
 }
 async function move(plan,from,to){
  await transaction(async tx=>{const ref=progressPath(plan.receipt.id),p=(await tx.get(ref)).data();if(p.phase===from)tx.set(ref,{...p,phase:to});});
 }
 async function certifyAccount(plan,id){
  const op=plan.receipt.id,charges=payload(plan,id).charges||[],ref=workPath(op,'accountWork',id);
  while(true){
   const done=await transaction(async tx=>{
    const snap=await tx.get(ref);if(!snap.exists()){tx.set(ref,{index:0});return false;}
    const index=snap.data().index;if(index===charges.length)return true;
    const charge=charges[index],periodRef=path('subscriptionPeriods',id+'_'+charge.period),period=await tx.get(periodRef);
    const binding={accountId:id,period:charge.period,expenseId:charge.expenseId,reservedBy:op};
    if(period.exists()&&period.data().expenseId!==binding.expenseId){
     const previous=await tx.get(progressPath(period.data().reservedBy));
     if(previous.data()?.phase!=='aborted')throw Error('El período ya tiene otro gasto vinculado.');
    }
    if(!period.exists()||period.data().expenseId!==binding.expenseId)tx.set(periodRef,binding);
    tx.set(workPath(op,'chargeProofs',charge.expenseId),{accountId:id,index,expenseId:charge.expenseId,period:charge.period});
    tx.set(ref,{index:index+1});return false;
   });if(done)return;
  }
 }
 async function stage(plan,kind,index){
  const op=plan.receipt.id,keys=kind==='records'?plan.receipt.changed:kind==='groups'?plan.groupIds:plan.balanceIds,id=keys[index];
  const collection=kind==='groups'?'financeGroups':kind==='balances'?'paymentBalances':'records';
  const numberedValue=kind==='records'?payload(plan,id):null;
  if(numberedValue&&numbered.has(numberedValue.kind))await transaction(async tx=>{
   const suffix=String(numberedValue.number).split('-').at(-1),ref=path('financialNumbers',`${numberedValue.kind}-${Number(suffix)}`);
   const snap=await tx.get(ref),value={kind:numberedValue.kind,number:Number(suffix),rootId:numberedValue.kind==='quotes'?numberedValue.rootId||numberedValue.id:numberedValue.id,reservedBy:op};
   if(snap.exists()){
    if(snap.data().kind===value.kind&&snap.data().number===value.number&&snap.data().rootId===value.rootId)return;
    const previous=await tx.get(progressPath(snap.data().reservedBy));
    if(previous.data()?.phase!=='aborted')throw Error('La numeración de la copia requiere revisión; no se reasignaron números.');
   }
   tx.set(ref,value);
  });
  if(kind==='records')for(const proofKind of ['recordProofs',...(['orders','invoices','purchases','expenses','payments','accounts'].includes(numberedValue.kind)?['financialProofs']:[]),...(numbered.has(numberedValue.kind)?['numberProofs']:[])])await transaction(async tx=>{
   const ref=workPath(op,proofKind,id),proof=await tx.get(ref);if(!proof.exists())tx.set(ref,{recordId:id});
  });
  await transaction(async tx=>{
   const progressRef=progressPath(op),p=(await tx.get(progressRef)).data();if(p.phase!==(kind==='groups'?'groups-final':kind)||p[kind]!==index)return;
   const ref=path(collection,id),oldSnap=await tx.get(ref),old=committedValue(oldSnap.data(),plan.sourceVersion);
   let value;
   if(kind==='records')value=payload(plan,id);
   else if(kind==='groups'){
    const work=(await tx.get(workPath(op,'groupWork',id))).data(),{lastPaymentId,...g}=work;
    // Credits stay as references. Never fan out an order refund to every old,
    // annulled invoice or store a derived balance that can become stale.
    value=g;
   }else {const {lastPaymentId,...balance}=(await tx.get(workPath(op,'balanceWork',id))).data();value=balance;}
   tx.set(ref,financialSlot(value,old,plan.receipt.version,op,kind==='records'));
   tx.set(progressRef,{...p,[kind]:index+1});
  });
 }
 async function finish(id){
  const plan=await read('financeOperations',id);if(!plan)throw Error('No se encontró el guardado pendiente.');
  for(const key of plan.calcIds)await calculate(plan,key);
  while(true){
   checkSession();const p=await read('financeOperations',id,'progress','state');
   if(p.phase==='groups'){
    if(p.prepared<plan.groupIds.length)await prepareGroup(plan,p.prepared);else await move(plan,'groups','payments');
   }else if(p.phase==='payments'){
    if(p.paid<plan.paymentIds.length)await processPayment(plan,p.paid);else await move(plan,'payments','records');
   }else if(p.phase==='records'){
    if(p.records===0)for(const key of plan.accountIds)await certifyAccount(plan,key);
    if(p.records<plan.receipt.changed.length)await stage(plan,'records',p.records);else await move(plan,'records','groups-final');
   }else if(p.phase==='groups-final'){
    // The phase name distinguishes preparing groups from publishing their slots.
    if(p.groups<plan.groupIds.length)await stage({...plan,_groupPhase:true},'groups',p.groups);else await move(plan,'groups-final','balances');
   }else if(p.phase==='balances'){
    if(p.balances<plan.balanceIds.length)await stage(plan,'balances',p.balances);else await move(plan,'balances','ready');
   }else if(p.phase==='ready'){
    await transaction(async tx=>{
     const logRef=path('history',id),log=await tx.get(logRef);if(log.exists())return;
     const meta=(await tx.get(path('meta','state'))).data(),head=(await tx.get(path('financeHeads',id))).data();
     if(meta.version!==plan.sourceVersion||meta.pendingId!==id)throw Error('El guardado pendiente cambió. Actualiza el panel.');
     tx.set(path('meta','state'),head);tx.set(logRef,plan.receipt);
    });return plan.receipt;
   }else if(p.phase==='committed')return plan.receipt;
   else throw Error('La operación pendiente se está revirtiendo.');
  }
 }
 async function persist(before,after,receipt,options){
  const existing=await read('history',receipt.id);if(existing){
   if(existing.intent!==receipt.intent||existing.actor.uid!==uid)throw Error('Ese identificador pertenece a otra intención.');return {...existing,replayed:true};
  }
  const plan=await begin(before,after,receipt,options);return finish(plan.receipt.id);
 }
 async function cancel(id){
  const plan=await read('financeOperations',id);if(!plan)throw Error('No se encontró el guardado pendiente.');
  if(await read('history',id))throw Error('La operación ya se confirmó. Conserva su historial y registra el ajuste correspondiente.');
  await transaction(async tx=>{const ref=progressPath(id),p=(await tx.get(ref)).data();if(!['aborting','aborted'].includes(p.phase))tx.set(ref,{...p,phase:'aborting'});});
  while(true){
   const done=await transaction(async tx=>{
    const progressRef=progressPath(id),p=(await tx.get(progressRef)).data();
    if(p.phase==='aborted')return true;
    const kind=p.balances?'balances':p.groups?'groups':p.records?'records':'';
    if(!kind){tx.set(progressRef,{...p,phase:'aborted'});return false;}
    const keys=kind==='records'?plan.receipt.changed:kind==='groups'?plan.groupIds:plan.balanceIds;
    const collection=kind==='records'?'records':kind==='groups'?'financeGroups':'paymentBalances';
    const key=keys[p[kind]-1],ref=path(collection,key),raw=(await tx.get(ref)).data();
    if(raw.previous==null)tx.delete(ref);else tx.set(ref,financialSlot(raw.previous,null,plan.sourceVersion,id,kind==='records'));
    tx.set(progressRef,{...p,[kind]:p[kind]-1});return false;
   });if(done)break;
  }
  await transaction(async tx=>{const ref=path('meta','state'),h=(await tx.get(ref)).data();if(h.pendingId===id)tx.set(ref,{...h,pendingId:''});});
 }
 async function migrate(state){
  const head=await read('meta','state');if(head?.financialContract===2)return state;
  if(!Object.keys(state.records).length)return state;
  const seal=await read('migration','checkpoint');
  if(!seal||!Array.isArray(seal.recordIds)||seal.sourceVersion!==state.version||!equal([...seal.recordIds].sort(),Object.keys(state.records).sort()))throw Error('La migración necesita un inventario administrativo verificado antes de escribir.');
  const id=crypto.randomUUID(),changed=Object.keys(state.records),after={...structuredClone(state),version:state.version+1};
  const receipt={id,at:new Date().toISOString(),action:'financial-migrate',target:'',changed,before:state.records,after:state.records,actor:{uid,email:''},version:after.version,intent:seal.digest,result:null};
  await persist(state,after,receipt,{migration:true});return after;
 }
 return {read,begin,finish,persist,migrate,cancel};
}

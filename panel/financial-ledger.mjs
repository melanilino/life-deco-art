// Proyección y validación de migración. No escribe, no migra y no envía datos.
// Cada deuda conserva su grupo: el crédito de pedido se referencia, no se copia.
import {totals, cents, safeMoney, paid, balance} from './domain.mjs';

const targetKinds=new Set(['orders','invoices','purchases','expenses']);
const numberKinds=['quotes','orders','invoices','purchases'];
const day=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)
 && Number.isFinite(Date.parse(value+'T12:00:00Z'))&&new Date(value+'T12:00:00Z').toISOString().slice(0,10)===value;
const sum=(a,b)=>safeMoney(a+b);
export class FinancialMigrationError extends Error{
 constructor(issues){super('La proyección financiera requiere revisión; no se modificó ningún registro.');this.name='FinancialMigrationError';this.issues=issues;}
}

/** Keeps only IDs and financial amounts, never customer names or contact data. */
export function buildFinancialLedger(state){
 const issues=[],groups={},links={},paymentBalances={},legacyExpenses=[];
 const fail=(code,recordId,relatedId='')=>issues.push({code,recordId,relatedId});
 if(!state||!state.records||Array.isArray(state.records)||typeof state.records!=='object')throw new FinancialMigrationError([{code:'records-invalid',recordId:''}]);
 const records=state.records,rows=Object.values(records);
 if(!Number.isSafeInteger(state.version)||state.version<0)fail('version-invalid','');
 for(const key of numberKinds)if(!Number.isSafeInteger(state.counters?.[key])||state.counters[key]<0)fail('counter-invalid',key);
 for(const [id,r]of Object.entries(records)){
  if(!r||typeof r!=='object'||r.id!==id){fail('record-id-mismatch',id);continue;}
  if(!targetKinds.has(r.kind))continue;
  try{
   const components=['orders','invoices'].includes(r.kind)?totals(r):null;
   const totalCents=r.kind==='purchases'?cents(r.total):r.kind==='expenses'?cents(r.amount):components.total;
   const direction=['orders','invoices'].includes(r.kind)||r.direction==='income'?'income':'expense';
   groups[id]={schema:2,targetId:id,kind:r.kind,direction,totalCents,components,paidCents:0,refundedCents:0,linkedOrderId:'',currentInvoiceId:'',lastPaymentDate:''};
   links[id]={schema:2,groupId:id};
   if(r.kind==='expenses'&&r.recordType!=='finance-entry')legacyExpenses.push(id);
  }catch{fail('document-total-invalid',id);}
 }
 for(const r of rows.filter(r=>r?.kind==='invoices'&&r.advanceOrderId)){
  const order=records[r.advanceOrderId];
  if(!groups[r.id]||!order||order.kind!=='orders'||!groups[order.id]||r.clientId!==order.clientId){fail('advance-link-invalid',r.id,r.advanceOrderId);continue;}
  groups[r.id].linkedOrderId=order.id;
  if(!['borrador','anulada'].includes(r.status)){
   if(groups[order.id].currentInvoiceId)fail('advance-used-by-two-invoices',r.id,groups[order.id].currentInvoiceId);
   else groups[order.id].currentInvoiceId=r.id;
  }
 }
 const payments=rows.filter(r=>r?.kind==='payments');
 for(const p of payments){
  if(p.deleted){fail('payment-deleted',p.id);continue;}
  const g=groups[p.target],target=records[p.target];
  if(!g){fail('payment-target-invalid',p.id,p.target);continue;}
  if(target.kind==='expenses'&&target.recordType!=='finance-entry')fail('legacy-expense-has-payment',p.id,p.target);
  if(!['payment','refund'].includes(p.type))fail('payment-type-invalid',p.id);
  if(!Number.isSafeInteger(p.amount)||p.amount<=0){fail('payment-amount-invalid',p.id);continue;}
  if(!day(p.date))fail('payment-date-invalid',p.id);
  if(p.direction!==g.direction)fail('payment-direction-invalid',p.id,p.target);
  try{
   if(p.type==='payment'){
    if(p.originalId)fail('payment-has-origin',p.id,p.originalId);
    g.paidCents=sum(g.paidCents,p.amount);
    if(p.date>g.lastPaymentDate)g.lastPaymentDate=p.date;
    paymentBalances[p.id]={schema:2,paymentId:p.id,groupId:g.targetId,amountCents:p.amount,refundedCents:0};
   }else if(p.type==='refund')g.refundedCents=sum(g.refundedCents,p.amount);
  }catch{fail('payment-sum-overflow',p.id,p.target);}
 }
 for(const p of payments.filter(p=>p.type==='refund'&&!p.deleted)){
  const original=records[p.originalId],pb=paymentBalances[p.originalId];
  if(!original||original.kind!=='payments'||original.type!=='payment'||original.deleted||original.target!==p.target||!pb){fail('refund-origin-invalid',p.id,p.originalId);continue;}
  if(!String(p.reason||'').trim())fail('refund-reason-missing',p.id);
  if(p.date<original.date)fail('refund-before-payment',p.id,p.originalId);
  if(Number.isSafeInteger(p.amount)&&p.amount>0){
   try{pb.refundedCents=sum(pb.refundedCents,p.amount);}catch{fail('refund-sum-overflow',p.id,p.originalId);}
  }
 }
 for(const pb of Object.values(paymentBalances))if(pb.refundedCents>pb.amountCents)fail('refund-exceeds-original',pb.paymentId);
 for(const [id,g]of Object.entries(groups)){
  try{
   const net=safeMoney(g.paidCents-g.refundedCents);
   const order=g.linkedOrderId?groups[g.linkedOrderId]:null;
   g.effectivePaidCents=sum(net,order?safeMoney(order.paidCents-order.refundedCents):0);
   g.balanceCents=safeMoney(g.totalCents-g.effectivePaidCents);
   // A replacement draft retains the order advance while its provisional total
   // can still be edited below that credit. The domain rejects issuance, not
   // saving/recovering that unfinished draft. Preserve the negative preview.
   const provisionalAdvance=g.kind==='invoices'&&records[id].status==='borrador'&&g.linkedOrderId&&net===0;
   const historicalCredit=g.kind==='invoices'&&records[id].status==='anulada'&&g.linkedOrderId&&net<=g.totalCents;
   if(net<0||(g.balanceCents<0&&!provisionalAdvance&&!historicalCredit))fail('balance-inconsistent',id);
   if(g.effectivePaidCents!==paid(state,id)||g.balanceCents!==balance(state,records[id]))fail('reader-mismatch',id);
  }catch{fail('balance-overflow',id);}
 }
 const chargedExpenses=new Map();
 for(const account of rows.filter(r=>r?.kind==='accounts')){
  if(account.charges===undefined)continue;
  if(!Array.isArray(account.charges)){fail('subscription-charges-invalid',account.id);continue;}
  const periods=new Set();
  for(const charge of account.charges){
   if(!charge||!day(charge.period)||!day(charge.date)){fail('subscription-charge-date-invalid',account.id);continue;}
   if(periods.has(charge.period))fail('subscription-period-duplicated',account.id,charge.expenseId);
   periods.add(charge.period);
   const expense=records[charge.expenseId],g=groups[charge.expenseId];
   if(!expense||expense.kind!=='expenses'||expense.subscriptionId!==account.id||expense.subscriptionPeriod!==charge.period||!g){fail('subscription-expense-invalid',account.id,charge.expenseId);continue;}
   if(chargedExpenses.has(expense.id))fail('subscription-expense-duplicated',account.id,expense.id);
   chargedExpenses.set(expense.id,account.id);
   // Use the recorded DOP amount, never today's exchange rate or account currency.
   try{if(cents(charge.dopAmount)!==g.totalCents)fail('subscription-dop-mismatch',account.id,expense.id);}catch{fail('subscription-dop-invalid',account.id,expense.id);}
   if(!Number.isFinite(charge.amount)||charge.amount<=0||!Number.isFinite(charge.rate)||charge.rate<=0||typeof charge.currency!=='string')fail('subscription-source-invalid',account.id,expense.id);
  }
 }
 for(const expense of rows.filter(r=>r?.kind==='expenses'&&r.subscriptionId))if(chargedExpenses.get(expense.id)!==expense.subscriptionId)fail('subscription-charge-missing',expense.id,expense.subscriptionId);
 if(issues.length)throw new FinancialMigrationError(issues);
 return {schema:2,sourceVersion:state.version,counters:structuredClone(state.counters),groups,links,paymentBalances,legacyExpenses,recordCount:rows.length,paymentCount:payments.length};
}

/** Produces a reviewable plan. This is not evidence accepted by Security Rules. */
export function planFinancialTransition(before,after,{operationId,action}={}){
 if(typeof operationId!=='string'||!operationId||typeof action!=='string'||!action)throw Error('La intención financiera necesita ID y acción.');
 if(after.version!==before.version+1)throw Error('La versión financiera no es consecutiva.');
 const previous=buildFinancialLedger(before),next=buildFinancialLedger(after);
 for(const old of Object.values(before.records).filter(r=>r.kind==='payments')){
  if(JSON.stringify(after.records[old.id])!==JSON.stringify(old))throw new FinancialMigrationError([{code:'historical-payment-modified',recordId:old.id}]);
 }
 for(const kind of numberKinds)if(next.counters[kind]<previous.counters[kind])throw new FinancialMigrationError([{code:'counter-regressed',recordId:kind}]);
 const diff=key=>Object.entries(next[key]).filter(([id,value])=>JSON.stringify(previous[key][id])!==JSON.stringify(value)).map(([id,value])=>({id,before:previous[key][id]??null,after:value}));
 return {schema:2,operationId,action,sourceVersion:before.version,version:after.version,groups:diff('groups'),links:diff('links'),paymentBalances:diff('paymentBalances'),newPaymentIds:Object.values(after.records).filter(r=>r.kind==='payments'&&!before.records[r.id]).map(r=>r.id)};
}

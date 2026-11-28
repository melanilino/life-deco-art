import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyState,applyCommand,paid,cashflow,totals} from '../panel/domain.mjs';
import {buildFinancialLedger,planFinancialTransition,FinancialMigrationError} from '../panel/financial-ledger.mjs';

function fixture(){
 let state=emptyState(),index=0;
 const run=cmd=>{const result=applyCommand(state,cmd,{id:'ledger-'+(++index),at:'2026-11-27T12:00:00.000Z'});state=result.state;return result.result;};
 const client=run({action:'save',kind:'clients',data:{name:'Cliente ficticio'}});
 const order=run({action:'save',kind:'orders',data:{name:'Pedido ficticio',clientId:client,lines:[{description:'Pieza',quantity:2,price:100}]}});
 return {run,client,order,get state(){return state;}};
}
function invoice(f,data={}){return f.run({action:'save',kind:'invoices',data:{name:'Factura ficticia',clientId:f.client,orderId:f.order,lines:[{description:'Pieza',quantity:2,price:100}],...data}});}
const pay=(f,target,amount,more={})=>f.run({action:'payment',target,amount,date:'2026-11-27',method:'Efectivo',...more});
const code=(fn,expected)=>assert.throws(fn,error=>error instanceof FinancialMigrationError&&error.issues.some(i=>i.code===expected));

test('A01 proyección conserva anticipo único, caja y saldos sin modificar el origen',()=>{
 const f=fixture();pay(f,f.order,25);const id=invoice(f);f.run({action:'issue',id});pay(f,id,50);
 const before=JSON.stringify(f.state),ledger=buildFinancialLedger(f.state);
 assert.equal(ledger.groups[id].paidCents,5000);assert.equal(ledger.groups[id].effectivePaidCents,7500);
 assert.equal(ledger.groups[f.order].paidCents,2500);assert.equal(ledger.groups[f.order].currentInvoiceId,id);
 assert.equal(ledger.groups[id].balanceCents,12500);assert.equal(ledger.paymentCount,2);
 assert.equal(JSON.stringify(f.state),before);
});
test('A01 sustituir factura no transfiere sus pagos propios a la sustituta',()=>{
 const f=fixture(),advance=pay(f,f.order,25),old=invoice(f);f.run({action:'issue',id:old});pay(f,old,50);
 f.run({action:'status',id:old,status:'anulada',reason:'Sustitución ficticia'});
 const replacement=f.run({action:'replace',id:old});f.run({action:'issue',id:replacement});
 const ledger=buildFinancialLedger(f.state);
 assert.equal(ledger.groups[old].effectivePaidCents,7500);assert.equal(ledger.groups[replacement].effectivePaidCents,2500);
 assert.equal(ledger.groups[replacement].balanceCents,17500);assert.equal(ledger.groups[f.order].currentInvoiceId,replacement);
 pay(f,f.order,10,{type:'refund',originalId:advance,reason:'Devolución ficticia'});
 const refunded=buildFinancialLedger(f.state);
 assert.equal(refunded.groups[replacement].effectivePaidCents,1500);assert.equal(refunded.groups[old].effectivePaidCents,6500);
 assert.equal(refunded.paymentBalances[advance].refundedCents,1000);
});
test('A01 gastos heredados se identifican sin fabricar pagos ni duplicar caja',()=>{
 const f=fixture();const id=f.run({action:'save',kind:'expenses',data:{name:'Gasto heredado',amount:30,date:'2026-11-27'}});
 const before=structuredClone(f.state),cash=cashflow(before),ledger=buildFinancialLedger(f.state);
 assert.ok(ledger.legacyExpenses.includes(id));assert.equal(ledger.groups[id].paidCents,0);assert.equal(ledger.paymentCount,0);
 assert.deepEqual(cashflow(f.state),cash);assert.deepEqual(f.state,before);
});

test('A01 conserva el saldo provisional de una factura sustituta en borrador y el bloqueo de emisión',()=>{
 const f=fixture();pay(f,f.order,25);const old=invoice(f);f.run({action:'issue',id:old});
 f.run({action:'status',id:old,status:'anulada',reason:'Ensayo ficticio'});
 const draft=f.run({action:'replace',id:old});
 f.run({action:'save',kind:'invoices',id:draft,data:{lines:[{description:'Provisional',quantity:1,price:10}]}});
 const source=JSON.stringify(f.state),ledger=buildFinancialLedger(f.state);
 assert.equal(ledger.groups[draft].balanceCents,-1500);assert.equal(ledger.groups[draft].effectivePaidCents,2500);
 assert.throws(()=>f.run({action:'issue',id:draft}),/anticipo supera/);
 assert.equal(JSON.stringify(f.state),source);
 const corrupted=structuredClone(f.state);corrupted.records[draft].status='pendiente';
 code(()=>buildFinancialLedger(corrupted),'balance-inconsistent');
});
test('A01 cobro administrativo conserva moneda, tasa histórica y pago existente',()=>{
 const f=fixture();const account=f.run({action:'admin-subscription',data:{name:'Plataforma ficticia',cost:10,currency:'USD',frequency:'mensual',renewal:'2026-11-27',status:'activo'}});
 f.run({action:'admin-charge',id:account,data:{mode:'new',period:'2026-11-27',date:'2026-11-27',amount:10,rate:60,rateDate:'2026-11-27',method:'Tarjeta'}});
 const source=structuredClone(f.state),ledger=buildFinancialLedger(f.state),expense=Object.values(f.state.records).find(r=>r.subscriptionId===account);
 assert.equal(ledger.groups[expense.id].totalCents,60000);assert.equal(ledger.groups[expense.id].effectivePaidCents,60000);
 assert.deepEqual(f.state,source);assert.equal(f.state.records[account].charges[0].currency,'USD');
});
test('A01 compara compra recibida, gasto independiente y reembolsos parciales',()=>{
 const f=fixture(),material=f.run({action:'save',kind:'materials',data:{name:'Material',packageUnits:10,packageCost:100,track:true}});
 const purchase=f.run({action:'save',kind:'purchases',data:{name:'Compra',materialId:material,quantity:2,total:200,date:'2026-11-27'}});
 f.run({action:'purchase',id:purchase});const original=pay(f,purchase,100);pay(f,purchase,25,{type:'refund',originalId:original,reason:'Motivo'});
 const entry=f.run({action:'finance-entry',data:{name:'Ingreso',category:'Prueba',amount:10,direction:'income',date:'2026-11-27',method:'Efectivo'}});
 const ledger=buildFinancialLedger(f.state);assert.equal(ledger.groups[purchase].direction,'expense');assert.equal(ledger.groups[purchase].balanceCents,12500);
 assert.equal(ledger.groups[entry].direction,'income');assert.equal(ledger.groups[entry].balanceCents,0);
});
test('A01 detecta destinos y reembolsos corruptos sin incluir datos personales en errores',()=>{
 const f=fixture(),p=pay(f,f.order,25),bad=structuredClone(f.state);bad.records[p].target=f.client;
 code(()=>buildFinancialLedger(bad),'payment-target-invalid');
 bad.records[p].target=f.order;bad.records[p].direction='expense';code(()=>buildFinancialLedger(bad),'payment-direction-invalid');
 bad.records[p].direction='income';bad.records[p].amount=.5;code(()=>buildFinancialLedger(bad),'payment-amount-invalid');
 bad.records[p].amount=2500;bad.records.refund={...bad.records[p],id:'refund',type:'refund',originalId:p,amount:3000,reason:'Motivo'};
 code(()=>buildFinancialLedger(bad),'refund-exceeds-original');
 bad.records.refund.amount=1000;bad.records.refund.date='2026-02-30';code(()=>buildFinancialLedger(bad),'payment-date-invalid');
 assert.throws(()=>buildFinancialLedger(bad),e=>!JSON.stringify(e.issues).includes('Cliente ficticio'));
});
test('A01 bloquea una asociación de anticipo duplicada y discrepancias administrativas',()=>{
 const f=fixture(),id=invoice(f);f.run({action:'issue',id});const bad=structuredClone(f.state);
 bad.records.other={...bad.records[id],id:'other'};code(()=>buildFinancialLedger(bad),'advance-used-by-two-invoices');
 const a=structuredClone(f.state);a.records.account={id:'account',kind:'accounts',charges:[{period:'2026-11-27',date:'2026-11-27',expenseId:'missing',amount:10,currency:'USD',rate:60,dopAmount:600}]};
 code(()=>buildFinancialLedger(a),'subscription-expense-invalid');
});
test('A01 transición enumera deltas y rechaza modificar pagos o retroceder numeración',()=>{
 const f=fixture(),before=structuredClone(f.state);const p=pay(f,f.order,25);
 const plan=planFinancialTransition(before,f.state,{operationId:'intention',action:'payment'});
 assert.deepEqual(plan.newPaymentIds,[p]);assert.equal(plan.groups.find(g=>g.id===f.order).after.paidCents,2500);
 const tampered=structuredClone(f.state);tampered.version++;tampered.records[p].method='Otro';
 assert.throws(()=>planFinancialTransition(f.state,tampered,{operationId:'altered',action:'save'}),e=>e.issues?.some(i=>i.code==='historical-payment-modified'));
 const rollback=structuredClone(f.state);rollback.version++;rollback.counters.orders=0;
 code(()=>planFinancialTransition(f.state,rollback,{operationId:'rollback',action:'save'}),'counter-regressed');
});
test('A01 cálculo extenso y 400 registros mixtos mantienen cifras en el comparador puro',()=>{
 const state=emptyState();state.records.client={id:'client',kind:'clients',name:'Ficticio'};
 for(let i=0;i<100;i++){
  const id='i'+i,lines=Array.from({length:25},(_,j)=>({description:'Ficticio',quantity:.5+j,price:1.005+j}));
  const inv={id,kind:'invoices',name:'Ficticio',status:'pendiente',clientId:'client',lines,shipping:1.23,discountType:'percent',discount:7.25,taxPercent:18,advanceType:'percent',advance:30};
  state.records[id]=inv;state.records['p'+i]={id:'p'+i,kind:'payments',name:'Pago',type:'payment',target:id,direction:'income',date:'2026-11-27',amount:Math.min(100,totals(inv).total)};
 }
 for(let i=0;i<199;i++)state.records['r'+i]={id:'r'+i,kind:'resources',name:'Ficticio'};
 const original=JSON.stringify(state),ledger=buildFinancialLedger(state);
 assert.equal(ledger.recordCount,400);assert.equal(ledger.paymentCount,100);
 for(let i=0;i<100;i++)assert.equal(ledger.groups['i'+i].effectivePaidCents,paid(state,'i'+i));
 assert.equal(JSON.stringify(state),original);
 // This pure comparison is NOT the still-required emulator test of atomic publication.
});

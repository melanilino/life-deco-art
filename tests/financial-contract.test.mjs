import test from 'node:test';
import assert from 'node:assert/strict';
import {applyCommand,paid,balance} from '../panel/domain.mjs';
import {financialPlan,financialSlot,committedValue} from '../panel/financial-contract.mjs';
import {buildFinancialLedger} from '../panel/financial-ledger.mjs';
import {mixedFinancialState} from './fixtures/financial-state.mjs';

test('A01 un reembolso de anticipo no reescribe mil facturas históricas',()=>{
 const {state:before,ids}=mixedFinancialState(40),old=before.records[ids.old];
 for(let i=0;i<1000;i++){const id='historical-'+i;before.records[id]={...structuredClone(old),id,number:'FAC-'+String(i+100).padStart(4,'0')};}
 before.counters.invoices=1100;
 const changed=applyCommand(before,{action:'payment',target:ids.order,type:'refund',originalId:ids.advance,amount:5,date:'2026-11-27',reason:'Ficticio'},{id:'refund',at:'2026-11-27T12:00:00Z'});
 const plan=financialPlan(before,changed.state,changed.history);
 assert.deepEqual(plan.groupIds,[ids.order]);assert.deepEqual(plan.balanceIds,[ids.advance]);
 assert.equal(paid(changed.state,'historical-999'),1000);assert.equal(balance(changed.state,changed.state.records['historical-999']),19000);
});
test('A01 lectores muestran la versión confirmada y preservan también los campos de recursos heredados',()=>{
 const before={id:'resource',kind:'resources',name:'Anterior'},after={...before,name:'Pendiente'};
 const slot=financialSlot(after,before,2,'operation',true);
 assert.deepEqual(committedValue(slot,1),before);assert.deepEqual(committedValue(slot,2),after);
 assert.equal(committedValue(financialSlot(after,null,2,'operation',true),1),null);
 const legacy={...before,_financialSlot:2,value:'Campo preparado por la propietaria'};
 assert.deepEqual(committedValue(legacy,2),legacy);
});
test('A01 conserva la atribución histórica cuando se vuelve a cobrar un pedido tras anular sus facturas',()=>{
 const {state,ids}=mixedFinancialState(40);
 const cancelled=applyCommand(state,{action:'status',id:ids.replacement,status:'anulada',reason:'Ficticio'},{id:'annul',at:'2026-11-27T12:00:00Z'});
 const collected=applyCommand(cancelled.state,{action:'payment',target:ids.order,amount:185,date:'2026-11-27',method:'Efectivo'},{id:'later-advance',at:'2026-11-27T12:00:00Z'});
 const ledger=buildFinancialLedger(collected.state);
 assert.equal(ledger.groups[ids.order].balanceCents,0);assert.equal(ledger.groups[ids.old].balanceCents,-5000);
 assert.equal(ledger.groups[ids.old].effectivePaidCents,paid(collected.state,ids.old));
});

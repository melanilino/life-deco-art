import {emptyState,applyCommand} from '../../panel/domain.mjs';

// Synthetic only: no imports of Firebase, services, credentials or user exports.
export function mixedFinancialState(count=400){
 let state=emptyState(),index=0;
 const run=cmd=>{const out=applyCommand(state,cmd,{id:`a01-fixture-${++index}`,at:'2026-11-27T12:00:00.000Z'});state=out.state;return out.result;};
 const client=run({action:'save',kind:'clients',data:{name:'Cliente ficticio'}});
 const lines=[{description:'Concepto ficticio',quantity:2,price:100}];
 const order=run({action:'save',kind:'orders',data:{name:'Pedido ficticio',clientId:client,lines}});
 const payment=(target,amount,extra={})=>run({action:'payment',target,amount,date:'2026-11-27',method:'Efectivo',...extra});
 const advance=payment(order,25);
 const old=run({action:'save',kind:'invoices',data:{name:'Factura ficticia',clientId:client,orderId:order,lines}});
 run({action:'issue',id:old});const ownPayment=payment(old,50);
 run({action:'status',id:old,status:'anulada',reason:'Ensayo ficticio'});
 const replacement=run({action:'replace',id:old});run({action:'issue',id:replacement});
 payment(order,10,{type:'refund',originalId:advance,reason:'Ensayo ficticio'});
 const material=run({action:'save',kind:'materials',data:{name:'Material ficticio',packageUnits:10,packageCost:100,track:true}});
 const purchase=run({action:'save',kind:'purchases',data:{name:'Compra ficticia',materialId:material,quantity:2,total:200,date:'2026-11-27'}});
 run({action:'purchase',id:purchase});const purchasePayment=payment(purchase,100);
 payment(purchase,25,{type:'refund',originalId:purchasePayment,reason:'Ensayo ficticio'});
 const entry=run({action:'finance-entry',data:{name:'Ingreso ficticio',category:'Prueba',amount:10,direction:'income',date:'2026-11-27',method:'Efectivo'}});
 const legacy=run({action:'save',kind:'expenses',data:{name:'Gasto heredado ficticio',amount:30,date:'2026-11-27'}});
 const account=run({action:'admin-subscription',data:{name:'Plataforma ficticia',cost:10,currency:'USD',frequency:'mensual',renewal:'2026-11-27',status:'activo'}});
 run({action:'admin-charge',id:account,data:{mode:'new',period:'2026-11-27',date:'2026-11-27',amount:10,rate:60,rateDate:'2026-11-27',method:'Tarjeta'}});
 // Keep a nontrivial calculation and numbering, without reaching the existing
 // receipt size ceiling and without making any new limit part of the app.
 const detailed=run({action:'save',kind:'invoices',data:{name:'Factura extensa ficticia',clientId:client,lines:Array.from({length:35},(_,i)=>({description:'Concepto ficticio',quantity:.5+i,price:1.005+i})),discount:7.25,discountType:'percent',taxPercent:18,shipping:1.23}});
 run({action:'issue',id:detailed});payment(detailed,10);
 const resource=run({action:'save',kind:'resources',data:{name:'Adjunto ficticio'}});
 run({action:'attach',id:replacement,resourceId:resource});
 while(Object.keys(state.records).length<count)run({action:'save',kind:'resources',data:{name:'Recurso ficticio'}});
 if(Object.keys(state.records).length!==count)throw Error('El fixture excede el tamaño solicitado.');
 return {state,ids:{client,order,advance,old,replacement,ownPayment,material,purchase,entry,legacy,account,detailed,resource}};
}

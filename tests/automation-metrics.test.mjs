import test from 'node:test';import assert from 'node:assert/strict';import {collectFlowMetrics,collectFlowList,collectSubscriberSummary} from '../panel/automation-metrics.mjs';
const stats=(sent,next='')=>({sent,opens:0,pending:0,review:0,next});
test('A13 interfaz acumula métricas paginadas y admite respuesta antigua sin cursor',async()=>{
 const pages=[];const result=await collectFlowMetrics(async(_action,_body,_method,query)=>{pages.push(query);return stats(query.page?1:100,query.page?'':'next');},'flow');
 assert.equal(result.sent,101);assert.deepEqual(pages,[{id:'flow',paged:'1'},{id:'flow',paged:'1',page:'next'}]);
 assert.equal((await collectFlowMetrics(async()=>({sent:2,opens:1,pending:0,review:0,codeUses:null}),'flow')).sent,2);
});
test('A13 no presenta métricas parciales si falla una página o se repite el cursor',async()=>{
 let count=0;await assert.rejects(collectFlowMetrics(async()=>{if(++count===2)throw Error('fixture-failure');return stats(100,'next');},'flow'),/fixture-failure/);
 await assert.rejects(collectFlowMetrics(async()=>stats(1,'repeat'),'flow'),/no avanzaron/);
 await assert.rejects(collectFlowMetrics(async()=>stats(-1),'flow'),/completar/);
});
test('A13 cambio de automatización descarta una respuesta pendiente',async()=>{
 assert.equal(await collectFlowMetrics(async()=>stats(1,'next'),'flow',()=>false),null);
});

test('A13 listado reúne páginas sin cambiar diseño ni aceptar resultados parciales',async()=>{
 const rows=await collectFlowList(async(_action,_body,page)=>({rows:[{id:page?'second':'first'}],next:page?'':'next',mailReady:true}));
 assert.deepEqual(rows.rows.map(row=>row.id),['first','second']);assert.equal(rows.mailReady,true);
 await assert.rejects(collectFlowList(async()=>({rows:[{id:'repeat'}],next:'again'})),/cambió|avanzaron/);
 await assert.rejects(collectFlowList(async(_action,_body,page)=>{if(page)throw Error('falló página');return {rows:[{id:'first'}],next:'next'};}),/falló página/);
});

test('A13 resumen reúne páginas completas y rechaza conteos inválidos',async()=>{
 const result=await collectSubscriberSummary(async(_action,_body,page)=>({total:page?1:100,active:page?1:100,cancelled:0,newThisMonth:0,next:page?'':'next'}));
 assert.equal(result.total,101);assert.equal(result.active,101);
 await assert.rejects(collectSubscriberSummary(async()=>({total:-1})),/completar/);
});

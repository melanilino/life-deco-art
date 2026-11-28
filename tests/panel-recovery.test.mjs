import test from 'node:test';import assert from 'node:assert/strict';import {emptyState} from '../panel/domain.mjs';import {planRecovery} from '../panel/recovery.mjs';
import {mixedFinancialState} from './fixtures/financial-state.mjs';
const owner='test-owner',backup=records=>({format:'life-deco-art-panel',schema:1,owner,state:{...emptyState(),records},files:[]});

test('A01 recuperación mixta preserva 400 registros y rechaza incoherencias financieras antes de escribir',()=>{
 const {state,ids}=mixedFinancialState(),copy={format:'life-deco-art-panel',schema:1,owner,state,files:[]},source=JSON.stringify(copy);
 const plan=planRecovery(emptyState(),copy,owner);assert.equal(plan.records.length,400);assert.equal(JSON.stringify(copy),source);
 for(const corrupt of [
  s=>{s.records[ids.advance].target=ids.client;},
  s=>{s.records[ids.advance].direction='expense';},
  s=>{s.records[ids.advance].amount=1;},
  s=>{s.records[ids.account].charges[0].dopAmount=1;},
  s=>{s.records[ids.replacement].clientId=ids.resource;},
 ]){
  const invalid=structuredClone(copy);corrupt(invalid.state);
  assert.throws(()=>planRecovery(emptyState(),invalid,owner),error=>error.name==='FinancialMigrationError');
 }
});
test('restaurar solo faltantes conserva registros actuales',()=>{const s=emptyState();s.records.a={id:'a',kind:'clients',name:'Actual'};const p=planRecovery(s,backup({a:{id:'a',kind:'clients',name:'Anterior'},b:{id:'b',kind:'clients',name:'Recuperable'}}),owner);assert.equal(p.records.length,1);assert.equal(p.records[0].id,'b');assert.equal(s.records.a.name,'Actual');});
test('rechaza copia de otro usuario, campos corruptos y enlaces remotos de adjuntos',()=>{assert.throws(()=>planRecovery(emptyState(),backup({}),'other'),/válida/);assert.throws(()=>planRecovery(emptyState(),backup({a:{id:'a',kind:'payments',amount:'<script>',type:'payment',direction:'income'}}),owner),/pago/);const b=backup({r:{id:'r',kind:'resources',name:'R',path:`panel-private/${owner}/file`}});b.files=[{resourceId:'r',path:`panel-private/${owner}/file`,data:'https://example.invalid/file'}];assert.throws(()=>planRecovery(emptyState(),b,owner),/adjunto/);});
test('recuperación mantiene secuencias por encima de los documentos',()=>{const b=backup({c:{id:'c',kind:'clients',name:'Prueba'},q:{id:'q',kind:'quotes',name:'Q',clientId:'c',number:'COT-0042',lines:[{description:'Concepto',quantity:1,price:2}]}});assert.equal(planRecovery(emptyState(),b,owner).counters.quotes,42);});
test('rechaza relaciones incompletas',()=>{const b=backup({p:{id:'p',kind:'payments',name:'Pago',amount:100,type:'payment',direction:'income',target:'inexistente'}});assert.throws(()=>planRecovery(emptyState(),b,owner),/referencias/);});

test('rechaza una recuperación cuyo historial excedería el tamaño seguro',()=>{
 const records=Object.fromEntries(Array.from({length:4},(_,i)=>['c'+i,{id:'c'+i,kind:'clients',name:'Prueba',notes:'x'.repeat(300000)}]));
 assert.throws(()=>planRecovery(emptyState(),backup(records),owner),/tamaño de su historial/);
});

test('400 registros pequeños siguen admitidos sin dividir la recuperación',()=>{
 const records=Object.fromEntries(Array.from({length:400},(_,i)=>['c'+i,{id:'c'+i,kind:'clients',name:'Prueba'}]));
 assert.equal(planRecovery(emptyState(),backup(records),owner).records.length,400);
});

test('recuperación admite las cuatro tipografías válidas y sigue rechazando contenido HTML',()=>{
 const path=`panel-private/${owner}/font`,record={id:'r',kind:'resources',name:'Tipografía',path};
 for(const type of ['font/woff','font/woff2','font/otf','font/ttf']){
  const b=backup({r:record});b.files=[{resourceId:'r',path,fileName:'prueba',data:`data:${type};base64,AA==`}];
  assert.equal(planRecovery(emptyState(),b,owner).files.length,1);
 }
 const b=backup({r:record});b.files=[{resourceId:'r',path,data:'data:text/html;base64,AA=='}];
 assert.throws(()=>planRecovery(emptyState(),b,owner),/adjunto/);
});

test('un adjunto en el límite rechazado por Storage se detecta al planear toda la copia',()=>{
 const path=`panel-private/${owner}/large`,b=backup({r:{id:'r',kind:'resources',name:'Adjunto',path}});
 b.files=[{resourceId:'r',path,fileName:'prueba.png',data:'data:image/png;base64,'+'A'.repeat(15*1024*1024/3*4)}];
 assert.throws(()=>planRecovery(emptyState(),b,owner),/menos de 15 MB/);
});

test('los adjuntos deben existir como recursos en la copia o en el panel',()=>{
 const c={id:'c',kind:'content',name:'Pieza ficticia',resourceIds:['r']};
 assert.throws(()=>planRecovery(emptyState(),backup({c}),owner),/adjuntos inexistentes/);
 assert.throws(()=>planRecovery(emptyState(),backup({c,r:{id:'r',kind:'clients',name:'Cliente'}}),owner),/adjuntos inexistentes/);
 const r={id:'r',kind:'resources',name:'Adjunto'};
 assert.equal(planRecovery(emptyState(),backup({c,r}),owner).records.length,2);
 const current=emptyState();
 current.records.r=r;
 assert.deepEqual(planRecovery(current,backup({c}),owner).records.map(record=>record.id),['c']);
});

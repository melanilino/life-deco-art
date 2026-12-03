import test from 'node:test';
import assert from 'node:assert/strict';
import {publicProjection,mergeContent,publicationStore,projectFirestoreFields} from '../cms-publication.mjs';
test('la proyección no contiene texto de borradores ni archivos anidados',()=>{
  const source={title:'Página',blog:[{id:'b1',status:'Borrador',content:'PRIVADO',imageUrl:'PRIVADO'},{id:'b2',status:'Publicado',content:'Público'}],nested:{resource:{id:'g1',status:'Archivado',description:'PRIVADO'}}};
  const result=publicProjection(source);
  assert.doesNotMatch(JSON.stringify(result),/PRIVADO/);
  assert.deepEqual(result.blog[0],{id:'b1',status:'Borrador'});
  assert.equal(result.blog[1].content,'Público');assert.equal(source.blog[0].content,'PRIVADO');
});
test('la migración REST retiene tipos y excluye contenido de borradores anidados',()=>{
  const fields={date:{timestampValue:'2026-12-02T00:00:00Z'},count:{integerValue:'3'},blog:{arrayValue:{values:[{mapValue:{fields:{id:{stringValue:'b1'},status:{stringValue:'Borrador'},content:{stringValue:'PRIVADO'}}}}]}}};
  const result=projectFirestoreFields(fields);assert.deepEqual(result.date,fields.date);assert.deepEqual(result.count,fields.count);
  assert.doesNotMatch(JSON.stringify(result),/PRIVADO/);assert.ok(result.blog.arrayValue.values[0].mapValue.fields.id);
});
test('los registros heredados y placeholders sin estado se conservan',()=>{
  const source={products:[{id:'p1',name:'Preparado',imageUrl:''}],faqs:[{q:'Pregunta',a:'Respuesta'}]};
  assert.deepEqual(publicProjection(source),source);
});
test('una edición parcial conserva mapas previos y sustituye listas',()=>{
  assert.deepEqual(mergeContent({settings:{a:1,b:2},list:[1,2]},{settings:{a:3},list:[]}),{settings:{a:3,b:2},list:[]});
});
test('si falla la confirmación no queda una publicación parcial',async()=>{
  const writes=[];
  const store=publicationStore({}, {doc:(_, ...path)=>path.join('/'),serverTimestamp:()=>0,
    runTransaction:async(_,callback)=>{await callback({get:async()=>({exists:()=>false}),set:(...args)=>writes.push(args)});throw Error('Falló el commit');}});
  await assert.rejects(store.page('inicio',{title:'Publicado'}),/Falló/);
  assert.equal(writes.length,2);assert.equal(writes[0][0],'content/inicio');assert.equal(writes[1][0],'publicContent/inicio');
});

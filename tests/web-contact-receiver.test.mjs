import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../integraciones/contacto/Code.gs',import.meta.url),'utf8');
const valid={name:'Fixture local',email:'fixture@example.invalid',type:'Otro',message:'No es un mensaje real.'};
function receiver({quota=100,locked=true,failMail=false}={}){
 const cache=new Map(),props=new Map(),sent=[];let released=0,time=Date.UTC(2026,11,3,15);
 class Clock extends Date{constructor(...args){super(...(args.length?args:[time]));}static now(){return time;}}
 const ctx={Date:Clock,ContentService:{MimeType:{JSON:'json'},createTextOutput(text){return {setMimeType(){return JSON.parse(text);}};}},
  Utilities:{DigestAlgorithm:{SHA_256:'sha256'},computeDigest:(_,value)=>[...createHash('sha256').update(value).digest()],formatDate:d=>new Date(d.getTime()-4*3600000).toISOString().slice(0,10)},
  LockService:{getScriptLock:()=>({tryLock:()=>locked,releaseLock(){released++;}})},
  CacheService:{getScriptCache:()=>({get:key=>{const v=cache.get(key);return v&&v.expire>time?v.value:null;},put(key,value,seconds){cache.set(key,{value,expire:time+seconds*1000});}})},
  PropertiesService:{getScriptProperties:()=>({getProperty:key=>props.get(key)||null,setProperty:(key,value)=>props.set(key,value)})},
  MailApp:{getRemainingDailyQuota:()=>quota,sendEmail(...args){if(failMail)throw Error('fixture failure');sent.push(args);}}};
 vm.runInNewContext(source,ctx);
 return {post:(body=valid)=>ctx.doPost({postData:{contents:typeof body==='string'?body:JSON.stringify(body)}}),sent,props,cache,advance:ms=>{time+=ms;},released:()=>released};
}
test('receptor conserva destinatario, asunto y replyTo; no acepta destinatarios del visitante',()=>{
 const r=receiver();assert.equal(r.post({...valid,to:'other@example.invalid'}).result,'success');
 assert.equal(r.sent.length,1);assert.equal(r.sent[0][0],'hola@lifedecoart.com');assert.equal(r.sent[0][1],'Nuevo mensaje de contacto — Life Deco Art');assert.equal(r.sent[0][3].replyTo,valid.email);assert.equal(r.released(),1);
});
test('receptor rechaza entradas inválidas sin enviar y sin guardar datos personales',()=>{
 const r=receiver();for(const body of ['{','x'.repeat(65537),null,[],{...valid,email:'a\r\nb@example.invalid'},{...valid,message:''},{...valid,name:12},{...valid,message:'x'.repeat(10001)}])assert.equal(r.post(body).result,'error');
 assert.equal(r.sent.length,0);assert.equal(r.props.size,0);
});
test('repetir el mismo mensaje tiene acuse de éxito y un único envío durante cinco minutos',()=>{
 const r=receiver();r.post();assert.equal(r.post().duplicate,true);assert.equal(r.sent.length,1);r.advance(300001);assert.equal(r.post().result,'success');assert.equal(r.sent.length,2);
});
test('límite de correo por hora se mantiene aunque expire el contador de ráfaga',()=>{
 const r=receiver();for(let i=0;i<5;i++){assert.equal(r.post({...valid,message:'fixture '+i}).result,'success');r.advance(600001);}
 assert.equal(r.post({...valid,message:'sexta'}).reason,'rate');assert.equal(r.sent.length,5);r.advance(3600001);assert.equal(r.post({...valid,message:'ventana nueva'}).result,'success');
});
test('límite global de ráfaga no se elude cambiando de correo',()=>{
 const r=receiver();for(let i=0;i<10;i++)assert.equal(r.post({...valid,email:`fixture${i}@example.invalid`}).result,'success');
 assert.equal(r.post({...valid,email:'nueva@example.invalid'}).reason,'rate');assert.equal(r.sent.length,10);
});
test('límite diario persiste fuera de caché y se renueva al día siguiente',()=>{
 const r=receiver();for(let i=0;i<50;i++){assert.equal(r.post({...valid,email:`fixture${i}@example.invalid`}).result,'success');r.advance(600001);}
 r.cache.clear();assert.equal(r.post({...valid,email:'nueva@example.invalid'}).reason,'rate');assert.equal(r.sent.length,50);r.advance(86400000);assert.equal(r.post({...valid,email:'dia2@example.invalid'}).result,'success');
});
test('sin cupo de Gmail o sin bloqueo no se invoca el envío',()=>{
 const noQuota=receiver({quota:0});assert.equal(noQuota.post().reason,'rate');assert.equal(noQuota.sent.length,0);
 const busy=receiver({locked:false});assert.equal(busy.post().reason,'busy');assert.equal(busy.sent.length,0);assert.equal(busy.released(),0);
});
test('error de envío libera el bloqueo, no confirma éxito ni marca el mensaje como entregado',()=>{
 const r=receiver({failMail:true});assert.equal(r.post().reason,'delivery');assert.equal(r.post().duplicate,undefined);assert.equal(r.released(),2);assert.equal([...r.cache.keys()].some(k=>k.startsWith('contact-duplicate-')),false);
});

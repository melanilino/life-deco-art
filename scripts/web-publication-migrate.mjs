// Explicit one-time migration for the CMS project. Never touches Hub data.
import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {randomUUID} from 'node:crypto';
import {projectFirestoreFields} from '../cms-publication.mjs';
const project='lifedecoart-cms';
const base=`projects/${project}/databases/(default)/documents`;
const origin='https://firestore.googleapis.com/v1/';
const apply=process.argv.includes('--apply');
if(process.argv.some(arg=>arg.startsWith('--project')))throw Error('El proyecto está fijado al CMS.');
process.env.XDG_CONFIG_HOME=resolve('.tools/firebase-auth');
process.env.FIREBASE_CLI_DISABLE_UPDATE_CHECK='true';
let bearer;
if(apply){
  const require=createRequire(import.meta.url);
  const auth=require('../tests/firebase/node_modules/firebase-tools/lib/auth.js');
  const account=auth.getGlobalDefaultAccount();
  if(account?.user?.email!=='hola@lifedecoart.com')throw Error('Autoriza Firebase CLI con la cuenta empresarial verificada.');
  const tokens=await auth.getAccessToken(account.tokens.refresh_token,['https://www.googleapis.com/auth/cloud-platform','https://www.googleapis.com/auth/firebase']);
  bearer=tokens.access_token;
  if(!bearer)throw Error('No se obtuvo autorización de Google.');
}
async function request(path,options={}){
  const response=await fetch(origin+path,{...options,headers:{...(bearer?{Authorization:`Bearer ${bearer}`} : {}),...options.headers},signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw Error(`Firebase respondió ${response.status}; no se cambia la web ni se cierran reglas.`);
  return response.json();
}
async function list(path){
  const documents=[];let token='';const seen=new Set();
  do{
    const page=await request(`${base}/${path}?pageSize=300${token?`&pageToken=${encodeURIComponent(token)}`:''}`);
    documents.push(...(page.documents||[]));token=page.nextPageToken||'';
    if(token&&seen.has(token))throw Error('Paginación repetida');if(token)seen.add(token);
  }while(token);
  return documents;
}
const pages=await list('content');
const types=['categories','products','courses','workshops','resources','posts','essentials','communities','services'];
const groups=await Promise.all(types.map(async type=>({type,documents:await list(`cmsEntities/${type}/items`)})));
const sources=[...pages,...groups.flatMap(group=>group.documents)];
const projected=sources.map(document=>({name:document.name.replace('/documents/content/','/documents/publicContent/').replace('/documents/cmsEntities/','/documents/publicEntities/'),fields:projectFirestoreFields(document.fields||{})}));
const summary={project,pages:pages.length,entities:sources.length-pages.length,mode:apply?'apply':'plan'};
if(!pages.length)throw Error('No se encontró el contenido que hay que preservar.');
if(!apply){console.log(JSON.stringify(summary));process.exit(0);}
const uid=process.env.LDA_CMS_OWNER_UID;
if(!uid||!/^[A-Za-z0-9_-]{20,128}$/.test(uid))throw Error('Falta el UID de propietaria verificado en Authentication.');
const writes=sources.map(document=>({verify:document.name,currentDocument:{updateTime:document.updateTime}}));
projected.forEach(document=>writes.push({update:document,currentDocument:{exists:false}}));
// Refuse to overwrite an existing owner configuration; establish this allowlist once.
writes.push({update:{name:`${base}/cmsAccess/${uid}`,fields:{enabled:{booleanValue:true}}},currentDocument:{exists:false}});
const payload=JSON.stringify({writes});
if(Buffer.byteLength(payload)>8*1024*1024)throw Error('La migración necesita un plan por lotes antes de continuar.');
const directory=resolve('.tools/web-publication',randomUUID());await mkdir(directory,{recursive:true});
await writeFile(resolve(directory,'before.json'),JSON.stringify({project,sources,projected},null,2));
await request(`projects/${project}/databases/(default)/documents:commit`,{method:'POST',headers:{'Content-Type':'application/json'},body:payload});
console.log(JSON.stringify({...summary,createdPublicDocuments:projected.length,backup:'guardado dentro de .tools/web-publication'}));

const {randomUUID}=require('node:crypto');
const {mutationReceipt}=require('./audit.cjs');
const {indexFields,schema:querySchema}=require('./query-index.cjs');
const {importMarketingRecovery}=require('./recovery-import.cjs');
const project = 'lifedecoart-hub';
const root = `https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents`;
let cachedToken;

async function accessToken(identity) {
  const audience = process.env.MARKETING_FIREBASE_PROVIDER;
  if (typeof identity !== 'string' || !identity || !audience) throw new Error('Marketing storage is not configured');
  if (cachedToken?.identity === identity && cachedToken.audience === audience && cachedToken.expires > Date.now()) {
    return cachedToken.value;
  }
  const response = await fetch('https://sts.googleapis.com/v1/token', {
    method: 'POST',
    body: new URLSearchParams({
      audience,
      grant_type: 'urn:ietf:params:oauth:grant-type:token-exchange',
      requested_token_type: 'urn:ietf:params:oauth:token-type:access_token',
      subject_token_type: 'urn:ietf:params:oauth:token-type:jwt',
      subject_token: identity,
      scope: 'https://www.googleapis.com/auth/cloud-platform',
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error('Marketing storage authentication failed');
  const token = await response.json();
  if (!token.access_token) throw new Error('Marketing storage credentials missing');
  cachedToken = { audience, identity, value: token.access_token, expires: Date.now() + (token.expires_in - 60) * 1000 };
  return cachedToken.value;
}

async function request(identity, path, options = {}) {
  return fetch(root + path, {
    ...options,
    headers: { Authorization: `Bearer ${await accessToken(identity)}`, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(8000),
  });
}

async function read(identity, path) {
  const response = await request(identity, '/' + path);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error('Marketing storage read failed');
  const doc = await response.json();
  return { data: doc.fields.record ? JSON.parse(doc.fields.record.stringValue) : doc.fields,
    version: doc.updateTime, id: doc.name.split('/').at(-1) };
}

async function write(identity, path, data, version,receipt) {
  const name=`projects/${project}/databases/(default)/documents`;
  const response = await request(identity, ':commit', {
    method: 'POST',
    body: JSON.stringify({writes:[{update:{name:`${name}/${path}`,fields:{
      record: { stringValue: JSON.stringify(data) },
      ...(data.welcome ? { queueStatus: { stringValue: data.welcome.status } } : {}),
      ...indexFields(path,data),
    }},currentDocument:version?{updateTime:version}:{exists:false}},
    {update:{name:`${name}/marketingHistory/${receipt.id}`,fields:{record:{stringValue:JSON.stringify(receipt)}}},currentDocument:{exists:false}}]}),
  });
  if ([409, 412].includes(response.status)) return false;
  if (response.status === 400 && (await response.json()).error?.status === 'FAILED_PRECONDITION') return false;
  if (!response.ok) throw new Error('Marketing storage write failed');
  return true;
}

async function update(identity, path, change,context) {
  const id=randomUUID();
  for (let attempt = 0; attempt < 6; attempt++) {
    const doc = await read(identity, path);
    const next = change(doc?.data);
    if (!next) return next;
    const receipt=mutationReceipt(path,doc?.data,next,doc?.version,context,id);
    if (await write(identity, path, next, doc?.version,receipt)) return next;
  }
  throw new Error('Concurrent marketing updates');
}

async function list(identity, collection, pageToken = '', pageSize = 50) {
  const query = new URLSearchParams({ pageSize: String(pageSize) });
  if (pageToken) query.set('pageToken', pageToken);
  const response = await request(identity, `/${collection}?${query}`);
  if (!response.ok) throw new Error('Marketing storage list failed');
  const page = await response.json();
  return { rows: (page.documents || []).map(doc => ({
    data: JSON.parse(doc.fields.record.stringValue), id: doc.name.split('/').at(-1),
  })), next: page.nextPageToken || '' };
}

function decodeValue(value) {
  if ('stringValue' in value) return value.stringValue;
  if ('integerValue' in value) return Number(value.integerValue);
  if ('doubleValue' in value) return value.doubleValue;
  if ('booleanValue' in value) return value.booleanValue;
  if ('timestampValue' in value) return value.timestampValue;
  if ('nullValue' in value) return null;
  if ('arrayValue' in value) return (value.arrayValue.values || []).map(decodeValue);
  if ('mapValue' in value) return Object.fromEntries(Object.entries(value.mapValue.fields || {}).map(([key, field]) => [key, decodeValue(field)]));
  return null;
}

async function queryPage(identity,collection,field,value,cursor='',size=100){
 const allowed={marketingSequences:['sequenceStatus','automationKey','automationStatus','subscriberStatus','automationDue','sequenceClaim','needsSchedule','scanDue','testPending'],marketingSubscribers:['legacyWelcomeStatus','__name__'],marketingAutomations:['__name__']};
 if(!allowed[collection]?.includes(field)||!Number.isInteger(size)||size<1||size>100||typeof cursor!=='string'||cursor.length>2048)throw Error('Consulta de Marketing no válida.');
 const range=value&&typeof value==='object';
 const values=range?[value.min,value.max]:[value];
 if(values.some(v=>typeof v!=='string'||v.length>512))throw Error('Filtro de Marketing no válido.');
 const base=`projects/${project}/databases/(default)/documents/${collection}`;
 const query={from:[{collectionId:collection}],where:range?{compositeFilter:{op:'AND',filters:[{fieldFilter:{field:{fieldPath:field},op:'GREATER_THAN_OR_EQUAL',value:{stringValue:value.min}}},{fieldFilter:{field:{fieldPath:field},op:'LESS_THAN_OR_EQUAL',value:{stringValue:value.max}}}]}}:{fieldFilter:{field:{fieldPath:field},op:'EQUAL',value:{stringValue:value}}},
  orderBy:[...(range?[{field:{fieldPath:field},direction:'ASCENDING'}]:[]),{field:{fieldPath:'__name__'},direction:'ASCENDING'}],limit:size+1};
 if(field==='__name__'){if(range||value!=='')throw Error('Consulta de Marketing no válida.');delete query.where;}
 if(cursor){
  let last;try{last=JSON.parse(Buffer.from(cursor,'base64url'));}catch{throw Error('Página de Marketing no válida.');}
  if(!/^[\w-]{1,128}$/.test(last.id||'')||last.field!==field||last.collection!==collection||JSON.stringify(last.value)!==JSON.stringify(value)||range&&typeof last.sort!=='string')throw Error('Página de Marketing no válida.');
  query.startAt={values:[...(range?[{stringValue:last.sort}]:[]),{referenceValue:`${base}/${last.id}`}],before:false};
 }
 const response=await request(identity,':runQuery',{method:'POST',body:JSON.stringify({structuredQuery:query})});
 if(!response.ok)throw Error('No se pudo consultar la página de Marketing.');
 const docs=(await response.json()).flatMap(row=>row.document?[row.document]:[]),page=docs.slice(0,size);
 const last=page.at(-1),next=docs.length>size?Buffer.from(JSON.stringify({collection,field,value,id:last.name.split('/').at(-1),...(range?{sort:last.fields[field].stringValue}:{})})).toString('base64url'):'';
 return {rows:page.map(doc=>({id:doc.name.split('/').at(-1),data:JSON.parse(doc.fields.record.stringValue)})),next};
}

function nativeRecord(doc,version) {
  const raw=Object.fromEntries(Object.entries(doc.fields||{}).map(([key,value])=>[key,decodeValue(value)]));
  const value=raw._financialSlot===2&&!Object.hasOwn(raw,'id')?(raw.version<=version?raw.value:raw.previous):raw;
  return value?{...value,id:doc.name.split('/').at(-1)}:null;
}
async function nativeHead(identity,collection){
 const response=await request(identity,`/${collection.slice(0,collection.lastIndexOf('/'))}/meta/state`);
 if(response.status===404)return 0;
 if(!response.ok)throw Error('No se pudo comprobar la versión confirmada del Hub.');
 const version=decodeValue((await response.json()).fields?.version);
 if(!Number.isSafeInteger(version)||version<0)throw Error('Versión del Hub no válida.');return version;
}

async function nativeRead(identity,collection,id) {
  if(!/^panelData\/[\w-]{1,128}\/records$/.test(collection)||!/^[-\w]{1,128}$/.test(id))throw Error('Registro del Hub no válido.');
  const version=await nativeHead(identity,collection),response=await request(identity,`/${collection}/${id}`);
  if(response.status===404)return null;
  if(!response.ok)throw Error('No se pudo consultar el registro del Hub.');
  const record=nativeRecord(await response.json(),version);
  if(await nativeHead(identity,collection)!==version)throw Error('El Hub cambió durante la lectura. Repite el barrido.');
  return record;
}

// Solo índices simples ya existentes (kind o clientId); nunca carga todo panelData.
async function nativePage(identity,collection,field,value,cursor='',size=20) {
  if(!/^panelData\/[\w-]{1,128}\/records$/.test(collection)||!['kind','clientId'].includes(field)
    ||typeof value!=='string'||!/^[-\w]{1,128}$/.test(value)||(field==='kind'&&value!=='clients')
    ||!Number.isInteger(size)||size<1||size>20||typeof cursor!=='string'||cursor.length>2048)throw Error('Consulta de eventos del Hub no válida.');
  const version=await nativeHead(identity,collection),base=`projects/${project}/databases/(default)/documents/${collection}`;
  const query={from:[{collectionId:'records'}],where:{fieldFilter:{field:{fieldPath:field},op:'EQUAL',value:{stringValue:value}}},
    orderBy:[{field:{fieldPath:'__name__'},direction:'ASCENDING'}],limit:size+1};
  // During preparation an edited record retains its previous client index.
  // Read both indexes, then resolve only the value of the confirmed version.
  if(field==='clientId')query.where={compositeFilter:{op:'OR',filters:[query.where,{fieldFilter:{field:{fieldPath:'previousClientId'},op:'EQUAL',value:{stringValue:value}}}]}};
  if(cursor){
    let last;try{last=JSON.parse(Buffer.from(cursor,'base64url'));}catch{throw Error('Página de eventos no válida.');}
    if(last.collection!==collection||last.field!==field||last.value!==value||!/^[-\w]{1,128}$/.test(last.id||''))throw Error('Página de eventos no válida.');
    query.startAt={values:[{referenceValue:`${base}/${last.id}`}],before:false};
  }
  const parent=collection.slice(0,collection.lastIndexOf('/'));
  const response=await request(identity,`/${parent}:runQuery`,{method:'POST',body:JSON.stringify({structuredQuery:query})});
  if(!response.ok)throw Error('No se pudieron consultar los eventos del Hub.');
  const docs=(await response.json()).flatMap(row=>row.document?[row.document]:[]),page=docs.slice(0,size);
  const next=docs.length>size?Buffer.from(JSON.stringify({collection,field,value,id:page.at(-1).name.split('/').at(-1)})).toString('base64url'):'';
  const rows=page.map(doc=>nativeRecord(doc,version)).filter(row=>row&&row[field]===value);
  if(await nativeHead(identity,collection)!==version)throw Error('El Hub cambió durante la consulta. Repite el barrido.');
  return {rows,next};
}

async function queue(identity, status) {
  const response = await request(identity, ':runQuery', {
    method: 'POST',
    body: JSON.stringify({ structuredQuery: {
      from: [{ collectionId: 'marketingSubscribers' }],
      select: { fields: [{ fieldPath: 'queueStatus' }] },
      where: { fieldFilter: { field: { fieldPath: 'queueStatus' }, op: 'EQUAL', value: { stringValue: status } } },
      limit: 10,
    } }),
  });
  if (!response.ok) throw new Error('Marketing queue read failed');
  return (await response.json()).flatMap(row => row.document ? [row.document.name.split('/').at(-1)] : []);
}

function forIdentity(identity,context={}) {
  const audit={requestId:context.requestId||randomUUID(),action:context.action||'internal',actor:context.actor||{kind:'unverified'}};
  return {
    read: path => read(identity, path),
    update: (path, change) => update(identity, path, change,audit),
    setAuditActor: actor=>{audit.actor=structuredClone(actor);},
    importRecovery: (backup,plan)=>importMarketingRecovery((path,options)=>request(identity,path,options),project,audit,backup,plan),
    list: (collection, pageToken, pageSize) => list(identity, collection, pageToken, pageSize),
    queue: status => queue(identity, status),
    nativePage: (collection,field,value,cursor,size)=>nativePage(identity,collection,field,value,cursor,size),
    nativeRead: (collection,id)=>nativeRead(identity,collection,id),
    queryPage: (collection,field,value,cursor,size)=>queryPage(identity,collection,field,value,cursor,size),
    requireIndexes:async()=>{const marker=await read(identity,'marketingSettings/query-index');if(marker?.data.schema!==querySchema||marker.data.ready!==true){const error=Error('Prepara las consultas de Marketing antes de procesar el historial.');error.code='MARKETING_INDEX_NOT_READY';throw error;}},
  };
}

module.exports = { project, forIdentity, accessToken };

const {createHash} = require('node:crypto');
const {collections} = require('./backup.cjs');
const {schema:querySchema}=require('./query-index.cjs');
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const own = (object,key) => Object.hasOwn(object,key);
const snapshotHash=snapshot=>digest({schema:snapshot.schema,owner:snapshot.owner,collections:Object.fromEntries(collections.map(name=>[name,[...(snapshot.collections[name]||[])].sort((a,b)=>a.id.localeCompare(b.id))]))});

function rowsOf(snapshot,name){
 const rows=snapshot.collections[name]??(name==='marketingHistory'?[]:undefined);
 if(!Array.isArray(rows))throw Error('La copia de Marketing está incompleta.');
 const result=new Map();
 for(const row of rows){
  if(!row||typeof row.id!=='string'||!/^[-\w]{1,128}$/.test(row.id)||!row.data||typeof row.data!=='object'||Array.isArray(row.data)||result.has(row.id))throw Error('La copia contiene un registro de Marketing no válido o repetido.');
  result.set(row.id,structuredClone(row.data));
 }
 return result;
}

// Solo prepara datos: no recibe un adaptador de base, buzón o programador de tareas.
function planMarketingRecovery(backup,current,{owner,at=new Date().toISOString()}={}){
 if(!owner||backup?.schema!==1||backup.owner!==owner||current?.schema!==1||current.owner!==owner||!backup.collections||!current.collections||!Number.isFinite(Date.parse(at)))throw Error('Selecciona copias de Marketing válidas de la misma propietaria.');
 const writes=[];
 for(const name of collections){
  const source=rowsOf(backup,name),live=rowsOf(current,name);
  for(const id of new Set([...source.keys(),...live.keys()])){
   const previous=live.get(id),saved=source.get(id);
   let data=structuredClone(previous??saved);
   if(name==='marketingSubscribers'){
    // Una recuperación no es un consentimiento nuevo ni puede deshacer una baja.
    if(previous?.status==='cancelled'||saved?.status==='cancelled'){
     const latest=[previous,saved].filter(row=>row?.status==='cancelled').sort((a,b)=>String(b.cancelledAt||'').localeCompare(String(a.cancelledAt||'')))[0];
     data.status='cancelled';
     if(latest.cancelledAt)data.cancelledAt=latest.cancelledAt;
     if(latest.cancelledSource)data.cancelledSource=latest.cancelledSource;
     if(['queued','retry','sending'].includes(data.welcome?.status))data.welcome={...data.welcome,status:'review',claim:'',reason:'Recuperación: revisar antes de enviar'};
    }
    if(['queued','retry','sending'].includes(data.welcome?.status))data.welcome={...data.welcome,status:'review',claim:'',reason:'Recuperación: revisar antes de enviar'};
   }
   if(name==='marketingAutomations'&&data.status!=='deleted')data.status='paused';
   if(name==='marketingSettings'){
    if(own(data,'enabled'))data.enabled=false;
    if(id==='query-index')data={schema:querySchema,ready:false,phase:0,cursor:'',count:0}; // Reconstrucción aparte.
   }
   if(name==='marketingSequences'&&['queued','retry','sending','scan-queued','scan-working'].includes(data.status)){
    data={...data,status:'review',claim:'',scheduleKey:'',reason:'Recuperación: trabajo en cuarentena; no reencolar',recovery:{at,previousStatus:data.status,previousDueAt:data.dueAt||''}};
   }
   if(name==='marketingHistory'&&previous&&saved&&digest(previous)!==digest(saved))throw Error('El historial de Marketing contiene un conflicto; requiere revisión administrativa.');
   if(previous===undefined||digest(previous)!==digest(data))writes.push({collection:name,id,data,expectedHash:previous===undefined?null:digest(previous)});
  }
 }
 return {schema:1,owner,at,sourceHash:snapshotHash(backup),currentHash:snapshotHash(current),writes,
  warning:'Plan administrativo sin aplicar. Mantener el original; comprobar concurrencia, bajas, trabajos y permisos antes de recuperar.'};
}
module.exports={planMarketingRecovery,snapshotHash};

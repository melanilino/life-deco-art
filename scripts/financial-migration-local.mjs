// One-time baseline rehearsal. Hard-locked to local demo emulators; never an
// application endpoint, service credential, or a production migration command.
import {createHash} from 'node:crypto';
import {emptyState} from '../panel/domain.mjs';
import {buildFinancialLedger} from '../panel/financial-ledger.mjs';
import {committedValue,financialSlot} from '../panel/financial-contract.mjs';

const canonical=value=>JSON.stringify(value,(_key,item)=>item&&typeof item==='object'&&!Array.isArray(item)?Object.fromEntries(Object.keys(item).sort().map(key=>[key,item[key]])):item);
export const snapshotDigest=state=>createHash('sha256').update(canonical(state)).digest('hex');
export async function rehearseFinancialMigration({db,uid,doc,getDoc,getDocs,collection,runTransaction,onPrepared=async()=>{}}){
 const project=db.app.options.projectId;
 if(!/^demo-lda-/.test(project)||!/^127\.0\.0\.1:\d+$/.test(process.env.FIRESTORE_EMULATOR_HOST||''))throw Error('Esta herramienta solo admite emuladores demo locales.');
 if(!/^[-\w]{1,128}$/.test(uid))throw Error('Cuenta de ensayo no válida.');
 const base=`panelData/${uid}`,ref=(...p)=>doc(db,base,...p);
 async function snapshot(){
  const before=(await getDoc(ref('meta','state'))).data()||emptyState();
  if(before.financialContract===2)throw Error('El contrato ya está activo. No se permite reiniciar saldos ni sobrescribir operaciones nuevas.');
  if(before.pendingId)throw Error('Completa o cancela el guardado pendiente antes de migrar.');
  const docs=await getDocs(collection(db,base,'records')),after=(await getDoc(ref('meta','state'))).data()||emptyState();
  if(before.version!==after.version)throw Error('La versión de origen cambió. Repite el inventario.');
  return {head:after,state:{version:after.version,counters:after.counters,settings:after.settings,records:Object.fromEntries(docs.docs.flatMap(d=>{const r=committedValue(d.data(),after.version);return r?[[d.id,r]]:[];}))}};
 }
 const source=await snapshot(),ledger=buildFinancialLedger(source.state),digest=snapshotDigest(source.state),id='migration-'+crypto.randomUUID(),version=source.state.version+1;
 const numbers=new Map(),periods=new Map();
 for(const r of Object.values(source.state.records)){
  if(['quotes','orders','invoices','purchases'].includes(r.kind)){
   const prefix={quotes:'COT',orders:'PED',invoices:'FAC',purchases:'COM'}[r.kind],parts=String(r.number).split('-'),n=Number(parts[1]);
   if(parts.length!==2||parts[0]!==prefix||!Number.isSafeInteger(n)||n<1||n>source.state.counters[r.kind])throw Error('La numeración de origen requiere revisión; no se cambió ningún número.');
   const key=r.kind+'-'+n,value={kind:r.kind,number:n,rootId:r.kind==='quotes'?r.rootId||r.id:r.id,reservedBy:id};
   if(numbers.has(key)&&numbers.get(key).rootId!==value.rootId)throw Error('Hay un número reutilizado por documentos distintos.');numbers.set(key,value);
  }
  if(r.kind==='accounts')for(const c of r.charges||[])periods.set(r.id+'_'+c.period,{accountId:r.id,period:c.period,expenseId:c.expenseId,reservedBy:id});
 }
 await runTransaction(db,async tx=>{
  const h=(await tx.get(ref('meta','state'))).data()||emptyState();
  if(h.version!==source.state.version||h.pendingId||h.financialContract===2)throw Error('Cambió el origen antes de preparar la migración.');
  tx.set(ref('migration','checkpoint'),{sourceVersion:source.state.version,targetVersion:version,digest,recordCount:ledger.recordCount,status:'building',operationId:id});
 });
 const writes=[];
 for(const [key,g]of Object.entries(ledger.groups)){
  const {effectivePaidCents,balanceCents,...primitive}=g;writes.push([ref('financeGroups',key),financialSlot(primitive,null,version,id)]);
 }
 for(const [key,p]of Object.entries(ledger.paymentBalances))writes.push([ref('paymentBalances',key),financialSlot(p,null,version,id)]);
 for(const [key,value]of numbers)writes.push([ref('financialNumbers',key),value]);
 for(const [key,value]of periods)writes.push([ref('subscriptionPeriods',key),value]);
 // The shadow metadata can span arbitrarily many bounded transactions. None of
 // it is current until the single final head change; source records stay intact.
 for(let offset=0;offset<writes.length;offset+=200)await runTransaction(db,async tx=>{
  const h=(await tx.get(ref('meta','state'))).data()||emptyState();if(h.version!==source.state.version||h.financialContract===2)throw Error('El origen cambió durante la preparación.');
  for(const [path,value]of writes.slice(offset,offset+200))tx.set(path,value);
 });
 await onPrepared({id,version,sourceVersion:source.state.version,digest});
 const checked=await snapshot();if(snapshotDigest(checked.state)!==digest)throw Error('El inventario cambió; no se activó la proyección.');
 const receipt={id,at:new Date().toISOString(),action:'financial-migrate',target:'',changed:[],before:{},after:{},actor:{uid,email:''},version,intent:digest,result:null,
  migration:{sourceVersion:source.state.version,digest,records:ledger.recordCount,payments:ledger.paymentCount,groups:Object.keys(ledger.groups).length}};
 await runTransaction(db,async tx=>{
  const h=(await tx.get(ref('meta','state'))).data()||emptyState(),seal=(await tx.get(ref('migration','checkpoint'))).data();
  if(h.version!==source.state.version||h.pendingId||h.financialContract===2||seal.operationId!==id||seal.digest!==digest)throw Error('No coincide el corte verificado de origen.');
  tx.set(ref('meta','state'),{version,counters:source.state.counters,settings:source.state.settings,operationId:id,financialContract:2,pendingId:''});
  tx.set(ref('history',id),receipt);tx.set(ref('migration','checkpoint'),{...seal,status:'ready'});
 });
 return {id,digest,sourceVersion:source.state.version,version,records:ledger.recordCount,payments:ledger.paymentCount,metadataWrites:writes.length};
}

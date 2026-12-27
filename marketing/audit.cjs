const {randomUUID,createHash}=require('node:crypto');
const collections=new Set(['marketingSubscribers','marketingSettings','marketingTemplates','marketingAutomations','marketingSequences','marketingRate']);
const hash=value=>value===undefined?null:createHash('sha256').update(JSON.stringify(value)).digest('hex');
const actions=new Set(['internal','backup','automations','flow-wait-test-status','flow-metrics','subscriber-summary','automation-summary','subscribers','settings','templates','flow-wait-test','flow-save','flow-activate','flow-pause','flow-delete','flow-test','flow-preview','flow-process','subscriber-profile','subscriber-cancel','preview','copy','test','activate','toggle','retry','task-wake','open','test-unsubscribe','subscribe','unsubscribe','queue','reindex']);
actions.add('prepare-queries');
actions.add('recovery-import');
actions.add('draft');actions.add('publish');
actions.add('subscribe-challenge');
const auditAction=value=>actions.has(value)?value:'unknown';
function mutationReceipt(path,previous,next,version,context,id=randomUUID()){
 if(!/^[\w-]+\/[\w-]{1,128}$/.test(path)||!collections.has(path.split('/')[0]))throw Error('Ruta de escritura de Marketing no válida.');
 const actor=context.actor||{kind:'unverified'};
 if(!['owner','public','system','unverified'].includes(actor.kind)||(actor.kind==='owner'&&!/^[\w-]{1,128}$/.test(actor.uid||'')))throw Error('Actor de auditoría no válido.');
 const safeActor={kind:actor.kind,...(actor.kind==='owner'?{uid:actor.uid}:{}),...(['cron','cloud-tasks'].includes(actor.source)?{source:actor.source}:{})};
 return {id,requestId:context.requestId,action:auditAction(context.action),actor:safeActor,target:path,
  at:new Date().toISOString(),previousUpdateTime:version||null,
  recordVersion:Number.isSafeInteger(next.version)?next.version:null,beforeHash:hash(previous),afterHash:hash(next)};
}
module.exports={mutationReceipt,auditAction};

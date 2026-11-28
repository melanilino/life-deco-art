export async function collectFlowMetrics(request,id,stillCurrent=()=>true){
 const total={sent:0,opens:0,pending:0,review:0,codeUses:null},seen=new Set();let page='';
 do{
  if(seen.has(page))throw Error('Las páginas de métricas no avanzaron. Repite la consulta.');seen.add(page);
  const part=await request('flow-metrics',null,'',{id,paged:'1',...(page?{page}:{})});
  if(!stillCurrent())return null;
  for(const key of ['sent','opens','pending','review']){
   if(!Number.isSafeInteger(part[key])||part[key]<0||!Number.isSafeInteger(total[key]+part[key]))throw Error('No se pudieron completar las métricas.');
   total[key]+=part[key];
  }
  if(part.next!==undefined&&typeof part.next!=='string')throw Error('Página de métricas no válida.');
  page=part.next||'';
 }while(page);
 return total;
}

export async function collectFlowList(request){
 const rows=[],seen=new Set(),ids=new Set();let page='',metadata;
 do{
  if(seen.has(page))throw Error('Las páginas de automatizaciones no avanzaron.');seen.add(page);
  const part=await request('automations',null,page,{paged:'1'});
  if(!Array.isArray(part.rows)||part.next!==undefined&&typeof part.next!=='string')throw Error('No se pudo completar el listado.');
  metadata??=part;
  for(const row of part.rows){if(!row?.id||ids.has(row.id))throw Error('El listado cambió durante la consulta. Vuelve a cargarlo.');ids.add(row.id);rows.push(row);}
  page=part.next||'';
 }while(page);
 return {...metadata,rows,next:''};
}

export async function collectSubscriberSummary(request){
 const total={total:0,active:0,cancelled:0,newThisMonth:0},seen=new Set();let page='';
 do{
  if(seen.has(page))throw Error('Las páginas del resumen no avanzaron.');seen.add(page);
  const part=await request('subscriber-summary',null,page,{paged:'1'});
  for(const key of Object.keys(total)){
   if(!Number.isSafeInteger(part[key])||part[key]<0||!Number.isSafeInteger(total[key]+part[key]))throw Error('No se pudo completar el resumen.');total[key]+=part[key];
  }
  if(part.next!==undefined&&typeof part.next!=='string')throw Error('Página de resumen no válida.');
  page=part.next||'';
 }while(page);
 return total;
}

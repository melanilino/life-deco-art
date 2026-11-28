// Lista cerrada: nunca aceptar rutas arbitrarias ni exportar variables de entorno.
const collections=Object.freeze(['marketingSubscribers','marketingSettings','marketingTemplates',
 'marketingAutomations','marketingSequences','marketingRate','marketingHistory']);

async function backupPage(db,collection,page='') {
 if(!collections.includes(collection)||typeof page!=='string'||page.length>8192){
  throw Error('Selecciona una colección de copia válida.');
 }
 // Un documento de Firestore cabe en una respuesta; cien plantillas grandes podrían no caber.
 const result=await db.list(collection,page,1);
 return {collection,rows:result.rows,next:result.next||''};
}
module.exports={collections,backupPage};

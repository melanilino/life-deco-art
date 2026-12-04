// A separate public projection keeps unpublished text out of anonymous reads.
export function publicProjection(value) {
  if (typeof value === 'string' && (value.includes('/__cms-draft__/') || value.includes('blob:'))) {
    throw new Error('A private media reference cannot be published');
  }
  if (Array.isArray(value)) return value.map(publicProjection);
  if (!value || typeof value !== 'object' || Object.getPrototypeOf(value) !== Object.prototype) return value;
  if (value.status && !['Activo', 'Publicado'].includes(value.status)) {
    // Keep only a withdrawal marker so legacy placeholders cannot revive the ID.
    return { ...(value.id !== undefined ? {id:value.id} : {}), status:value.status };
  }
  return Object.fromEntries(Object.entries(value).filter(([,entry]) => entry !== undefined)
    .map(([key,entry]) => [key, publicProjection(entry)]));
}

export function mergeContent(previous, incoming) {
  const merged = previous && Object.getPrototypeOf(previous) === Object.prototype ? {...previous} : {};
  for (const [key,value] of Object.entries(incoming || {})) {
    if (value === undefined) continue;
    merged[key] = value && Object.getPrototypeOf(value) === Object.prototype
      ? mergeContent(previous?.[key] || {}, value) : value;
  }
  return merged;
}

// The real SDK is supplied by cms.js, or by the isolated Firebase test suite.
export function publicationStore(db, sdk) {
  const {doc, runTransaction, serverTimestamp} = sdk;
  async function save(collection, publicCollection, id, incoming) {
    return runTransaction(db, async transaction => {
      const source = doc(db, ...collection, String(id));
      const target = doc(db, ...publicCollection, String(id));
      const snapshot = await transaction.get(source);
      const complete = mergeContent(snapshot.exists() ? snapshot.data() : {}, incoming);
      transaction.set(source, complete);
      transaction.set(target, publicProjection(complete));
      return complete;
    });
  }
  return {
    page: (id,data) => save(['content'], ['publicContent'], id, data),
    pages(entries) {
      return runTransaction(db, async transaction => {
        const sources = entries.map(([id]) => doc(db, 'content', id));
        const snapshots = await Promise.all(sources.map(source => transaction.get(source)));
        const completed = entries.map(([, data], index) =>
          mergeContent(snapshots[index].exists() ? snapshots[index].data() : {}, data));
        const projections = completed.map(publicProjection);
        entries.forEach(([id], index) => {
          transaction.set(sources[index], completed[index]);
          transaction.set(doc(db, 'publicContent', id), projections[index]);
        });
      });
    },
    entity: (type,id,data) => save(['cmsEntities',type,'items'], ['publicEntities',type,'items'], id,
      {...data,id:String(id),updatedAt:serverTimestamp()}),
    async entities(type,items) {
      const records = (items || []).filter(item => item?.id);
      return runTransaction(db, async transaction => {
        const sources = records.map(item => doc(db,'cmsEntities',type,'items',String(item.id)));
        const snapshots = await Promise.all(sources.map(source => transaction.get(source)));
        records.forEach((item,index) => {
          const complete = mergeContent(snapshots[index].exists() ? snapshots[index].data() : {},
            {...item,order:Number.isFinite(Number(item.order)) ? Number(item.order) : index,updatedAt:serverTimestamp()});
          transaction.set(sources[index],complete);
          transaction.set(doc(db,'publicEntities',type,'items',String(item.id)),publicProjection(complete));
        });
      });
    },
    remove(type,id) {
      return runTransaction(db, async transaction => {
        transaction.delete(doc(db,'cmsEntities',type,'items',String(id)));
        transaction.set(doc(db,'publicEntities',type,'items',String(id)),{id:String(id),status:'Archivado'});
      });
    },
  };
}

// REST migration preserves Firestore types without converting dates or numbers.
export function projectFirestoreFields(fields) {
  const status = fields.status?.stringValue;
  if (status && !['Activo','Publicado'].includes(status)) {
    return {...(fields.id ? {id:fields.id} : {}),status:fields.status};
  }
  const projectValue = value => {
    if (value.mapValue) return {mapValue:{fields:projectFirestoreFields(value.mapValue.fields || {})}};
    if (value.arrayValue) return {arrayValue:{values:(value.arrayValue.values || []).map(projectValue)}};
    return value;
  };
  return Object.fromEntries(Object.entries(fields).map(([key,value]) => [key,projectValue(value)]));
}

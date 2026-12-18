import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, doc, getDoc, getDocFromServer, setDoc, collection, getDocs, serverTimestamp, runTransaction } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getAuth, signInWithEmailAndPassword, sendPasswordResetEmail, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject, getBlob, updateMetadata } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
auth.languageCode = 'es';
export const storage = getStorage(app);
export { signInWithEmailAndPassword, sendPasswordResetEmail, onAuthStateChanged, signOut };

import { sanitizeRichHtml, sanitizePageContent, sanitizeEntityContent } from "./web-rich-text.js";
export { sanitizeRichHtml };
import { publicationStore, publicProjection } from './cms-publication.mjs';
import { draftMedia } from './cms-draft-media.mjs';
import { clearEditorialCache, publicPageCacheKey } from './cms-session-cache.mjs';
const publications = publicationStore(db, {doc,runTransaction,serverTimestamp});
const draftFiles = draftMedia({
  async upload(file) {
    const token = await auth.currentUser?.getIdToken();
    if (!token) throw new Error('Inicia sesión antes de subir archivos.');
    const response = await fetch('/api/cms-draft-upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ type: file.type, size: file.size }),
    });
    if (!response.ok) throw new Error('No se pudo iniciar la subida privada.');
    const { path, session } = await response.json();
    if (new URL(session).origin !== 'https://storage.googleapis.com') throw new Error('Destino de subida inesperado.');
    const uploaded = await fetch(session, {
      method: 'PUT', redirect: 'error',
      headers: { 'Content-Type': file.type, 'Content-Range': `bytes 0-${file.size - 1}/${file.size}` },
      body: file,
    });
    if (!uploaded.ok) throw new Error('No se pudo guardar el archivo privado.');
    return path;
  },
  async preview(path) {
    return URL.createObjectURL(await getBlob(ref(storage, path), 15 * 1024 * 1024));
  },
  async promote(path, id, uploadedFile) {
    const file = uploadedFile ?? await getBlob(ref(storage, path), 15 * 1024 * 1024);
    const target = ref(storage, `content-files/cms-published/${id}`);
    await uploadBytes(target, file, { contentType: file.type, cacheControl: 'public,max-age=31536000,immutable' });
    return getDownloadURL(target);
  },
});
export function clearCmsSessionData() {
  try { clearEditorialCache(globalThis.sessionStorage); } catch {}
}

const IMAGE_MAX_EDGE = 1800;
const IMAGE_QUALITY = 0.88;
const IMAGE_HARD_LIMIT = 30 * 1024 * 1024;
const VIDEO_HARD_LIMIT = 100 * 1024 * 1024;
const VIDEO_DIRECT_LIMIT = 4 * 1024 * 1024;
const VIDEO_FALLBACK_LIMIT = 12 * 1024 * 1024;

function safeBaseName(name = 'archivo') {
  return name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '') || 'archivo';
}

async function blobToFile(blob, name, type) {
  return new File([blob], name, { type: type || blob.type, lastModified: Date.now() });
}

export async function optimizeImage(file, options = {}) {
  if (!file || !file.type || !file.type.startsWith('image/')) return file;
  if (file.size > IMAGE_HARD_LIMIT) throw new Error('La imagen supera 30 MB. Reduce el archivo antes de subirlo.');
  if (file.type === 'image/svg+xml' || file.type === 'image/gif') return file;

  const maxEdge = Math.max(320, Number(options.maxEdge || IMAGE_MAX_EDGE));
  const quality = Math.min(0.95, Math.max(0.78, Number(options.quality || IMAGE_QUALITY)));
  let bitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch (_) {
    bitmap = await createImageBitmap(file);
  }
  const srcW = bitmap.width;
  const srcH = bitmap.height;
  const scale = Math.min(1, maxEdge / Math.max(srcW, srcH));
  const width = Math.max(1, Math.round(srcW * scale));
  const height = Math.max(1, Math.round(srcH * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { alpha: true });
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, 0, 0, width, height);
  if (bitmap.close) bitmap.close();

  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob((b) => b ? resolve(b) : reject(new Error('No se pudo optimizar la imagen.')), 'image/webp', quality);
  });
  const optimized = await blobToFile(blob, `${safeBaseName(file.name)}.webp`, 'image/webp');

  // Si la imagen original ya era más eficiente y no necesitaba reducción, la conservamos.
  if (scale === 1 && optimized.size >= file.size * 0.98) return file;
  return optimized;
}

function supportedVideoMime() {
  if (!window.MediaRecorder) return '';
  const candidates = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
    'video/mp4'
  ];
  return candidates.find((t) => MediaRecorder.isTypeSupported(t)) || '';
}

export async function optimizeHeroVideo(file, options = {}) {
  if (!file || !file.type || !file.type.startsWith('video/')) return file;
  if (file.size > VIDEO_HARD_LIMIT) throw new Error('El video supera 100 MB. Usa un clip más corto antes de subirlo.');
  if (file.size <= VIDEO_DIRECT_LIMIT) return file;

  const mimeType = supportedVideoMime();
  const canCapture = typeof HTMLCanvasElement !== 'undefined' && HTMLCanvasElement.prototype.captureStream;
  if (!mimeType || !canCapture) {
    if (file.size <= VIDEO_FALLBACK_LIMIT) return file;
    throw new Error('Este navegador no puede optimizar el video. Usa Chrome/Edge o sube un video de menos de 12 MB.');
  }

  const url = URL.createObjectURL(file);
  const video = document.createElement('video');
  video.src = url;
  video.muted = true;
  video.playsInline = true;
  video.preload = 'metadata';

  try {
    await new Promise((resolve, reject) => {
      video.onloadedmetadata = resolve;
      video.onerror = () => reject(new Error('No se pudo leer el video.'));
    });
    if (!Number.isFinite(video.duration) || video.duration <= 0) throw new Error('Duración de video no válida.');
    if (video.duration > 90) throw new Error('Para el hero usa un video de 90 segundos o menos.');

    const maxW = Number(options.maxWidth || 1920);
    const maxH = Number(options.maxHeight || 1080);
    const scale = Math.min(1, maxW / video.videoWidth, maxH / video.videoHeight);
    const width = Math.max(2, Math.round(video.videoWidth * scale / 2) * 2);
    const height = Math.max(2, Math.round(video.videoHeight * scale / 2) * 2);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { alpha: false });
    const stream = canvas.captureStream(Number(options.frameRate || 30));
    const recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: Number(options.videoBitsPerSecond || 4000000)
    });
    const chunks = [];
    recorder.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
    const stopped = new Promise((resolve, reject) => {
      recorder.onstop = resolve;
      recorder.onerror = (e) => reject(e.error || new Error('Error al optimizar el video.'));
    });

    let raf = 0;
    const draw = () => {
      if (!video.paused && !video.ended) {
        ctx.drawImage(video, 0, 0, width, height);
        raf = requestAnimationFrame(draw);
      }
    };

    recorder.start(1000);
    await video.play();
    draw();
    await new Promise((resolve) => { video.onended = resolve; });
    cancelAnimationFrame(raf);
    if (recorder.state !== 'inactive') recorder.stop();
    await stopped;
    stream.getTracks().forEach((t) => t.stop());

    const outType = mimeType.split(';')[0];
    const blob = new Blob(chunks, { type: outType });
    if (!blob.size) throw new Error('El video optimizado quedó vacío.');
    const ext = outType === 'video/mp4' ? 'mp4' : 'webm';
    const optimized = await blobToFile(blob, `${safeBaseName(file.name)}.${ext}`, outType);
    // Para el hero priorizamos el contenedor generado por el navegador porque
    // permite comenzar la reproducción progresiva sin esperar el MP4 completo.
    if (optimized.size <= VIDEO_FALLBACK_LIMIT) return optimized;
    return optimized.size < file.size ? optimized : file;
  } finally {
    video.pause();
    video.removeAttribute('src');
    video.load();
    URL.revokeObjectURL(url);
  }
}

async function createVideoPosterFile(file, options = {}) {
  if (!file || !file.type || !file.type.startsWith('video/')) throw new Error('Selecciona un video válido.');
  const url = URL.createObjectURL(file);
  const video = document.createElement('video');
  video.src = url;
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';
  try {
    await new Promise((resolve, reject) => {
      video.onloadedmetadata = resolve;
      video.onerror = () => reject(new Error('No se pudo generar la vista inicial del video.'));
    });
    video.currentTime = Math.min(0.12, Math.max(0, Number(video.duration || 0) / 2));
    await new Promise((resolve, reject) => {
      video.onseeked = resolve;
      video.onerror = () => reject(new Error('No se pudo leer el primer fotograma.'));
    });
    const maxWidth = Number(options.maxWidth || 1920);
    const scale = Math.min(1, maxWidth / Math.max(1, video.videoWidth));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(2, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(2, Math.round(video.videoHeight * scale));
    const ctx = canvas.getContext('2d', { alpha: false });
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve, reject) => canvas.toBlob(
      (value) => value ? resolve(value) : reject(new Error('No se pudo crear la vista inicial.')),
      'image/webp', Number(options.quality || 0.82)
    ));
    return blobToFile(blob, `${safeBaseName(file.name)}-poster.webp`, 'image/webp');
  } finally {
    video.removeAttribute('src');
    video.load();
    URL.revokeObjectURL(url);
  }
}

async function uploadPrepared(_pathPrefix, file) {
  return draftFiles.upload(file);
}

async function imageFileInfo(file) {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch (_) {
    bitmap = await createImageBitmap(file);
  }
  const info = { width: bitmap.width, height: bitmap.height, bytes: file.size, type: file.type || '' };
  if (bitmap.close) bitmap.close();
  return info;
}

export async function uploadResponsiveImage(pathPrefix, file, options = {}) {
  if (!file || !file.type || !file.type.startsWith('image/')) {
    throw new Error('Selecciona un archivo de imagen válido.');
  }
  const original = await imageFileInfo(file);
  const maxEdge = Math.max(600, Number(options.maxEdge || IMAGE_MAX_EDGE));
  const requested = Array.isArray(options.variantEdges) && options.variantEdges.length
    ? options.variantEdges
    : [480, 960, maxEdge];
  const edges = [...new Set(requested.map(Number).filter(Number.isFinite).map((edge) => Math.max(320, Math.min(maxEdge, edge))))].sort((a, b) => a - b);
  if (!edges.includes(maxEdge)) edges.push(maxEdge);

  const uploaded = [];
  for (const edge of edges) {
    const prepared = await optimizeImage(file, { ...options, maxEdge: edge });
    const info = await imageFileInfo(prepared);
    if (uploaded.some((entry) => entry.width === info.width)) continue;
    const url = await uploadPrepared(pathPrefix, prepared, {
      cacheControl: 'public,max-age=31536000,immutable',
      customMetadata: {
        optimizedBy: 'life-deco-art-cms',
        originalWidth: String(original.width),
        originalHeight: String(original.height),
      },
    });
    uploaded.push({ url, width: info.width, height: info.height, bytes: info.bytes, type: info.type });
  }
  uploaded.sort((a, b) => a.width - b.width);
  const primary = uploaded[uploaded.length - 1];
  return {
    url: primary.url,
    srcset: uploaded.map((entry) => `${entry.url} ${entry.width}w`).join(', '),
    variants: uploaded,
    width: primary.width,
    height: primary.height,
    bytes: primary.bytes,
    originalBytes: original.bytes,
    originalWidth: original.width,
    originalHeight: original.height,
    format: primary.type || 'image/webp',
  };
}

// Compatibilidad: las llamadas existentes a uploadImage ahora optimizan automáticamente.
export async function uploadImage(pathPrefix, file, options = {}) {
  let prepared = file;
  if (file && file.type && file.type.startsWith('image/')) prepared = await optimizeImage(file, options);
  else if (file && file.type && file.type.startsWith('video/')) prepared = await optimizeHeroVideo(file, options);
  return uploadPrepared(pathPrefix, prepared, file && file.type && file.type.startsWith('image/')
    ? { cacheControl: 'public,max-age=31536000,immutable' }
    : {});
}

export async function uploadFile(pathPrefix, file) {
  return uploadPrepared(pathPrefix, file);
}

export async function uploadVideo(pathPrefix, file, options = {}) {
  const prepared = await optimizeHeroVideo(file, options);
  return uploadPrepared(pathPrefix, prepared, {
    cacheControl: 'public,max-age=31536000,immutable',
    customMetadata: { optimizedBy: 'life-deco-art-cms' },
  });
}

export async function uploadHeroVideoBundle(pathPrefix, file, options = {}) {
  const posterFile = await createVideoPosterFile(file, options);
  const preparedVideo = await optimizeHeroVideo(file, options);
  const [videoUrl, poster] = await Promise.all([
    uploadPrepared(pathPrefix, preparedVideo, {
      cacheControl: 'public,max-age=31536000,immutable',
      customMetadata: { optimizedBy: 'life-deco-art-cms' },
    }),
    uploadResponsiveImage(`${pathPrefix}/posters`, posterFile, { maxEdge: 1920, variantEdges: [640, 1280, 1920] }),
  ]);
  return { videoUrl, posterUrl: poster.url, posterMeta: poster };
}

export async function createVideoPosterFromUrl(pathPrefix, videoUrl) {
  const response = await fetch(videoUrl, { mode: 'cors' });
  if (!response.ok) throw new Error('No se pudo preparar el video actual.');
  const blob = await response.blob();
  const extension = blob.type === 'video/mp4' ? 'mp4' : 'webm';
  const file = new File([blob], `hero-actual.${extension}`, { type: blob.type || `video/${extension}` });
  const posterFile = await createVideoPosterFile(file);
  const poster = await uploadResponsiveImage(`${pathPrefix}/posters`, posterFile, { maxEdge: 1920, variantEdges: [640, 1280, 1920] });
  return { posterUrl: poster.url, posterMeta: poster };
}

export async function ensurePublicMediaCache(url) {
  if (!url || !/firebasestorage\.googleapis\.com|storage\.googleapis\.com/.test(String(url))) return false;
  await updateMetadata(ref(storage, url), { cacheControl: 'public,max-age=31536000,immutable' });
  return true;
}

export function getCachedPageContent(pageId) {
  try {
    if (auth.currentUser || typeof sessionStorage === 'undefined') return null;
    const cached = JSON.parse(sessionStorage.getItem(publicPageCacheKey(pageId)) || 'null');
    return cached && typeof cached === 'object' ? sanitizePageContent(pageId, cached) : null;
  } catch (_) {
    return null;
  }
}

export async function getPageContent(pageId, { privateContent = false } = {}) {
  const user = privateContent ? auth.currentUser : null;
  if (privateContent && !user) throw new Error('Inicia sesión en el CMS para editar contenido.');
  const dref = doc(db, privateContent ? 'content' : 'publicContent', pageId);
  const snap = await getDocFromServer(dref);
  if (privateContent && auth.currentUser !== user) throw new Error('La sesión del CMS cambió.');
  const data = sanitizePageContent(pageId, snap.exists() ? snap.data() : {});
  if (privateContent) {
    const preview = await draftFiles.preview(data);
    if (auth.currentUser !== user) throw new Error('La sesión del CMS cambió.');
    return preview;
  }
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(publicPageCacheKey(pageId), JSON.stringify(data));
    }
  } catch (_) {}
  return data;
}

// Confirm that the server actually holds the newly published fields, not a local cache.
function matchesPublished(actual, expected) {
  if (Object.is(actual, expected)) return true;
  if (expected === null || typeof expected !== 'object') return false;
  if (Array.isArray(expected)) return Array.isArray(actual) && actual.length === expected.length && expected.every((value, i) => matchesPublished(actual[i], value));
  return actual !== null && typeof actual === 'object' && Object.entries(expected).every(([key, value]) => matchesPublished(actual[key], value));
}
async function verifyPublishedPage(pageId, data) {
  const snapshot = await getDocFromServer(doc(db, 'publicContent', pageId));
  if (!snapshot.exists() || !matchesPublished(snapshot.data(), publicProjection(data))) {
    const error = new Error('No se pudo verificar el contenido publicado de ' + pageId);
    error.code = 'cms/publication-mismatch';
    throw error;
  }
  try { sessionStorage.removeItem(publicPageCacheKey(pageId)); } catch (_) {}
}

export async function savePageContent(pageId, data) {
  const safeData = sanitizePageContent(pageId, await draftFiles.prepare(data));
  if (!auth.currentUser || !safeData || !Object.keys(safeData).length) throw new Error('No hay contenido válido para publicar.');
  const revision = crypto.randomUUID();
  const payload = { ...safeData, cmsPublicationRevision: revision };
  await publications.page(pageId, payload);
  await verifyPublishedPage(pageId, payload);
  return revision;
}

export async function saveShopContent(tienda, encargos) {
  const entries = [['tienda', tienda], ['encargos', encargos]];
  const prepared = await Promise.all(entries.map(async ([id, data]) =>
    [id, sanitizePageContent(id, await draftFiles.prepare(data))]));
  if (!auth.currentUser || prepared.some(([, data]) => !Object.keys(data).length)) throw new Error('No hay contenido válido para publicar.');
  const revision = crypto.randomUUID();
  const payloads = prepared.map(([id, data]) => [id, { ...data, cmsPublicationRevision: revision }]);
  await publications.pages(payloads);
  await Promise.all(payloads.map(([id, data]) => verifyPublishedPage(id, data)));
  return revision;
}

const ENTITY_TYPES = new Set([
  'categories', 'products', 'courses', 'workshops', 'resources',
  'posts', 'essentials', 'communities', 'services'
]);

function assertEntityType(type) {
  if (!ENTITY_TYPES.has(type)) throw new Error(`Tipo de contenido no permitido: ${type}`);
}

export async function getEntities(type, options = {}) {
  assertEntityType(type);
  const collectionName = auth.currentUser && !options.publicOnly ? 'cmsEntities' : 'publicEntities';
  const snapshot = await getDocs(collection(db, collectionName, type, 'items'));
  const items = snapshot.docs.map((item) => sanitizeEntityContent(type, { id: item.id, ...item.data() }));
  const visible = options.includeDrafts ? items : items.filter((item) => !item.status || item.status === 'Publicado' || item.status === 'Activo');
  return visible.sort((a, b) => Number(a.order || 0) - Number(b.order || 0));
}

export async function saveEntity(type, id, data) {
  assertEntityType(type);
  if (!id) throw new Error('El contenido necesita un identificador estable.');
  await publications.entity(type, id, data);
}

export async function saveEntities(type, items) {
  assertEntityType(type);
  await publications.entities(type, items);
}

export async function archiveEntity(type, id) {
  return saveEntity(type, id, { status: 'Archivado' });
}

export async function deleteEntity(type, id) {
  assertEntityType(type);
  await publications.remove(type, id);
}

export async function createContentSnapshot(label, payload) {
  const id = `${Date.now()}-${String(label || 'cambio').replace(/[^a-z0-9_-]+/gi, '-').toLowerCase()}`;
  await setDoc(doc(db, 'cmsHistory', id), {
    label: label || 'Cambio de contenido',
    payload,
    createdAt: serverTimestamp()
  });
  return id;
}

export async function deleteMediaUrl(url) {
  if (!url || !/firebasestorage\.googleapis\.com|storage\.googleapis\.com/.test(String(url))) return false;
  try {
    await deleteObject(ref(storage, url));
    return true;
  } catch (e) {
    if (e && e.code === 'storage/object-not-found') return true;
    throw e;
  }
}

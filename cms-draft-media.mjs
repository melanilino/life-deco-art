const markerPrefix = '/__cms-draft__/';
const markerPattern = /\/__cms-draft__\/([\w-]{1,128})\/([a-f0-9-]{36})(?![\w/-])/g;
const previewPattern = /blob:[^\s"'<>(),]+/g;

async function rewrite(value, replace, visible = true) {
  if (typeof value === 'string') return replace(value, visible);
  if (Array.isArray(value)) return Promise.all(value.map(item => rewrite(item, replace, visible)));
  if (!value || Object.getPrototypeOf(value) !== Object.prototype) return value;
  const published = visible && (!value.status || ['Activo', 'Publicado'].includes(value.status));
  return Object.fromEntries(await Promise.all(Object.entries(value).map(async ([key, item]) =>
    [key, await rewrite(item, replace, published)])));
}

async function replaceMatches(value, pattern, replacement) {
  const matches = [...value.matchAll(pattern)];
  if (!matches.length) return value;
  const replacements = await Promise.all(matches.map(replacement));
  let result = '';
  let end = 0;
  matches.forEach((match, index) => {
    result += value.slice(end, match.index) + replacements[index];
    end = match.index + match[0].length;
  });
  return result + value.slice(end);
}

export function draftMedia({ upload, preview, promote }) {
  const previewForMarker = new Map();
  const markerForPreview = new Map();
  const uploadedFiles = new Map();
  const promoted = new Map();

  function rememberPreview(marker, load) {
    if (!previewForMarker.has(marker)) {
      const pending = Promise.resolve().then(load).then(url => {
        markerForPreview.set(url, marker);
        return url;
      }).catch(error => {
        previewForMarker.delete(marker);
        throw error;
      });
      previewForMarker.set(marker, pending);
    }
    return previewForMarker.get(marker);
  }

  return {
    async upload(file) {
      const path = await upload(file);
      const marker = path.replace(/^cms-drafts\//, markerPrefix);
      if (marker.match(markerPattern)?.[0] !== marker) throw new Error('Invalid draft media path');
      uploadedFiles.set(marker, file);
      return rememberPreview(marker, () => URL.createObjectURL(file));
    },
    preview(value) {
      return rewrite(value, text => replaceMatches(text, markerPattern, ([marker, uid, id]) =>
        rememberPreview(marker, () => preview(`cms-drafts/${uid}/${id}`))));
    },
    prepare(value) {
      return rewrite(value, (text, visible) => {
        const canonical = text.replace(previewPattern, url => {
          if (!markerForPreview.has(url)) throw new Error('Unrecognized draft media preview');
          return markerForPreview.get(url);
        });
        if (!visible) return canonical;
        return replaceMatches(canonical, markerPattern, ([marker, uid, id]) => {
          if (!promoted.has(marker)) {
            promoted.set(marker, Promise.resolve().then(async () => {
              const url = await promote(`cms-drafts/${uid}/${id}`, id, uploadedFiles.get(marker));
              uploadedFiles.delete(marker);
              return url;
            })
              .catch(error => { promoted.delete(marker); throw error; }));
          }
          return promoted.get(marker);
        });
      });
    },
  };
}

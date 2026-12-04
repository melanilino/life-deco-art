export const publicPageCacheKey = id => `lda:public:page:${id}`;

export function clearEditorialCache(storage) {
  if (!storage) return;
  for (let index = storage.length - 1; index >= 0; index--) {
    const key = storage.key(index);
    if (key && /^(?:lda:private:[^:]+:page:|lda:page:)/.test(key)) storage.removeItem(key);
  }
}

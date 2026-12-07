// Shared by the reader, generator and archive repair. Never label English as Ukrainian.
function isUkrainian(text, original = '') {
  if (typeof text !== 'string' || !text.trim() || text.trim() === original.trim()) return false;
  const prose = text.replace(/https?:\/\/\S+/g, '').replace(/`[^`]*`/g, '');
  const cyrillic = (prose.match(/[А-Яа-яІіЇїЄєҐґ]/g) || []).length;
  const latin = (prose.match(/[a-z]/gi) || []).length;
  return cyrillic >= 2 && cyrillic / Math.max(1, cyrillic + latin) > 0.2;
}

function hasReadableUkrainianTranslation(post) {
  return isUkrainian(post.titleUk, post.title)
    && isUkrainian(post.excerptUk, post.excerpt)
    && isUkrainian(post.contentUk, post.content)
    && post.contentUk.trim().length >= post.content.trim().length * 0.45;
}

function hasUkrainianTranslation(post) {
  return hasReadableUkrainianTranslation(post)
    && ![post.titleUk, post.excerptUk, post.contentUk].some(text => text.includes('\uFFFD'));
}

module.exports = { isUkrainian, hasUkrainianTranslation, hasReadableUkrainianTranslation };

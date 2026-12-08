'use strict';
const crypto = require('node:crypto');
const CATEGORIES = ['tech', 'auto', 'gaming', 'auto-safety', 'auto-news', 'pc-hardware', 'gaming-news', 'ai', 'memes'];
const { TZ, day, allowedDays, fresh } = require('../../src/lib/news-dates');
function safeUrl(value) {
  try { const u = new URL(value); return u.protocol === 'https:' && !u.username && !u.password && !/^(localhost|127\.|10\.|192\.168\.|169\.254\.|\[)/i.test(u.hostname); } catch { return false; }
}
function canonical(value) { const u = new URL(value); u.hash = ''; for (const key of [...u.searchParams.keys()]) if (/^(utm_|fbclid|gclid)/i.test(key)) u.searchParams.delete(key); return u.href; }
function identity(source) { return crypto.createHash('sha256').update(canonical(source.url)).digest('hex').slice(0, 16); }
function words(text) { return (text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).filter(w => w.length > 3); }
function similar(a, b) {
  const left = new Set(words(a)), right = new Set(words(b));
  const overlap = [...left].filter(w => right.has(w)).length;
  return overlap / Math.max(1, Math.min(left.size, right.size)) >= 0.55;
}
const TOPICS = {
  auto: /\b(car|cars|vehicle|vehicles|ev|evs|suv|sedan|truck|automotive|automaker|tesla|lucid|rivian|byd|toyota|bmw|audi|honda|porsche|ferrari|ford|hyundai|kia|mercedes|volkswagen|stellantis|charging|driving)\b/i,
  gaming: /\b(game|games|gaming|steam|nintendo|playstation|xbox|bethesda|elder scrolls|zelda|fortnite|gta|esports|console|controller|headset|developer|studio)\b/i,
  'auto-safety': /\b(safety|recall|crash|collision|adas|brak\w*|airbag|autopilot|self.driving|autonomous|ncap|iihs)\b/i,
  'pc-hardware': /\b(gpu|cpu|nvidia|radeon|ryzen|intel|motherboard|ssd|ddr5|ram|graphics card|processor|hardware)\b/i,
  ai: /\b(ai|artificial intelligence|openai|chatgpt|gemini|claude|llm|anthropic|machine learning)\b/i,
  memes: /\b(memes?|viral|internet culture)\b/i,
};
function matchesCategory(category, title) {
  if (['auto', 'auto-news'].includes(category)) {
    if (/\b(pumped hydro|grid|power plant|energy storage|megapack|solar farm)\b/i.test(title) && !/\b(car|vehicle|suv|sedan|truck|evs?|charging|driving)\b/i.test(title)) return false;
    return TOPICS.auto.test(title);
  }
  if (category === 'gaming-news') return TOPICS.gaming.test(title);
  if (category === 'memes' && /\b(terminally|died|death|crash\w*|recall\w*|injur\w*|assault|violence)\b/i.test(title)) return false;
  return !TOPICS[category] || TOPICS[category].test(title);
}
function categoryContext(category) {
  if (['auto', 'auto-news'].includes(category)) return 'Actual vehicles and the automotive industry. General electricity-grid, power-generation or energy-storage stories do not qualify.';
  if (category === 'memes') return 'Actual memes and viral internet culture; not serious safety, death or illness stories merely mentioning a social platform.';
  if (category === 'tech') return 'Technology, computing, engineering or scientific instruments.';
  return category.replaceAll('-', ' ');
}
function numericKey(value) {
  let normalized = value;
  if (/^\d{1,3}(?:,\d{3})+(?:\.\d+)?$/.test(value)) normalized = value.replaceAll(',', '');
  else if (/^\d+,\d+$/.test(value)) normalized = value.replace(',', '.');
  return /^\d+(?:\.\d+)?$/.test(normalized) ? String(Number(normalized)) : normalized;
}
function assertSource(source, now = new Date()) {
  if (!safeUrl(source.url) || !fresh(source.publishedAt, now) || !fresh(source.pagePublishedAt, now)) throw new Error('Source must have RSS and publisher publication dates today or yesterday in Kyiv');
  if (!source.title || !source.text || source.text.length < 600) throw new Error('Insufficient source evidence');
  const year = Number(day(now).slice(0, 4));
  if ((source.title.match(/\b20\d{2}\b/g) || []).some(y => Number(y) < year)) throw new Error('Old-year headline rejected');
  if (source.text.includes('\uFFFD')) throw new Error('Source encoding is damaged');
}
function assertArticle(article, source, now = new Date(), category) {
  if (category && !matchesCategory(category, source.title)) throw new Error("Source topic does not match requested category");
  assertSource(source, now);
  const { hasUkrainianTranslation } = require('../../src/lib/translation-validation');
  if (!hasUkrainianTranslation(article)) throw new Error('Both complete English and Ukrainian versions are mandatory');
  for (const key of ['title', 'excerpt', 'content', 'titleUk', 'excerptUk', 'contentUk']) {
    if (typeof article[key] !== 'string' || article[key].includes('\uFFFD') || /https?:\/\/|\]\(|javascript:/i.test(article[key]) || /<\/?[a-z][^>]*>|---UK---/i.test(article[key])) throw new Error(`Invalid article field: ${key}`);
  }
  if (!/[a-z]/i.test(article.title) || /[А-Яа-яІіЇїЄєҐґ]/.test(article.title + article.content)) throw new Error('English version is not English');
  if (article.content.split(/\s+/).length < 100 || article.content.split(/\s+/).length > 450) throw new Error('Expected a concise, sourced news article');
  const evidence = source.title + ' ' + source.text + ' ' + source.publishedAt + ' ' + source.pagePublishedAt;
  const supportedNumbers = new Set((evidence.match(/\d+(?:[.,]\d+)*/g) || []).map(numericKey));
  for (const number of (article.title + ' ' + article.excerpt + ' ' + article.content).match(/\d+(?:[.,]\d+)*/g) || []) {
    if (!supportedNumbers.has(numericKey(number))) throw new Error(`Unsupported numeric claim: ${number}`);
  }
  const currentYear = Number(day(now).slice(0, 4));
  if ((article.title + ' ' + article.titleUk).match(/\b20\d{2}\b/g)?.some(y => Number(y) < currentYear)) throw new Error('Old-year generated headline');
  if (/we (tested|drove|benchmarked)|our (testing|benchmarks)|ми (протестували|випробували)/i.test(article.content + article.contentUk)) throw new Error('Fabricated first-hand testing claim');
}
module.exports = { matchesCategory, categoryContext, CATEGORIES, TZ, day, allowedDays, fresh, safeUrl, canonical, identity, similar, assertSource, assertArticle };

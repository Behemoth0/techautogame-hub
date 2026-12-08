'use strict';
const crypto = require('node:crypto');
const CATEGORIES = ['tech', 'auto', 'gaming', 'auto-safety', 'auto-news', 'pc-hardware', 'gaming-news', 'ai', 'memes'];
const TZ = 'Europe/Kyiv';
function day(value = new Date()) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) throw new Error('Missing or invalid date');
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}
function allowedDays(now = new Date()) {
  const today = day(now);
  const previous = new Date(`${today}T12:00:00Z`);
  previous.setUTCDate(previous.getUTCDate() - 1);
  return [today, day(previous)];
}
function fresh(value, now = new Date()) {
  if (!value) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.getTime() <= new Date(now).getTime() && allowedDays(now).includes(day(date));
}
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
function assertSource(source, now = new Date()) {
  if (!safeUrl(source.url) || !fresh(source.publishedAt, now) || !fresh(source.pagePublishedAt, now)) throw new Error('Source must have RSS and publisher publication dates today or yesterday in Kyiv');
  if (!source.title || !source.text || source.text.length < 600) throw new Error('Insufficient source evidence');
  const year = Number(day(now).slice(0, 4));
  if ((source.title.match(/\b20\d{2}\b/g) || []).some(y => Number(y) < year)) throw new Error('Old-year headline rejected');
  if (source.text.includes('\uFFFD')) throw new Error('Source encoding is damaged');
}
function assertArticle(article, source, now = new Date()) {
  assertSource(source, now);
  const { hasUkrainianTranslation } = require('../../src/lib/translation-validation');
  if (!hasUkrainianTranslation(article)) throw new Error('Both complete English and Ukrainian versions are mandatory');
  for (const key of ['title', 'excerpt', 'content', 'titleUk', 'excerptUk', 'contentUk']) {
    if (typeof article[key] !== 'string' || article[key].includes('\uFFFD') || /https?:\/\/|\]\(|javascript:/i.test(article[key]) || /<\/?[a-z][^>]*>|---UK---/i.test(article[key])) throw new Error(`Invalid article field: ${key}`);
  }
  if (!/[a-z]/i.test(article.title) || /[А-Яа-яІіЇїЄєҐґ]/.test(article.title + article.content)) throw new Error('English version is not English');
  if (article.content.split(/\s+/).length < 100 || article.content.split(/\s+/).length > 450) throw new Error('Expected a concise, sourced news article');
  const evidence = source.title + ' ' + source.text + ' ' + source.publishedAt + ' ' + source.pagePublishedAt;
  const supportedNumbers = new Set((evidence.match(/\b\d+(?:[.,]\d+)*\b/g) || []).map(n => /^\d+$/.test(n) ? String(Number(n)) : n));
  for (const number of (article.title + ' ' + article.excerpt + ' ' + article.content).match(/\b\d+(?:[.,]\d+)*\b/g) || []) {
    if (!supportedNumbers.has(/^\d+$/.test(number) ? String(Number(number)) : number)) throw new Error(`Unsupported numeric claim: ${number}`);
  }
  const currentYear = Number(day(now).slice(0, 4));
  if ((article.title + ' ' + article.titleUk).match(/\b20\d{2}\b/g)?.some(y => Number(y) < currentYear)) throw new Error('Old-year generated headline');
  if (/we (tested|drove|benchmarked)|our (testing|benchmarks)|ми (протестували|випробували)/i.test(article.content + article.contentUk)) throw new Error('Fabricated first-hand testing claim');
}
module.exports = { CATEGORIES, TZ, day, allowedDays, fresh, safeUrl, canonical, identity, similar, assertSource, assertArticle };

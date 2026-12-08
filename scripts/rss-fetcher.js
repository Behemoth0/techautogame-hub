'use strict';
const fs = require('node:fs');
const path = require('node:path');
const RSSParser = require('rss-parser');
const cheerio = require('cheerio');
const { CATEGORIES, fresh, safeUrl, canonical, similar, assertSource } = require('./lib/news-policy');
const parser = new RSSParser({ timeout: 20000, headers: { 'User-Agent': 'TechAutoGame/3.0 (+https://techautogame-hub.vercel.app)' } });
const FEEDS = {
 tech: ['https://www.theverge.com/rss/index.xml', 'https://www.engadget.com/rss.xml', 'https://feeds.arstechnica.com/arstechnica/index'],
 auto: ['https://electrek.co/feed/', 'https://www.autocar.co.uk/rss', 'https://www.autoevolution.com/rss/news.xml'],
 gaming: ['https://www.pcgamer.com/rss/', 'https://www.eurogamer.net/?format=rss', 'https://www.gamespot.com/feeds/mashup/'],
 'auto-safety': ['https://electrek.co/feed/', 'https://www.autocar.co.uk/rss', 'https://www.autoevolution.com/rss/news.xml'],
 'auto-news': ['https://www.autocar.co.uk/rss', 'https://electrek.co/feed/', 'https://www.autoevolution.com/rss/news.xml'],
 'pc-hardware': ['https://www.tomshardware.com/feeds/all', 'https://www.pcgamer.com/rss/', 'https://www.techpowerup.com/rss/news'],
 'gaming-news': ['https://www.gamespot.com/feeds/mashup/', 'https://www.eurogamer.net/?format=rss', 'https://www.pcgamer.com/rss/'],
 ai: ['https://techcrunch.com/category/artificial-intelligence/feed/', 'https://www.theverge.com/rss/index.xml', 'https://feeds.arstechnica.com/arstechnica/index'],
 memes: ['https://www.theverge.com/rss/index.xml', 'https://knowyourmeme.com/newsfeed.rss', 'https://www.pcgamer.com/rss/', 'https://www.eurogamer.net/?format=rss'],
};
const MATCH = {
 'auto-safety': /\b(safety|recall|crash|collision|adas|brak\w*|airbag|autopilot|self.driving|autonomous|ncap|iihs)\b/i,
 'pc-hardware': /\b(gpu|cpu|nvidia|radeon|ryzen|intel|motherboard|ssd|ddr5|ram|graphics card|processor|hardware)\b/i,
 ai: /\b(ai|artificial intelligence|openai|chatgpt|gemini|claude|llm|anthropic|machine learning)\b/i,
 memes: /\b(meme|viral|internet culture|tiktok|reddit|streamer|twitch)\b/i,
};
function publishedDate($) {
  for (const selector of ['meta[property="article:published_time"]', 'meta[name="datePublished"]', 'meta[itemprop="datePublished"]', 'time[itemprop="datePublished"]']) {
    const value = $(selector).first().attr('content') || $(selector).first().attr('datetime');
    if (value) return value;
  }
  let found;
  function scan(value) {
    if (!value || typeof value !== 'object' || found) return;
    if (value.datePublished && /Article|Posting|Report/i.test(JSON.stringify(value['@type'] || ''))) found = value.datePublished;
    else for (const nested of Object.values(value)) if (typeof nested === 'object') Array.isArray(nested) ? nested.forEach(scan) : scan(nested);
  }
  $('script[type="application/ld+json"]').each((_, element) => { try { scan(JSON.parse($(element).text())); } catch {} });
  return found;
}
async function readPublisher(candidate, now = new Date()) {
  if (!safeUrl(candidate.url)) throw new Error('Invalid source URL');
  const response = await fetch(candidate.url, { signal: AbortSignal.timeout(25000), headers: { 'User-Agent': 'TechAutoGame/3.0 News Reader' } });
  if (!response.ok || !safeUrl(response.url)) throw new Error(`Publisher unavailable: ${response.status}`);
  const html = await response.text();
  if (html.length > 4000000) throw new Error('Publisher page too large');
  const $ = cheerio.load(html);
  const pagePublishedAt = publishedDate($);
  $('script,style,nav,footer,header,aside,form').remove();
  let paragraphs = $('article p').map((_, element) => $(element).text().trim()).get();
  if (paragraphs.join(' ').length < 600) paragraphs = $('main p').map((_, element) => $(element).text().trim()).get();
  const text = [...new Set(paragraphs)].join('\n\n').slice(0, 18000);
  const source = { ...candidate, url: canonical(response.url), pagePublishedAt, text };
  assertSource(source, now);
  return source;
}
async function fetchTrends(now = new Date()) {
  const feeds = [...new Set(Object.values(FEEDS).flat())];
  const results = await Promise.all(feeds.map(async url => {
    try { return [url, (await parser.parseURL(url)).items || []]; }
    catch (error) { console.warn(`Feed unavailable: ${url}: ${error.message}`); return [url, []]; }
  }));
  const byFeed = new Map(results);
  const all = results.flatMap(([, items]) => items);
  const output = { fetchedAt: now.toISOString(), categories: {} };
  for (const category of CATEGORIES) {
    const seen = new Set();
    const candidates = FEEDS[category].flatMap(url => byFeed.get(url)).filter(item => {
      if (typeof item?.title !== 'string' || item.title.length < 15 || !item?.link || !safeUrl(item.link) || !fresh(item.isoDate || item.pubDate, now)) return false;
      if (MATCH[category] && !MATCH[category].test(category === 'memes' ? item.title : item.title + ' ' + (item.contentSnippet || ''))) return false;
      const url = canonical(item.link); if (seen.has(url)) return false; seen.add(url); return true;
    }).map(item => {
      const domains = new Set(all.filter(other => fresh(other.isoDate || other.pubDate, now) && similar(item.title, other.title || '') && safeUrl(other.link)).map(other => new URL(other.link).hostname));
      const age = (now - new Date(item.isoDate || item.pubDate)) / 3600000;
      return { title: item.title, url: canonical(item.link), publishedAt: item.isoDate || item.pubDate, score: domains.size * 100 - age, corroboratingPublishers: domains.size };
    }).sort((a, b) => b.score - a.score).slice(0, 12);
    output.categories[category] = candidates;
    console.log(`${category}: ${candidates.length} fresh candidates`);
  }
  fs.mkdirSync(path.join(process.cwd(), 'work'), { recursive: true });
  fs.writeFileSync(path.join(process.cwd(), 'work/trends.json'), JSON.stringify(output, null, 2));
  return output;
}
if (require.main === module) fetchTrends().then(() => process.exit(0)).catch(error => { console.error(error.message); process.exit(1); });
module.exports = { FEEDS, publishedDate, readPublisher, fetchTrends };

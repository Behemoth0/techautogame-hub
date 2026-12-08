const test = require('node:test');
const assert = require('node:assert/strict');
const cheerio = require('cheerio');
const { allowedDays, fresh, assertSource, assertArticle, similar } = require('./lib/news-policy');
const { publishedDate } = require('./rss-fetcher');
const { writePost } = require('./generate-content');
const now = new Date('2026-12-08T08:00:00Z');
const source = { title: 'New graphics driver released', url: 'https://example.com/news/driver', publishedAt: '2026-12-08T06:00:00Z', pagePublishedAt: '2026-12-08T05:00:00Z', text: 'The manufacturer released a new graphics driver today. '.repeat(30) };
const article = {
 title: 'Manufacturer releases new graphics driver', excerpt: 'A new graphics driver is available.',
 content: '## A new driver\n\n' + 'The manufacturer has released a new graphics driver. The announcement describes the driver as available to users and provides information about the release. '.repeat(5),
 titleUk: 'Виробник випустив новий графічний драйвер', excerptUk: 'Користувачам доступний новий графічний драйвер.',
 contentUk: '## Новий драйвер\n\n' + 'Виробник випустив новий графічний драйвер. В оголошенні зазначено, що драйвер доступний користувачам, і наведено інформацію про випуск. '.repeat(5),
};
test('Kyiv calendar window is exactly today and yesterday, including year boundary and DST', () => {
 assert.deepEqual(allowedDays(now), ['2026-12-08', '2026-12-07']);
 assert.equal(fresh('2026-12-06T23:00:00Z', now), true); // Kyiv: Dec 7
 assert.equal(fresh('2026-12-06T21:59:59Z', now), false);
 assert.equal(fresh('2026-12-08T09:00:00Z', now), false);
 assert.equal(fresh(undefined, now), false);
 assert.deepEqual(allowedDays(new Date('2026-12-31T22:30:00Z')), ['2027-01-01', '2026-12-31']);
 assert.deepEqual(allowedDays(new Date('2026-03-29T01:30:00Z')), ['2026-03-29', '2026-03-28']);
});
test('recent RSS cannot launder an old original page or an undated source', () => {
 assert.doesNotThrow(() => assertSource(source, now));
 assert.throws(() => assertSource({ ...source, pagePublishedAt: '2025-12-08T05:00:00Z' }, now));
 assert.throws(() => assertSource({ ...source, pagePublishedAt: undefined }, now));
 assert.throws(() => assertSource({ ...source, title: 'Best graphics cards of 2025' }, now));
});
test('publisher original date is used instead of a modified timestamp', () => {
 const $ = cheerio.load('<script type="application/ld+json">{"@graph":[{"@type":"NewsArticle","datePublished":"2025-01-01","dateModified":"2026-12-08"}]}</script>');
 assert.equal(publishedDate($), '2025-01-01');
});
test('missing translations, invented numbers, old years and fabricated tests are rejected', () => {
 assert.doesNotThrow(() => assertArticle(article, source, now));
 assert.throws(() => assertArticle({ ...article, contentUk: article.content }, source, now));
 assert.throws(() => assertArticle({ ...article, content: article.content + ' It is 35 percent faster.' }, source, now));
 assert.throws(() => assertArticle({ ...article, title: 'Best drivers in 2025' }, source, now));
 assert.throws(() => assertArticle({ ...article, content: article.content + ' We tested this driver.' }, source, now));
 assert.throws(() => assertArticle({ ...article, content: article.content + ' [link](javascript:alert(1))' }, source, now));
});
test('publication stores both languages, source and original publication date in one file', () => {
 const post = writePost({ ...article, newsDate: '2026-12-08' }, source, 'pc-hardware', now);
 assert.ok(post.file.startsWith('2026-12-08-pc-hardware-'));
 assert.ok(post.contents.includes('---UK---'));
 assert.ok(post.contents.includes('pipelineVersion: 3'));
 assert.ok(post.contents.includes(source.url));
 assert.ok(require('gray-matter')(post.contents).data.image.startsWith('https://'));
 assert.ok(post.contents.includes('imageCredit:'));
 assert.ok(post.contents.includes('imageLicense:'));
 assert.equal(similar('New graphics driver released by manufacturer', 'Manufacturer releases new graphics driver'), true);
});


test('free-model failover preserves budgets and ignores thought text', () => {
 const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), cp = require('node:child_process');
 const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'news-model-test-'));
 assert.ok(directory.startsWith(path.join(os.tmpdir(), 'news-model-test-')));
 try {
  const modulePath = require.resolve('./generate-content');
  const code = "const assert=require('node:assert/strict');process.env.GEMINI_API_KEY='test';let calls=[];global.fetch=async(url)=>{calls.push(url);return calls.length===1?{ok:false,status:429}:{ok:true,json:async()=>({candidates:[{finishReason:'STOP',content:{parts:[{thought:true,text:'not JSON'},{text:JSON.stringify({ok:true})}]}}]})}};const {askGemini}=require("+JSON.stringify(modulePath)+");(async()=>{const state={date:'2026-12-08',requests:0};assert.deepEqual(await askGemini('test',state),{ok:true});assert.equal(state.requests,2);assert.ok(calls[0].includes('gemini-3.5-flash-lite'));assert.ok(calls[1].includes('gemma-4-26b-a4b-it'));console.log('PASS')})().catch(e=>{console.error(e);process.exitCode=1});";
  assert.ok(cp.execFileSync(process.execPath, ['-e', code], { cwd: directory, encoding: 'utf8' }).includes('PASS'));
 } finally { fs.rmSync(directory, { recursive: true, force: true }); }
});


test('news listings expire old stories after Kyiv midnight without relabelling them', () => {
 const { isCurrentNews } = require('../src/lib/news-dates');
 const record = { verifiedNews: true, pipelineVersion: 3, newsDate: '2026-12-07' };
 assert.equal(isCurrentNews(record, new Date('2026-12-08T08:00:00Z')), true);
 assert.equal(isCurrentNews(record, new Date('2026-12-08T22:01:00Z')), false);
 assert.equal(isCurrentNews({ ...record, verifiedNews: false }, now), false);
 assert.equal(isCurrentNews({ ...record, newsDate: undefined }, now), false);
});


test('vehicle news cannot be filled with grid-storage or unrelated stories', () => {
 const { matchesCategory } = require('./lib/news-policy');
 assert.equal(matchesCategory('auto-news', 'Britain backs big batteries and pumped hydro storage'), false);
 assert.equal(matchesCategory('auto-news', 'Lucid unveils new electric SUV'), true);
 assert.equal(matchesCategory('memes', 'Bethesda invites terminally ill Elder Scrolls fan'), false);
 assert.equal(matchesCategory('memes', 'Reddit introduces new AI chatbots'), false);
 assert.equal(matchesCategory('memes', 'A new cat meme goes viral'), true);
});

test('numbers embedded in model names and equivalent decimal formatting remain supported', () => {
 const evidence = { ...source, title: 'A new Model M7 graphics driver', text: source.text + 'Model M7 and 1,000 tests.' };
 assert.doesNotThrow(() => assertArticle({ ...article, content: article.content + ' Model 7 had 1000 tests.' }, evidence, now));
});

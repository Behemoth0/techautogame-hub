const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const matter = require('gray-matter');
const { hasUkrainianTranslation } = require('../src/lib/translation-validation');
const { readArticle, audit } = require('./audit-translations');
const { translate } = require('./translate-existing');

const post = {
  title: 'A guide to choosing a gaming laptop',
  excerpt: 'Compare the display, graphics and cooling before buying.',
  content: '## Choosing a laptop\n\nCompare the display, graphics and cooling before buying a gaming laptop. Check the price and warranty too.',
  titleUk: 'Як вибрати ігровий ноутбук',
  excerptUk: 'Порівняйте екран, відеокарту й охолодження перед покупкою.',
  contentUk: '## Вибір ноутбука\n\nПорівняйте екран, відеокарту й охолодження перед покупкою ігрового ноутбука. Також перевірте ціну та гарантію.',
};

test('rejects the old English fallback, including files with a UK marker', () => {
  assert.equal(hasUkrainianTranslation({ ...post, contentUk: post.content }), false);
  assert.equal(hasUkrainianTranslation({ ...post, titleUk: post.title }), false);
  assert.equal(hasUkrainianTranslation({ ...post, excerptUk: post.excerpt }), false);
  assert.equal(hasUkrainianTranslation({ ...post, contentUk: '' }), false);
  assert.equal(hasUkrainianTranslation({ ...post, contentUk: post.contentUk + '\uFFFD' }), false);
  assert.equal(hasUkrainianTranslation(post), true);
});

test('audit recognizes CRLF, quoted YAML and missing or duplicate translations', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'translation-test-'));
  try {
    const { content, contentUk, ...metadata } = post;
    const body = matter.stringify(`${content}\n\n---UK---\n\n${contentUk}`, metadata);
    fs.writeFileSync(path.join(directory, 'complete.md'), body.replace(/\n/g, '\r\n'));
    fs.writeFileSync(path.join(directory, 'duplicate.md'), matter.stringify(`${content}\n\n---UK---\n\n${content}`, metadata));
    fs.writeFileSync(path.join(directory, 'missing.md'), matter.stringify(content, metadata));
    assert.equal(readArticle(path.join(directory, 'complete.md')).contentUk.replace(/\r\n/g, '\n'), contentUk);
    assert.deepEqual(audit(directory), { total: 3, translated: 1, incomplete: ['duplicate.md', 'missing.md'] });
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test('translation API rejects truncated and English responses before saving', async () => {
  const originalFetch = global.fetch;
  try {
    global.fetch = async () => ({ ok: true, status: 200, json: async () => ({ candidates: [{ finishReason: 'MAX_TOKENS' }] }) });
    await assert.rejects(translate(post), /Incomplete translation/);
    const response = { titleUk: post.title, excerptUk: post.excerpt, contentUk: post.content };
    global.fetch = async () => ({ ok: true, status: 200, json: async () => ({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify({ translations: [{ index: 0, ...response }] }) }] } }] }) });
    await assert.rejects(translate(post), /validation failed/);
    response.titleUk = post.titleUk;
    response.excerptUk = post.excerptUk;
    response.contentUk = post.contentUk;
    assert.deepEqual(await translate(post), { index: 0, ...response });
  } finally { global.fetch = originalFetch; }
});


test('daily free quota stops immediately without retrying or changing providers', async () => {
  const originalFetch = global.fetch;
  let requests = 0;
  try {
    global.fetch = async () => {
      requests++;
      return { ok: false, status: 429, json: async () => ({ error: { details: [{ violations: [{ quotaId: 'GenerateRequestsPerDayPerProjectPerModel-FreeTier' }] }] } }) };
    };
    await assert.rejects(translate(post), /Daily free quota exhausted/);
    assert.equal(requests, 1);
  } finally { global.fetch = originalFetch; }
});

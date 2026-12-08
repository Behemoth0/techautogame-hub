const test = require('node:test');
const assert = require('node:assert/strict');
const { getArticleImage } = require('../src/lib/article-images');
const catalog = require('../src/lib/news-images.json');

test('every category has a non-empty credited image, including old records without image fields', () => {
  for (const category of ['tech', 'auto', 'gaming', 'auto-news', 'auto-safety', 'pc-hardware', 'gaming-news', 'ai', 'memes']) {
    const result = getArticleImage({ title: 'A newly published story', category });
    assert.ok(result.image.startsWith('https://'));
    for (const key of ['imageCredit', 'imageLicense', 'imageSource', 'imageCaptionEn', 'imageCaptionUk']) assert.ok(result[key]);
    assert.equal(result.imageIllustrative, true);
  }
});
test('specific subjects use appropriate images and disclose illustrative variants', () => {
  assert.equal(getArticleImage({ title: 'Roman Space Telescope first images', category: 'tech' }).image, catalog.roman.url);
  assert.equal(getArticleImage({ title: 'Lucid Gravity GT-S', category: 'auto' }).image, catalog.lucid.url);
  assert.equal(getArticleImage({ title: 'Tesla FSD in China', category: 'auto-safety' }).image, catalog.tesla.url);
  assert.equal(getArticleImage({ title: 'Britain backs pumped hydro storage', category: 'tech' }).image, catalog.energy.url);
  assert.equal(getArticleImage({ title: 'Bethesda Elder Scrolls fan visit', category: 'gaming-news' }).image, catalog.bethesda.url);
  assert.match(catalog.lucid.captionEn, /not a photograph of the new GT-S/);
});

'use strict';
const fs = require('node:fs');
const path = require('node:path');
const matter = require('gray-matter');
const { CATEGORIES, fresh, safeUrl } = require('./lib/news-policy');
const { hasUkrainianTranslation } = require('../src/lib/translation-validation');
function check(directory = path.join(process.cwd(), 'content/posts')) {
  if (!fs.existsSync(path.join(process.cwd(), 'content/news-v3.json'))) throw new Error('Fresh replacement has not been activated; old archive must not be published as fresh news');
  const files = fs.readdirSync(directory).filter(f => /\.mdx?$/.test(f));
  if (!files.length) { console.log('No verified fresh news available yet; no legacy fallback is published.'); return; }
  const sources = new Set();
  for (const file of files) {
    const { data, content } = matter(fs.readFileSync(path.join(directory, file), 'utf8'));
    const [en, uk] = content.split(/^---UK---\s*$/m);
    if (data.pipelineVersion !== 3 || data.verifiedNews !== true || !CATEGORIES.includes(data.category)
      || !safeUrl(data.sourceUrl) || !data.verifiedAt || !fresh(data.sourcePublishedAt, data.verifiedAt)
      || !hasUkrainianTranslation({ ...data, content: en, contentUk: uk })) throw new Error(`Invalid bilingual news record: ${file}`);
    if (sources.has(data.sourceUrl)) throw new Error(`Duplicate source URL: ${file}`);
    sources.add(data.sourceUrl);
  }
  console.log(`PASS: ${files.length} verified bilingual news articles; no legacy articles.`);
}
if (require.main === module) { try { check(); } catch (error) { console.error(error.message); process.exitCode = 1; } }
module.exports = { check };

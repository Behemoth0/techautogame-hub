const fs = require('node:fs');
const path = require('node:path');
const matter = require('gray-matter');
const { hasUkrainianTranslation } = require('../src/lib/translation-validation');

function readArticle(filePath) {
  const { data, content } = matter(fs.readFileSync(filePath, 'utf8'));
  const [english, ukrainian] = content.split(/^---UK---\s*$/m);
  return { ...data, content: english.trim(), contentUk: ukrainian?.trim() || '' };
}

function audit(directory = path.join(process.cwd(), 'content/posts')) {
  const files = fs.readdirSync(directory).filter(f => /\.mdx?$/.test(f)).sort();
  const incomplete = files.filter(f => !hasUkrainianTranslation(readArticle(path.join(directory, f))));
  return { total: files.length, translated: files.length - incomplete.length, incomplete };
}

if (require.main === module) {
  const report = audit();
  console.log(JSON.stringify(report, null, 2));
  if (process.argv.includes('--strict') && report.incomplete.length) process.exitCode = 1;
}

module.exports = { readArticle, audit };

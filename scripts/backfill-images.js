const fs = require('node:fs');
const path = require('node:path');
const matter = require('gray-matter');
const { getArticleImage } = require('../src/lib/article-images');
function backfill(directory = path.join(process.cwd(), 'content/posts')) {
  let updated = 0;
  for (const file of fs.readdirSync(directory).filter(name => /\.mdx?$/.test(name))) {
    const filePath = path.join(directory, file);
    const { data, content } = matter(fs.readFileSync(filePath, 'utf8'));
    const fields = getArticleImage(data);
    if (Object.entries(fields).every(([key, value]) => data[key] === value)) continue;
    fs.writeFileSync(filePath, matter.stringify(content, { ...data, ...fields }));
    updated++;
  }
  console.log(`Added/updated image metadata: ${updated} articles`);
}
if (require.main === module) backfill();
module.exports = { backfill };

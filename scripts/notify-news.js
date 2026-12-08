'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { CATEGORIES, allowedDays } = require('./lib/news-policy');
async function main() {
  const reportPath = path.join(process.cwd(), 'work/news-report.json');
  const report = fs.existsSync(reportPath) ? JSON.parse(fs.readFileSync(reportPath, 'utf8')) : { published: [], skipped: CATEGORIES, errors: [{ reason: 'Pipeline failed before generating its report' }] };
  const committed = process.env.NEWS_COMMITTED === 'true';
  const lines = [
    '📰 TechAutoGame — перевірка свіжих новин',
    `Дозволені дати (Київ): ${(report.allowedDays || allowedDays()).join(', ')}`,
    committed ? `✅ Збережено в main: ${report.published.length} нових статей (EN + UK). Сайт оновлюється.` : 'ℹ️ Нові статті не опубліковано в main.',
    ...CATEGORIES.map(category => { const stats = report.categories?.[category]; return `${category}: ${committed ? stats?.added || 0 : 0} нових; ${stats?.alreadyPublished || 0} вже додано сьогодні`; }),
  ];
  if (report.skipped?.length) lines.push(`⚠️ Не виконано денний план: ${report.skipped.join(', ')}. Без вигаданих або застарілих замін.`);
  if (report.errors?.length) lines.push(`Відхилень/помилок: ${report.errors.length}. ${report.errors.at(-1).reason.slice(0, 300)}`);
  if (committed) for (const article of report.published.slice(0, 9)) lines.push(`• ${article.title}\nhttps://techautogame-hub.vercel.app/blog/${article.file.replace(/\.md$/, '')}`);
  const text = lines.join('\n').slice(0, 4000);
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) throw new Error('Telegram credentials are missing; no notification sent');
  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST', signal: AbortSignal.timeout(20000), headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
  });
  const result = await response.json();
  if (!response.ok || result.ok !== true) throw new Error(`Telegram rejected notification: HTTP ${response.status}`);
  console.log('Telegram notification delivered.');
}
if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { main };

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

function isCurrentNews(post, now = new Date()) {
  if (!post || post.verifiedNews !== true || post.pipelineVersion !== 3 || (!post.newsDate && !post.sourcePublishedAt)) return false;
  try {
    const storyDay = post.newsDate ? (typeof post.newsDate === 'string' ? post.newsDate : day(post.newsDate)) : day(post.sourcePublishedAt);
    return allowedDays(now).includes(storyDay);
  } catch { return false; }
}
module.exports = { TZ, day, allowedDays, fresh, isCurrentNews };

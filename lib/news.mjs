import { rssFeeds } from './rss-feeds.mjs';
import { parseRss, readFeed } from './rss.mjs';
const MAX_AGE = 7 * 24 * 60 * 60 * 1000;
const REFRESH_MS = 15 * 60 * 1000;
export const sourceCount = rssFeeds.length;
let cache;
let pending;
const previous = new Map();

export function normalizeArticles(payload, provider, now = Date.now()) {
 const records = payload?.results;
 if (!Array.isArray(records)) throw new Error('Invalid news response');
 return records.flatMap(record => {
  if (!record || typeof record.title !== 'string' || typeof record.url !== 'string') return [];
  let url;
  try { url = new URL(record.url); } catch { return []; }
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) return [];
  url.hash = '';
  for (const key of [...url.searchParams.keys()]) if (/^(utm_|fbclid$|gclid$)/i.test(key)) url.searchParams.delete(key);
  const rawDate = record.published_at;
  if (typeof rawDate !== 'string') return [];
  const date = Date.parse(rawDate);
  if (!Number.isFinite(date) || date > now || date < now - MAX_AGE) return [];
  const title = record.title.replace(/\s+/g, ' ').trim().slice(0, 400);
  if (title.length < 8) return [];
  return [{
   title, summary:typeof record.summary === 'string' ? record.summary.replace(/<[^>]*>/g,'').trim().slice(0,600) : '', url: url.href, date: new Date(date).toISOString(),
   dateLabel:'Published',
   publisher:typeof record.news_site === 'string' ? record.news_site.slice(0,80) : url.hostname,
   provider, category:rssFeeds.find(feed => feed.id === provider)?.category ?? 'Thailand', kind:'Changed',
  }];
 });
}

export function mergeArticles(lists) {
 const seenUrls = new Set(), seenTitles = new Set();
 return lists.flat().sort((a, b) => b.date.localeCompare(a.date)).filter(article => {
  const key = article.title.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  if (seenUrls.has(article.url) || seenTitles.has(key)) return false;
  seenUrls.add(article.url); seenTitles.add(key); return true;
 });
}

export async function getNews(fetcher = fetch, now = Date.now()) {
 if (cache && now - cache.checkedAt < (cache.unavailable.length ? 60_000 : REFRESH_MS)) return cache;
 if (pending) return pending;
 pending = (async () => {
  const sources = rssFeeds;
  const results = await Promise.allSettled(sources.map(async source => {
   const saved = previous.get(source.id);
   if (saved && now - saved.fetchedAt < REFRESH_MS) return saved.articles;
   const response = await fetcher(source.url, {signal:AbortSignal.timeout(8_000),headers:{Accept:'application/rss+xml, application/atom+xml, application/xml, text/xml'}});
   if (!response.ok) { await response.body?.cancel(); throw new Error('HTTP '+response.status); }
   const payload = {results:parseRss(await readFeed(response),source)};
   const articles = normalizeArticles(payload, source.id, now);
   previous.set(source.id, {articles, fetchedAt:now});
   return articles;
  }));
  const unavailable = [], stale = [], sourceStatus = [];
  const lists = results.map((result, index) => {
   const id=sources[index].id;
   if (result.status === 'fulfilled') { sourceStatus.push({name:id,status:'available',count:result.value.length}); return result.value; }
   unavailable.push(id);
   const saved = previous.get(id);
   const articles = saved && now - saved.fetchedAt < 24 * 60 * 60 * 1000 ? saved.articles.filter(article => Date.parse(article.date) >= now - MAX_AGE) : [];
   if (articles.length) stale.push(id);
   sourceStatus.push({name:id,status:articles.length ? 'cached' : 'unavailable',count:articles.length,reason:result.reason instanceof Error ? result.reason.message : 'Feed request failed'});
   return articles;
  });
  cache = {articles:mergeArticles(lists),checkedAt:now,unavailable,stale,sourceStatus};
  return cache;
 })();
 try { return await pending; } finally { pending = undefined; }
}




import assert from 'node:assert/strict';
import { rssFeeds } from '../lib/rss-feeds.mjs';
import { normalizeArticles, mergeArticles, getNews, sourceCount } from '../lib/news.mjs';
import { parseRss, readFeed } from '../lib/rss.mjs';

const now=Date.parse('2026-09-19T12:00:00Z');
const feed=rssFeeds[0];
const story={title:'กรมรางรายงานความคืบหน้ารถไฟสายใหม่',summary:'รายละเอียดจากหน่วยงาน',url:'https://example.org/rail?utm_source=test',published_at:'2026-09-19T10:00:00Z',news_site:feed.publisher};
const normalized=normalizeArticles({results:[story,{...story,url:'javascript:alert(1)'},{...story,published_at:'2026-09-20T00:00:00Z'},{...story,published_at:'not-a-date'},{...story,published_at:'2025-01-01T00:00:00Z'}]},feed.id,now);
assert.equal(normalized.length,1);
assert.equal(normalized[0].url,'https://example.org/rail');
assert.equal(normalized[0].kind,'Changed');
assert.equal(normalized[0].category,'Transport');
assert.equal(normalized[0].dateLabel,'Published');
assert.equal(mergeArticles([normalized,normalized]).length,1);
assert.throws(()=>normalizeArticles({error:'rate limited'},feed.id,now));

let calls=0;
const rss='<rss version="2.0"><channel><item><title><![CDATA[กรมรางรายงานความคืบหน้ารถไฟสายใหม่]]></title><link>https://example.org/rail?utm_source=rss</link><pubDate>Sat, 19 Sep 2026 10:00:00 GMT</pubDate><description><![CDATA[<p>รายละเอียดจากหน่วยงาน</p>]]></description></item></channel></rss>';
const success=async url=>{calls++;const index=rssFeeds.findIndex(item=>item.url===url);assert.notEqual(index,-1,'Only configured Thailand sources may be fetched');return new Response(rss.replaceAll('rail?','rail-'+index+'?').replaceAll('รถไฟสายใหม่','รถไฟสายใหม่ '+index));};
const [first,second]=await Promise.all([getNews(success,now),getNews(success,now)]);
assert.equal(sourceCount,2);assert.equal(calls,2);assert.deepEqual(first,second);assert.equal(first.articles.length,2);
await getNews(success,now+1_000);assert.equal(calls,2);
const failure=async()=>new Response('Unavailable',{status:503});
const stale=await getNews(failure,now+16*60_000);
assert.equal(stale.articles.length,2);assert.deepEqual(stale.stale,rssFeeds.map(item=>item.id));
const expired=await getNews(failure,now+25*60*60_000);
assert.equal(expired.articles.length,0);assert.deepEqual(expired.unavailable,rssFeeds.map(item=>item.id));

assert.equal(rssFeeds.length,2);
assert.equal(feed.url,'https://www.drt.go.th/topics/public-relations/feed');
assert.equal(rssFeeds[1].url,'https://thestandard.co/category/news/feed/');
assert.equal(rssFeeds[1].publisher,'THE STANDARD');
assert.equal(new Set(rssFeeds.map(item=>item.url)).size,rssFeeds.length);
assert.equal(parseRss(rss,feed)[0].title,story.title);
const rdf='<rdf:RDF xmlns:rdf="urn:rdf" xmlns:dc="urn:dc"><item><title>ข่าวระบบราง</title><link>https://example.org/rail-2</link><dc:date>2026-09-19T10:00:00Z</dc:date></item></rdf:RDF>';
assert.equal(parseRss(rdf,feed)[0].published_at,'2026-09-19T10:00:00Z');
const atom='<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>ข่าวระบบรางรายการใหม่</title><link rel="alternate" href="/discovery"/><published>2026-09-19T10:00:00Z</published></entry></feed>';
assert.equal(parseRss(atom,feed)[0].url,'https://www.drt.go.th/discovery');
assert.throws(()=>parseRss('<html>Access denied</html>',feed));
assert.throws(()=>parseRss('<rss><channel></rss>',feed));
assert.throws(()=>parseRss('<!DOCTYPE rss [<!ENTITY x "boom">]><rss/>',feed));
assert.equal(await readFeed(new Response(rss)),rss);
await assert.rejects(()=>readFeed(new Response('x'.repeat(2*1024*1024+1))));

const boilerplate=parseRss(rss.replace('รายละเอียดจากหน่วยงาน</p>','รายละเอียดจากหน่วยงาน</p> The post copied text appeared first on Publisher.'),feed)[0];
assert.equal(boilerplate.summary,'รายละเอียดจากหน่วยงาน');
assert.equal(normalizeArticles({results:[{...story,summary:'x'.repeat(3000)}]},feed.id,now)[0].summary.length,600);
console.log('Two-source Thailand isolation, normalization, RSS parsing, caching and outage fallback pass.');

import { XMLBuilder } from 'fast-xml-parser';
import { getPublishedChangelog } from '../../lib/published-changelog.mjs';

export const dynamic = 'force-static';
export const revalidate = 900;

// Same fallback as lib/site-metadata.ts; this file stays plain JS so the feed check can import it.
const site = process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.NEXT_PUBLIC_VERCEL_URL ? `https://${process.env.NEXT_PUBLIC_VERCEL_URL}` : 'http://localhost:5173');
const escapeHtml = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export async function GET() {
 const { articles } = await getPublishedChangelog();
 if (!articles.length) throw new Error('No published stories available; keep the previous feed.');
 const xml = new XMLBuilder({ignoreAttributes:false,suppressBooleanAttributes:false}).build({
  rss: {
   '@_version':'2.0', '@_xmlns:atom':'http://www.w3.org/2005/Atom',
   channel: {
    title:'Thailand Changelog | Patch notes for Thailand',
    link:site,
    description:'เรื่องที่เปลี่ยนไปในไทย เขียนสั้นๆ แบบ patch notes เกม พร้อมลิงก์ที่มาทุกข้อ',
    language:'th',
    'atom:link':{'@_href':`${site}/feed.xml`,'@_rel':'self','@_type':'application/rss+xml'},
    item:articles.slice(0,100).map(article => ({
     title:`[${article.kind}] ${article.title}`,
     link:article.url,
     guid:{'@_isPermaLink':'true','#text':article.url},
     pubDate:new Date(article.date).toUTCString(),
     category:article.category,
     description:`<p>${escapeHtml(article.note)}</p><p>ที่มา: ${escapeHtml(article.publisher)}</p>`,
    })),
   },
  },
 });
 return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n${xml}`, {
  headers:{'Content-Type':'application/rss+xml; charset=utf-8'},
 });
}

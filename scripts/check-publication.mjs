import assert from 'node:assert/strict';
import { loadArchive, getPublishedChangelog } from '../lib/published-changelog.mjs';
import { applyPatchTitles, writePatchTitles } from '../lib/patch-titles.mjs';
import { mergeEditions } from '../lib/edition-archive.mjs';
import { TITLE_STYLE_VERSION, THAILAND_POLICY, isPublishedThailand } from '../lib/editorial-policy.mjs';

const article={title:'ข่าวเดิม',originalTitle:'กรมราง ปรับเส้นทาง รถไฟ ในกรุงเทพฯ',summary:'กรมรางรายงานการปรับเส้นทาง',note:'กรมรางรายงานการปรับเส้นทาง',url:'https://example.org/publication-test',date:'2000-01-01',provider:'Example',publisher:'Example',category:'Transport',kind:'Changed'};
const entry={sourceId:0,title:'Changed: กรมราง ปรับเส้นทาง รถไฟ ในกรุงเทพฯ',kind:'Changed',worldwide:true,scopeReason:'Relevant Thailand transport change'};
const corrected=applyPatchTitles([article],{entries:[entry]},'groq','test')[0];
assert.equal(corrected.title,'กรมราง ปรับเส้นทาง รถไฟ ในกรุงเทพฯ');
assert.equal(corrected.url,article.url);assert.equal(corrected.summary,article.summary);
assert.ok(isPublishedThailand(corrected));
assert.ok(!isPublishedThailand({...corrected,worldwide:false}));
assert.ok(!isPublishedThailand({...corrected,titleStyleVersion:TITLE_STYLE_VERSION-1}));
for(const bad of [{...entry,worldwide:undefined},{...entry,scopeReason:''},{...entry,sourceId:2},{...entry,kind:'Invented'}]) assert.throws(()=>applyPatchTitles([article],{entries:[bad]}));
assert.equal(mergeEditions([article],[corrected])[0].worldwide,true);
const rejected={...corrected,worldwide:false,titleRevision:corrected.titleRevision+1,scopeReason:'Insufficient context'};
assert.equal(mergeEditions([corrected],[rejected])[0].worldwide,false);
assert.equal(mergeEditions([rejected],[corrected])[0].worldwide,false);

await writePatchTitles([article],{apiKey:'test',fetcher:async(_,options)=>{
 const body=JSON.parse(options.body);
 assert.ok(body.messages[0].content.includes(THAILAND_POLICY));
 assert.deepEqual(JSON.parse(body.messages[1].content)[0],{sourceId:0,headline:article.originalTitle,sourceContext:article.note,publisher:article.publisher});
 return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({entries:[{sourceId:0,title:entry.title,kind:entry.kind,eligible:true,eligibilityReason:entry.scopeReason}]})}}]});
}});
await assert.rejects(writePatchTitles([article],{apiKey:'test',fetcher:async()=>new Response('',{status:429})}));

const oldFetch=globalThis.fetch, oldArchiveUrl=process.env.ARCHIVE_URL;
try {
 delete process.env.ARCHIVE_URL;
 const bundled=await loadArchive(async()=>{throw Error('Bundled archive must not fetch');},true);
 assert.equal(bundled.length,3,'The dedicated Thailand fixture archive is bundled');
 assert.ok(bundled.every(isPublishedThailand));
 process.env.ARCHIVE_URL='file:///tmp/editions.json';
 await assert.rejects(loadArchive(async()=>{throw Error('Invalid archive URLs must not fetch');},true),/valid HTTP\(S\) URL/);
 process.env.ARCHIVE_URL='https://example.org/thailand-editions.json';
 await loadArchive(async url=>{
  assert.equal(String(url),process.env.ARCHIVE_URL);
  return Response.json([corrected,{...rejected,url:'https://example.org/rejected',originalTitle:'ข้อมูล ไม่ชัดเจน'}]);
 },true);
 globalThis.fetch=async url=>{assert.equal(String(url),process.env.ARCHIVE_URL);return Response.json([article]);};
 const edition=await getPublishedChangelog();
 assert.ok(edition.articles.every(isPublishedThailand));
 assert.ok(edition.articles.every(item=>item.originalTitle===undefined&&item.summary===undefined),'Public responses omit publisher copy but retain archived provenance');
 assert.equal(edition.articles.find(item=>item.url===article.url).title,corrected.title);
 assert.ok(!edition.articles.some(item=>item.url==='https://example.org/rejected'));
 await assert.rejects(loadArchive(async()=>new Response('',{status:503}),true));
 const offline=await loadArchive(async()=>{throw Error('offline');},false);
 assert.ok(offline.some(item=>item.url==='https://example.org/rejected'),'Rejected history is preserved, not published');
} finally {
 globalThis.fetch=oldFetch;
 if(oldArchiveUrl===undefined) delete process.env.ARCHIVE_URL; else process.env.ARCHIVE_URL=oldArchiveUrl;
}
assert.equal(corrected.titleStyleVersion,TITLE_STYLE_VERSION);
console.log('Thailand publication gate, source context, isolated archive and outage safety pass.');

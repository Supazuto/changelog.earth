import assert from 'node:assert/strict';
import { getChangelog, editionCacheControl, selectCandidates } from '../lib/changelog.mjs';
import { TITLE_STYLE_VERSION } from '../lib/editorial-policy.mjs';

const news={articles:Array.from({length:8},(_,i)=>({title:`กรมราง รายงาน ความคืบหน้า โครงการ ${i}`,summary:'รายละเอียดจากหน่วยงาน',url:`https://example.org/${i}`,date:'2026-09-20',publisher:'กรมราง',provider:'DRT',category:'Transport'})),stale:[],unavailable:[]};
let calls=0;
const fetcher=async(_,options)=>{
 calls++;const body=JSON.parse(options.body),input=JSON.parse(body.messages[1].content);
 assert.equal(input.length,8);assert(input.every(item=>Object.keys(item).join(',')==='sourceId,headline,sourceContext,publisher'));
 assert.equal(body.reasoning_effort,'low');assert.equal(body.max_completion_tokens,3000);
 return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({entries:input.map(item=>({sourceId:item.sourceId,title:item.headline,kind:'Changed',eligible:item.sourceId<2,eligibilityReason:'Thailand infrastructure update'}))})}}]});
};
const options={apiKey:'test',fetcher,now:1000000};
assert.equal((await getChangelog(news)).editorial,'unconfigured');
const [first,second]=await Promise.all([getChangelog(news,options),getChangelog(news,options)]);
assert.equal(calls,1,'Only one AI pass, even for concurrent requests');assert.deepEqual(first.articles,second.articles);
assert.equal(first.articles.filter(item=>item.worldwide).length,2);assert.equal(first.articles.length,8);
assert(first.articles.every(item=>item.note==='อ่านรายละเอียดจากแหล่งข่าวต้นฉบับ'&&item.summary===undefined&&item.titleStyleVersion===TITLE_STYLE_VERSION));
assert.equal(first.articles[0].originalTitle,news.articles[0].title);
assert.equal(editionCacheControl(first),'public, s-maxage=900, stale-while-revalidate=3600');assert.equal(editionCacheControl({articles:[]}),'no-store');
const saved=await getChangelog(news,{...options,archive:first.articles,now:options.now+1000});assert.equal(calls,1);assert.deepEqual(saved.articles,first.articles);
const {getChangelog:cold}=await import('../lib/changelog.mjs?cold');
const failure=await cold(news,{...options,archive:first.articles,fetcher:async()=>new Response('',{status:429})});assert.equal(failure.editorial,'cached');assert.deepEqual(failure.articles,first.articles);
const {getChangelog:malformed}=await import('../lib/changelog.mjs?malformed');
await assert.rejects(malformed(news,{...options,strict:true,fetcher:async()=>Response.json({choices:[{finish_reason:'stop',message:{content:'{"entries":[]}'}}]})}),/Incomplete patch titles/);
console.log('One Thailand AI pass, source preservation, saved rejection reuse, coalescing and outage safety pass.');

const busy=Array.from({length:30},(_,i)=>({...news.articles[0],title:`กรมราง รายงาน โครงการ ${i}`,url:`https://example.org/busy-${i}`,date:`2026-09-23T15:${String(59-i).padStart(2,'0')}:00Z`,publisher:'กรมราง',provider:i%2?'DRT A':'DRT B'}));
const varied=['สาธารณสุข','สิ่งแวดล้อม','พลังงาน'].map((publisher,i)=>({...news.articles[0],title:`หน่วยงาน รายงาน ความคืบหน้า ${publisher} ${i+1}0%`,url:`https://example.org/varied-${i}`,date:'2026-09-23T09:00:00Z',publisher,category:publisher}));
const older={...varied[0],url:'https://example.org/older',date:'2026-09-22T23:00:00Z'};
const pool=[...busy,...varied,older],selected=selectCandidates(pool);
assert.equal(selected.length,24);assert.deepEqual(selected.slice(0,4),[busy[0],...varied]);assert.equal(selected[4],busy[1]);assert(!selected.includes(older));assert.equal(pool[1],busy[1]);assert.deepEqual(selectCandidates([older,...varied]),[...varied,older]);
const {getChangelog:diverse}=await import('../lib/changelog.mjs?diverse');
const edition=await diverse({...news,articles:pool},{apiKey:'test',strict:true,fetcher:async(_,options)=>{
 const input=JSON.parse(JSON.parse(options.body).messages[1].content);assert.deepEqual(input.map(item=>item.headline),selected.map(item=>item.title));
 return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({entries:input.map(item=>({sourceId:item.sourceId,title:item.headline,kind:item.sourceId===1?'Nerfed':'Updated',eligible:true,eligibilityReason:'Thailand public update'}))})}}]});
}});
assert.equal(edition.articles.length,6);assert(varied.every(item=>edition.articles.some(saved=>saved.url===item.url)));assert.equal(edition.articles.find(item=>item.url===varied[0].url).kind,'Nerfed');
console.log('Publisher diversity, Thailand categories, newest-day priority and daily publication limits pass.');

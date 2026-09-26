import assert from 'node:assert/strict';
import { applyPatchTitles, writePatchTitles } from '../lib/patch-titles.mjs';
import { THAILAND_POLICY, TITLE_STYLE_VERSION, isPublishedThailand } from '../lib/editorial-policy.mjs';
import { getNews } from '../lib/news.mjs';
import { rssFeeds } from '../lib/rss-feeds.mjs';
import { selectCandidates } from '../lib/changelog.mjs';

let articleId=0;
const article=(originalTitle,note='')=>({title:originalTitle,originalTitle,note,url:`https://example.org/${articleId++}`,date:'2026-09-20T00:00:00Z',dateLabel:'Published',provider:rssFeeds[0].id,publisher:rssFeeds[0].publisher,category:'Transport',kind:'Changed'});
const candidates=[
 article('กรมราง ประกาศ ปรับเส้นทาง รถไฟ ในประเทศไทย'),
 article('France opens a new local museum'),
 article('ดารา แชร์ ภาพ วันหยุด เรียกยอดไลก์'),
 article('รัฐสภา ลงมติ รับหลักการ ร่างกฎหมาย ใหม่'),
];
const expected=[true,false,false,true];
const written=await writePatchTitles(candidates,{apiKey:'test',fetcher:async(_,options)=>{
 const body=JSON.parse(options.body), input=JSON.parse(body.messages[1].content);
 assert.ok(body.messages[0].content.includes(THAILAND_POLICY));
 assert.match(body.messages[0].content,/never endorse or oppose/i);
 assert.doesNotMatch(body.messages[0].content,/worldwide|scopeReason|Earth/i);
 assert.deepEqual(body.response_format.json_schema.schema.properties.entries.items.required,['sourceId','eligible','eligibilityReason','kind','title']);
 assert.deepEqual(Object.keys(input[0]),['sourceId','headline','sourceContext','publisher']);
 return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({entries:input.map((item,id)=>({sourceId:id,eligible:expected[id],eligibilityReason:expected[id]?'Relevant Thailand state change':'Excluded by Thailand policy',kind:'Changed',title:id===0?'กรมราง ปรับเส้นทาง รถไฟ ในประเทศไทย':id===3?'รัฐสภา รับหลักการ ร่างกฎหมาย ใหม่':'ไม่เข้าเกณฑ์ ข่าวประเทศไทย'}))})}}]});
}});
assert.deepEqual(written.map(item=>item.worldwide),expected);
assert.deepEqual(written.map(item=>item.scopeReason),expected.map(eligible=>eligible?'Relevant Thailand state change':'Excluded by Thailand policy'));
assert(written.every(item=>item.eligible===undefined&&item.eligibilityReason===undefined));
assert(written.filter(isPublishedThailand).every(item=>/[ก-๙]/u.test(item.title)));
assert(written.every(item=>item.titleStyleVersion===TITLE_STYLE_VERSION));

const assess=(source,title,worldwide=true)=>applyPatchTitles([article(source)],{entries:[{sourceId:0,title,kind:'Changed',worldwide,scopeReason:'Thailand relevance'}]},'groq','test')[0];
assert.equal(assess('ตำรวจ กล่าวหา บริษัท เอ ว่าทุจริต','ตำรวจ กล่าวหา บริษัท เอ ว่าทุจริต').worldwide,true);
assert.match(assess('ตำรวจ กล่าวหา บริษัท เอ ว่าทุจริต','บริษัท เอ ทุจริต').scopeReason,/allegation/);
assert.match(assess('กระทรวง เสนอ มาตรการ ค่าโดยสาร ใหม่','มาตรการ ค่าโดยสาร ใหม่ เริ่มใช้').scopeReason,/proposal/);
assert.match(assess('กรมอุตุฯ คาด ฝนตกหนัก ในภาคเหนือ','ฝนตกหนัก ในภาคเหนือ').scopeReason,/uncertainty/);
assert.match(assess('ตำรวจ อยู่ระหว่าง สอบสวน เหตุการณ์','ตำรวจ สรุป เหตุการณ์').scopeReason,/investigation/);
assert.match(assess('กรมราง ปรับ ค่าโดยสาร เป็น 20 บาท','กรมราง ปรับ ค่าโดยสาร เป็น 30 บาท').scopeReason,/unsupported number/);
assert.match(assess('กรมราง ปรับ เส้นทาง รถไฟ','Rail route changed').scopeReason,/not Thai/);
assert.match(assess('กรมราง ปรับ เส้นทาง รถไฟ','ระบบภาษี เปิดบริการ ใหม่').scopeReason,/subject not retained/);
assert.equal(assess('รถไฟฟ้าสายสีส้มส่วนตะวันตก เร่งเดินหน้าก่อสร้าง','รถไฟฟ้าสายสีส้มตะวันตกเดินหน้าก่อสร้าง').worldwide,true,'Thai spacing must not cause a false rejection');
assert.equal(assess('ครม. อนุมัติแรงงาน ๑๐,๐๐๐ คน','ครม. อนุมัติแรงงาน 10000 คน').worldwide,true,'Equivalent Thai and Arabic numerals must be accepted');
for(const [source,title] of [
 ['กรมรางกำหนดค่าโดยสารเกิน 45 บาท','กรมรางกำหนดค่าโดยสารกว่า 45 บาท'],
 ['กรมรางกำหนดค่าโดยสารอย่างน้อย 45 บาท','กรมรางกำหนดค่าโดยสาร 45 บาทขึ้นไป'],
 ['กรมรางกำหนดค่าโดยสารไม่เกิน 45 บาท','กรมรางกำหนดค่าโดยสารสูงสุด 45 บาท'],
]) assert.equal(assess(source,title).worldwide,true,`${source}: equivalent threshold rejected`);
for(const [source,title] of [
 ['กรมรางกำหนดค่าโดยสารเกิน 45 บาท','กรมรางกำหนดค่าโดยสาร 45 บาทขึ้นไป'],
 ['กรมรางกำหนดค่าโดยสารต่ำกว่า 45 บาท','กรมรางกำหนดค่าโดยสารไม่เกิน 45 บาท'],
 ['กรมรางกำหนดค่าโดยสารตั้งแต่ 45 บาท','กรมรางกำหนดค่าโดยสารเกิน 45 บาท'],
 ['กรมรางกำหนดค่าโดยสารกว่า 45 บาท','กรมรางกำหนดค่าโดยสาร 45 บาท'],
]) assert.match(assess(source,title).scopeReason,/numeric threshold/,`${source}: changed threshold accepted`);
for(const [source,title] of [
 ['ยอดโอนที่อยู่อาศัยหดตัวในไตรมาส 2 ปี 2569','ยอดโอนที่อยู่อาศัยหดตัว'],
 ['จำนวนผู้โดยสารลดลงในเดือนสิงหาคม 2569','จำนวนผู้โดยสารลดลง'],
]) assert.match(assess(source,title).scopeReason,/reporting period/,`${source}: material period lost`);
assert.match(assess("ลาลามูฟ อ้างศึกษาอยู่ เรื่องเพิ่มค่ารอบ","ลาลามูฟ ยังไม่เพิ่มค่ารอบ").scopeReason,/attribution/);
assert.match(assess('สส. ตั้งคำถาม การบริหาร กองทุนประกันสังคม','กองทุนประกันสังคม บริหาร ไม่โปร่งใส').scopeReason,/attribution/);
assert.match(assess('กระทรวง กำลังพิจารณา มาตรการใหม่','กระทรวง ใช้มาตรการใหม่').scopeReason,/proposal/);
assert.equal(assess('รถไฟฟ้าเดินหน้าก่อสร้าง พร้อมเตรียมเชื่อมต่อระบบใหม่','รถไฟฟ้าเดินหน้าก่อสร้าง').worldwide,true,'A factual clause may omit a separate qualified clause');
assert.equal(assess('ข้อมูล ยังไม่ชัดเจน','ข้อมูล ยังไม่ชัดเจน',false).worldwide,false,'Ambiguous input can be rejected');

const sameDay=Date.parse('2026-09-20T12:00:00Z');
const mixed=selectCandidates([
 ...Array.from({length:8},(_,id)=>({...article(`สำนักข่าว รายงาน ข่าว ${id}`),publisher:'THE STANDARD',provider:'THE STANDARD · News',date:new Date(sameDay-id*1000).toISOString()})),
 {...article('กรมราง รายงาน ความคืบหน้า'),publisher:'กรมการขนส่งทางราง',provider:'DRT · Public relations',date:new Date(sameDay-9000).toISOString()},
]);
assert.deepEqual(new Set(mixed.slice(0,2).map(item=>item.publisher)),new Set(['THE STANDARD','กรมการขนส่งทางราง']),'Publisher balancing must preserve both sources without quotas');

const rss='<rss version="2.0"><channel><item><title>กรมราง รายงาน ความคืบหน้า รถไฟ</title><link>https://example.org/rail</link><pubDate>Sun, 20 Sep 2026 00:00:00 GMT</pubDate></item></channel></rss>';
const calls=[];
await getNews(async url=>{calls.push(url);return new Response(rss);},Date.parse('2026-09-20T01:00:00Z'));
assert.deepEqual(calls,rssFeeds.map(feed=>feed.url));
console.log('Thailand relevance, political neutrality, factual-safety gates, Thai output and source isolation pass.');

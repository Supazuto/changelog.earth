import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { getPublishedChangelog } from '../lib/published-changelog.mjs';

const fixture=JSON.parse(await readFile(new URL('../data/thailand-enrichment-fixture.json',import.meta.url),'utf8'));
const fact=(context,field)=>context.facts.find(item=>item.field===field);
function checkContext(context) {
 const sources=new Map(context.supportingSources.map(source=>[source.sourceId,source]));
 assert.equal(context.candidate.publisher,'THE STANDARD');
 assert.equal(context.candidate.sourceId,'standard');
 assert(!sources.has(context.candidate.sourceId),'Reporting source must not become statistical authority');
 assert.equal(context.candidate.shortContext,'ผู้ประกอบการบริษัทอสังหาฯ แตะเบรก เน้นระบายสต็อก ฉุดอุป […]');
 assert.equal(sources.get('reic')?.role,'primary_statistics');
 assert.equal(sources.get('reic')?.attributionRequired,true);
 assert.equal(sources.get('reic')?.publisher,'ศูนย์ข้อมูลอสังหาริมทรัพย์ ธนาคารอาคารสงเคราะห์');
 assert.equal(new Set(context.facts.map(item=>item.field)).size,8);
 for(const item of context.facts) {
  assert(sources.has(item.sourceId),`${item.field}: unknown supporting source`);
  assert.equal(item.sourceId,'reic',`${item.field}: quantitative fact attributed to reporting source`);
  assert(Number.isInteger(item.page) && item.page>0,`${item.field}: missing PDF page`);
 }
 assert.equal(fact(context,'geography')?.value,'กรุงเทพฯ-ปริมณฑล');
 assert.equal(fact(context,'period')?.value,'ครึ่งแรกปี 2569');
 assert.equal(fact(context,'comparison')?.value,'ช่วงเดียวกันของปีก่อน (YoY)');
 assert.deepEqual([fact(context,'priceBand')?.operator,fact(context,'priceBand')?.amount,fact(context,'priceBand')?.unit],['>',7.5,'million_thb']);
 assert.deepEqual([fact(context,'transferUnits')?.segment,fact(context,'transferUnits')?.previous,fact(context,'transferUnits')?.current,fact(context,'transferUnits')?.changePercent],['over_7_5m',5028,4422,-12.1]);
 assert.deepEqual([fact(context,'transferValue')?.segment,fact(context,'transferValue')?.previous,fact(context,'transferValue')?.current,fact(context,'transferValue')?.unit,fact(context,'transferValue')?.changePercent],['over_7_5m',83502,73728,'million_thb',-11.7]);
 assert.deepEqual([fact(context,'overallTransferUnits')?.segment,fact(context,'overallTransferUnits')?.changePercent],['all_price_bands',20.8]);
 assert.deepEqual([fact(context,'overallTransferValue')?.segment,fact(context,'overallTransferValue')?.changePercent],['all_price_bands',7.0]);
}

checkContext(fixture);
for(const [field,change] of [
 ['priceBand',item=>{item.operator='>=';}],
 ['period',item=>{item.value='ปี 2569';}],
 ['transferUnits',item=>{item.segment='all_price_bands';}],
 ['overallTransferUnits',item=>{item.changePercent=-20.8;}],
 ['transferValue',item=>{item.sourceId='standard';}],
]) {
 const changed=structuredClone(fixture);
 change(fact(changed,field));
 assert.throws(()=>checkContext(changed),`${field}: unsafe context mutation accepted`);
}

// The homepage, public API and RSS all consume this archived publication boundary.
const previousArchiveUrl=process.env.ARCHIVE_URL;
delete process.env.ARCHIVE_URL;
try {
 const publicData=JSON.stringify((await getPublishedChangelog()).articles);
 assert(!publicData.includes(fixture.candidate.url));
 assert(!publicData.includes(fixture.supportingSources[0].url));
 assert(!publicData.includes(fixture.candidate.shortContext));
} finally {
 if(previousArchiveUrl===undefined) delete process.env.ARCHIVE_URL;
 else process.env.ARCHIVE_URL=previousArchiveUrl;
}

console.log('Thailand enrichment fixture, provenance, factual scope, and public boundary pass.');

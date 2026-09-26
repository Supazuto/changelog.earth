import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { eventFromEnrichmentFixture } from '../lib/event.mjs';
import { eventPatchInput, writeEventPatch } from '../lib/event-patch.mjs';

const fixture=JSON.parse(await readFile(new URL('../data/thailand-enrichment-fixture.json',import.meta.url),'utf8'));
const event=eventFromEnrichmentFixture(fixture);
const input=eventPatchInput(event);
const facts=new Map(input.facts.map(fact=>[fact.field,fact]));

assert.equal(input.id,event.id);
assert.equal(input.discoverySources[0].sourceId,'standard');
assert.equal(input.supportingSources[0].sourceId,'reic');
assert.equal(input.supportingSources[0].url,fixture.supportingSources[0].url);
assert.equal(input.discoverySources[0].headline,fixture.candidate.headline);
assert(!JSON.stringify(input).includes(fixture.candidate.shortContext),'Publisher summary must stay out of model input');
assert.equal(facts.get('geography').value,'กรุงเทพฯ-ปริมณฑล');
assert.equal(facts.get('period').value,'ครึ่งแรกปี 2569');
assert.equal(facts.get('comparison').value,'ช่วงเดียวกันของปีก่อน (YoY)');
assert.deepEqual([facts.get('priceBand').operator,facts.get('priceBand').amount,facts.get('priceBand').unit],['>',7.5,'million_thb']);
assert.deepEqual([facts.get('transferUnits').previous,facts.get('transferUnits').current,facts.get('transferUnits').changePercent,facts.get('transferUnits').segment],[5028,4422,-12.1,'over_7_5m']);
assert.deepEqual([facts.get('transferValue').previous,facts.get('transferValue').current,facts.get('transferValue').changePercent,facts.get('transferValue').unit,facts.get('transferValue').segment],[83502,73728,-11.7,'million_thb','over_7_5m']);
assert.deepEqual([facts.get('overallTransferUnits').changePercent,facts.get('overallTransferUnits').segment],[20.8,'all_price_bands']);
assert.deepEqual([facts.get('overallTransferValue').changePercent,facts.get('overallTransferValue').segment],[7.0,'all_price_bands']);
for (const fact of facts.values()) {
 assert.equal(fact.sourceId,'reic');
 assert(Number.isInteger(fact.page) && fact.page>0);
}

let calls=0;
const fetcher=async (url,options)=>{
 calls++;
 assert.equal(url,'https://api.groq.com/openai/v1/chat/completions');
 const body=JSON.parse(options.body);
 assert.equal(body.model,'openai/gpt-oss-120b');
 assert.equal(body.response_format.json_schema.strict,true);
 assert.match(body.messages[0].content,/REIC facts and their page provenance take priority/);
 assert.deepEqual(JSON.parse(body.messages[1].content),input);
 return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({kind:'Updated',title:'ยอดโอนที่อยู่อาศัยราคาสูงในกรุงเทพฯ-ปริมณฑลลดลงช่วงครึ่งแรกปี 2569',note:'REIC ระบุยอดโอนลดลงในกลุ่มราคาเกิน 7.5 ล้านบาท เทียบปีก่อน ขณะที่ยอดโอนรวมเพิ่มขึ้น'})}}]});
};
const patch=await writeEventPatch(event,{apiKey:'test',fetcher});
assert.equal(calls,1);
assert.equal(patch.kind,'Updated');

for (const change of [
 changed=>{ changed.facts=changed.facts.filter(fact=>fact.field!=='period'); },
 changed=>{ changed.facts.find(fact=>fact.field==='period').value='ปี 2569'; },
 changed=>{ changed.facts.find(fact=>fact.field==='priceBand').operator='>='; },
 changed=>{ changed.facts.find(fact=>fact.field==='geography').value='ประเทศไทย'; },
 changed=>{ changed.facts.find(fact=>fact.field==='transferUnits').segment='all_price_bands'; },
 changed=>{ changed.facts.find(fact=>fact.field==='overallTransferUnits').changePercent=-20.8; },
 changed=>{ changed.facts.find(fact=>fact.field==='transferValue').sourceId='standard'; },
 changed=>{ delete changed.facts.find(fact=>fact.field==='transferValue').page; },
 changed=>{ changed.supportingSources[0].url='https://example.org/unverified.pdf'; },
]) {
 const changed=structuredClone(event);
 change(changed);
 await assert.rejects(writeEventPatch(changed,{apiKey:'test',fetcher}));
}
assert.equal(calls,1,'Invalid events must fail before Groq is called');

console.log('Verified Event input, source priority, scope, provenance and fail-closed generation pass.');

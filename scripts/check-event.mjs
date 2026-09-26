import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { eventFromEnrichmentFixture, validateEvent } from '../lib/event.mjs';
import { getPublishedChangelog } from '../lib/published-changelog.mjs';

const fixture = JSON.parse(await readFile(new URL('../data/thailand-enrichment-fixture.json',import.meta.url),'utf8'));
const event = eventFromEnrichmentFixture(fixture);
const fact = field => event.facts.find(item => item.field === field);
const sources = new Map([...event.discoverySources,...event.supportingSources].map(source => [source.sourceId,source]));

assert.equal(event.id,'bangkok-high-end-property-transfers-h1-2026');
assert.equal(event.category,'Economy');
assert.equal(event.occurredAt,undefined,'The H1 reporting period is not an exact event date');
assert.deepEqual(event.discoverySources,[fixture.candidate]);
assert.deepEqual(event.supportingSources,fixture.supportingSources);
assert.deepEqual(event.facts,fixture.facts);
assert.equal(event.discoverySources[0].sourceId,'standard');
assert.equal(event.supportingSources[0].sourceId,'reic');
assert.equal(event.supportingSources[0].role,'primary_statistics');
assert.equal(event.facts.length,8);
for (const item of event.facts) {
 assert.equal(item.sourceId,'reic');
 assert.equal(sources.get(item.sourceId)?.url,fixture.supportingSources[0].url);
 assert(Number.isInteger(item.page) && item.page>0);
}
assert.equal(fact('geography').value,'กรุงเทพฯ-ปริมณฑล');
assert.equal(fact('period').value,'ครึ่งแรกปี 2569');
assert.equal(fact('comparison').value,'ช่วงเดียวกันของปีก่อน (YoY)');
assert.deepEqual([fact('priceBand').operator,fact('priceBand').amount,fact('priceBand').unit,fact('priceBand').page],['>',7.5,'million_thb',10]);
assert.deepEqual([fact('transferUnits').segment,fact('transferUnits').previous,fact('transferUnits').current,fact('transferUnits').changePercent,fact('transferUnits').page],['over_7_5m',5028,4422,-12.1,10]);
assert.deepEqual([fact('transferValue').segment,fact('transferValue').previous,fact('transferValue').current,fact('transferValue').unit,fact('transferValue').changePercent,fact('transferValue').page],['over_7_5m',83502,73728,'million_thb',-11.7,11]);
assert.deepEqual([fact('overallTransferUnits').segment,fact('overallTransferUnits').changePercent,fact('overallTransferUnits').page],['all_price_bands',20.8,10]);
assert.deepEqual([fact('overallTransferValue').segment,fact('overallTransferValue').changePercent,fact('overallTransferValue').page],['all_price_bands',7.0,11]);
assert.equal(validateEvent({...event,occurredAt:'2026-06-30'}).occurredAt,'2026-06-30');

for (const change of [
 changed => { changed.facts[0].sourceId='missing'; },
 changed => { delete changed.facts[0].page; },
 changed => { changed.facts[0].page=0; },
 changed => { changed.facts[0].locator=' '; },
 changed => { changed.supportingSources[0].sourceId='standard'; },
]) {
 const changed=structuredClone(fixture);
 change(changed);
 assert.throws(()=>eventFromEnrichmentFixture(changed));
}

const previousArchiveUrl=process.env.ARCHIVE_URL;
delete process.env.ARCHIVE_URL;
try {
 const articles=(await getPublishedChangelog()).articles;
 assert.equal(articles.length,3);
 assert(!articles.some(article=>article.url===event.discoverySources[0].url || article.url===event.supportingSources[0].url));
} finally {
 if (previousArchiveUrl===undefined) delete process.env.ARCHIVE_URL;
 else process.env.ARCHIVE_URL=previousArchiveUrl;
}

console.log('Runtime event mapping, fact provenance, scope and unchanged publication pass.');

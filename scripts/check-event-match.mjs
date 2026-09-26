import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { eventFromEnrichmentFixture } from '../lib/event.mjs';
import { matchEventSources } from '../lib/event-match.mjs';

const enrichment = JSON.parse(await readFile(new URL('../data/thailand-enrichment-fixture.json', import.meta.url), 'utf8'));
const review = JSON.parse(await readFile(new URL('../data/thailand-review-fixtures.json', import.meta.url), 'utf8'));
const event = eventFromEnrichmentFixture(enrichment);
const fact = field => event.facts.find(item => item.field === field);
const rail = review.find(item => item.id === 'official-progress');

// These semantic labels are reviewed fixture evidence; live headline extraction is outside Phase 2C.
const housingIdentity = {
 subject: 'housing_transfers',
 change: 'high_end_transfer_decline',
 geography: fact('geography').value,
 period: fact('period').value,
 scope: `${fact('priceBand').operator}${fact('priceBand').amount}_${fact('priceBand').unit}`,
};
const standard = {sourceRole: 'discovery', source: event.discoverySources[0], identity: {...housingIdentity}};
const reic = {sourceRole: 'supporting', source: event.supportingSources[0], identity: {...housingIdentity}};
const drt = {
 sourceRole: 'discovery',
 source: {sourceId: 'drt', publisher: rail.publisher, url: rail.url, headline: rail.headline},
 identity: {subject: 'rail_construction', change: 'construction_progress', geography: 'Thailand', scope: 'denchai_chiang_rai_chiang_khong'},
};

assert.equal(standard.source.url, enrichment.candidate.url);
assert.equal(reic.source.url, enrichment.supportingSources[0].url);
assert.notEqual(standard.source.publisher, reic.source.publisher);
assert.notEqual(standard.source.url, reic.source.url);
assert.equal(matchEventSources(standard, reic), 'same_event');
assert.equal(matchEventSources(reic, standard), 'same_event');
assert.equal(standard.sourceRole, 'discovery');
assert.equal(reic.sourceRole, 'supporting');
assert.equal(reic.source.role, 'primary_statistics');
assert.equal(matchEventSources(standard, drt), 'different_event');
assert.equal(matchEventSources(drt, reic), 'different_event');

// Synthetic counterexamples: shared Thailand geography or numbers cannot override a subject/action disagreement.
assert.equal(matchEventSources(
 {...standard, identity: {...standard.identity, geography: 'Thailand'}},
 {...drt, identity: {...drt.identity, geography: 'Thailand'}},
), 'different_event');
const sameNumbers = [5028, 4422, 7.5];
assert.equal(matchEventSources({...standard, numbers: sameNumbers}, {...drt, numbers: sameNumbers}), 'different_event');
assert.equal(matchEventSources(standard, {...reic, identity: {...reic.identity, period: '2025-H1'}}), 'different_event');
assert.equal(matchEventSources(standard, {...reic, identity: {...reic.identity, scope: '>=7.5_million_thb'}}), 'different_event');
assert.equal(matchEventSources(standard, {...reic, identity: {...reic.identity, period: undefined}}), 'unknown');
assert.equal(matchEventSources(standard, {...reic, identity: {geography: housingIdentity.geography}}), 'unknown');
assert.equal(matchEventSources(standard, {...reic, sourceRole: undefined}), 'unknown');
assert.equal(matchEventSources(standard, {...reic, source: {...reic.source, url: ''}}), 'unknown');

console.log('Reviewed same/different event fixtures, source roles, weak signals and fail-closed matching pass.');

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { eventFromEnrichmentFixture } from '../lib/event.mjs';
import { determineVerificationState } from '../lib/event-verification.mjs';

const fixture = JSON.parse(await readFile(new URL('../data/thailand-enrichment-fixture.json', import.meta.url), 'utf8'));
const housing = eventFromEnrichmentFixture(fixture);
const confirmedReview = {
 complete: true,
 materialFields: housing.facts.map(fact => fact.field),
 adequateSourceIds: ['reic'],
 unresolvedMaterialFields: [],
};

// Reviewed REIC statistics support every material housing fact, with page provenance.
assert.equal(housing.discoverySources[0].sourceId, 'standard');
assert.equal(housing.supportingSources[0].sourceId, 'reic');
assert(housing.facts.every(fact => fact.sourceId === 'reic' && Number.isInteger(fact.page)));
assert.equal(determineVerificationState(housing, confirmedReview), 'confirmed');

// Same real candidate before enough of its REIC facts have been recorded.
const developing = {...housing, facts: housing.facts.filter(fact => ['geography', 'period'].includes(fact.field))};
assert.equal(developing.supportingSources.length, 1, 'A primary source role and two sources cannot establish missing facts');
assert.equal(determineVerificationState(developing, confirmedReview), 'developing');

// Synthetic reviewed conflict: two relevant source-backed effective dates remain unresolved.
const disputed = {
 id: 'synthetic-policy-effective-date',
 discoverySources: [{sourceId: 'notice-a', publisher: 'Synthetic agency A', url: 'https://example.org/synthetic-notice-a'}],
 supportingSources: [{sourceId: 'notice-b', publisher: 'Synthetic agency B', url: 'https://example.org/synthetic-notice-b'}],
 facts: [
  {field: 'effectiveDate', value: '2026-10-01', sourceId: 'notice-a', locator: 'section 2'},
  {field: 'effectiveDate', value: '2026-10-15', sourceId: 'notice-b', locator: 'section 4'},
 ],
};
const disputedReview = {complete: true, materialFields: ['effectiveDate'], adequateSourceIds: ['notice-a', 'notice-b'], unresolvedMaterialFields: ['effectiveDate']};
assert.equal(determineVerificationState(disputed, disputedReview), 'disputed');
assert.equal(determineVerificationState(disputed, {...disputedReview, unresolvedMaterialFields: []}), 'developing', 'Unreviewed contradictions must not become confirmed');
assert.equal(determineVerificationState({...disputed, facts: disputed.facts.map(fact => ({...fact, value: '2026-10-01'}))}, disputedReview), 'developing', 'Different sources alone are not a dispute');
assert.equal(determineVerificationState(disputed, {...disputedReview, materialFields: ['effectiveDate', 'geography'], unresolvedMaterialFields: ['effectiveDate', 'geography']}), 'developing', 'An unsupported conflict marker cannot be ignored');

// Tone/wording is source context, not a conflicting material fact.
const differentWording = structuredClone(housing);
differentWording.discoverySources[0].headline = 'Different editorial emphasis on the same housing statistics';
assert.equal(determineVerificationState(differentWording, confirmedReview), 'confirmed');
assert.equal(determineVerificationState(housing, {...confirmedReview, adequateSourceIds: []}), 'developing', 'Source role alone is insufficient');
assert.equal(determineVerificationState(housing, {...confirmedReview, complete: false}), 'developing');
assert.equal(determineVerificationState(housing, {...confirmedReview, adequateSourceIds: ['standard']}), 'developing');
const missingProvenance = structuredClone(housing);
delete missingProvenance.facts[0].page;
assert.equal(determineVerificationState(missingProvenance, confirmedReview), 'developing');
assert.equal(determineVerificationState(null, confirmedReview), 'developing');
assert.equal(determineVerificationState(housing, {complete: true, materialFields: 'all', adequateSourceIds: ['reic'], unresolvedMaterialFields: []}), 'developing');

console.log('Confirmed, developing and disputed reviewed fixtures, provenance and fail-closed verification pass.');

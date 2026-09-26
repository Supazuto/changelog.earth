const hasText = value => typeof value === 'string' && Boolean(value.trim());

export function validateEvent(event) {
 if (!event || !hasText(event.id) || (event.category !== undefined && !hasText(event.category)) ||
     (event.occurredAt !== undefined && (!/^\d{4}-\d{2}-\d{2}(T.*)?$/.test(event.occurredAt) || !Number.isFinite(Date.parse(event.occurredAt))))) throw new Error('Invalid event identity or date');
 if (!Array.isArray(event.discoverySources) || !event.discoverySources.length ||
     !Array.isArray(event.supportingSources) || !event.supportingSources.length ||
     !Array.isArray(event.facts) || !event.facts.length) throw new Error('Event needs discovery, support and facts');

 const sourceIds = new Set();
 for (const source of [...event.discoverySources,...event.supportingSources]) {
  if (!source || !hasText(source.sourceId) || !hasText(source.publisher) || !hasText(source.url) || sourceIds.has(source.sourceId)) throw new Error('Invalid or duplicate event source');
  let url;
  try { url = new URL(source.url); } catch { throw new Error('Invalid event source URL'); }
  if (!['https:','http:'].includes(url.protocol) || url.username || url.password) throw new Error('Invalid event source URL');
  sourceIds.add(source.sourceId);
 }
 for (const fact of event.facts) {
  if (!fact || !hasText(fact.field) || !sourceIds.has(fact.sourceId) ||
      (fact.page === undefined && fact.locator === undefined) ||
      (fact.page !== undefined && (!Number.isInteger(fact.page) || fact.page < 1)) ||
      (fact.locator !== undefined && !hasText(fact.locator)) ||
      !Object.keys(fact).some(key => !['field','sourceId','page','locator'].includes(key))) throw new Error('Invalid fact provenance or value');
 }
 return event;
}

export function eventFromEnrichmentFixture(fixture) {
 if (!fixture || typeof fixture !== 'object') throw new Error('Invalid enrichment fixture');
 return validateEvent({
  id:fixture.id,
  ...(fixture.category === undefined ? {} : {category:fixture.category}),
  ...(fixture.occurredAt === undefined ? {} : {occurredAt:fixture.occurredAt}),
  discoverySources:[fixture.candidate],
  supportingSources:fixture.supportingSources,
  facts:fixture.facts,
 });
}

import { validateEvent } from './event.mjs';

const hasText = value => typeof value === 'string' && Boolean(value.trim());
const validList = list => Array.isArray(list) && new Set(list).size === list.length && list.every(hasText);
const claimKey = fact => JSON.stringify(Object.entries(fact)
 .filter(([key]) => !['sourceId', 'page', 'locator'].includes(key)).sort(([a], [b]) => a.localeCompare(b)));

// Confirmed needs a complete review and source-backed material facts.
// Developing means that evidence is incomplete; disputed needs an unresolved material conflict between reviewed sources.
export function determineVerificationState(event, review) {
 try { validateEvent(event); } catch { return 'developing'; }
 const fields = review?.materialFields, sources = review?.adequateSourceIds, conflicts = review?.unresolvedMaterialFields;
 if (review?.complete !== true || !validList(fields) || !fields.length ||
     !validList(sources) || !sources.length || !validList(conflicts) ||
     conflicts.some(field => !fields.includes(field))) return 'developing';

 const known = new Set([...event.discoverySources, ...event.supportingSources].map(source => source.sourceId));
 if (sources.some(id => !known.has(id)) || event.facts.some(fact => !fields.includes(fact.field))) return 'developing';

 let incomplete = false, disputed = false;
 for (const field of fields) {
  const claims = event.facts.filter(fact => fact.field === field && sources.includes(fact.sourceId));
  const differentValues = new Set(claims.map(claimKey)).size > 1;
  if (conflicts.includes(field)) {
   if (!differentValues || !claims.some((a, index) => claims.slice(index + 1).some(b => a.sourceId !== b.sourceId && claimKey(a) !== claimKey(b)))) return 'developing';
   disputed = true;
  } else if (!claims.length || differentValues) incomplete = true;
 }
 return disputed ? 'disputed' : incomplete ? 'developing' : 'confirmed';
}

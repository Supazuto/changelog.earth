const identityFields = ['subject', 'change', 'geography', 'period', 'scope'];
const hasText = value => typeof value === 'string' && Boolean(value.trim());

// Identity fields are reviewed evidence, not values inferred from a headline.
export function matchEventSources(a, b) {
 if (![a, b].every(item => item && ['discovery', 'supporting'].includes(item.sourceRole) &&
     hasText(item.source?.sourceId) && hasText(item.source?.publisher) && hasText(item.source?.url))) return 'unknown';

 let incomplete = false;
 for (const field of identityFields) {
  const left = a.identity?.[field], right = b.identity?.[field];
  if (!hasText(left) || !hasText(right)) incomplete = true;
  else if (left !== right) return 'different_event';
 }
 return incomplete ? 'unknown' : 'same_event';
}

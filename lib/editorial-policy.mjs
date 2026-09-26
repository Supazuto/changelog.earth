export const TITLE_STYLE_VERSION = 6;
export const THAILAND_POLICY = `Select meaningful new changes, events, decisions, developments, findings, disruptions, resolutions or official updates relevant to Thailand. Nationwide impact is not required when a local event has clear public relevance.
Include factual politics, economy, society, law and regulation, infrastructure, transport, technology, environment, education, public health, business, culture, disasters and unusual events with public significance.
Exclude routine crime reports, celebrity gossip, engagement bait, isolated personal incidents, generic lifestyle pieces, opinion columns, listicles, promotional events and announcements with no identifiable state change. Reject unrelated foreign stories.
Political importance is eligible, but never endorse or oppose a party, politician, government, opposition group, candidate or ideology. Do not infer motives, competence, guilt or moral value.
Preserve attribution, uncertainty, proposals, plans, expectations, allegations and investigations. Never turn an allegation into fact or a proposal into a completed action. When the supplied headline and source context are ambiguous or insufficient for a safe patch note, exclude the story.`;

// `worldwide` remains the archive eligibility field until a future schema migration.
export function isPublishedThailand(article) {
 return article.titleStyleVersion === TITLE_STYLE_VERSION && article.worldwide === true;
}

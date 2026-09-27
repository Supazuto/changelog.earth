# Collection and publication

The public app serves saved Thailand editions from [`data/thailand-editions.json`](../data/thailand-editions.json). The original [`data/editions.json`](../data/editions.json) remains as historical upstream data and is not read or modified by the Thailand path.

## Collecting stories

The allowlist in [`lib/rss-feeds.mjs`](../lib/rss-feeds.mjs) contains the Department of Rail Transport public-relations RSS feed as an official source, THE STANDARD news RSS feed for independent reporting, Rocket Media Lab RSS for specialist data journalism, and Prachatai RSS for public-interest reporting. Source roles are documented here rather than persisted as a taxonomy.

[`lib/news.mjs`](../lib/news.mjs) fetches only that list, accepts items from the last seven days, validates HTTP(S) links and publication dates, removes tracking parameters, and deduplicates normalised URLs and headlines. Feed results refresh after 15 minutes and may be reused for up to 24 hours during an outage.

No HTML scraper is used. Source content is limited to the headline, publisher, publication date, canonical URL and a bounded plain-text excerpt only when the source contract permits one. The excerpt is used only as untrusted generation context and is removed before archive persistence. Public story details show our patch wording, attribution and the source link, not publisher summaries or article bodies.

### Rocket Media Lab source contract

- **Name / publisher:** Rocket Media Lab / Rocket Media Lab.
- **Role and value:** SPECIALIST / DATA / REPORTING. Data journalism can reveal changes in Thailand's economy, society, environment and public spending beyond the transport pilot.
- **Discovery:** RSS at `https://rocketmedialab.co/feed/`. Thai titles, `pubDate` and direct article `link` fields were present in the audited feed; a sampled article link matched its page's canonical URL.
- **Content use:** Keep the headline, publisher, date and link as discovery metadata. Use only the plain-text `description`, capped at 600 characters, as untrusted internal context. Do not use `content:encoded`, article bodies, images, graphics, embedded media or long excerpts. RSS availability grants no republication permission.
- **Stored fields:** Normalized candidates hold the title, bounded summary, URL, ISO date, publisher, provider and category. After generation, the archive retains Thailand Changelog wording, original headline and provenance fields, but not the publisher summary or full content.
- **Public fields:** Generated Thailand Changelog wording, publisher attribution, source URL, publication date and category. Public API, RSS and story details do not expose Rocket's description, original headline or article-like content.
- **Failure behavior:** HTTP/unavailable, malformed XML and HTML responses make the source unavailable; a recent cached result may be labeled as cached during an outage. Missing/invalid links, missing/invalid dates and items older than seven days are discarded by normalization. No malformed item becomes a publishable candidate.
- **Technical reliability / limits:** The audited RSS was valid XML with 10 dated items and fit the existing 2 MB feed limit. Publication cadence is low; data or analysis items are discovery leads, not verified event facts or automatic publication candidates.

### Prachatai source contract

- **Name / publisher:** Prachatai / ประชาไท.
- **Role and value:** PUBLIC_INTEREST / REPORTING / DISCOVERY. Adds policy, society, rights, law and relevant political developments outside the transport pilot.
- **Discovery:** RSS at `https://prachatai.com/rss.xml`. The audited feed supplied Thai titles, `pubDate` and direct article `link` fields.
- **Content use:** Metadata only: title, publisher, date and direct article URL. Its escaped `description` contains article-body-like text, so the feed is marked `metadataOnly` and no description becomes candidate or generation context. Ignore `content:encoded`, article bodies, images, graphics and embedded media. RSS availability grants no republication permission.
- **Stored fields:** Normalized candidates hold the title, empty summary, URL, ISO date, publisher, provider and category. After generation, the archive retains Thailand Changelog wording, original headline and provenance fields, but no Prachatai body text or description.
- **Public fields:** Generated Thailand Changelog wording, publisher attribution, source URL, publication date and category. Public API, RSS and story details do not expose Prachatai descriptions or article bodies.
- **Failure behavior:** HTTP/unavailable, malformed XML and HTML responses make the source unavailable; a recent cached result may be labeled as cached during an outage. Missing/invalid links, missing/invalid dates and items older than seven days are discarded by normalization.
- **Technical reliability / limits:** The audited endpoint returned valid RSS/XML with dated direct links. Metadata-only discovery may provide too little context to verify an event; the headline alone must not be treated as verified facts.

The [archive workflow](../.github/workflows/archive-editions.yml) is manual-only. It calls the explicitly configured `EDITION_URL` with an `Authorization: Bearer` header. `EDITION_URL` and `ARCHIVE_SECRET` are required; missing or invalid configuration fails before any source or AI call. A successful run writes only `data/thailand-editions.json`.

For a local collection run, set `EDITION_URL=http://localhost:5173/api/news`, `ARCHIVE_SECRET` and `GROQ_API_KEY` in `.env.local`, then run `node --env-file=.env.local scripts/archive-editions.mjs`. This can use AI credits and modify the Thailand archive; routine development uses mocked responses instead.

## Editorial rules

[`lib/editorial-policy.mjs`](../lib/editorial-policy.mjs) defines Thailand relevance. Meaningful decisions, developments, findings, disruptions, resolutions and official updates can qualify, including factual political events and locally significant public changes. Routine crime, celebrity gossip, engagement bait, isolated personal incidents, lifestyle pieces, opinion, listicles, advertorials and unrelated foreign stories are excluded.

Groq normally receives up to 24 candidates in one pass. The Phase 1B live evaluation must explicitly reduce this to a few inspected candidates before making its single call. Each input contains the original headline, a source excerpt of at most 600 characters and publisher attribution. Groq returns an eligibility decision, patch kind and concise Thai title.

The persisted `worldwide` boolean is temporarily retained as the eligibility field for archive compatibility. New code treats it only as publishability; a future event/publication status should replace it after Phase 2 requirements are known.

Before publication, [`lib/patch-titles.mjs`](../lib/patch-titles.mjs) rejects eligible output that is not Thai, loses proposal, uncertainty, allegation or investigation wording, changes a numeric threshold, drops a material reporting period, adds unsupported intensity or numbers, or fails to retain a source subject. This is a conservative Phase 1B gate, not claim-level verification. If `AI_GATEWAY_API_KEY` is configured, Jev also checks Thailand eligibility and faithfulness; both scores must reach 0.8.

Candidate selection keeps newer days first and alternates publishers within a day. The archive retains at most six eligible entries per source day, preserves rejected decisions to avoid repeat AI calls, and keeps source URLs, publishers, original headlines and dates. Publisher excerpts are not persisted.

## Serving readers

[`lib/published-changelog.mjs`](../lib/published-changelog.mjs) reads the bundled Thailand archive without a network request. `ARCHIVE_URL` is optional and, when set, must be an HTTP(S) URL for this fork's remote `data/thailand-editions.json`. A configured remote failure on Vercel fails regeneration so the previous page remains available; local development retains the bundled archive.

Normal homepage, API and RSS reads never fetch feeds or generate AI drafts. Only authenticated archive requests invoke collection. The homepage retains 15-minute incremental static regeneration and RSS retains stable source URLs as item IDs.

See the [contribution guide](../CONTRIBUTING.md#check-your-changes) for deterministic checks.

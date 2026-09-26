# Collection and publication

The public app serves saved Thailand editions from [`data/thailand-editions.json`](../data/thailand-editions.json). The original [`data/editions.json`](../data/editions.json) remains as historical upstream data and is not read or modified by the Thailand path.

## Collecting stories

Phase 1B has exactly two allowlisted sources in [`lib/rss-feeds.mjs`](../lib/rss-feeds.mjs): the Department of Rail Transport public-relations RSS feed as an official source and THE STANDARD news RSS feed as an independent reporting source. The conceptual roles are intentionally not a persisted taxonomy yet.

[`lib/news.mjs`](../lib/news.mjs) fetches only that list, accepts items from the last seven days, validates HTTP(S) links and publication dates, removes tracking parameters, and deduplicates normalised URLs and headlines. Feed results refresh after 15 minutes and may be reused for up to 24 hours during an outage.

No HTML scraper or additional publisher is part of this phase. Source content is limited to the headline, a bounded plain-text excerpt, publisher, publication date and canonical URL. The excerpt is used only as untrusted generation context and is removed before archive persistence. Public story details show our patch wording, attribution and the source link, not publisher summaries or article bodies.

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

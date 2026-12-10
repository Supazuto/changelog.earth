# Thailand Changelog — Now / Next / Later

This file replaces the phase roadmap (archived at [archive/ROADMAP.md](archive/ROADMAP.md)).
The lasting rules live in [PRINCIPLES.md](PRINCIPLES.md) and always apply.

## How this works

- **Now** holds at most 3 items. Each has one goal sentence and a **Done when** line.
- An item is done when `npm run lint` and `npm run check` pass, and the change is visible on the preview site (if it is visible at all).
  CI runs both on every PR and on every push to `main`.
- When an item is done, move it to **Done** with the date and commit, then pull the top item from **Next**.
- New ideas go to **Later**, unless they block a **Now** item.
- Review this file once a week: reorder **Next** and drop what no longer matters.
- There are no phase gates. Safety comes from PRINCIPLES.md plus the automated checks.

## Now

1. **Rebuild the UI from upstream with a thin Thai layer** (branch `feat/thai-ui`, replaces the parked `wip/ui-2026-09` work): upstream UI, IBM Plex Sans Thai, Thai copy and sources, ASCII Thailand.
   Done when: the checks pass, and the work is committed in reviewable commits.
2. **Thai patch notes presentation.** Apply the [approved design](superpowers/specs/2026-12-10-thai-patch-notes-design.md): the new labels (Pending, Known Issue, `»` for Updated), the two title gates, category sections, the `THAILAND · PATCH 2569.12.10` header.
   Done when: the homepage matches the design's layout, and a check covers the Pending-qualifier gate, the Buffed/Nerfed-number gate and the section order.
3. **Preview deployment.** Put the site on a preview URL (Vercel, per README), serving the saved archive.
   Done when: the URL loads the homepage, `/about` and `/feed.xml`. Secrets stay server-side, and scheduled collection stays off.

## Next

- **Hotfixes page (public corrections log) and withdrawal rule.** A page lists every correction and withdrawal, with dates.
  A withdrawn entry shows only its date and reason, never its title or link anywhere on the site. A check proves it.
- **One more source at a time, each with a Source Contract** (PRINCIPLES §8), so coverage stops being dominated by transport.
  - Current sources: DRT, THE STANDARD, Rocket Media Lab, Prachatai (metadata only).
  - Candidates: Thai PBS, BBC News ไทย, Bangkok Post, ไทยรัฐ, Isranews, official agencies.
- **"View sources" on each entry:** sources, primary documents, publisher links, fact provenance, verification status, updated time.
- **Paywall flag on sources.** Readers see "ต้องสมัครสมาชิก" before they click.
- **Wayback archive link per source,** in case a link breaks or the outlet edits the story later.
- **Follow-ups on an event:** later reporting on the same event (action taken, ruling, outcome), built on the event model and verification states.
- **Archive navigation, and an About page that explains sources and corrections.**

## Later

- Production domain.
- Scheduled collection, only after publication safety is demonstrated (PRINCIPLES §9).
- Monitoring, AI budget limits, alerting on source failures.
- Search, share metadata, social cards.
- Accessibility and performance pass.
- Sustainability (sponsors or donations), only after real usage. Financial support never equals editorial control.

## Done

- 2026-09-27 · Fork bootstrap, runtime isolation, Thailand vertical slice, two-source pilot and enrichment fixture (old Phases 0–1). See `c9bdaf5`.
- 2026-09-27 · Event foundation: minimal event model `1d50310`, event → patch `7748b75`, event matching `c547bb1`, verification states `5400b5e` (old Phase 2).
- 2026-09-27 · Started source expansion: Rocket Media Lab and Prachatai `95a99a8`.
- 2026-12-10 · Replaced the phase roadmap with this file. Added PRINCIPLES.md, `npm run check` and the CI workflow.
- 2026-12-10 · Approved the Thai patch notes design. Its vocabulary is now PRINCIPLES §14.

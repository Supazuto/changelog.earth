> **Archived 2026-12-10.** Replaced by [../NOW.md](../NOW.md) (priorities) and [../PRINCIPLES.md](../PRINCIPLES.md) (lasting rules). Kept for history; do not follow its phase gates.

# Thailand Changelog — Project Roadmap & Scope Contract

## 1. Project Identity

**Project:** Thailand Changelog
**Upstream:** `byalex33/changelog.earth`
**Fork:** `Supazuto/changelog.earth`

**Concept:**

> **Thailand, presented as release notes.**

Thailand Changelog turns meaningful changes in Thailand into concise changelog-style entries based on real reporting, official sources, and attributable facts.

It is **not intended to become a generic news portal**.

Core idea:

```text
Thailand changes
      ↓
discover events
      ↓
verify factual state
      ↓
represent what changed
      ↓
publish as concise patch notes
```

Example:

```text
THAILAND v2026.09.27

POLITICS

Changed
• ...

ECONOMY

Updated
• ...

INFRASTRUCTURE

Fixed
• ...

KNOWN ISSUES

• ...
```

Humor and game/change-log language are presentation.

**Facts are not entertainment.**

---

## 2. Product Principles

Priority order:

1. factual correctness
2. source traceability
3. political neutrality
4. preservation of uncertainty and scope
5. maintainable architecture
6. clear Thailand Changelog identity
7. concise and interesting presentation
8. automation
9. scale

Automation must never rank above correctness.

---

## 3. Core Editorial Rules

Thailand Changelog may cover:

- politics
- economy
- society
- law and regulation
- infrastructure
- transport
- technology
- environment
- education
- health
- business
- culture
- disasters
- significant local developments
- unusual but meaningful Thailand events

It should generally exclude:

- routine crime
- celebrity gossip
- engagement bait
- isolated personal incidents
- generic lifestyle content
- advertorials
- listicles
- pure opinion pieces
- events without a meaningful state change

A story does **not** need nationwide impact to qualify.

It needs meaningful relevance to Thailand or a meaningful community within Thailand.

---

## 4. Political Neutrality

Thailand Changelog itself must not endorse or oppose:

- governments
- opposition parties
- political parties
- politicians
- candidates
- political movements
- ideological positions

Allowed:

```text
[Changed]
ครม. อนุมัติมาตรการ ...
```

Not acceptable:

```text
[Buffed]
รัฐบาลตัดสินใจถูกสักที
```

Not acceptable:

```text
[Nerfed]
นักการเมือง X ความสามารถลดลง 20%
```

The system may report criticism, allegations, questions, investigations, and political disputes **only with attribution preserved**.

Example:

```text
สส. พรรค X ตั้งคำถามเกี่ยวกับ ...
```

must not become:

```text
พบว่าหน่วยงานดังกล่าวทุจริต ...
```

unless an authoritative source actually establishes that fact.

---

## 5. Factual Safety Rules

Generation must never:

- invent names
- invent numbers
- invent dates
- invent offices or positions
- infer motives
- infer guilt
- convert allegation → fact
- convert proposal → implementation
- convert forecast → achieved result
- strengthen magnitude without support
- broaden a finding beyond its actual scope

Material qualifiers must be preserved where relevant.

Examples:

```text
กว่า 7.5 ล้านบาท
```

is:

```text
> 7.5m
```

not:

```text
>= 7.5m
```

Likewise:

```text
ครึ่งแรกปี 2569
```

must not silently become an unrestricted statement about all of 2026.

---

## 6. Source Philosophy

### One source does not have to perform every role.

Sources should eventually have roles such as:

```text
DISCOVERY
REPORTING
PRIMARY
OFFICIAL
STATISTICS
INVESTIGATIVE
DATA
FACT_CHECK
```

A newsroom may discover an event.

An official document may establish its factual details.

Another newsroom may provide independent reporting.

Thailand Changelog should eventually combine those roles into one event.

---

## 7. Content / Copyright Boundary

Do not assume RSS availability grants unrestricted republication rights.

Default behavior:

```text
discover article
↓
retain bounded metadata
↓
extract / verify facts
↓
generate Thailand Changelog wording
↓
attribute publisher/source
↓
link to original
```

Avoid automatically republishing:

- article bodies
- `content:encoded` full-content fields
- long publisher summaries
- photographs
- graphics
- videos
- substantial excerpts

For newsroom sources, public output should primarily expose:

```text
Thailand Changelog wording
+
publisher attribution
+
source link
```

not publisher-written article content.

---

## 8. Long-Term Architecture

Original upstream mental model:

```text
Article
  ↓
Patch note
```

Thailand Changelog target:

```text
Reporting article ─────┐
                       │
Official source ───────┼────> Event
                       │
Primary statistics ────┘
                              ↓
                         Verified facts
                              ↓
                          Provenance
                              ↓
                         Patch generation
                              ↓
                           Publication
```

Eventually:

```text
Many articles
      ↓
Event discovery
      ↓
Event matching
      ↓
Primary/supporting sources
      ↓
Normalized facts
      ↓
Verification state
      ↓
Canonical event
      ↓
Thailand Changelog entry
```

---

## 9. Current Technical Baseline

Current architecture:

```text
Next.js 16
React 19
TypeScript
Tailwind CSS 4
JSON archive
GitHub Actions
Groq generation
Optional Jev review
```

Current active archive:

```text
data/thailand-editions.json
```

Historical upstream archive:

```text
data/editions.json
```

The upstream archive must remain untouched unless a later explicit migration requires otherwise.

Current generation model:

```text
openai/gpt-oss-120b
```

Current source pilot:

```text
Department of Rail Transport
→ official / primary-oriented source

THE STANDARD
→ independent reporting / discovery source
```

Current collection automation:

```text
manual GitHub workflow only
```

No autonomous scheduled production publication yet.

---

## 10. Completed Work

### Phase 0 — Fork Bootstrap

**Status: COMPLETE**

Completed:

- repository audit
- runtime verification
- dependency installation
- architecture mapping
- fork identity
- package rename
- MIT attribution retained
- existing builds verified

No major architecture rewrite was performed.

---

## 11. Phase 0.5 — Fork Isolation

**Status: COMPLETE**

Goal:

> Ensure Thailand Changelog does not silently rely on the upstream deployment.

Completed:

- upstream archive runtime dependency removed
- `ARCHIVE_URL` made explicit/optional
- `EDITION_URL` made explicit
- upstream collection fallback removed
- collection fails closed
- scheduled archive workflow disabled
- workflow remains manual
- GitHub repository links point to fork
- `upstream` Git remote configured
- `.env.example` documented
- tests cover isolation behavior

No Thailand ingestion was introduced until this was complete.

---

## 12. Phase 1 — Thailand MVP / Feasibility

### Status

**COMPLETE**

Phase 1 exists only to answer:

> Can the existing changelog.earth architecture be transformed into a safe, functional Thailand Changelog?

It is **not** intended to implement the final architecture.

### Phase 1A — Thailand Vertical Slice

**Status: COMPLETE**

Goal:

```text
Thai source
↓
ingestion
↓
normalization
↓
Thailand relevance
↓
Thai generation
↓
archive
↓
UI/API/RSS
```

Completed using:

**กรมการขนส่งทางราง — Department of Rail Transport**

Verified:

- Thai RSS ingestion
- Thai encoding
- publication dates
- normalization
- Thailand editorial policy
- Thai patch generation
- safety rules
- isolated Thailand archive
- homepage rendering
- API
- RSS
- Next build
- Vinext build

Current pilot archive:

```text
3 DRT entries
```

### Phase 1B — Independent Reporting & Calibration

**Status: COMPLETE FOR ITS INTENDED PURPOSE**

THE STANDARD was added as the first independent reporting source.

Two controlled AI runs were performed.

The work established:

- independent-newsroom ingestion works
- Thai generation works
- political attribution can be preserved
- model eligibility schema needed Thailand-specific semantics
- threshold semantics require explicit safety treatment
- time scope matters
- deterministic safety cannot protect information that never reaches the model
- publisher full-content RSS fields should not automatically become generation input

The second controlled run marked both candidates eligible, but neither was published because human review found missing article-level context.

This is an expected result of the experiment.

Phase 1B should **not continue indefinitely attempting to perfect article → patch generation**.

---

## 13. Phase 1 Final Task — Enrichment Fixture

### Status

**COMPLETE**

This is the **last task in Phase 1**.

After this task passes:

> **PHASE 1 IS COMPLETE.**

There will be:

- no Phase 1B.8
- no Phase 1C
- no additional model calibration
- no source expansion

before moving to Phase 2.

### Goal

Create one deterministic proof that:

```text
Reporting discovery
+
Primary source
+
Explicit provenance
=
bounded verified generation context
```

Pilot:

```text
THE STANDARD
property-transfer article
        +
REIC official statistics
```

### Required facts

Fixture must preserve:

#### Geographic scope

```text
Bangkok and surrounding provinces
```

#### Reporting period

```text
First half of 2026
ครึ่งแรกปี 2569
```

#### Comparison period

```text
same period previous year
```

#### Price band

```text
> ฿7.50 million
```

Not:

```text
>= ฿7.50 million
```

#### Units transferred

```text
5,028
→
4,422

-12.1%
```

#### Transfer value

```text
฿83,502 million
→
฿73,728 million

-11.7%
```

#### Market-scope distinction

Critical invariant:

```text
High-end segment ↓
```

must never become:

```text
Entire housing market ↓
```

because overall transfers increased.

### Provenance requirement

Every material fact must retain:

```text
sourceId
source URL
page / locator when applicable
```

Conceptually:

```json
{
  "value": "จำนวนหน่วยโอนลดลง 12.1%",
  "sourceId": "reic",
  "page": 10
}
```

Do not flatten multiple sources into one unattributed paragraph.

### Phase 1 Definition of Done

Phase 1 is complete when:

```text
[✓] Thailand ingestion works
[✓] Thai generation works
[✓] official source works
[✓] independent newsroom discovery works
[✓] factual-safety baseline exists
[✓] political neutrality baseline exists
[✓] primary-source enrichment represented in fixture
[✓] material facts preserve provenance
[✓] threshold semantics tested
[✓] time scope tested
[✓] market scope tested
[✓] public publisher-content boundary preserved
[✓] repository checks pass
[✓] git diff --check passes
```

Once these are true:

# STOP PHASE 1

Do not improve it further.

Make a checkpoint.

---

## 14. Phase 1 Exit Procedure

After final fixture passes:

```text
git status
git diff --check
```

Review changes.

Run required checks.

Then checkpoint commit.

Suggested commit concept:

```text
feat: establish Thailand Changelog MVP pipeline
```

Do not deploy automatically.

Then begin a **new agent/chat context for Phase 2**.

---

## 15. Phase 2 — Event Foundation

### Objective

Replace the article-centric mental model with a minimal event-centric foundation.

Not a full news-intelligence system.

Target:

```text
Discovery sources
       +
Supporting sources
       ↓
      Event
       ↓
     Facts
       ↓
  Provenance
       ↓
     Patch
```

### Phase 2A — Minimal Event Model

#### Goal

Introduce the smallest runtime representation of an event.

Conceptually:

```text
Event
├── id
├── category
├── occurredAt
├── discoverySources[]
├── supportingSources[]
├── facts[]
└── publication status
```

Actual schema must be derived from the existing codebase.

Do not blindly use this exact structure.

#### Must support only

```text
1 discovery article
+
1 supporting source
+
multiple verified facts
+
fact provenance
```

Use the existing THE STANDARD + REIC case.

#### Out of scope

Do NOT implement:

- event clustering
- automatic source matching
- source ranking
- confidence algorithms
- generic PDF parsing
- database migration unless strictly necessary
- mass source expansion
- final UI

#### Definition of Done

The REIC example can exist naturally in a runtime event representation without abusing the old article schema.

Then stop.

---

### Phase 2B — Generate Patch From Verified Event

#### Goal

Change generation input from:

```text
headline + summary
```

toward:

```text
event
+
verified facts
+
provenance
```

Use one event only.

#### Required result

The model must receive enough information to preserve:

```text
> ฿7.50m
H1 2026
Bangkok + surrounding provinces
high-end segment only
overall market distinction
```

Run deterministic checks.

Then one controlled model generation.

#### Definition of Done

One event generates a faithful Thailand Changelog entry using verified event facts rather than relying solely on newsroom headline/context.

Stop.

---

### Phase 2C — Event Matching Prototype

#### Goal

Prove:

```text
Article A ─┐
Article B ─┼──── same event?
Official ──┘
```

Only use a small deterministic fixture set.

Must demonstrate:

- two reports about the same event → one event
- unrelated reports → remain separate

#### Out of scope

No massive embedding/vector system.

No autonomous clustering service.

No sophisticated semantic search unless evidence shows it is needed.

#### Definition of Done

Small reviewed fixture set reliably demonstrates:

```text
same event
different event
```

Stop.

---

### Phase 2D — Verification States

#### Goal

Introduce minimal event status.

Initial states:

```text
developing
confirmed
disputed
```

Definitions must be explicit.

Example concept:

**Developing**
Facts are still emerging or insufficiently corroborated.

**Confirmed**
Core factual event is supported by adequate authoritative/reliable evidence.

**Disputed**
Credible sources materially disagree about a fact relevant to the event.

Do not let AI invent the state arbitrarily.

#### Definition of Done

Deterministic fixtures cover all three states.

Then:

# PHASE 2 COMPLETE

---

## 16. Phase 3 — Source Expansion

### Objective

Expand coverage only after event architecture exists.

Current sources:

```text
DRT
THE STANDARD
```

Potential future sources may include:

```text
Thai PBS
BBC News ไทย
Isranews
Bangkok Post
Matichon
Prachatai
The 101.World
Rocket Media Lab
official agencies
regulators
statistical bodies
```

These are candidates, not a mandatory list.

### Each source must have a Source Contract

Before adding a source, establish:

```text
Name
Role
Discovery mechanism
Canonical URL support
Publication-date support
Content-use boundary
Stored fields
Publicly exposed fields
Failure behavior
Technical reliability
```

Example:

```text
THE STANDARD

Role:
REPORTING / DISCOVERY

Allowed pipeline use:
headline
bounded description
publication date
canonical URL
publisher attribution

Not automatically used:
content:encoded full article
```

### Source expansion rule

Add sources incrementally.

Never:

```text
add 10 publishers
→ debug everything later
```

Prefer:

```text
add one
→ validate
→ observe
→ keep/remove
→ next
```

### Coverage target

By the end of Phase 3, Thailand Changelog should no longer be dominated by transport.

Coverage should reasonably span several of:

- politics
- economy
- society
- regulation
- infrastructure
- transport
- technology
- environment
- education
- health

No fixed publisher-count target is required.

Quality > number of feeds.

---

## 17. Phase 4 — Product & Public UX

Only after the data/event pipeline is reliable.

### Scope

#### Branding

Complete:

```text
Thailand Changelog
Patch notes for Thailand.
```

Remove remaining public Earth-specific branding while preserving required attribution.

#### Homepage

Make the product immediately understandable.

#### View Sources

An event should eventually expose:

```text
Sources
Primary documents
Publisher links
Fact provenance
Status
Updated time
```

#### Additional product work

- Thai date formatting
- archive navigation
- search
- share metadata
- social cards
- RSS finalization
- About page
- correction information
- responsive polish
- accessibility
- performance

### Domain

Only choose/finalize production domain during this phase or immediately before deployment.

Do not let domain selection block core engineering.

### Definition of Done

A user unfamiliar with the project can open the site and understand within seconds:

> Thailand is being presented as release notes, with transparent sources.

---

## 18. Phase 5 — Production & Operations

### Objective

Operate Thailand Changelog safely.

Scope:

- production deployment
- scheduled collection
- secrets/config
- monitoring
- failure handling
- AI budget limits
- archive reliability
- corrections
- observability
- source failures
- rate limits

Only restore automated scheduling after publication safety is demonstrated.

### Production rule

Automation must fail closed.

If:

- source retrieval fails
- generation fails
- verification fails
- facts are ambiguous

then:

```text
do not publish new entry
```

rather than fabricate or replace a valid previous edition.

---

## 19. Phase 6 — Sustainability / Optional Monetization

Only after the product has real usage.

Possible mechanisms:

- GitHub Sponsors
- donations
- infrastructure sponsorship
- supporter tier
- API access later
- newsletter later

Avoid allowing financial relationships to influence editorial selection.

If sponsorship exists, clearly separate:

```text
financial support
≠
editorial control
```

Ads are not a priority.

---

## 20. Model Evaluation

Do **not** continuously swap models during core architecture work.

Current default:

```text
openai/gpt-oss-120b
```

Potential alternative models may later be benchmarked.

Model comparison should happen only after event context is sufficiently complete.

Use identical:

```text
event facts
prompt
schema
reasoning settings
```

Then compare:

- factual faithfulness
- Thai naturalness
- qualifier preservation
- political neutrality
- unsupported additions
- patch-note quality
- cost

Changing models must not be used to hide missing source context.

---

## 21. Jev

Jev is an optional **AI review/evaluation layer**, not the writer.

Conceptually:

```text
Generator
    ↓
Deterministic safety
    ↓
Jev reviewer
    ↓
Publication candidate
```

It currently evaluates roughly:

- editorial eligibility
- generated-title faithfulness

The existing threshold should not be blindly tuned from tiny samples.

Human-reviewed datasets are required before meaningful calibration.

Jev is not a source of truth.

---

## 22. Human Review

During development, controlled live generations require human review.

Possible verdicts:

```text
PASS
PASS WITH EDIT
REJECT
```

Never silently edit generated text and call the original generation a PASS.

Human review should distinguish:

```text
MODEL FAILURE
```

from:

```text
SOURCE CONTEXT LIMITATION
```

from:

```text
PIPELINE FAILURE
```

This distinction is critical for deciding what to fix.

---

## 23. Scope Contract

This applies to **every phase from now on**.

```text
# SCOPE CONTRACT

This phase has a fixed goal and Definition of Done.

Do not expand the phase because adjacent improvements are discovered.

When something outside the current scope is discovered:

1. record it under "Deferred / Backlog";
2. explain briefly why it matters;
3. assign it to the appropriate future phase;
4. do not implement it now.

Only perform unexpected work when it directly blocks the current
Definition of Done.

Do not create arbitrary sub-phases such as:

Phase X.5
Phase X.6
Phase X.7

unless the roadmap itself is deliberately revised by the project owner.

Once every Definition of Done requirement passes:

STOP.

Do not continue refactoring, benchmarking, polishing, adding sources,
or redesigning architecture.

Report:

PHASE COMPLETE

Then identify the next phase already defined by the roadmap.
```

---

## 24. Backlog Routing Rules

| Discovery | Send to |
|---|---|
| New newsroom/source | Phase 3 |
| Event/schema issue | Phase 2 |
| Source matching | Phase 2C |
| Verification/confidence | Phase 2D |
| UI/branding | Phase 4 |
| Search/archive UX | Phase 4 |
| Deployment | Phase 5 |
| Cron/automation | Phase 5 |
| Monitoring | Phase 5 |
| Cost controls | Phase 5 |
| Donation/sponsors | Phase 6 |
| Model benchmark | After Phase 2B, when context is stable |
| Generic refactor | Backlog unless it blocks current DoD |

---

## 25. Engineering Rules for Agents

When using Codex / OpenCode / ChatGPT:

### Prefer

- inspect existing implementation first
- reuse working infrastructure
- smallest reversible change
- tests around meaningful invariants
- explicit provenance
- deterministic validation
- fail-closed behavior

### Avoid

- speculative abstractions
- premature services
- architecture rewrites
- excessive dependencies
- generic “best practice” refactors
- automatic scraping
- autonomous source expansion
- adding AI agents without demonstrated need

---

## 26. Skills Policy

Use skills selectively.

Default:

```text
Ponytail Lite
```

Suitable specialized skills may be loaded only when relevant.

Do not load large stacks of:

- frontend
- backend
- architecture
- database
- testing
- UX
- security
- DevOps

all at once.

Skills supplement repository understanding.

They do not replace it.

---

## 27. Git / Deployment Rules During Development

Unless explicitly requested:

Do not:

- commit
- push
- deploy
- rewrite Git history
- delete archives
- enable scheduled publication
- expose secrets

Before phase completion:

```text
git status
git diff --check
```

and appropriate repository tests must pass.

---

## 28. Current Project Position

```text
Phase 0      Fork Bootstrap             COMPLETE
     ↓
Phase 0.5    Runtime Isolation          COMPLETE
     ↓
Phase 1A     Thailand Vertical Slice    COMPLETE
     ↓
Phase 1B     Independent Source Test    COMPLETE
     ↓
Phase 1 FINAL TASK
Enrichment Fixture                     COMPLETE
     ↓
PHASE 1 COMPLETE                       ← WE ARE HERE
     ↓
Checkpoint
     ↓
Phase 2A    Minimal Event Model
     ↓
Phase 2B    Event → Patch
     ↓
Phase 2C    Event Matching
     ↓
Phase 2D    Verification States
     ↓
PHASE 2 COMPLETE
     ↓
Phase 3     Source Expansion
     ↓
Phase 4     Product / UX / Branding
     ↓
Phase 5     Production / Operations
     ↓
Phase 6     Sustainability
```

---

## 29. Immediate Next Action

The deterministic THE STANDARD + REIC enrichment fixture and its checks have passed.

Do **not**:

- call Groq again
- benchmark Qwen
- add another publisher
- implement canonical events
- deploy
- redesign UI

> **PHASE 1 COMPLETE.**

Checkpoint the repository. Begin **Phase 2A — Minimal Event Model** only in a new working context.

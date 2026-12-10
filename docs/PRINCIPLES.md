# Thailand Changelog — Principles

> The lasting rules of this project. Plans and priorities live in [NOW.md](NOW.md).
> Copied unchanged from sections 1–7, 16, 18, 22 and 25–27 of the old roadmap ([archive/ROADMAP.md](archive/ROADMAP.md)), except where noted.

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

## 8. Source Contract

_From old §16. Source expansion is no longer a phase; these rules apply whenever a source is added._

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

---

## 9. Production Rule

_From old §18._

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

## 10. Human Review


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

## 11. Engineering Rules for Agents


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

## 12. Skills Policy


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

## 13. Git / Deployment Rules


Unless explicitly requested:

Do not:

- commit
- push
- deploy
- rewrite Git history
- delete archives
- enable scheduled publication
- expose secrets

Before marking a NOW item done:

```text
git status
git diff --check
```

and appropriate repository tests must pass.

---

## 14. Patch Vocabulary

_Added 2026-12-10, from the [Thai patch notes design](superpowers/specs/2026-12-10-thai-patch-notes-design.md)._

- Labels and section headers are English game terms.
- Entry titles and notes are Thai and factual.

| Label | Symbol | Use when |
|---|---|---|
| `Added` | `+` | Something new now exists |
| `Unlocked` | `+` | Something is newly allowed, opened or available |
| `Changed` | `~` | An existing thing was altered |
| `Updated` | `»` | Progress on something already under way |
| `Pending` | `…` | Proposed, planned, expected or under consideration. The title must keep its qualifier |
| `Fixed` | `*` | A problem was resolved, confirmed by the source |
| `Removed` | `-` | Cancelled, withdrawn or taken away |
| `Buffed` | `↑` | A number went up. The title contains the source number |
| `Nerfed` | `↓` | A number went down. The title contains the source number |
| `Known Issue` | `!` | An ongoing problem with a new, reportable development. Listed last, in its own section |

Rules:

- Buffed and Nerfed describe direction only: the number rose or fell. They never mean good or bad.
- Anything that has not happened yet is `Pending`. It is never labelled as if it happened.
- Labels never joke about deaths, disasters or human suffering.

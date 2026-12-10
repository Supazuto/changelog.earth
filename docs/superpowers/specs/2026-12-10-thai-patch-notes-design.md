# Thai patch notes — presentation design

Date: 2026-12-10 · Status: approved 2026-12-10 · Size: small (short design)

## Intent

Thai readers should open the site and recognise it as a game's patch notes: patch number, labelled changes, sections, known issues.

- Labels and section headers are **English game terms**, because the owner wants it to feel like a game.
- Entry titles and notes stay **Thai and factual**, under PRINCIPLES.md.
- The engine stays as it is (pipeline, safety gates, event model, checks). Only the vocabulary and the presentation change.

## Labels

| Label | Symbol | Use when | Rule |
|---|---|---|---|
| `Added` | `+` | Something new now exists: a law, service or project that has started | Existing |
| `Unlocked` | `+` | Something is newly allowed, opened or available | Existing |
| `Changed` | `~` | An existing thing was altered | Existing |
| `Updated` | `»` | Progress on something already under way | Symbol changes from `~` to `»`, so it differs from Changed |
| `Pending` | `…` | Proposed, planned, expected or under consideration; it has not happened yet | **New.** The title must keep its qualifier (เสนอ / เตรียม / มีแผน / คาด / อาจ / พิจารณา / อยู่ระหว่าง) |
| `Fixed` | `*` | A problem was resolved, and the source confirms it | Existing |
| `Removed` | `-` | Cancelled, withdrawn or taken away | Existing |
| `Buffed` | `↑` | A **number went up** | The title must contain the number from the source. Buffed means only that the number rose; it says nothing about good or bad |
| `Nerfed` | `↓` | A **number went down** | Same rule as Buffed |
| `Known Issue` | `!` | An ongoing problem with a new, reportable development | **New.** It is listed in its own section, last |

- A story that is still a proposal must be `Pending`, never `Added`, `Unlocked`, `Fixed`, `Removed`, `Buffed` or `Nerfed`. This is already in the generation prompt for Buffed and Nerfed; it now covers every "it happened" label.
- Restrained-wording rules for deaths, disasters and suffering are unchanged. Labels never joke.

## Layout

```
THAILAND · PATCH 2569.12.10
12 changes · sources on every entry

── ECONOMY ─────────────────────────────────
[+ Added]    ครม. อนุมัติมาตรการ ...                   (i)
[↓ Nerfed]   ยอดโอนบ้านไตรมาส 3 ลดลง 8%               (i)

── TRANSPORT ───────────────────────────────
[» Updated]  รถไฟเด่นชัย–เชียงของ คืบหน้ากว่า 70%       (i)
[… Pending]  กรมรางเตรียมเชื่อมค่าโดยสารสูงสุด 45 บาท   (i)

── KNOWN ISSUES ────────────────────────────
[! Known Issue] ฝุ่น PM2.5 เกินมาตรฐานหลายจังหวัด      (i)
```

Decisions made by the designer (open to change):

- **Patch number** is the Buddhist-era date (`2569.12.10`), so Thai readers read it naturally.
- **Section headers** are the existing English categories in upper case, following the PRINCIPLES §1 example. Order: POLITICS, ECONOMY, SOCIETY, LAW, TRANSPORT, INFRASTRUCTURE, ENVIRONMENT, HEALTH, EDUCATION, TECHNOLOGY, then KNOWN ISSUES.
- **`(i)`** keeps the existing source popover.
- **The corrections page** (Next item in NOW.md) is called **Hotfixes**.
- **Brand** stays: "Thailand Changelog · Patch notes for Thailand."
- Existing terminal style and ASCII Thailand stay.

## Changes needed

- `lib/patch-titles.mjs`:
  - Add `Pending` and `Known Issue` to the kinds.
  - Add two deterministic gates:
    - `Pending` requires a qualifier in the title.
    - `Buffed` / `Nerfed` require a source number in the title.
  - Update the instruction text to match the table.
- `components/home.tsx`: the symbol map; grouping by category with the KNOWN ISSUES section last; the patch header.
- A check script covering both new gates and the grouping order.
- PRINCIPLES.md: add the label table as a new section, so the vocabulary is a lasting rule.

## Not in scope

- Renaming the legacy `worldwide` field.
- New sources.
- Any engine or event-model change beyond the kinds list and the two gates.

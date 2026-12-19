# Foundit

**Quick Apply only.** Quick Apply is one click with no form, so the decision is made before the click, and the proof
comes from Foundit's own status call, never from a label.

## Search

`https://www.foundit.in/srp/results?query=<keywords>&locations=<City>&experienceRanges=2~4`

- Keywords: `ai engineer`, `generative ai`, `python developer`, `backend developer`, `full stack developer`,
  `node js developer`, `forward deployed engineer`. Cities: `Bengaluru`, `Hyderabad`. Remote: add `Remote` as the location.
- The experience filter is loose: many 4–8 year roles come back. Read the years on each card.
- Layout: result cards on the left (`div.cardContainer`, its `id` is the job id), the selected job's detail pane on
  the right. The apply button exists only in the detail pane.

Load `scripts/foundit.js` (via `scripts/load-in-page.js`, or paste it; it needs no other script).
`__fdCards(0,8)` lists `id ; title ; company ; years ; location`.

## Read the listing and decide

Click a card, wait 3 s, run `__fdJob()`:

- main button **Quick Apply** → one-click apply. Candidate.
- main button **Apply Now** → external (the same job on LinkedIn or a company site, opens a new tab). **Skip**; log
  `skipped — external`. Most AI / Python results are this kind; expect a low yield (0–3 a day).
- A label "Applied" → check with `__fdStatus(id)` before believing it.

Read the description in the pane. `profile.md` section 8 applies. Old Turing / BairesDev contract posts and 6–8 year
roles are common among Quick Apply results: skip them.

## Apply

1. `seen.sh claim foundit <id> "<company>" "<role>"` → `CLAIMED`.
2. `await __fdStatus('<id>')` first → must say `NOT APPLIED`.
3. Click **Quick Apply** once (real click).
4. An "Applied Successfully" page may open in a tab outside your tab group: close it and call `tabs_context` again.
5. A **"Screen Questionnaire"** slide-over may appear. Answer only what `profile.md` covers; if it asks to confirm an
   interview date ("Virtual Scheduled Interview on <date>") or anything on the STOP list, close it with `.close-icon`
   and log `needs-action`.
6. **Proof:** `await __fdStatus('<id>')` → `APPLIED appliedAt <timestamp>`. That is the only proof.
   `NOT APPLIED` after the click → log `unconfirmed` and do not click again (one job once showed "Applied (date)"
   on the page while the status call said null; it stayed unresolved).
7. Log, then `seen.sh applied …`.

The status call is `GET /job-detail/api/applicationStatus?start=0&limit=10&jobId=<id>`; applied means `appliedAt` is
not null.

## Limits and stop signals

No daily cap has been seen. Stop for the day on: a login page, a CAPTCHA, "too many requests", or the status call
returning errors on two jobs in a row. Keep to one application a minute.

## Known traps

- A visible "Applied" label is not proof (a job was reported applied from the label and was not).
- "Apply Now" opens LinkedIn: applying there would dodge LinkedIn's pacing rules. Never follow it.
- Several postings of the same role (Teradata had three) are one job for the seen-list.
- Do not edit the profile or re-upload the resume unless he asks (`/seeker/profile`, `input[name=resume]`).

## Tested / untested (2026-11-25)

- **Tested live today (no application sent):** search URL, `__fdCards` on 15 cards, clicking a card, `__fdJob`
  reading "Apply Now" as external, `__fdStatus` returning APPLIED for a job applied on 2026-11-10 and NOT APPLIED for a new one.
- **From earlier real runs:** the Quick Apply click, the "Applied Successfully" tab, the questionnaire slide-over.
- **Untested:** `__fdJob` on a job whose main button is Quick Apply (none was on today's first page); the Remote location value.

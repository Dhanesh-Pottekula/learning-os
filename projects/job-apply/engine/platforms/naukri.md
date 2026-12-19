# Naukri

Apply button, then (often) a chatbot that asks questions. **The Apply click itself applies when the job has no
questions, and a chat submits itself after its last answer.** So every decision is made before the click.

## Search

- Keyword pages: `https://www.naukri.com/<keyword>-jobs-in-<city>?experience=3&jobAge=3`
  - keywords: `ai-engineer`, `llm`, `generative-ai`, `agentic-ai`, `python-developer`, `fastapi`, `backend-developer`,
    `node-js-developer`, `nestjs`, `full-stack-developer`, `forward-deployed-engineer`, `founding-engineer`
  - city: `bengaluru`, `hyderabad`. For remote add `&wfhType=2` or search `<keyword>-jobs?experience=3&wfhType=2` (untested filter name).
  - `jobAge=1|3|7|15`. Start at 3; widen to 15 when the pool is dry (it usually is by the second day).
- Recommended: `https://www.naukri.com/mnjuser/recommendedjobs` (tabs: Applies, Profile, Preferences, You might like, Handpicked).
- Nationwide keyword searches return other cities. Check the location column on every card.

Load the helpers once per session (see `scripts/load-in-page.js`: add the loader input, `file_upload`
`answers.js` + `naukri.js`, run `__jaLoad()`). After each navigation: `(0,eval)(window.name.split('\u0001')[1])`.
Put the seen Naukri ids in the page so cards are filtered there:

```bash
cut -f3,4 "$JA/seen.tsv" | awk -F'\t' '$1=="naukri" && $2!="-"{print $2}' | sort -u | tr '\n' ','
```
then `__jaSeen('<that list>')` in the page. `__nkCards(0,8)`, `__nkCards(8,8)`… list cards as
`id ; title ; company ; exp ; pay ; location ; flag` (flag `SEEN`, `CS` = company-site, `WALKIN`). Keep slices of 8:
long results are truncated, and results containing `= & ?` or emails are blocked by the extension.

## Read the listing and decide

Open the job page and run `__nkJob()`. It returns the id, the apply type and trap flags from the header and the
description (external form link, shift, face-to-face, contract, technologies he lacks). Then read the description
yourself and apply `profile.md` section 8. Also skip:

- **Company-site jobs**: button "Apply on company site", or an id shaped `DDMMYY5xxxxx` / `DDMMYY9xxxxx`
  (7th digit 5 or 9). Log as `skipped — external`.
- Walk-in postings and "interview drive on <date>" postings (the posting itself is a date commitment).
- A description that says "fill this Google Form" (`needs-action`).
- Postings older than about 6 weeks are mostly company-site.

## Apply

1. `seen.sh claim naukri <id> "<company>" "<role>"` → must say `CLAIMED`.
2. Click the header **Apply** (`button#apply-button`) once. Wait 5 s. Run `__nkState()`.
   - `CONFIRMED …` (page title "Apply Confirmation") → it was a direct apply. Done; log it.
   - `chat open` → answer the chat (next section).
   - The eval may throw "target navigated" on a direct apply; that is expected. Re-check the title.
3. Log, then `seen.sh applied …`.

Multi-apply on the recommended page (tick up to 5 boxes, "Apply N Jobs") sends only the jobs with no questions; the
rest fail with 406. Prefer one job at a time.

## The chatbot

One question at a time, bottom-right drawer.

1. Run `__nkAnswer()`. It reads the **last bot bubble** (not the last line), puts the answer in, and reports:
   - `PICKED <option>` / `TYPED <value>` → read the box, then **real-click Save** (the `.sendMsg` button at the bottom
     right of the chat; take a screenshot for its coordinates, they move with window size). A JS click or a dispatched
     event on Save has failed before.
   - `GUESS typed 2` → allowed (unknown technology), note it for the report.
   - `WRITE` → compose from `writing.md`; these boxes usually cap at 100 characters. JS-focus the box, then type with
     real keystrokes (`computer type`), then Save.
   - `MISS` → look it up in `profile.md` section 7. Covered or a harmless default → answer by hand. Otherwise close.
   - `STOP <reason>` → do not answer. Close the chat (click outside it). Closing sends an incomplete apply that fails
     with 406: harmless, nothing is submitted. Log `needs-action` with the exact question.
2. Tick-box questions ("which have you used in production?"): tick only true items by clicking each label, then Save.
3. "Upload resume" prompt in chat: `file_upload` fails there → click "I will do it later" (the profile resume is attached).
4. After Save wait 3 s and run `__nkAnswer()` again. Repeat until `__nkState()` says `CONFIRMED`.
5. You cannot tell which question is the last one. So never answer a question "for now" intending to stop later:
   if a STOP question may be coming (interview drive in the title, DOB-asking companies such as Infosys Python/Django
   postings, Omnicom), expect it and be ready to close.

## Proof

Page title **"Apply Confirmation"** with "Applied to <role>" (or "successful for N out of N"); network
`multiApplyResp` 200. A span saying "Applied" on a job page means an earlier application, not a new one.
No confirmation page = `unconfirmed`.

## Daily limit and stop signals

- **"Your daily quota has been expired"** (multiApplyResp 403009). Seen at about 44–53 sends in a day. Stop Naukri for the day.
- Older form of the cap: **"There was an error while processing your request"** on Apply. If it shows on two
  different jobs in a row, treat it as the cap and stop.
- A login page, a CAPTCHA, or "unusual activity" → stop and report.
- Pace: one job at a time, roughly one a minute; no background loops.

## Known traps

- The click applies. Read first (a 3-month contract was applied to this way).
- Infosys postings: free-text "ex-Infosys employee? give ID or NA" → `NA`. Many near-identical Infosys postings: the
  seen-list treats the same role as one job; do not send five "Gen AI Developer" applications.
- Chats that ask about a virtual / face-to-face interview on a date, an online assessment link, date of birth, PF /
  Form 16, restrictive covenants, percentage marks, relatives → STOP.
- "Years of X" lists that offer only untrue ranges (3–4 or 5–7 years of LangGraph) → skip.
- `/jobapi` endpoints need a reCAPTCHA: do not call them.
- Do not re-upload the resume on the profile unless the candidate explicitly asks.
  If he asks: profile page `https://www.naukri.com/mnjuser/profile`, `file_upload` on `input#attachCV`, then check
  "Uploaded on <today>".
- The extension blocks reading `localStorage`; old helpers stored there (nkrun, nkpick) cannot be used.

## Tested / untested (2026-11-25)

- **Tested live today (no application sent):** search URL, loader, `__nkCards` on 20 cards, `__nkJob` on a job page,
  finding `button#apply-button`, company-site id flag.
- **From earlier real runs (8–21 Nov), not re-run today:** chat answering flow, real-click Save, confirmation page,
  quota message, multi-apply behaviour.
- **Untested:** `__nkAnswer` against a live chat (its bubble selectors `[class*=botMsg]` are a guess with a fallback
  to line parsing — on the first chat of a session, compare its "Q:" with the screenshot before trusting it);
  the `wfhType` remote filter.

# LinkedIn

**Easy Apply first; company-site applies second (allowed again since 2026-11-25).** Slow, by hand, one at a time. LinkedIn has paused this account once for applying fast; a second
warning could cost the account, so the pacing rules here are hard limits.

## Search

`https://www.linkedin.com/jobs/search/?keywords=<kw>&location=Bengaluru&f_AL=true&f_E=2%2C3&f_TPR=r86400`

- `f_AL=true` Easy Apply only · `f_E=2,3` entry + associate · `f_TPR=r86400` past 24 h (`r604800` past week when dry).
- Keywords: AI engineer · applied AI engineer · generative AI engineer LLM · agentic AI engineer · python backend
  developer · backend engineer SDE 2 · node.js backend engineer · full stack developer · python full stack developer ·
  founding engineer · forward deployed engineer.
- The new UI ignores the `location` URL parameter (it shows "Bengaluru (80 km)" or India). For Hyderabad or remote use
  the location box on the page. Change searches with the in-page search box (triple-click it, type, Enter): a full
  navigation wipes pasted helpers.
- Cards: `div[componentkey^="job-card-component-ref-<jobId>"]` (each id appears twice). Expect about 1 fit per 6 cards;
  most Bengaluru results are senior.

## Read the listing and decide

Click the card (JS `.click()` on the title text works; `find` refs often do not open it) or go to
`https://www.linkedin.com/jobs/view/<id>/`. Read the whole description: years asked, stack, on-site city, shift,
"immediate joiners only", "face-to-face round". Apply `profile.md` section 8.

- **Easy Apply** = a button labelled "Easy Apply to this job" (LinkedIn logo). **"Apply"** with an arrow = company
  site → skip; if it is a strong match, add it to `$DATA/state/needs-action.md` with the link (candidate can pass it to a
  Greenhouse session).
- "Job search safety reminder" interstitial → dismiss, do not continue.
- "Your profile may not be the best fit" interstitial → "Continue applying" is fine if the job passed your own check.
- "No longer accepting applications" → skip.

## Apply (one job)

1. `seen.sh claim linkedin <id> "<company>" "<role>"` → `CLAIMED`.
2. **Real click** on "Easy Apply to this job" (`find` "Easy Apply button in job details pane" → `computer left_click`
   with the ref). A JS click on it has moved the list to page 2 instead of opening the form.
3. Paste `scripts/answers.js`, then `scripts/linkedin-easy-apply.js`, **as inline text** in `javascript_tool`
   (LinkedIn's CSP blocks eval, so `load-in-page.js` does not work here). They stay loaded until a full page load.
4. On each page: `await __liFill()` and read the whole report. (The script sets values by script, which LinkedIn's
   forms accept; the Review page shows what LinkedIn actually holds, so that page is your read-back. Text you write
   yourself goes in with real keystrokes.)
   - `PREFILLED …` = LinkedIn's saved answer: check each one against `profile.md`.
   - `PREFILLED-WRONG … (rule says X)` = fix it: click the field, select all, type the right value with real keystrokes.
   - `WRITE` → write from `writing.md`. `MISS` → `profile.md` section 7, else skip the job. `STOP` → leave the job.
   - Then `__liNext()` (it clicks Next / Review only, never Submit).
5. **Resume page:** the picker lists about 19 old files. The selected one must be
   Upload/pick the latest `$DATA/resume/Resume.pdf`. If a cover-letter slot shows any file or text, remove it
   unless you wrote it for this job (LinkedIn once attached an old front-end cover letter). To remove: the X / "Remove"
   next to the file; if there is no way to remove it, discard the form and list the job.
6. **Work experience / education pages** (PyjamaHR and Workday-backed forms): verify imported experience rows match
   `$DATA/profile.md` exactly (remove any stale/deleted entries and check start/end dates & locations).
   A page that asks to agree to an ATS's Terms & Conditions / Privacy Policy (e.g. "JOIN") → STOP, save as draft.
7. **Review page:** read every answer on it. Run `__liUnfollow()` so "Follow <company>" is unticked.
8. Click **Submit application** yourself (real click or `find` + ref).
9. Proof, then log and `seen.sh applied …`. Dismiss the "sent" dialog ("Not now" / X).

Leaving a form: X → **Discard** for a job you decided to skip; **Save** only when it goes on `needs-action.md`
(tell him it is under My Jobs → In progress).

## Company-site applies ("Apply" with an arrow)

Do these after the Easy Apply pool is used up, for jobs that pass the fit rules.
1. Get the target URL: anchor-type Apply links carry it in `?url=`; the "Job search safety reminder" dialog's
   "Continue applying" link has it. Open it in your own tab (do not rely on the tab LinkedIn opens).
2. If it lands on a company careers home page, find the same role there (search by title) and open its form.
3. `seen.sh claim linkedin <linkedinJobId> "<company>" "<role>"`.
4. Form kinds: Greenhouse → `platforms/greenhouse.md`. Lever / Ashby / Workable / SmartRecruiters / plain forms →
   the table in `platforms/remote-boards.md`. Sites that need an account (Workday, Darwinbox, iCIMS, careers portals):
   use "Sign in with Google" when offered (SKILL.md rule 4). A new password, an emailed code or a terms box → stop, list it.
5. Resume: upload `$DATA/resume/Resume.pdf`. Proof = the company form's own confirmation page.
Yield is low (about 1 usable form per 25 cards on 2026-11-10); do not let it eat the session.

## Question types

| Type | How it is filled |
|---|---|
| Number boxes (years, CTC, notice) | `__liFill` from `answers.js`. Whole numbers only; decimals are rejected. CTC with no unit: rupees |
| Yes/No radios, selects | `__liFill`. Location / relocate questions: check them yourself as well (a relocate = No went out once) |
| "Notice period?" with only Yes/No | STOP → save as draft |
| Free text ("message to hiring team", headline, "why") | you write it (`writing.md`, 60-word preset) and type it |
| City / state combobox | type `Bengaluru`, pick "Bengaluru, Karnataka, India" from the list |
| Consent / terms tick-boxes | never ticked by the script. A required one → STOP |

## Proof

"**Your application was sent to <company>!**" dialog, or "**Application submitted**" under the job title
(`__liState()` → `SENT (site confirms)`). A click on Submit without that text = `unconfirmed`.

## Pacing and stop signals — hard limits

- At most **1 Easy Apply per 2–3 minutes**. At most **25–30 Easy Applies a day** (respect the candidate's daily cap and stop immediately on any rate-limit warning).
  Company-site applies do not count toward that cap. No batch loops, no auto-paging. (These two numbers
  are our own cautious defaults, chosen because the pause came after about 20 sends in 40 minutes; LinkedIn's own daily
  limit showed at about 35. Only the user raises these limits.)
- **"Easy Apply is temporarily paused … applying at a fast pace … third-party automation tools may put your account at
  risk"** → stop LinkedIn for the day. Do not open another form. Report the exact text.
- **"You reached today's Easy Apply limit"** → stop for the day.
- Early warning: the Easy Apply dialog does not open on **two jobs in a row** → stop, take a screenshot, read it.
  A warning on screen → day over. No warning → `release` both claims, wait 10 minutes, try ONE more job by hand with a
  real click. If that also fails → stop LinkedIn for the day and report it as `blocked (dialog not opening)`.
- Any CAPTCHA, "verify it's you", or login page → stop and report.

## Known traps

- Saved answers seen wrong: "Can you start immediately?" = Yes (should be No), years of IT experience = 2 (3),
  Python = 1 (2), AI = 1 (2, still saved that way on 2026-11-25).
- A resume uploaded inside a form sticks only after that application is submitted.
- Hourly "AI trainer" gigs (Synthires, Toloka) look like jobs: skip.
- In-page coordinates from `getBoundingClientRect` must be scaled by (screenshot width ÷ `window.innerWidth`).
- Results that contain `= & ?` or emails come back as "[BLOCKED: Cookie/query string data]": the helpers strip them.
- Never click "Follow", "Connect", "Message recruiter" or any Premium prompt.

## Tested / untested (2026-11-25)

- **Tested live today (nothing submitted, draft discarded):** search URL and card selector, real click on Easy Apply,
  pasted helpers, `__liFill` across a 4-page form, `__liNext` to the Review page, `__liUnfollow`, Discard, and the
  check that the job still shows Easy Apply afterwards.
- **From earlier real runs, not re-run today:** Submit and the "application was sent" proof, PyjamaHR / Workday steps,
  the pause and limit messages, interstitials.
- **Untested:** the `PREFILLED-WRONG` check and the improved radio-label reader were added after today's run
  (the radio question showed as "Yes No"); read the first form's report against the screenshot.

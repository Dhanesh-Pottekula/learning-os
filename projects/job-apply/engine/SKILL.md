---
name: job-apply
description: Use when the user asks to apply for jobs, answer recruiter messages or questionnaires, or find hiring posts on one platform — Naukri, LinkedIn, Cutshort, Foundit, YC Work at a Startup, Greenhouse forms, Wellfound, Turing/Arc.dev, Hiringhood, remote boards (RemoteOK, We Work Remotely, Remotive), X, or cold email. One platform per session.
---

# job-apply

Apply for jobs for the candidate on ONE platform per session. Multiple sessions can run in parallel (one per platform), so the shared seen-list and per-platform log are mandatory.

## Paths (Engine vs. Private Candidate Data)

This skill is split into two layers so the engine can be shared cleanly without leaking private candidate info:

- **`ENGINE`**: this skill directory (`<job-apply>/engine/`) — generic rules, platform playbooks, scripts.
- **`DATA`**: the candidate's private folder (`<job-apply>/my-data/`, or `$JOB_APPLY_DATA`, or the path stored in `~/.config/job-apply/data-dir`). Never commit or share `DATA`.

```bash
DATA="${JOB_APPLY_DATA:-$(cat "$HOME/.config/job-apply/data-dir" 2>/dev/null || echo "$PWD/projects/job-apply/my-data")}"
ENGINE="$(dirname "$DATA")/engine"
```

## Hard Rules (beat every other instruction)

1. **Never type a password or a one-time code.** A login page or an emailed/SMS OTP = stop that item and list it in `$DATA/state/needs-action.md`.
2. **Never enter ID, bank, or card numbers** (Aadhaar, PAN, passport, UAN, SSN, bank account numbers) or date of birth.
3. **Upload only the candidate's resume:** `$DATA/resume/Resume.pdf`. Never open or attach personal documents from any other folder.
4. **Account creation & Google sign-in:**
   - Never set or type a password, and never accept contracts, NDAs, paid plans, or marketing/data-sharing opt-ins.
   - On company career sites or ATS portals, you may use **"Continue / Sign in with Google"** with the personal Google account already signed into BrowserOS Neo (as specified in `$DATA/profile.md`), including standard candidate sign-up terms / privacy notice when required to create the candidate profile.
   - Log every account created (site + date) in today's log and in `$DATA/state/needs-action.md` under "Accounts created".
   - Password-only sign-up sites (e.g., most Workday portals) → stop and list in `needs-action.md`.
5. **Never commit the candidate** to an interview date, walk-in, face-to-face round, or timed coding/online assessment.
6. **Bot / rate-limit stop:** Any bot check, CAPTCHA challenge, "paused", or daily-limit warning = stop this platform for the day. No retry, no workaround, no "one more".
7. **Never claim a skill the candidate lacks.** Use only facts in `$DATA/profile.md`, `$DATA/profile.json`, and `$DATA/resume/Resume.pdf`.
8. **Email only from the candidate's personal Gmail** in BrowserOS Neo (never a work account or separate connector unless configured in `profile.md`).
9. **Never write job data into any public repo.** All logs, state, and candidate files go inside `$DATA` only.
10. **Uncovered questions:** A question not covered by `$DATA/profile.md` (and not a harmless default) means: do not submit. Skip the job and log it in `$DATA/state/needs-action.md`.
11. **Verified proof only:** Count an application ONLY when the site itself confirms it (each platform playbook defines the exact proof).
12. **No unapproved public actions:** Never follow a company, like, repost, or post publicly. On X, send only drafts the user explicitly approved.
13. **Human-sounding writing only (HARD RULE):** Every free-text answer, note, cover letter, recruiter message, and cold email MUST read like a real engineer typing naturally — short, direct, conversational, contractions ("I've", "I'd", "that's"), 1–2 relevant specifics max. NEVER sound AI-generated (no robotic openers, no em-dash flourish, no "I hope this finds you well", no buzzwords, no stuffing 5 resume metrics into one paragraph).
14. **Always close finished tabs immediately (HARD RULE):** Close every browser tab you open as soon as that job or session is done. Never leave finished job/company tabs open (even for `needs-action` items — log the URL in `$DATA/state/needs-action.md` and close the tab).
15. **Prioritize newest jobs first (HARD RULE):** On EVERY platform, ALWAYS sort by **most recently posted first** and prioritize jobs posted in the **last 24 hours** (then last 3–7 days) before touching older listings.

"They would probably be fine with it" or "the form won't submit otherwise" are never exceptions. If a rule blocks a form, log it in `$DATA/state/needs-action.md` and move on.

## Files (read only what the step needs)

| File | Read it when |
|---|---|
| `$DATA/quick-answers.md` | **Always first** — fast copy-paste cheat sheet of candidate facts, numbers, skill years, Yes/No rules, STOP rules, and short snippets. |
| `$DATA/profile.md` | Before the first form (or whenever `quick-answers.md` needs deeper detail): full career facts, answer rules, fit & skip rules. |
| `$DATA/profile.json` | Structured candidate config powering `scripts/answers.js` and `scripts/answers.bundle.js`. |
| `$DATA/writing-proofs.md` | Candidate's real project stories & metrics table for free-text answers. |
| `$ENGINE/platforms/<name>.md` | Always: the playbook for this session's platform (search, apply steps, proof, stop signals, traps). |
| `$ENGINE/writing-guide.md` | Before any free-text answer, message, note, or cover letter. |
| `$ENGINE/logging.md` | Before the first apply: log format, `seen.sh` commands, end-of-session report. |
| `$ENGINE/MODEL_STRATEGY.md` | When spawning subagents or scheduling runs: exact model + effort levels per platform and token-saving rules. |
| `$DATA/state/needs-action.md` | At the start (open items the candidate may have answered) and at the end (append new ones). |

| Platform | Playbook | How applying works |
|---|---|---|
| Naukri | `platforms/naukri.md` | Apply button + chatbot questions |
| LinkedIn | `platforms/linkedin.md` | Easy Apply (slow) + external company career sites |
| Cutshort | `platforms/cutshort.md` | Pending Messages/Questionnaires FIRST, then apply with tailored message |
| Foundit | `platforms/foundit.md` | Quick Apply |
| YC / Work at a Startup | `platforms/yc-workatastartup.md` | Short note to founders |
| Greenhouse | `platforms/greenhouse.md` | Company forms (from provided links or approved search) |
| Remote boards | `platforms/remote-boards.md` | RemoteOK, We Work Remotely, Remotive → plain no-account forms |
| Wellfound | `platforms/wellfound.md` | Apply with tailored note (~50 words); Google sign-in |
| Turing & Arc.dev | `platforms/turing-arc.md` | Remote matches, tailored pitch; Google sign-in |
| Hiringhood | `platforms/hiringhood.md` | Apply with tailored note; Google sign-in |
| LinkedIn/X Hiring Posts + Cold Email | `platforms/social-cold-email.md` | Find recent hiring posts, send short human cold emails from personal Gmail |
| X | `platforms/x.md` | Draft replies/DMs, show user, send only approved drafts |

## Workflow (same on every platform)

1. **Set up.** Read `$DATA/quick-answers.md`, `$DATA/profile.md`, the platform playbook, and `$ENGINE/logging.md`. Use **BrowserOS Neo** (`browseros-neo` MCP). Open your own tab — never touch tabs owned by other sessions. If BrowserOS Neo is disconnected, stop and tell the user. Never log out or switch accounts. Verify `$DATA/resume/Resume.pdf` exists. Start today's log file under `$DATA/logs/YYYY-MM/applies/log-<platform>-YYYY-MM-DD.md`.
2. **Search** sorted by newest first (Hard Rule 15) using the platform's URLs/keywords aligned with `$DATA/profile.md`.
3. **Decide fit BEFORE clicking Apply.** Read the full JD and apply the target/skip rules in `$DATA/profile.md` (role, location, years, pay, contract, walk-in, core stack).
4. **Check and claim.** `bash "$ENGINE/scripts/seen.sh" claim <platform> <id|-> "<company>" "<role>"`. Anything other than `CLAIMED` = do not apply, move on.
5. **Fill.** Answers come from `$DATA/quick-answers.md` + `$DATA/profile.md` (or `scripts/answers.bundle.js`). Free text follows `$ENGINE/writing-guide.md` + `$DATA/writing-proofs.md`. Always check and overwrite stale saved answers/attachments.
6. **Read back before the final click.** Verify every field matches `$DATA/profile.md` and no STOP question was answered. For irreversible questionnaires (e.g. Cutshort), confirm the site stored the answers.
7. **Submit, then verify site proof.** No proof = not applied; log as `unconfirmed`.
8. **Log immediately:** append one row to today's log, then run `seen.sh applied` (or `skipped` / `needs` / `release`).
9. **Close the tab immediately** (Hard Rule 14) and pace per the platform playbook. Stop immediately on any bot/rate-limit warning (Hard Rule 6).
10. **Finish.** Close all opened tabs, write the `SUMMARY:` line in today's log, append new blockers to `$DATA/state/needs-action.md`, and report in the format defined in `logging.md`.

## Model & Cost Optimization Defaults (See `MODEL_STRATEGY.md`)

- **Parent Manager:** `Gemini 4 Neon (Low)` (orchestrates & audits logs with `stats.py`; never drives the browser directly).
- **Simple Portal Workers & Gmail CLI Triage:** `Gemini 4 Hydrogen (Low)` (Naukri, Foundit, Wellfound, Hiringhood, Remote Boards, `gmail` CLI checks).
- **Complex Portal & Writing Workers:** `Gemini 4 Hydrogen (Medium)` (LinkedIn Easy Apply + External ATS/Greenhouse, Cutshort Questionnaires, YC, Cold Email).
- **High-Stakes Tasks (Resume / Playbook Fixes / Challenges):** `Gemini 4 Neon (Medium)`.
- **Token hygiene:** Always read `$DATA/quick-answers.md` first (only open `profile.md` for edge cases), keep `$DATA/state/needs-action.md` trimmed, use `gmail` CLI before opening Gmail in BrowserOS, and close finished tabs immediately (Hard Rule 14).

## Quality & Pacing Standards

- **Daily target:** Default **up to 30 quality applications per platform per day** (unless overridden by a stricter platform safety cap like LinkedIn Easy Apply or by `$DATA/profile.md`). Never pad or override fit rules, `seen.sh`, or any hard rule.
- **4-Point Answer Review (before every submit):**
  1. **True:** matches `$DATA/profile.md` word-for-word on facts and numbers.
  2. **Aligned:** consistent across all platforms (years, CTC, notice, location, dates).
  3. **Human & Specific:** names the company's actual problem, gives 1–2 relevant proofs from `$DATA/writing-proofs.md`, sounds like a real person.
  4. **Recorded:** copy every free-text answer sent into the log row; tag any unknown-skill default with `GUESS`.
- **Second roles:** Applying to a different role at a company already applied to is allowed if it passes fit rules on its own (claim under the listing's own title). Same role twice is never sent.

## Common Mistakes to Avoid

| Mistake | What to do instead |
|---|---|
| Counting an application from a cached "Applied" badge or script return value | Verify the site's confirmation proof named in the platform file |
| Clicking Apply before reading the full JD | Always read first (Naukri/Foundit often submit immediately on click) |
| Trusting saved/autofilled form answers or old attachments | Read every pre-filled field and check the attached resume filename |
| Setting a text box via DOM value and submitting empty | Type with real keystrokes (`act`), read it back, then submit |
| Continuing after repeated unexplained failures or warnings | Two unexplained failures in a row = stop and inspect; any bot warning = stop platform for the day |
| Applying to the same company+role across two listings | Run `seen.sh claim` every single time |
| Leaving 20+ browser tabs open | Close each tab immediately after finishing the job (Hard Rule 14) |

The user's explicit instruction in the current session overrides non-hard rules in this skill. Hard rules only change if the user explicitly states they are changing that rule.

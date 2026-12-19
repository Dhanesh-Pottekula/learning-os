# logging.md — logs, the shared seen-list, and the end-of-session report

Several sessions run at once, one per platform. Two rules keep parallel runs safe:
each session writes only its own log file, and every session goes through the shared `seen.sh` ledger before applying.

```bash
DATA="${JOB_APPLY_DATA:-$(cat "$HOME/.config/job-apply/data-dir" 2>/dev/null || echo "$PWD/projects/job-apply/my-data")}"
ENGINE="$(dirname "$DATA")/engine"
S="$ENGINE/scripts/seen.sh"
YM="$(date '+%Y-%m')"
TODAY="$(date '+%Y-%m-%d')"
```

## Files (all inside private `$DATA`)

| File | Who writes it | What |
|---|---|---|
| `$DATA/logs/YYYY-MM/applies/log-<platform>-YYYY-MM-DD.md` | only the session for that platform | one row per job touched, written right after each one |
| `$DATA/logs/YYYY-MM/gmail/gmail-check-YYYY-MM-DD-HHMM.md` | Gmail monitor session | important job/tech emails & action items |
| `$DATA/logs/YYYY-MM/cold-email/log-cold-email-YYYY-MM-DD.md` | cold-email / social session | outreach drafts & sent emails |
| `$DATA/state/seen.tsv` | every session, through `seen.sh` only | job IDs and normalized company+role keys |
| `$DATA/state/needs-action.md` | every session, appends at the end | open items needing candidate input, newest at the bottom |
| `$DATA/state/daily-stats.md` | parent / `stats.py` | daily verified totals across platforms |

`<platform>` is one of: `naukri`, `linkedin`, `cutshort`, `foundit`, `yc-workatastartup`, `greenhouse`, `remote-boards`, `wellfound`, `turing-arc`, `hiringhood`, `x`, `cold-email`, `direct`.
Use the local date. A session that runs past midnight keeps writing to the file it started. Ensure the directory exists (`mkdir -p "$DATA/logs/$YM/applies"`).

## The seen-list: check, claim, then record

```bash
bash "$S" check       naukri 101126010635 "Acme Corp" "Python Engineer"   # optional quick look. exit 0 FREE, exit 1 SEEN
bash "$S" claim       naukri 101126010635 "Acme Corp" "Python Engineer"   # REQUIRED right before applying
#   CLAIMED -> apply now.   SEEN or LOST -> do not apply; another session or earlier day has it.
bash "$S" applied     naukri 101126010635 "Acme Corp" "Python Engineer"   # only after the site's proof
bash "$S" unconfirmed naukri 101126010635 "Acme Corp" "Python Engineer"   # submitted, proof not seen: blocks re-try
bash "$S" release     naukri 101126010635 "Acme Corp" "Python Engineer"   # claimed but not sent (stuck, cap, error)
bash "$S" skipped     naukri 101126010635 "Acme Corp" "Python Engineer"   # read and rejected: nobody re-reads it
bash "$S" needs       naukri 101126010635 "Acme Corp" "Python Engineer"   # left for candidate review
```

- `SEEN` or `LOST` on claim: write a `skipped — duplicate` row in your log and move on; no further `seen.sh` call.
- Follow-up work on jobs already applied to (Cutshort questionnaires, recruiter replies) needs no claim.
- Use `-` when the site shows no job ID (Cutshort cards, X posts: use the post ID).
- "Same job" = same platform + ID, **or** same normalized company + role on any platform.
- A company with two clearly different roles (e.g., Backend Engineer and Voice AI Engineer) produces two keys: both may be applied. Several postings of the same role in different cities produce one key: apply once.
- Unfinished claims expire automatically after 2 hours.
- Never edit or sort `seen.tsv` by hand while sessions are running.

## Log Row Format

Start the file with a title line and table header, then append rows as you go:

```markdown
# <platform> — YYYY-MM-DD

| Time | Company | Role | Location | ID / link | Status | Proof | Answers / notes |
|---|---|---|---|---|---|---|---|
| 10:42 | Acme Corp | Python Engineer (2–4 yrs) | Bengaluru | 101126010635 | applied | Apply Confirmation page, "Applied to Python Engineer" | product company = Yes; Pandas years = 0 |
```

Status is exactly one of:

| Status | Meaning |
|---|---|
| `applied` | the site's own proof was seen (write the exact proof in the Proof column) |
| `unconfirmed` | submitted but proof was not seen. Not counted. Describe what was seen |
| `skipped` | rejected on reading (give reason: senior, stack, location, contract, pay, walk-in, external, duplicate) |
| `needs-action` | stopped at a STOP question or step; state exactly what the candidate must do and the URL |
| `stuck` | technical failure (form wouldn't load, dead button). Not sent |
| `blocked` | platform stop/rate-limit/CAPTCHA signal. Copy warning text exactly; ends the session |
| `draft` | (X, cold email) text written and shown for review, not sent |
| `sent` | (X, cold email, message) sent and verified |

In "Answers / notes" record every non-trivial answer given, every saved answer you corrected, any full free-text response sent, and mark any unknown-skill guess with `GUESS`.

## What Counts as Site Proof

| Platform | Proof |
|---|---|
| Naukri | Page title "Apply Confirmation" with "Applied to <role>" / "successful for N out of N" |
| LinkedIn | "Your application was sent to <company>" dialog, or "Application submitted" on the job page |
| Cutshort | Apply: card changes to "View conversation" and message shows in thread. Questionnaire: "Questionnaire submitted" + read-back |
| Foundit | `applicationStatus` returns a non-null `appliedAt` (visible "Applied" badge alone is not proof) |
| YC | Apply button changes to "Applied" and conversation appears in Inbox |
| Greenhouse / External ATS | Confirmation page ("Thank you for applying" / "application has been received") |
| Remote boards | Proof from the destination company form (clicking the board's Apply button is not proof) |
| Wellfound | Modal closes and card/button shows "Applied" (visible in `wellfound.com/jobs/applications`) |
| Turing & Arc.dev | Platform confirmation ("Applied" / "Application submitted" / visible in My Jobs) |
| Hiringhood | Confirmation banner/status showing "Applied" on the job card |
| Cold Email | Sent message visible in Gmail Sent folder |
| X | Reply or DM visible in thread after sending |

## End of Session

1. Append the summary line to the log:
   `SUMMARY: applied N (all site-confirmed) · unconfirmed N · skipped N · needs-action N · stuck N · stopped because <cap / pool dry / signal>.`
2. Append each new open item to `$DATA/state/needs-action.md`:
   `- [ ] YYYY-MM-DD <platform> — <company>, <role> (<id/link>): <what candidate must do>. State: <where left>.`
3. Close all browser tabs you opened (Hard Rule 14).
4. Optionally run `python3 "$ENGINE/scripts/stats.py" --date "$TODAY"` to verify counts.
5. Return a concise report:

```
<Platform> — <date>
Sent: N, all confirmed by the site.
Skipped: N — senior X, stack Y, location Z, duplicate W
Needs you (N):
  - <company>, <role>: <one line: what to do> (<link>)
Guesses (N):
  - <company>: "<question>" answered <value> because <rule>
Stopped because: <reason>.   Log: my-data/logs/YYYY-MM/applies/log-<platform>-<date>.md
```

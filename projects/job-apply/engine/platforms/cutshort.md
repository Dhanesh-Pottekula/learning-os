# Cutshort

Two jobs in one session: (A) apply to new jobs with a tailored message, (B) the Messages follow-up routine.
**Always do B first, every session, without being asked** (companies send questionnaires after an
application and later whenever they want more information; pending ones must be answered every morning). Work through
the whole backlog of pending questionnaires, not only the recent ones; then do A.

## A. Apply

### Search
- `https://cutshort.io/profile/all-jobs`. The banner says "Profile matcher is ON/OFF". ON shows only matched jobs
  (about 5–30 a day); OFF shows everything (4,000+). Use ON when it is already on. If it is OFF, use the left filters
  (Job category, Skills, Location, Experience range, Minimum salary) rather than flipping the matcher: the toggle is
  his setting. (Open: he may prefer it ON; ask once.)
- The list scrolls inside its own container, not the window: scroll that div to load more cards.
- A card shows title, a quoted company blurb (many are anonymous, "Exclusive job in Cutshort Lightning by <recruiter>"),
  location, years, pay range, skill tags, and the buttons **Apply now · Not interested · Save for later**.
  An applied card shows **View conversation** instead.

### Decide
Click "Read more" and read it. Filter on the **title as well as the tags** (ML, MLOps, Xano, mobile roles slipped
through a tag-only filter). `$DATA/profile.md` fit rules apply; pay ranges are shown, so the pay floor is easy to check.
Skip "F2F interview only" postings.

### Apply steps
1. `seen.sh claim cutshort - "<company or the quoted blurb>" "<role>"` → `CLAIMED`. (No job id on cards; for anonymous
   companies use the blurb text as the company.)
2. Click **Apply now**. A modal opens: "You are applying for **<role>** at **<company>**", "To <recruiter>", a message
   box ("Type your message…"), the attached resume (`Resume.pdf` / candidate's resume), an unticked
   "Follow <company> …" box, **Send**, Cancel.
3. Check the "You are applying for … at …" line is the job you read.
4. Write the message for this job (`writing.md`, about 60 words; greet the recruiter by first name). Click the box and
   type it with **real keystrokes**. Read the textarea back (`textarea.value`) before sending. If the box already holds
   text, clear it first.
5. Leave "Follow …" unticked. Do not click "Upload another resume" unless the attached file is not the current resume.
6. Click **Send** (find it with `find`; its position moves).
7. Proof: the card now says **View conversation**, and the message is in the thread. Log, `seen.sh applied …`.
   "You already have an active conversation on this job" → log `skipped — duplicate`.

### Pace and stop
- Small batches: about 10 applications, then a pause; at most about 30 a day (our own default, not a site limit).
- **Any server error (HTTP 400 on send, "504 Gateway time-out", "Host: Error") → stop Cutshort for the day.** The site
  went down after about 100 thread opens and 40 submits in an hour.
- Login page or CAPTCHA → stop and report.

## B. Messages follow-up routine

`https://cutshort.io/profile/candidate-conversations`. Tabs: **Interested in you · Pending · Shortlisted · Closed**.

1. **Read first, change nothing.** Go through Shortlisted, Interested in you, then all of Pending, newest first, until every
   row with an open questionnaire or an unanswered recruiter message has been handled (rows from before Sept 2026 are
   from an old job search: count them, do not answer). If the backlog is too large for one session, stop at a server
   error or after about 40 submissions and say how many remain. For each row open it, wait until the pane's "For job …" title matches the
   row, and note: company, role, what is waiting (recruiter message, `[Questionnaire]`, interview proposal).
   Open threads slowly (one every few seconds).
2. **Sort each item:**
   - Questionnaire where every question is covered by `profile.md` → answer it (steps below).
   - Recruiter question covered by `profile.md` (notice, CTC, location, years, links) → reply (`writing.md`, recruiter replies).
   - "Interested in you" invite that passes the fit rules → **Apply to job** + a tailored message.
   - A free-text question about his own work ("describe an agent you built") counts as covered: write 60–100 words
     from `writing.md` and `profile.md` section 2. A free-text question about anything else is not covered.
   - A message that mixes a covered question with a decision ("call tomorrow at 4? is 16 LPA ok?") → send nothing; list all of it.
   - Anything that asks for a decision → do not answer. List it: interview times or scheduling links, salary
     negotiation or an offered figure below the candidate's expected pay floor, a location in another city, voice or video recording, a test,
     any question `profile.md` does not cover.
3. **Answering a questionnaire — answers cannot be edited after submit.**
   - Do the first one of the session fully by hand and read back what the site stored before doing any other.
   - One conversation at a time. No loops, no background scripts.
   - Radio options: click the option element; the Submit button reads "Saving…" for about 1 s; wait until it reads
     "Submit" again. Standard picks: location (Bengaluru / remote) → "I am currently in this location and okay with it";
     notice → "15 days"; pay at or above expected → "Yes, this works"; years → the range containing 2 (total: the range
     containing 2y8m); things he lacks → "Not much" / lowest option.
   - Typed answers: **real keystrokes only** (`computer type`). Never set a textarea by script: that once submitted five
     mandatory answers empty.
   - **Read-back before submitting:** re-read every selected option and every textarea value in the pane and compare
     with what you intended. Any pay answer that would be a refusal, or any option you are unsure of → stop, list it.
   - Submit needs a real / pointer-event click, then **Yes** at "Responses cannot be changed after submission. Are you sure?".
   - Proof: the pane says **"Questionnaire submitted"** and shows your answers; for typed answers confirm the text is
     there. The row keeps saying "[Questionnaire]" even after a real submit, so only the open pane counts.
4. **Report** the follow-up as three lists: answered (company, role, answers given), replied (with the text sent),
   needs candidate review (`needs-action.md`: company, role, the exact question or proposal, link).

## Proof summary
- Apply: card shows "View conversation" + message visible in thread.
- Questionnaire: "Questionnaire submitted" in the open pane + stored answers read back.
- Reply: the message shows in the thread as "You — a few seconds ago".

## Known traps
- A plain JS `.click()` on Submit does nothing, and picks are not saved until a real submit.
- Never run a manual click while any script is still acting on the page.
- Pay shown in odd units ("Rs 0.2L–0.3L / yr") → leave in `needs-action.md`.
- Coordinates from the page must be scaled by (screenshot width ÷ `window.innerWidth`).
- Do not touch Settings, Credits or Plans. Do not re-upload the resume unless he asks.

## Tested / untested (2026-11-25)
- **Tested live today (nothing sent):** all-jobs page, Apply now modal and its fields, typing a message with real
  keystrokes and reading it back, clearing it, Cancel, the card staying "Apply now"; the Messages page and its four
  tabs (counts today: Interested in you 1, Pending 99, Shortlisted 2).
- **From earlier real runs:** Send and "View conversation", the questionnaire submit + Yes + "Questionnaire
  submitted" flow, the server-error stop, the recruiter-invite reply.
- **Untested:** the left-side filters with the matcher OFF; any change in the questionnaire pane since 2026-11-21.

## End-of-session questionnaire sweep (mandatory, added 2026-12-04)
- Cutshort often posts follow-up questionnaires **immediately after you apply**.
- Always check `https://cutshort.io/profile/candidate-conversations?stage=unread` and `?i=all&stage=awaiting` **both at the start AND again at the end right after finishing your applications**.
- Resolve and submit every new questionnaire/message covered by `$DATA/quick-answers.md` / `$DATA/profile.md` / `writing-guide.md`. Still STOP and log to `$DATA/state/needs-action.md` for interview dates, pay-floor Yes/No below expectation (unless user approved), voice/video recordings, or uncovered questions.

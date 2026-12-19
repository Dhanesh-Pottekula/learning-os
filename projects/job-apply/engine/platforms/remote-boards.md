# Remote boards — RemoteOK, We Work Remotely, Remotive

These boards list jobs and link out. Almost nothing is applied "on the board". The session's output is mostly a
**short list of good matches**, plus applications on the few that end in a plain no-account form.

## Search

| Board | How to list | Notes |
|---|---|---|
| Remotive | open `https://remotive.com/api/remote-jobs?category=software-dev&search=<kw>&limit=50` in a tab (JSON) | fields: `id`, `url`, `title`, `company_name`, `candidate_required_location`, `job_type`, `salary`, `publication_date`. The `search` match is loose (it returned unrelated jobs): filter titles yourself |
| RemoteOK | `https://remoteok.com/remote-<tag>+<tag>-jobs` (e.g. `remote-ai+python-jobs`, `remote-backend-jobs`, `remote-full-stack-jobs`) | rows are `tr.job` with `data-id`; job page `/remote-jobs/<slug>-<id>`; location shows as "🌏 Worldwide / Probably worldwide"; salary is hidden behind Premium |
| We Work Remotely | `https://weworkremotely.com/categories/remote-back-end-programming-jobs` and `…/remote-full-stack-programming-jobs` | links `/remote-jobs/<slug>`; each row shows company HQ and region ("Anywhere in the World", "USA Only", "Europe Only") |

Keywords: ai engineer, llm, agent, python, backend, node, full stack, founding engineer, forward deployed.
JS results containing `= & ?` are blocked by the extension: strip them or use `get_page_text`.

## Decide

`profile.md` section 8, plus the remote-specific checks, which remove most listings:

- **Region:** keep only "Worldwide / Anywhere / APAC / Asia / India". Skip "USA only", "Europe only", "LATAM",
  "US time zones". `candidate_required_location` on Remotive says this directly.
- **Hours:** "overlap with US Pacific/Eastern hours" = night shift for him → skip (or list it if it is otherwise a strong match).
- **Type:** full-time only. Skip contract, freelance, "AI trainer" / data-labelling gigs (very common on these boards).
- **Seniority:** Senior / Staff / Lead titles with 5+ years → skip.
- **Pay:** usually USD. Check any stated figure against the candidate's pay floor in `$DATA/profile.md`; do not skip on pay unless it is explicitly lower.

## Follow the apply link and classify the form

RemoteOK's Apply button goes through `/l/<id>`; WWR and Remotive have "Apply for this position" links. They open the
employer's page (often in a new tab outside your group: copy the link's `href` and navigate your own tab to it).

| Where it lands | What to do |
|---|---|
| Greenhouse form (`greenhouse.io`) | apply using `platforms/greenhouse.md` — this is an approved source because he started the remote-boards session |
| Lever (`jobs.lever.co/<co>/<id>/apply`), Ashby (`jobs.ashbyhq.com`), Workable (`apply.workable.com`), a plain company form — **no account, one page** | apply: standard fields from `profile.md`, upload the resume with `file_upload` on the file input, custom questions from `profile.md`, free text from `writing.md`, demographics "decline". Same STOP list as Greenhouse (IDs, agreements, uncovered questions, emailed codes, CAPTCHA) |
| Needs an account or login (Workday, iCIMS, Taleo, SuccessFactors, SmartRecruiters sign-in, "create a profile", LinkedIn / Google sign-in, Wellfound) | do not apply. Add to `$DATA/state/needs-action.md` |
| "Email your resume to …" | do not send. List it with the address and a drafted 60-word email; he approves, then it goes from his personal Gmail in the browser |
| A form on a third-party recruiter site that asks to accept terms | list it |

Before any application: `seen.sh claim remote-boards <boardId or -> "<company>" "<role>"` (the company may also be on
LinkedIn or YC; the company+role key catches that).

## Proof

The proof is the **employer form's own confirmation**. Confirmed wording (all seen live; a click on a board's Apply link is not an application):

| Form | What the page shows after a real submit |
|---|---|
| Ashby (`jobs.ashbyhq.com/<co>/<id>/application`) | the form is replaced, on the same URL, by a "Success" heading and the company's own sentence. Seen: "Your application was successfully submitted. We'll contact you if there are next steps." (Plane, 2026-11-30); "Your application was successfully submitted." (Refold AI, Broccoli AI); "Thank you for applying to Avoca!"; "Thank you for applying! We'll contact you if there are next steps." (SurveyMonkey), all 2026-11-25 from the LinkedIn session. The sentence is company-set: accept any success text that replaces the form; a form still showing fields is not proof |
| Lever (`jobs.lever.co/<co>/<id>/apply`) | the URL changes to `…/<id>/thanks` and the page says "Application submitted!" (100ms, 2026-11-30; HighLevel, 2026-11-26) |
| Workable (`jobs.workable.com/view/<id>` → "Apply now" dialog, or `apply.workable.com/<co>/j/<code>/apply/`) | the dialog changes to "Thank you! Your application has been submitted successfully." (Kaufman Rossin, AI Accountant, Weekday AI, Elevate Now, Capgemini, 2026-11-30). It then offers "Save your profile" / "Continue with Google": do not use it (account + terms) |

## Output of the session

Besides the usual report, give him the collected list, best first:

```
| Company | Role | Region / hours | Pay | Board | Apply link | Status |
| …       | …    | Worldwide      | …   | Remotive | https://… | applied (proof) / needs account / needs you: <why> / email draft ready |
```
Write the same table into the log.

## Limits and stop signals

The boards have no apply cap. RemoteOK and WWR show bot checks (Cloudflare "verify you are human") when paged fast:
that is a CAPTCHA → stop that board for the day. Each employer form has its own limits; no more than about 10 forms a session.

## Tested / untested (2026-11-25)

- **Tested live today (read-only):** Remotive API JSON and its loose search; RemoteOK tag URL, `tr.job` rows, job
  page and the `/l/<id>` apply links; WWR category page and `/remote-jobs/<slug>` links.
- **Untested guesses:** following an apply link to its form; every Lever / Ashby / Workable fill step and their
  confirmation wording; WWR's apply link behaviour (it may need a WWR account for some listings); the RemoteOK
  `remote-<tag>-jobs` slugs other than `ai+python`. Treat the first form of each kind as a slow manual run and
  correct this file.

## Tested / untested (2026-11-26, BrowserOS neo, first full run: 0 forms sent)

- **Apply links are gated on two boards.** WWR: every "Apply now" checked (3 of 3: Volga Partners, G-P, Descript) pointed to
  `/job-seekers/account/register?alert=Create+an+account+to+view+full+job+details.` RemoteOK: `/l/<id>` opened directly returns to the job
  page; clicking the on-page "Apply now" (Bjak listing) opened `remoteok.com/sign-up?user_type=worker&redirect_url=…` in a new tab. Neither account exists, so the
  employer link cannot be followed from the board. Do not register (hard rules 1 and 4).
- **What works instead:** take the company name from the board and read the employer's own public board:
  Greenhouse `boards-api.greenhouse.io/v1/boards/<board>/jobs`, Ashby `api.ashbyhq.com/posting-api/job-board/<name>`
  (fields `title`, `location`, `isRemote`, `employmentType`, `jobUrl`, `descriptionPlain`), Lever
  `api.lever.co/v0/postings/<co>?mode=json`. For names that do not exist (tried bjak, volgapartners) the response did not parse as JSON; the raw body was not read.
  Workable's widget API answered "Too many requests" on the first call: not retried.
- **Board region labels are wrong often.** WWR "Anywhere in the World" was US-only on the employer board for Descript,
  LaunchDarkly, Gusto; Mexico/Poland for Dropbox; Canada/US for Tailscale. WWR "Asia Only" was Singapore for Abnormal.
  Trust only the employer posting.
- **Listing shortcuts:** RemoteOK has JSON at `https://remoteok.com/api?tag=<tag>` (keys `id, company, position,
  location, date, tags, description, salary_min, salary_max`; `apply_url` is just the RemoteOK page). Parse from `[{`.
  WWR also has `/remote-asia-jobs` and `/remote-software-developer-jobs`. The Remotive API returned only 16 jobs in
  total across five keywords, and the site's software-development page showed the same 5 dev jobs; none usable. No bot check appeared on any board at about 40 page loads.
- **Ashby form (Supabase, read only, nothing typed):** `<jobUrl>/application` is one page, no account: Name, Email,
  Resume ("Upload File" button), then the company's own questions and "Submit Application". Supabase asks Passport
  Country, Country of Residence, "Are you over the age of 18?" and a remote-work essay, so it went to `needs-action`.
- **neo notes:** use `page.goto` + `page.read`/`page.grep` inside `run`; the `navigate` tool returns a full snapshot
  (very large on WWR), and `evaluateInPage` hung on WWR job pages. With six sessions sharing the browser, keep to one
  or two page loads per `run` call or it passes the 30 s limit.
- **Still untested:** filling and submitting any Ashby, Lever or Workable form and their confirmation wording.

## Tested / untested (2026-11-30, BrowserOS neo: 9 forms sent, all confirmed)

- **Where the jobs actually came from.** The three boards gave almost nothing again (RemoteOK API: 100 rows, one India role, 7+ yrs Go; Remotive API: 15 jobs). What worked:
  1. **Workable's own job search, no account:** `https://jobs.workable.com/api/v1/jobs?query=<kw>&location=India` (also `location=Bengaluru` / `Hyderabad`) returns JSON: `totalSize`, `nextPageToken` (pass as `&pageToken=`), `jobs[]` with `title`, `company.title`, `location.city`, `workplace` (remote / hybrid / on_site), `employmentType`, `created`, `description`, `requirementsSection`, `url`. One company's jobs: `https://jobs.workable.com/api/v1/companies/<companyId>?query=<kw>`. Open the URL in a neo tab and parse `page.read()` from the first `{"` to the last `}`. About 30 page loads in a session, no limit message. 7 of today's 9 came from here.
  2. **Employer boards read by API from the shell (read-only, no personal data):** Ashby `api.ashbyhq.com/posting-api/job-board/<slug>`, Lever `api.lever.co/v0/postings/<slug>?mode=json`. A slug that does not exist answers 404 (Lever takes about 3 s to say so, Ashby under 1 s). What ran today: Ashby, about 1,600 slugs, first one at a time, later 3 at once, no 429; Lever, about 900 slugs in three partial runs (the last with 5 at once, stopped near the letter "s"), no 429. Guessed slugs find few boards: about 240 Ashby and 20 Lever.
  3. Himalayas `https://himalayas.app/jobs/api/search?country=IN&q=<kw>&page=N` lists India-eligible remote jobs (company + title only; its apply link is its own page). It answered **429 after about 40 calls**: keep to 20 a day.
  4. HN "Who is hiring" through `https://hn.algolia.com/api/v1/search?tags=comment,story_<threadId>&query=remote%20india`.
- **Search engines do not help:** DuckDuckGo and Bing return nothing useful for `site:jobs.ashbyhq.com …`; the WebSearch tool ignores `site:`.
- **Workable form (first live run):** on `jobs.workable.com/view/<id>` click "Apply now"; the form loads inside a dialog after a second or two (wait for `[role=dialog] input`). Fields: first name, last name, email, phone (India +91 preselected; type the 10 digits), optional headline / address (prefilled "Bengaluru, India") / summary / cover letter, resume (`upload` on the "Resume Choose file" button; the file name then shows as a "view …pdf" link), then the employer's own questions. Radio state is not in the snapshot: read `input[type=radio].checked` in the page. Weekday AI's client forms ask only "current salary (in lakhs per annum)" and "notice period days". AI Accountant asks current CTC, expected CTC (plain numbers, shown with commas) and a notice list ("Less than 15 days or immediate" / "30 Days" / …). No CAPTCHA was shown on 7 submits (Ashby 1, Lever 1 also clean). Employer boards also open directly: `apply.workable.com/<slug>/` (decline the cookie dialog first) and `…/j/<code>/apply/`.
- **Ashby form (first live run here):** `fill` with `fields[]` works; resume = `upload` on the "Upload File" button under Resume (not the "Autofill from resume" one); Yes/No questions are buttons, read back with `aria-pressed`. One click on "Submit Application" was enough.
- **Lever form:** as in the shared lever notes. The resume parser can fill the last link box with a link from the resume (LeetCode); `input[name=selectedLocation]` must be non-empty after picking the location row. An hCaptcha element exists on the page but no challenge appeared.
- **Volga Partners** (the WWR listing held back on 26 Nov) is on `apply.workable.com/volga-partners/`: the job is a fixed night shift (7:30 PM–4:30 AM IST), so it was skipped. WWR listings can often be found this way without the WWR account.
- **Title filters:** do not drop "Senior" by title; many Senior postings ask 2–4 years. Filter on the years in the description, then read.
- **Forms that still end on `needs-action.md`:** worldwide-remote employers often ask nationality / passport country, language ratings, a video recording, or custom essays not covered in `$DATA/profile.md`.
- **Still untested:** WWR and RemoteOK apply links (need their accounts); Ashby forms with a consent tick; Lever forms with custom questions.

## Tested / untested (2026-12-01, employer-board sweep: 8 forms sent, all confirmed)

- **Slug lists make the sweep possible.** `github.com/Feashliaa/job-board-aggregator`, folder `data/`: `ashby_companies.json` (3,161), `lever_companies.json` (4,368), `greenhouse_companies.json` (8,333). Read each board's public posting API from the shell, keep rows whose location says India / Bengaluru / Hyderabad / remote, then screen by title, years and stack. Ashby took 3 parallel readers with no 429. Lever answers 404 in about 3 s, so 6 readers need about 90 minutes. **Greenhouse boards-api answered 429 after about 3,350 boards with 4 readers:** read it one at a time, or leave it to the Greenhouse session. Results per board: `logs/companies-checked.tsv` (do not recheck a board swept in the last few days; re-read only boards with India roles).
- **SmartRecruiters (new, no account).** Search: `https://jobs.smartrecruiters.com/sr-jobs/search?keyword=<kw>&limit=100&offset=N` (JSON; the country parameter is ignored, keep `location.country == "in"`). Detail: `https://api.smartrecruiters.com/v1/companies/<identifier>/postings/<id>` (`jobAd.sections`). Form: the posting URL with `?oga=true` redirects to `…/oneclick-ui/company/<Co>/publication/<uuid>`; page 1 = name, email twice, city (type, pick the option), phone, links, resume (the LAST "Choose a file" button), optional note; "Next" → "Preliminary questions" (work authorisation, gender with "Decline to answer", privacy-notice tick) → "Submit". **Proof:** URL `…/success` and "Application submitted! Your application for <role> at <company> has been submitted successfully." (Renesas x2). Radio and checkbox state is invisible to the snapshot and to page scripts: check with a screenshot. Bosch's India forms require a PAN number: STOP.
- **Lever:** choose "Current location" last. Filling other fields after it can empty the box; the form then refuses with "Please select a location from the dropdown menu and try again". A cookie banner ("dismiss") can cover the fields. Custom questions are `li.application-question.custom-question`; click their inputs by coordinates and read the values back in the page.
- **Ashby:** if "Submit Application" does nothing, the resume was still uploading; wait for the file name, then click once more (LG Ad Solutions).
- **Another session ("direct") applies on company sites too:** `seen.sh claim` returned SEEN for Acceldata 30 minutes after it applied.
- **Still untested:** any site that needs an account (Darwinbox, Keka, Zoho Recruit, Workday with Google).

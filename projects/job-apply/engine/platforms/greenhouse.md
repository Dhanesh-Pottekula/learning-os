# Greenhouse (company-hosted forms, no account)

A Greenhouse form is the company's own application page: no login, one long page, one Submit. There is no account
to carry answers and no way to edit after submitting, so read back before the click.

## Where jobs come from — only these two

1. **Links the candidate gives** in this session (or leaves in `$DATA/state/needs-action.md` marked for Greenhouse).
2. **A board search he approved**: he names the company boards (or approves a list you propose). Then list a board with
   the public API: open `https://boards-api.greenhouse.io/v1/boards/<board>/jobs` in a tab (JSON: `title`,
   `location.name`, `absolute_url`, `id`, `first_published`), filter by title and location, and show him the matches
   before applying unless he said to go ahead.

3. **Since 2026-11-25 he approved finding them yourself:** search the web for Greenhouse-hosted roles that fit
   (`site:job-boards.greenhouse.io` or `site:boards.greenhouse.io` + "AI engineer" / "backend engineer" / "forward
   deployed" + Bengaluru / Hyderabad / India / remote), and list the boards of companies known to hire in India through
   the boards API. Apply to the ones that pass `profile.md` section 8; put each board you used in the log.

URL shapes: `https://job-boards.greenhouse.io/<board>/jobs/<id>` (current) and `https://boards.greenhouse.io/<board>/jobs/<id>`
(older), or the form embedded in the company's careers page (an iframe from `greenhouse.io`).

## Decide

Read the description above the form. `profile.md` section 8 applies. Check the location line: many boards are
US-only; "Remote – US" is not remote for him. If the form asks for work authorisation in a country he is not in → skip.

## Fill

`seen.sh claim greenhouse <jobId> "<company>" "<role>"` first.

| Field (id on the new boards) | Value |
|---|---|
| First Name `#first_name` · Last Name `#last_name` | `<first>` · `<last>` from `$DATA/profile.md` |
| Email `#email` | `<email>` from `$DATA/profile.md` |
| Country `#country` (combobox) | type `India`, pick it |
| Phone `#phone` (country picker `iti`) | set country code from `$DATA/profile.md`, then local `<phone>` |
| Resume/CV `input#resume` (type=file) | upload `$DATA/resume/Resume.pdf`. Never click "Dropbox" or "Google Drive" |
| Cover Letter `input#cover_letter` | leave empty unless required; if required use "Enter manually" and paste a letter written for this job (`writing.md`) |
| LinkedIn / Website / GitHub (`question_<n>`) | the URLs in `profile.md` |
| Location (city) | Bengaluru (type, then pick the suggestion) |
| Custom questions (`question_<n>`, text or combobox) | `profile.md` sections 3–7; free text from `writing.md` |
| "How did you hear about us?" | "Company careers page" (or the board he named) |
| "Earliest start date" | "15 days after an offer" |
| Work authorisation / sponsorship | per `profile.md` section 5 (India: authorised Yes, sponsorship No; other countries: authorised No → usually a skip) |
| "Have you interviewed / worked here before?" | No |
| **Voluntary Self-Identification** (`#gender`, `#hispanic_ethnicity`, `#veteran_status`, `#disability_status`, race) | "Decline To Self Identify" / "I don't wish to answer" on every one |

Comboboxes are text inputs with `role=combobox`: click, type a few letters, click the option; then read the shown value.
Read name, email and phone back after filling: browser autofill may put the work email in.

## Stop before these — list the job in `needs-action.md`

- Any field asking for an ID number (national ID, SSN, passport, date of birth).
- "Please read the arbitration agreement" / "Agreement to Arbitrate" / any agreement or policy he must accept.
  **(open)** A required "I consent to the processing of my data / privacy notice" tick is treated the same way for now:
  fill everything else, do not tick, do not submit, list it. Ask him once whether routine privacy consents are OK.
- A custom question `profile.md` does not cover (essay about their product, salary in another currency, security
  clearance, exact relocation date, domain questions).
- An emailed verification code after Submit (Greenhouse sometimes asks for an 8-character code sent to the email):
  never read his mail for it; leave the tab open and list it.
- A visible CAPTCHA challenge (the pages carry an invisible reCAPTCHA; if it turns into a picture puzzle → stop).

When you stop, leave the form filled in an open tab only if he is around to finish it (this is the one case where a tab stays open); otherwise note which answers
were ready so the next session can refill.

## Submit and proof

Read the whole form back (a screenshot per screenful). Click **Submit application**.
**Proof:** the page changes to the confirmation ("Thank you for applying" / "Your application has been received").
Validation errors in red at the top = not submitted. Log, then `seen.sh applied …`.

## Limits

No account, so no site-wide cap; each company sees only its own form. Still: no more than about 10 forms a session,
A second, different role at a company he already applied to is allowed since 2026-12-01 (see SKILL.md standing
instructions): it must pass the fit rules on its own and get its own answers. Never the same role twice.

## Tested / untested (2026-11-25)

- **Tested live today (read-only, nothing typed or sent):** the boards API JSON shape; one live form's structure on
  `job-boards.greenhouse.io` — field ids `first_name`, `last_name`, `email`, `country`, `phone`, `resume`,
  `cover_letter`, `question_<n>`, the self-identification comboboxes, the "Submit application" button, the presence of
  reCAPTCHA, and an arbitration-agreement question on that form.
- **Tested by submitting, 2026-11-25 (BrowserOS neo, 6 forms, all confirmed):** InMobi, Enterpret, Eudia, HackerRank,
  Prodigal, Emergent, all on `job-boards.greenhouse.io/<board>/jobs/<id>`.
  - The form sits on the job page under "Apply for this job". Fields start empty. A "Want to autofill… MyGreenhouse"
    banner or an "Autofill my application" button may appear; it was never clicked, and nothing was prefilled.
  - Text fields: neo `act kind=fill` (or `page.fill` in `run`) types the value and reads it back.
  - Phone: the Country picker is a combobox with about 240 options (pass a small `diff` or it floods). Click it, pick
    the candidate's country code (e.g. `India +91`), then fill Phone with the local number from `$DATA/profile.md`.
  - Resume: neo `upload` with the ref of the first "Attach" button in the "Resume/CV" group. There is no native dialog.
    Afterwards the group shows `Resume.pdf` and a "Remove file" button. Inside a `run` script,
    `page.upload(ref, [path])` worked from a freshly opened page. Once it failed with "No file chooser is pending";
    the standalone `upload` tool on the same ref then worked.
  - Custom single-selects are comboboxes: click, then click the `option`. **Check the shown value afterwards.** On
    Prodigal, two picks inside a `run` loop landed on the wrong row ("University of Delhi" instead of "OTHER", "30 Days"
    instead of "15 Days"). Fixed by clicking the combobox, typing the option text, then pressing Enter. Long lists such
    as Degree and Discipline need the toggle-flyout button to open. Discipline has no "Civil"; "Engineering" was used.
  - Location (City) is a type-ahead: type `Bengaluru`, then pick `Bengaluru, Karnataka, India`.
  - Optional Education blocks (end-date month/year) can be left empty.
  - Submit: the button turns `[disabled]` for a few seconds. The URL then becomes `…/jobs/<id>/confirmation`, the page
    title is "Thank you for applying", and the body reads "Your application has been received" (wording varies per
    company; Emergent's custom text starts "Thank you for applying to us"). No emailed code and no picture CAPTCHA
    appeared on any of the six; reCAPTCHA stayed invisible.
  - Use `https://boards-api.greenhouse.io/v1/boards/<board>/jobs/<id>?questions=true` before opening a form. It lists
    every question with its required flag and options, so STOP items (privacy/NDA/arbitration confirmations, fixed
    CTC, postal code, pronouns) show up without touching the form. The live form matched the API on all six.
- **Still untested:** the emailed-code step, a visible CAPTCHA, the older `boards.greenhouse.io` layout and forms
  embedded in company careers pages (iframes; open the `job-boards.greenhouse.io` URL instead), cover-letter
  "Enter manually", and the voluntary self-identification comboboxes (none of the six forms showed them).

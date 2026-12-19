# YC — Work at a Startup

One profile, then a short note to the founders of each company. A human (often the founder) reads every note, so
fewer and better is the rule here: about 5–8 a session.

Confirm the candidate is signed in at `https://www.workatastartup.com` (top right shows their name). A YC login page → stop and report.

## Search

`https://www.workatastartup.com/companies?demographic=any&hasEquity=any&hasSalary=any&industry=any&interviewProcess=any&jobType=fulltime&layout=list-compact&locations=IN&role=eng&sortBy=created_desc&tab=any&usVisaNotRequired=any`

- `locations=IN` India · `role=eng` · `jobType=fulltime` · `sortBy=created_desc` newest jobs first. For remote roles
  outside India set `remote=only` and drop `locations` (many need US hours or a US visa: read the job).
- The list shows companies (batch, one-line pitch, size, stage). A grey **Applied** button = already contacted that
  company. **Apply** on the company row = a general note with no specific job: do not use it; open the company instead.
- Company page: `/companies/<slug>` lists its jobs. Job page: `/jobs/<id>`. The job id is the dedupe id.
- `get_page_text` reads the list well. JS results that include the page's query string are blocked: strip `= & ?`.

## Read the listing and decide

On `/jobs/<id>` the header gives Location, Job type, Salary, Equity, Experience, Visa, Skills; then "About the role".

- `profile.md` section 8 applies. Location must be Bengaluru, Hyderabad or remote. Many India YC roles are Mumbai or
  Delhi/Gurugram: skip.
- Pay: INR ranges are shown as ₹ millions a year (₹3.5M = 35 LPA) or as USD. Skip if the top of the range is below the candidate's pay floor in `$DATA/profile.md`.
- YC shows "may not be a match" for 3+ year roles: fine to apply when the stack is a close match (it did so on 2 Nov).
- One note per company. If he already applied to another role there (button says Applied on the company row), skip.
- "Must be available during US working hours" → that is a night shift: skip, or list it for him if it is a strong match.

## Apply

1. `seen.sh claim yc-workatastartup <jobId> "<company>" "<role>"` → `CLAIMED`.
2. Click **Apply** on the job page. A dialog opens: "**Reach out to <founder> at <company>**", a "Your message" box
   (placeholder "Hi! My name is <Candidate> and here's a little bit about me…"), **Close**, **Send**.
   - Minimum **50 characters** ("Please write at least 50 characters").
   - If the job is outside his saved locations, a box appears, **pre-ticked**: "I'm open to relocating — update my
     profile so companies can contact me". **Untick it** (it changes his profile). If the job is outside
     Bengaluru / Hyderabad / remote you should not be applying at all.
   - "By applying, you acknowledge that your application may be evaluated using AI-assisted tools" is a notice, not a
     box to tick.
3. Write the note (`writing.md`, the 60-word preset; up to about 120 words is fine here). The pattern that worked on
   2 Nov: first sentence about what the company is building, in your own words, then the one matching proof with its
   number, then what he wants to do there. Address the founder by first name. Type with real keystrokes, read it back.
4. Some jobs add a second box ("What's the most impressive thing you've built?") → Lumen or the realtime voice,
   3–4 sentences from `profile.md`.
5. Click **Send**.
6. **Proof:** the button on the job page changes to **Applied**, and the conversation is in **Inbox**. Log, `seen.sh applied …`.

## Do not

- **No resume re-import.** Do not use "import from LinkedIn / resume" and do not edit **My profile**
  (`/application`): its seven sections were set up on 2 Nov and founders see them as they are.
- Do not click **Save**, do not change "job search status" or location preferences.
- Never use the row-level Apply for "No specific jobs listed".

## Limits and stop signals

**Weekly cap: 5 applications per week** (hit on 2026-11-25; notes he sends himself count too). When it is hit, Send flips to "Sending…" and back to Send with the text "You've reached your limit of 5 applications per week." and nothing is sent. Check how many were sent this week (Inbox → All messages, times) before starting, and spend the 5 on the strongest fits.
Stop on any "you're sending too many messages" text, a CAPTCHA, or a login page.

## Founder replies

Check **Inbox** at the start of a session. A reply that asks something `profile.md` covers → answer in 2–4 sentences.
A call proposal, a take-home task, or pay talk → `needs-action`, with the founder's exact words.

## Tested / untested (2026-11-25, after the first live run)

- **Tested live, worked:** signed-in sign = "Inbox" + "My profile" in the nav (signed out = home page with "Log in"; it happened once today, he had to sign in). Search URL with `locations=IN` and with `remote=only`. Company page → job page → Apply dialog "Reach out to <first name> at <company>" → Send. **Proof seen 4 times:** the button turns into "Applied" at once and stays "Applied" after reload, and `/conversations/<company-slug>` holds exactly one copy of the note.
- **Inbox is `/conversations`, not `/inbox`** (that is a 404). Tabs: Inbox (empty by default), **All messages** (use this), Archived. Extra answers typed in the dialog do not show in the thread, only the main note.
- **Extra dialog boxes vary by job:** Tsenta asked "What's the hardest thing you've shipped to production? What made it hard, and what broke after you shipped it?" plus an optional "Anything else… not on your resume". Read the dialog text each time.
- **No relocate box appeared** for Bengaluru or remote-India jobs.
- **The lists load only part of their stated count:** India showed 45 of "59 matching startups" and remote 76 of 139, whatever the sort. Report what was read. Compact rows say "No specific jobs listed" even when the company page has jobs: open the company page.
- **Weekly cap of 5** (see Limits). Untested: whether it resets on a fixed weekday or rolling 7 days.

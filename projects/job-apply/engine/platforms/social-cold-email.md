# LinkedIn & X (Twitter) Hiring Posts + Cold Email

Daily target: **up to 30 combined** (cold emails sent from personal Gmail + direct career links found in LinkedIn/X hiring posts). Stop immediately on any rate-limit/bot/CAPTCHA signal.

## 1. Where to Search (Recent Posts: Past 24h – 7d, Hard Rule 15)
Build queries using the target roles, core skills, and preferred locations from `$DATA/profile.md`:
- **LinkedIn Content Search** (`https://www.linkedin.com/search/results/content/?datePosted=%22past-week%22&sortBy=%22date_posted%22&keywords=...`):
  - `"hiring" ("<target role 1>" OR "<target role 2>") (<preferred cities> OR remote) ("email" OR "DM" OR "apply")`
  - `"we're hiring" ("<core skill 1>" OR "<core skill 2>") ("@" OR "gmail" OR "careers")`
- **X / Twitter Search** (`https://x.com/search?f=live&q=...`):
  - `("hiring" OR "looking for") ("<target role 1>" OR "<target role 2>") (<preferred cities> OR remote) ("@" OR "email" OR "apply") -is:retweet`

## 2. How to Act on Each Hiring Post
1. Read the full post and verify role fit against `$DATA/profile.md`.
2. Run `bash "$S" claim cold-email <post-id|-> "<company-or-poster>" "<role>"` BEFORE acting.
3. **If the post gives an email address**:
   - Open `https://mail.google.com/mail/u/0/#inbox` in BrowserOS Neo (candidate's personal Gmail ONLY — Hard Rule 8).
   - Attach `$DATA/resume/Resume.pdf`.
   - Subject: simple & human, e.g. `<Role> — saw your post` or `Re: <Role> at <Company>`.
   - Body (Hard Rule 13 — **100% human, zero AI-ish phrasing**, 3–4 short lines max, pulling 1–2 relevant proofs from `$DATA/writing-proofs.md`):
     > Hey [Name],
     >
     > Saw your post about hiring a [role] at [Company]. [1–2 natural sentences connecting what they're building to your most relevant real project & metric from writing-proofs.md.]
     >
     > Attached my resume — here's my portfolio too: [portfolio URL from profile.md]
     >
     > Happy to chat if this looks like a fit.
     > [First Name]
   - Verify `"Message sent"` / presence in `#sent`. Log full verbatim email text to `$DATA/logs/YYYY-MM/cold-email/log-cold-email-YYYY-MM-DD.md` + `seen.sh applied`.
4. **If the post gives a direct career / ATS link**: apply on the destination form using `$DATA/quick-answers.md` + Hard Rule 13.
5. **If an X post only says "DM me" or "reply below"** (no email/link): do NOT post publicly or DM without approval (Hard Rule 12) — save the link + a short human draft in `$DATA/state/needs-action.md`.
6. Close every finished tab immediately (Hard Rule 14).

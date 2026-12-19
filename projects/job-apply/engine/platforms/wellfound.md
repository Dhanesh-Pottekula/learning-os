# Wellfound (formerly AngelList Talent)

Target: **up to 30 good applications per day** (stop at cap, pool dry, or first bot/CAPTCHA signal).

## Setup & Login
- URL: `https://wellfound.com/jobs`
- Sign in / create account via **Continue with Google** (candidate's personal Google account from `$DATA/profile.md`) in BrowserOS Neo.
- Before applying: check Profile (`https://wellfound.com/profile/edit`) — ensure headline, current role/company, location, experience, CTC, notice period, GitHub/Portfolio links, and `$DATA/resume/Resume.pdf` match `$DATA/profile.md`.

## Search Filters
- Use target roles, preferred locations, experience band, and compensation floor from `$DATA/profile.md`.
- Always sort by newest / recently posted first (Hard Rule 15).

## Apply Flow
1. Read full job description + check skip rules (`$DATA/profile.md`).
2. `bash "$S" check wellfound <id|-> "<company>" "<role>"` → `claim` before filling.
3. Click **Apply** → write a human ~50–60 word note (`writing-guide.md` + `$DATA/writing-proofs.md`) naming the company's actual product/problem + 1–2 matching proofs with metrics.
4. Answer any screening questions strictly from `$DATA/profile.md`.
5. Read back every field before clicking **Submit Application**.
6. **Proof**: Application modal closes and the button/card changes to **"Applied"** (and appears in `https://wellfound.com/jobs/applications`).
7. Log row + `seen.sh applied`. Close any opened job tabs immediately (Hard Rule 14).

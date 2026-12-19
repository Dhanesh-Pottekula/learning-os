# Hiringhood

Target: **up to 30 good applications per day** (stop at cap, pool dry, or first bot/CAPTCHA signal).

## Setup & Login
- URL: `https://marketplace.hiringhood.ai/jobseeker/signin?source=hiringhood` (`https://hiringhood.ai/jobseeker/`)
- Sign in / create candidate profile via **Continue with Google** (candidate's personal Google account from `$DATA/profile.md`) in BrowserOS Neo. If OTP/password-only signup is required, log to `$DATA/state/needs-action.md`.
- Update profile with `$DATA/resume/Resume.pdf`, experience, current/expected CTC, notice period, and preferred locations from `$DATA/profile.md`.

## Apply Flow
1. Filter for target roles matching `$DATA/profile.md` and sort newest first (Hard Rule 15).
2. Read full JD and check skip rules (`$DATA/profile.md`).
3. `bash "$S" check hiringhood <id|-> "<company>" "<role>"` → `claim` before applying.
4. Fill answers from `$DATA/profile.md` and tailored note from `writing-guide.md` + `$DATA/writing-proofs.md`.
5. **Proof**: Confirmation banner/status showing **"Applied"** on the job card/list.
6. Log row + `seen.sh applied`. Close the tab immediately (Hard Rule 14).

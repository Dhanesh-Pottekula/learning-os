# Turing & Arc.dev

Target: **up to 30 good applications/matches per day** across Turing and Arc.dev combined (stop at cap, pool dry, or first bot/CAPTCHA/assessment-only gate).

## Setup & Login
- Turing: `https://work.turing.com/jobs`
- Arc.dev: `https://arc.dev/`
- Sign in / create account via **Continue with Google** (candidate's personal Google account from `$DATA/profile.md`) in BrowserOS Neo.
- Update profile on both to match `$DATA/profile.md` (skills, total experience, location, remote readiness, `$DATA/resume/Resume.pdf`).
- **Important**: If either platform requires a timed coding assessment, proctored test, or video intro before unlocking jobs, log it to `$DATA/state/needs-action.md` (Hard Rule 5 / STOP list) and move on.

## Apply Flow
1. Browse newest open/recommended remote roles matching `$DATA/profile.md` (Hard Rule 15).
2. `bash "$S" check turing-arc <id|-> "<company>" "<role>"` → `claim` before applying.
3. Fill tailored pitch (`writing-guide.md` + `$DATA/writing-proofs.md`) and screening questions from `$DATA/profile.md`.
4. **Proof**: Platform confirmation ("Applied" / "Application submitted" / visible in Applied/My Jobs list).
5. Log row + `seen.sh applied`. Close the tab immediately (Hard Rule 14).

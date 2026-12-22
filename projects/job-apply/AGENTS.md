# job-apply — Multi-Platform Job Application Kit

**Goal:** Run safe, verified, parallel job applications across 12 platforms using BrowserOS Neo, with a clean split between the reusable `engine/` (shareable with friends) and private `.gitignore`d `my-data/`.
**Status:** working

## Layout
- `engine/` — 100% generic skill (`SKILL.md`, `MODEL_STRATEGY.md`, `logging.md`, `writing-guide.md`, `platforms/*.md`, `scripts/`, `templates/`). Zero personal data.
- `my-data/` — Private candidate data (`.gitignore`d, never commit or share): `profile.json`, `profile.md`, `quick-answers.md`, `writing-proofs.md`, `resume/Resume.pdf`, `state/`, `logs/YYYY-MM/`, `archive/`.
- `setup.sh` — Idempotent installer that initializes `my-data/`, wires single-source symlinks for Antigravity & Claude Code, builds `engine/scripts/answers.bundle.js`, and runs tests.
- `README.md` — 15-minute setup & friend onboarding guide.

## Run / Verify
```bash
./setup.sh                                 # setup & symlink check
node engine/scripts/build-answers.js       # rebuild browser helper after editing profile.json
node engine/scripts/test-answers.js        # verify answer & STOP rules against profile.json
python3 engine/scripts/stats.py --write    # refresh verified daily stats from logs
```

## Notes
- Single source of truth: `~/.gemini/config/plugins/migrated-settings/skills/job-apply` and `~/.claude/skills/job-apply` both symlink to `engine/`.
- Active data pointer lives in `~/.config/job-apply/data-dir`.
- When sharing with friends: zip/push everything EXCEPT `my-data/` and `engine/scripts/answers.bundle.js` (both are `.gitignore`d).

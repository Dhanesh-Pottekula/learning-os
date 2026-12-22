# job-apply-kit — Multi-Platform Automated Job Application System

An AI-agent job search kit for **Antigravity** (and Claude Code) + **BrowserOS Neo** that applies across **12 platforms** in parallel, answers recruiter questionnaires, tracks verified submissions, prevents duplicate applications across platforms, and enforces strict safety & human-writing rules.

## Supported Platforms
LinkedIn (Easy Apply + External Company Careers) · Naukri · Cutshort (+ Pending Questionnaires) · Wellfound · Foundit · YC Work at a Startup · Greenhouse · Remote Boards (RemoteOK / We Work Remotely / Remotive) · Turing & Arc.dev · Hiringhood · LinkedIn/X Hiring Posts + Cold Email · X (draft-first)

---

## Architecture: Shareable Engine vs. Private Data

```text
job-apply/
├── README.md               # This guide
├── setup.sh                # 1-command installer & symlink manager
├── .gitignore              # Keeps my-data/ 100% private (never committed!)
├── engine/                 # SHAREABLE — zero personal data
│   ├── SKILL.md            # 15 Hard Rules + workflow
│   ├── MODEL_STRATEGY.md   # Exact models, effort levels & cost-saving rules
│   ├── logging.md          # Standardized logs + site proof rules
│   ├── writing-guide.md    # Anti-AI human-tone writing rules
│   ├── platforms/          # 12 platform playbooks
│   ├── scripts/            # seen.sh, answers.js, build-answers.js, stats.py, tests
│   └── templates/          # Example configs copied into my-data/ by setup.sh
└── my-data/                # PRIVATE (.gitignore'd) — YOUR details only
    ├── profile.json        # Structured facts powering answers.js
    ├── profile.md          # Full career context, fit rules & boundaries
    ├── quick-answers.md    # Fast copy-paste cheat sheet
    ├── writing-proofs.md   # Your real project stories & verified numbers
    ├── resume/Resume.pdf   # Your active resume (only file ever uploaded)
    ├── state/              # seen.tsv, needs-action.md, daily-stats.md
    └── logs/YYYY-MM/       # Organized monthly: applies/, gmail/, cold-email/
```

Because `my-data/` is completely `.gitignore`'d, you can share this repo with friends or `git pull` engine improvements without ever leaking or overwriting personal info.

---

## Friend Setup Guide (15 Minutes)

### Step 1 — Prerequisites
1. Install **Antigravity** (or Claude Code) and **Node.js** (`node -v`).
2. Install **BrowserOS Neo** and connect its `browseros-neo` MCP server.
3. Open **BrowserOS Neo** once and sign into the portals you want to use:
   - Personal **Gmail** (used for Google Sign-In on career portals & cold emails)
   - **LinkedIn**, **Naukri**, **Cutshort**, **Wellfound**, **Foundit**, **YC Work at a Startup**, **Turing**, **Arc.dev**, **Hiringhood**

### Step 2 — Clone & Run `./setup.sh`
```bash
git clone <repo-url> job-apply
cd job-apply
chmod +x setup.sh
./setup.sh
```
This automatically:
- Copies starter templates into `my-data/` (never overwrites existing files).
- Symlinks the `job-apply` skill into Antigravity & Claude Code so there is **one single source of truth**.
- Saves `~/.config/job-apply/data-dir` so scripts always find your `my-data/`.

### Step 3 — Drop Your Resume & Let Antigravity Auto-Fill Your Profile
1. Save your latest 1-page PDF resume as:
   ```text
   my-data/resume/Resume.pdf
   ```
2. Open Antigravity in this folder and paste this prompt:

> Read `my-data/resume/Resume.pdf` and `engine/templates/`. Interview me with 6 quick questions (my current CTC, expected CTC, pay floor, notice period, preferred & disallowed cities, and skills I should answer 0 years for). Then update `my-data/profile.json`, `my-data/profile.md`, `my-data/quick-answers.md`, and `my-data/writing-proofs.md` with my real numbers and project stories. Finally run `node engine/scripts/build-answers.js && node engine/scripts/test-answers.js`.

### Step 4 — Verify Your Setup
```bash
node engine/scripts/build-answers.js   # builds git-ignored browser helper from your profile.json
node engine/scripts/test-answers.js    # verifies all answer rules & STOP guards against your profile
bash engine/scripts/seen.sh check linkedin 123 "Acme" "Backend Engineer"
```

### Step 5 — Start Applying (Cost-Optimized Multi-Agent Setup)!
Open a **Gemini 4 Neon (Low)** parent session and paste:
> Use the `job-apply` skill and follow `engine/MODEL_STRATEGY.md`. Act as the parent manager and do NOT drive the browser directly. Spawn parallel platform subagents:
> - **Gemini 4 Hydrogen (Low)** for Naukri, Foundit, Wellfound, Hiringhood, and Remote Boards
> - **Gemini 4 Hydrogen (Medium)** for LinkedIn (Easy Apply + External Careers), Cutshort (clear pending questionnaires first), YC, and LinkedIn/X Hiring Posts + Cold Email
>
> Target up to 30 newest jobs per platform today. Follow all 15 Hard Rules (100% human-sounding notes, close finished tabs immediately, sort newest-first, verify site proof). Audit all logs at the end using `python3 engine/scripts/stats.py --write`.

### Cost-Optimized Model Defaults (Full Details in `engine/MODEL_STRATEGY.md`)
| Step | Exact Model + Effort Level | Why |
|---|---|---|
| Dedupe / Form Lookup / Stats | **Local Scripts (`seen.sh`, `answers.js`, `stats.py`)** | Free — zero LLM tokens |
| 6-Hourly Gmail Triage | **Gemini 4 Hydrogen (Low)** + `gmail` CLI | ~10x fewer tokens than browser Gmail |
| Simple Portals (Naukri, Foundit, Wellfound, Hiringhood, Remote) | **Gemini 4 Hydrogen (Low)** | Fast & cheap for single-modal/chatbot portals |
| Complex Portals (LinkedIn + External ATS, Cutshort Qs, YC, Cold Email) | **Gemini 4 Hydrogen (Medium)** | Reliable multi-step ATS forms & human writing |
| Parent Manager (Daily Batches) | **Gemini 4 Neon (Low)** *(or Orchestrator Neon)* | Only ~3–5 turns/batch; catches worker errors |
| Resume Rewrites / Playbook Fixes / Coding Challenges | **Gemini 4 Neon (Medium)** | High-leverage tasks affecting shortlisting |

### Optional — Daily Stats & Scheduled Runs
- Check verified counts anytime:
  ```bash
  python3 engine/scripts/stats.py --write
  ```
- Want daily automated runs or Gmail monitoring? Use Antigravity's `/schedule` command to set up a daily apply run and/or 6-hourly Gmail + Cutshort questionnaire check.

---

## Core Safety Guarantees (Hard Rules)
- **Never** enters passwords, OTPs, DOB, Aadhaar/PAN/SSN, PF/Form 16, or payslips.
- **Never** commits you to interview slots, walk-ins, or timed coding tests (logs them to `my-data/state/needs-action.md` instead).
- **Never** uploads anything except `my-data/resume/Resume.pdf`.
- **Never** double-applies across platforms (`seen.sh` normalizes company + role names atomically).
- **Stops immediately** on any CAPTCHA, bot check, or platform rate-limit warning.

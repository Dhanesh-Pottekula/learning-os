# MODEL_STRATEGY.md — Cost-Optimized Model & Effort-Level Architecture

This document defines the exact **Antigravity model and thinking/effort level** for every stage of the `job-apply-kit` workflow. It is designed to maximize application accuracy and reliability while minimizing token usage and quota burn.

---

## 1. Exact Model & Effort Level Per Workflow Step

| Step / Role | Exact Model + Effort Level | Cost Tier | Rationale & Rules |
|---|---|---|---|
| **1. Deduplication, Form Rules & Stats** (`seen.sh`, `answers.js`, `build-answers.js`, `stats.py`) | **None (Local Deterministic Scripts)** | **Free** | Zero LLM tokens. Always run local scripts for deduping, structured form lookups, and verified daily totals instead of asking an agent to count or remember rules. |
| **2. 6-Hourly Gmail Triage** (Job replies, interview invites, tech emails, Cutshort alerts) | **Gemini 4 Hydrogen (Low)** + `gmail` CLI | **Ultra-Low** | Read emails as plain text via the `gmail` CLI (~10x fewer tokens than opening Gmail in BrowserOS Neo). Only spawn a browser worker if an email requires an in-app action (e.g., submitting a Cutshort questionnaire). |
| **3. Simple Portal Workers** (Naukri, Foundit, Wellfound, Hiringhood, Remote Boards) | **Gemini 4 Hydrogen (Low)** | **Low** | Fast and quota-efficient for single-modal or chatbot portals once `my-data/quick-answers.md` and `answers.bundle.js` are loaded. Do NOT drop to ultra-tiny/lite tiers for browser clicking (they skip logging or mis-click). |
| **4. Complex Portal & Writing Workers** (LinkedIn Easy Apply + External ATS/Greenhouse, Cutshort Questionnaires, YC, LinkedIn/X Hiring Posts + Cold Email) | **Gemini 4 Hydrogen (Medium)** | **Low–Med** | Extra reasoning prevents errors on multi-page ATS forms, dynamic comboboxes, and irreversible Cutshort questionnaires, and keeps custom notes/cold emails 100% human-sounding (Hard Rule 13) without spending Neon quota. |
| **5. Parent Manager / Orchestrator** (Spawning parallel workers, auditing logs, updating stats, reporting) | **Gemini 4 Neon (Low)** *(or **Orchestrator (Neon)**)* | **Low** | The parent only runs ~3–5 turns per batch (spawn → wait → run `stats.py` → report), so Neon Low costs very little while staying sharp enough to catch worker mistakes and enforce all 15 Hard Rules. **Never let the parent drive the browser directly.** |
| **6. High-Leverage Career Tasks** (Overleaf resume rewrites, GitHub PR challenges, fixing broken playbooks, architecture changes) | **Gemini 4 Neon (Medium)** *(or **Gemini 4 Carbon (Medium)**)* | **Medium** | Rare, high-impact tasks where quality directly determines shortlisting. Bump to **Gemini 4 Neon (High)** only for hard debugging/system design. Never use **XHigh** for routine job-search work. |
| **7. One-Time Friend Onboarding** (`setup.sh` + interviewing candidate to populate `profile.json`) | **Gemini 4 Hydrogen (Medium)** | **Low** | Reads `Resume.pdf`, asks 6 quick questions, writes `my-data/*`, and verifies everything via `node engine/scripts/test-answers.js`. |

---

## 2. Antigravity Model Tier Reference (Lowest → Highest Cost)

1. **Gemini 4 Hydrogen** (`Low` · `Medium` · `High` · `XHigh`)
   - Fastest and most quota-efficient tier (available on all plans).
   - **Default for all high-volume parallel worker subagents.**
2. **Gemini 4 Carbon** (`Low` · `Medium` · `High`)
   - Frontier alternative to Neon for coding, writing, and playbook maintenance.
3. **Gemini 4 Neon** (`Low` · `Medium` · `High` · `XHigh`)
   - Flagship reasoning model. Use **`Low`** for daily parent orchestration and **`Medium`** for resume/code/playbook work.
4. **Orchestrator (Neon)** / **Orchestrator (Carbon)**
   - Built-in hybrid mode that automatically pairs a Neon/Carbon planner with a faster Hydrogen executor.

---

## 3. Recommended Daily Default Configuration

- **Parent Session (Manager):** `Gemini 4 Neon (Low)`
- **Simple Portal Workers & Gmail CLI Triage:** `Gemini 4 Hydrogen (Low)`
- **Complex ATS / LinkedIn / Cutshort / Cold Email Workers:** `Gemini 4 Hydrogen (Medium)`
- **Resume / Playbook / Engineering Deep-Dives:** `Gemini 4 Neon (Medium)`

---

## 4. Token & Cost Reduction Rules (Save 50–70% Beyond Model Choice)

In browser automation, **most token cost comes from input context size** (huge DOM snapshots and large state files re-read on every turn):

1. **Keep `my-data/state/needs-action.md` under ~10 KB:**
   - Periodically move resolved (`- [x]`) or old items to `my-data/archive/needs-action-YYYY-MM.md`.
   - Letting `needs-action.md` grow to 150+ KB wastes ~40,000 input tokens every time a worker starts!
2. **Read `quick-answers.md` FIRST, not `profile.md`:**
   - Workers should load the compact `my-data/quick-answers.md` (~8 KB) + `answers.bundle.js` first, and only read the full `my-data/profile.md` (~23 KB) if an unusual edge-case question appears.
3. **CLI-First Gmail Monitoring:**
   - Always check Gmail using the `gmail` CLI (text-only, tiny context) instead of opening Gmail in BrowserOS Neo. Only launch a browser tab if an email requires an in-app Cutshort reply or external form submission.
4. **Close Finished Tabs Immediately (Hard Rule 14):**
   - Open tabs bloat `tabs` listings and memory. Closing each job tab right after logging keeps browser snapshots small and fast.
5. **Run Local Verification Instead of LLM Auditing:**
   - Use `python3 engine/scripts/stats.py --write` for daily totals and `node engine/scripts/test-answers.js` after any `profile.json` edit.
6. **Batch Wisely:**
   - Run 1 worker per platform (never mix 3 platforms into 1 long-lived worker context — fresh per-platform contexts stay short and cheap).

---

## 5. Copy-Paste Cost-Optimized Daily Prompt

Use this in a **Gemini 4 Neon (Low)** parent session:

> Use the `job-apply` skill and follow `engine/MODEL_STRATEGY.md`. Act as the parent manager and do NOT drive the browser directly. Spawn parallel platform subagents:
> - **Gemini 4 Hydrogen (Low)** for Naukri, Foundit, Wellfound, Hiringhood, and Remote Boards
> - **Gemini 4 Hydrogen (Medium)** for LinkedIn (Easy Apply + External Careers), Cutshort (clear pending questionnaires first), YC Work at a Startup, and LinkedIn/X Hiring Posts + Cold Email
>
> Target up to 30 newest jobs per platform today, strictly following all 15 Hard Rules (100% human-sounding writing, close finished tabs immediately, sort newest-first, verify site proof). Read `my-data/quick-answers.md` first before `profile.md`. When all workers finish, audit logs with `python3 engine/scripts/stats.py --write` and report verified totals + any new `needs-action.md` items.

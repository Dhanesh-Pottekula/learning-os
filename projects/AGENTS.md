# projects/ — Hands-On Projects & Experiments

This is where learning turns into code. Every project or experiment that implements something from
`../books/` or `../Notes/` lives here — **one subfolder per project**, each with its own `AGENTS.md`.

## Rules for agents

1. **New project = new subfolder.** Never put project code directly in `projects/`, and never in
   `Notes/` or `books/`.
2. **Folder name:** `kebab-case`, descriptive, optionally prefixed by area:
   `ml-linear-regression-from-scratch`, `llm-rag-over-my-books`, `sd-lsm-tree-kv-store`,
   `trading-candlestick-pattern-scanner`, `backend-redis-rate-limiter`.
   Prefixes: `ml-` · `dl-` · `llm-` · `sd-` (system design) · `backend-` · `devops-` · `trading-` · `web3-` · `exp-` (quick throwaway experiment).
3. **Every project folder gets an `AGENTS.md`** (template below) written *before* the code, and kept
   current as the project changes.
4. **Self-contained:** each project has its own dependencies/env (`requirements.txt`/`pyproject.toml`,
   `.venv/`, `package.json`, etc.), its own `.gitignore`, and a way to run it. No shared code across
   projects unless the user asks for a shared lib.
5. **Tie it back to the source:** record which book chapters / notes the project implements
   (*Book, chapter, pdf p.N* — look them up in `../books/*/AGENTS.md`).
6. **Register it** in the index table below when you create it, and update its status as it moves.
7. Git: **each project is its own repo**, referenced from the workspace repo `learning-os` as a git
   submodule. New project → `git init` inside it, create the GitHub repo (private unless the user says
   otherwise), then from the workspace root: `git submodule add https://github.com/Dhanesh-Pottekula/<repo>.git "projects/<folder>"`.
   Never commit secrets: every project `.gitignore` covers `.env*`, `*.pem`, credentials and token files.

## Default stacks (unless the user says otherwise)

- ML / DL / LLM / data experiments → Python 3, `uv` or `venv`, PyTorch / scikit-learn, Jupyter for exploration.
- Backend / systems → TypeScript on Node (matches `../Notes/syllabus.html`), tests with Vitest/Jest.
- Trading analysis → Python (pandas); TradingView Pine Script when it's an indicator.
- Web3 → Solidity + Foundry.

## Project index

| Folder | Repo (visibility) | What it implements | Source (book / notes) | Stack | Status |
|--------|-------------------|--------------------|-----------------------|-------|--------|
| `job-apply/` | standalone kit (`engine/` shareable, `my-data/` `.gitignore`d private) | Multi-platform automated job-application engine (LinkedIn, Naukri, Cutshort, Wellfound, Foundit, Greenhouse, YC, Remote boards, Turing/Arc, Hiringhood, X, cold email) + single-command friend setup (`./setup.sh`) | `projects/job-apply/README.md` | Markdown skill, Node.js, Bash, Python, BrowserOS Neo MCP | working |
| `Lumen/` | `Dhanesh-Pottekula/Lumen` (own git repo; **not yet a submodule** of learning-os) | Text-to-video engine for explainers: a model plans a film, pictures are drawn in parallel, scenes stream to a canvas player as they become ready. **Read `Lumen/AGENTS.md` first** | AiRA film pipeline (`aira-api`, `film-lab`) | TypeScript, React, Vite, Canvas 2D, Vitest | in-progress |
| `github-profile/` | `github-profile` (private source; publishes to the public `Dhanesh-Pottekula/Dhanesh-Pottekula` profile repo) | Public GitHub profile refresh: bio, pinned repos, profile README draft | n/a | Markdown | working |
| `dhanesh-portfolio/` | `portfolio` (public, pinned; Vercel deploys it) | Personal portfolio site | n/a | see its AGENTS.md | working |
| `valetains_day/` | `valatains_day` (private) | Standalone personal React + Vite site (not a learning project) | n/a | React, Vite | done |

Status values: `idea` · `in-progress` · `working` · `done` · `paused`.

## Template — `projects/<name>/AGENTS.md`

```markdown
# <Project name>

**Goal:** one or two sentences — what this builds and what concept it's meant to teach.
**Status:** idea | in-progress | working | done | paused

## Source material
- <Book title>, ch.<N> "<chapter>", pdf p.<from>–<to>  (`books/<category>/<file>`)
- <Note> (`Notes/<path>`)

## Stack
Language, key libraries, versions.

## Layout
- `src/` — …
- `tests/` — …
- `notebooks/` — … (if any)

## Run
    <setup command, e.g. python -m venv .venv && .venv/bin/pip install -r requirements.txt>
    <run command>
    <test command>

## What I learned / notes
- Findings, gotchas, results, links back to the book sections.

## Next steps
- [ ] …
```

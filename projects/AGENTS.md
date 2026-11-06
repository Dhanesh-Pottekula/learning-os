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
- Web3 → Solidity + Foundry (see `../Notes/web3/solidity/foundry_commands.md`).

## Project index

| Folder | Repo (visibility) | What it implements | Source (book / notes) | Stack | Status |
|--------|-------------------|--------------------|-----------------------|-------|--------|
| `trading experiments/` | `trading-experiments` (private; `tradingview-mcp/` is a nested submodule of upstream `tradesdontlie/tradingview-mcp`) | Backtests of retail strategies on NSE stocks: MACD+RSI+Stoch (Reliance), Adaptive SuperTrend+DI, Tori trendlines, NY ORB (gold); plus the vendored `tradingview-mcp/` server | `books/trading/`: Grimes ch.7/14/15, Nison ch.11/14, Murphy | Pine v6, Python stdlib, Node (MCP) | working |
| `trading-equation-backtests/` | `trading-equation-backtests` (private; code only — `.venv/`, `data/`, `reports/` are git-ignored and regenerated) | Backtests of equation-based swing (W/D/1h: breakout, pullback, MACD, trendline), positional (momentum rotation, vol-managed Nifty, pairs) and intraday (ORB, VWAP, futures intraday momentum) strategies, intraday vs delivery, with survivorship controls; report in `reports/REPORT.md` | `Notes/trading/` notes; Grimes ch.4/7/15 | Python, Node (TradingView export) | working |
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

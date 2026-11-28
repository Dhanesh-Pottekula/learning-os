# learning-os — Dhanesh's learning workspace

Books to study → study pages and notes → projects that put it into practice. This folder is the
**workspace repo** `learning-os`. It holds the instructions (this file, `docs/`, `.claude/agents/`) and the
shared tools. The content lives in separate repos that are referenced here as **git submodules**.
Start here, then open the `AGENTS.md` of the folder the question is about.

## Layout

```
GFV/                                   repo: learning-os (private)
├── AGENTS.md                          ← you are here (map + ground rules)
├── CLAUDE.md                          one line: loads this file in Claude Code
├── docs/                              how things are made, step by step
│   ├── PIPELINE.md                      PDF chapter → finished, illustrated, checked, committed study page
│   ├── PAGE_SPEC.md                     what every chapter page must contain (points to the per-group BRIEF.md)
│   └── ILLUSTRATIONS.md                 picture prompts (scenes*.json), Gemini vs SVG, insertion
├── .claude/
│   ├── launch.json                      preview servers for the browser pane (8780 notes-server: all of Notes + saving notes; 8772 llm, 8773 system design, 8774 trading)
│   ├── skills/aira-pictures/SKILL.md    make a book's pictures through Dhanesh's AIRA account (tools/aira_images)
│   └── agents/                          helper job descriptions ("subagents"), one per job:
│       ├── page-builder.md                write one chapter's study page from the PDF
│       ├── scene-writer.md                write picture prompts for "Picture it" boxes
│       ├── svg-illustrator.md             draw prompts as SVG pictures
│       └── page-checker.md                check pages (checker, contrast, phone width, light/dark)
├── tools/                             workspace tools → tools/AGENTS.md
│                                        pdftool (read PDFs), Gemini relay, contact sheet, SVG style guide
├── books/      → submodule  library   (PRIVATE)  PDFs + catalogs → books/AGENTS.md
├── Notes/      → submodule  Notes     (public)   study pages + personal notes → Notes/AGENTS.md
└── projects/                          one repo per project → projects/AGENTS.md
    ├── dhanesh-portfolio/          → portfolio                  (public, pinned on profile)
    ├── valetains_day/              → valatains_day              (private)
    ├── github-profile/             → github-profile             (private)
    ├── trading experiments/        → trading-experiments        (private; nests tradingview-mcp from upstream)
    └── trading-equation-backtests/ → trading-equation-backtests (private; code only)
```

Clone everything: `git clone --recursive https://github.com/Dhanesh-Pottekula/learning-os.git GFV`.
Private submodules only clone for an account with access. On this Mac, a global git setting routes
`https://github.com/Dhanesh-Pottekula/…` through the personal SSH key (`github-personal` alias).

## Where to look

| If the question is about…                                   | Go to |
|-------------------------------------------------------------|-------|
| "Which book covers X?" / "What does book Y say about X?"    | `books/AGENTS.md` → category `AGENTS.md` → chapter page |
| "Where is the page about X?" / everything to read, in one place | `Notes/index.html` (home page, search box; open via `python3 Notes/serve_notes.py` → http://127.0.0.1:8780/); rebuild with `python3 Notes/tools/build_home.py` after adding pages |
| Read a chapter without the book (LLM, system design, trading, people skills, CAN bus) | `Notes/llm/index.html`, `Notes/system_design/<book>/index.html`, `Notes/trading/<book>/index.html`, `Notes/product_thinking/how_to_win_friends/index.html` (Carnegie), `Notes/embedded/can_guide/index.html` (CAN bus; **missing from disk since 2026-11-26**, see `Notes/AGENTS.md`) — open through `python3 Notes/serve_notes.py` to keep highlights/notes |
| The Notes website (everything to read, online) | https://dhanesh-pottekula.github.io/Notes/ : deployed by `Notes/.github/workflows/pages.yml` on every push of `Notes` to `main`; the same push also deploys to Vercel at https://learning-os-nine-tau.vercel.app/ (project `learning-os`, settings in `Notes/vercel.json`); `Notes/tools/build_site.py` decides what is public (rules in `Notes/AGENTS.md`) |
| My long-term roadmaps (what to read, trading, digital art, personal styling) | `Notes/roadmaps/` : on the home page's **Roadmaps** shelf, with the backend, forex and PV roadmaps. `reading_roadmap.html` keeps the book list, the Reading now shelf and its order in the browser (rows in `Notes/AGENTS.md`) |
| VLSI physical verification: the whole PV roadmap (DRC, LVS, antenna, ERC, tape-out) and Tcl / Perl scripting for Calibre and Innovus, with scripts | `Notes/vlsi/tcl_perl_pv/ch00_pv_roadmap.html` (roadmap) and `index.html` (scripting plan); generated: edit `src/*.body.txt`, run `src/build.py` |
| How to build a new study page / add pictures                | `docs/PIPELINE.md`, then `docs/PAGE_SPEC.md`, `docs/ILLUSTRATIONS.md` |
| Which helper agent does what                                | `.claude/agents/*.md` |
| Python, JavaScript, Docker, Linux notes and cheat-sheets    | `Notes/programming/` (rows in `Notes/AGENTS.md`) |
| My trading notes (concepts, indicators, strategies, backtest results) | `Notes/trading/AGENTS.md` |
| Scripts that build, check or decorate study pages           | `Notes/tools/` (table in `Notes/AGENTS.md`) |
| How to learn forex (roadmap, 200+ resources, US setup, backtesting) | `Notes/trading/forex/index.html` (interactive) or `Notes/trading/forex/forex_learning_path.md` (text) |
| Trading formulas (Kelly, Sharpe, Black–Scholes, GARCH, OU…) | `Notes/trading/concepts/trading_equations.md` |
| The 6-month backend roadmap / what to study next            | `Notes/syllabus.html` |
| Interview prep: topics + questions for any topic or project  | `Notes/career/interview-topics/index.html` (pages to read); sources and the rest of career/ → `Notes/career/AGENTS.md` |
| Building or running something                               | `projects/AGENTS.md` |
| Strategy backtests, Pine scripts, TradingView MCP           | `projects/trading experiments/AGENTS.md` |
| PDF reading, picture generation tools                       | `tools/AGENTS.md` |

## How to read the books (important)

The Read tool **cannot render PDFs on this Mac** (no poppler). Use the bundled PDFKit tool:

```bash
tools/bin/pdftool outline "<pdf>"            # chapters with pdf page numbers
tools/bin/pdftool text "<pdf>" 120 125       # text of pdf pages 120–125
tools/bin/pdftool find "<pdf>" "B-tree"      # pages mentioning a term
tools/bin/pdftool ocr "<pdf>" 232 240        # OCR text of scanned books (e.g. Murphy)
tools/bin/pdftool render "<pdf>" 8 9 <dir>   # PNGs of pages (to see charts), then Read the PNGs
```

If `tools/bin/pdftool` is missing (it is git-ignored), build it: `swiftc -O tools/pdftool.swift -o tools/bin/pdftool`.
All page numbers in these files are **PDF page indexes** ("pdf p.N"), not printed page numbers, unless marked "printed".

## Ground rules for agents

- **Never modify, rename, or move files in `books/`** unless asked — they are source material.
- New code goes in its **own subfolder under `projects/`** with its own `AGENTS.md` and its own git repo
  (template in `projects/AGENTS.md`). Never write project code into `Notes/` or `books/`.
- When you add a book, note, page or project, **update the matching `AGENTS.md` index** in the same change.
- **Git — four kinds of repo, commit in the right one:**
  - a page or note → commit inside `Notes/`; a PDF → inside `books/`; project code → inside that project;
  - docs, agents, tools, AGENTS.md at this level → commit here in `learning-os`;
  - after committing in a submodule, commit here too (`git add Notes` etc.) so the workspace points at the new commit;
  - push children first, `learning-os` last. Commit or push only when the user asks.
- `Notes/` is **public**: never put credentials, personal finance, or career material there unless asked.
- When answering from a book, cite it as *Book title, chapter, pdf p.N* so the user can jump there.

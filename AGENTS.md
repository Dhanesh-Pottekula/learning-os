# learning-os — Dhanesh's learning workspace

Books to study → study pages and notes → projects that put it into practice. This folder (`GFV/`) is the
**workspace repo** `learning-os`. It holds the instructions (this file, `docs/`, `tools/`) and shared tools.
Content lives in separate repos referenced as **git submodules** (`books/`, `Notes/`, and project repos).

## Quick Context (Who & What)

- **Owner**: Dhanesh Pottekula (GitHub: `Dhanesh-Pottekula` / `dhaneshpk359`), Backend & AI Engineer (~3 yrs exp).
- **Primary Focus**:
  1. **Job Search & Automation** → `projects/job-apply/` (shareable `engine/` + private `.gitignore`d `my-data/`).
  2. **Interview Prep** → `Notes/career/AGENTS.md` (14 public topic pages, ~1,140 topics, ~12,460 questions).
  3. **Interactive Study Pages** → `Notes/AGENTS.md` (LLM, System Design, Trading, Carnegie, VLSI PV, roadmaps).
  4. **Active Projects** → `projects/AGENTS.md` (`Lumen/` text-to-video, `job-apply/`, `dhanesh-portfolio/`, `github-profile/`, `valetains_day/`).
- **Accounts & Browser**: GitHub (`dhaneshpk359`) and job portals are signed into **BrowserOS Neo** (`browseros-neo` MCP).
- **Antigravity Skills & Subagents**: Imported into `~/.gemini/config/plugins/migrated-settings/` (`codebase-reader`, `job-apply` symlinked to `projects/job-apply/engine/`; `page-builder`, `scene-writer`, `svg-illustrator`, `page-checker`, `fill-chapter-pictures` subagents). `CLAUDE.md` and `.claude/` remain for Claude Code compatibility.

## Layout

```
GFV/                                   repo: learning-os (private)
├── AGENTS.md                          ← you are here (map + ground rules)
├── CLAUDE.md                          loads this file in Claude Code
├── docs/                              how study pages are made
│   ├── PIPELINE.md                      PDF chapter → finished, illustrated, checked, committed page
│   ├── PAGE_SPEC.md                     what every chapter page must contain
│   └── ILLUSTRATIONS.md                 picture prompts (scenes*.json), Gemini vs SVG, insertion
├── .claude/                           Claude Code config (agents + launch.json)
├── tools/                             workspace tools → tools/AGENTS.md (pdftool, gemini_relay, contact_sheet, SVG_ILLUS_STYLE.md)
├── books/      → submodule  library   (PRIVATE)  PDFs + catalogs → books/AGENTS.md
├── Notes/      → submodule  Notes     (public)   study pages + public interview prep → Notes/AGENTS.md
└── projects/                          one repo/folder per project → projects/AGENTS.md
    ├── job-apply/                     shareable job-apply engine + private my-data/ (git-ignored)
    ├── Lumen/                         text-to-video explainer engine (TS/React/Vite)
    ├── dhanesh-portfolio/             portfolio (public, pinned on GitHub)
    ├── github-profile/                profile README & bio (private source)
    └── valetains_day/                 personal React + Vite site (private)
```

Clone everything: `git clone --recursive https://github.com/Dhanesh-Pottekula/learning-os.git GFV`.
On this Mac, a global git setting routes `https://github.com/Dhanesh-Pottekula/…` through the personal SSH key (`github-personal` alias).

## Fast Navigation

| If the question is about… | Go to |
|---|---|
| Which book covers X / chapter page ranges | `books/AGENTS.md` → category `AGENTS.md` |
| All study pages, highlights & notes server | `Notes/AGENTS.md` (`python3 Notes/serve_notes.py` → http://127.0.0.1:8780/; rebuild home with `Notes/tools/build_home.py`) |
| Live Notes website | https://dhanesh-pottekula.github.io/Notes/ and https://learning-os-nine-tau.vercel.app/ (built by `Notes/tools/build_site.py`) |
| Job applications, resume, portal automation | `projects/job-apply/README.md` (`engine/` shareable, `my-data/` private) |
| Interview prep topic pages | `Notes/career/AGENTS.md` (`Notes/career/interview-topics/index.html`) |
| Long-term roadmaps (reading, trading, art, styling) | `Notes/roadmaps/` + `Notes/syllabus.html` (6-month backend roadmap) |
| Trading notes, forex roadmap, equations | `Notes/trading/AGENTS.md` (`Notes/trading/concepts/trading_equations.md`) |
| VLSI physical verification (Tcl/Perl/Calibre) | `Notes/vlsi/tcl_perl_pv/ch00_pv_roadmap.html` (generated: edit `src/*.body.txt`, run `src/build.py`) |
| Programming notes (Python, JS, Docker, Linux) | `Notes/programming/` (rows in `Notes/AGENTS.md`) |
| Building study pages & illustrations | `docs/PIPELINE.md`, `docs/PAGE_SPEC.md`, `docs/ILLUSTRATIONS.md` |
| Projects, stacks, run commands | `projects/AGENTS.md` |
| PDF reading & image generation tools | `tools/AGENTS.md` |

## How to read books (important)

`read_file` **cannot render PDFs on this Mac** (no poppler). Use the bundled PDFKit tool:

```bash
tools/bin/pdftool outline "<pdf>"            # chapters with pdf page numbers
tools/bin/pdftool text "<pdf>" 120 125       # text of pdf pages 120–125
tools/bin/pdftool find "<pdf>" "B-tree"      # pages mentioning a term
tools/bin/pdftool ocr "<pdf>" 232 240        # OCR text of scanned books (e.g. Murphy)
tools/bin/pdftool render "<pdf>" 8 9 <dir>   # PNGs of pages (to see charts), then inspect with read_file
```

If `tools/bin/pdftool` is missing (it is git-ignored), build it: `swiftc -O tools/pdftool.swift -o tools/bin/pdftool`.
All page numbers in these files are **PDF page indexes** ("pdf p.N"), not printed page numbers, unless marked "printed".

## Ground rules

- **Never modify, rename, or move files in `books/`** unless asked — they are source material.
- New code goes in its **own subfolder under `projects/`** with its own `AGENTS.md` and its own git repo (template in `projects/AGENTS.md`). Never write project code into `Notes/` or `books/`.
- When adding a book, note, page, or project, **update the matching `AGENTS.md` index** in the same change.
- **Git — four kinds of repo, commit in the right one:**
  - a page or note → commit inside `Notes/`; a PDF → inside `books/`; project code → inside that project;
  - docs, agents, tools, `AGENTS.md` at this level → commit here in `learning-os`;
  - after committing in a submodule, commit here too (`git add Notes` etc.) so the workspace points at the new commit;
  - push children first, `learning-os` last. Commit or push only when the user asks.
- `Notes/` is **public**: never put credentials, personal finance, or career material there unless asked.
- When answering from a book, cite it as *Book title, chapter, pdf p.N* so the user can jump there.

# tools/ — Workspace Helper Scripts

## pdftool (read PDFs without poppler)

The Read tool can't render PDFs on this Mac (`pdftoppm` isn't installed) and there's no network to
install `pypdf`. `pdftool.swift` uses Apple's built-in PDFKit instead.

Build (binary in `bin/` is git-ignored — rebuild if missing):

```bash
swiftc -O tools/pdftool.swift -o tools/bin/pdftool
```

| Command | What it does |
|---------|--------------|
| `pdftool info "<pdf>"` | page count, title, whether it has bookmarks and a text layer |
| `pdftool outline "<pdf>" [depth]` | bookmark tree with **pdf page** numbers (depth 2 = sections) |
| `pdftool text "<pdf>" <from> [to]` | plain text of a page range |
| `pdftool find "<pdf>" "<term>" [maxPages]` | pages containing a term, with context (first 40 hits, then a count) |
| `pdftool render "<pdf>" <from> [to] [outDir]` | PNG per page (for scanned books like Murphy); then Read the PNG |
| `pdftool ocr "<pdf>" <from> [to]` | **OCR text of scanned pages** (Apple Vision, offline, ~0.35 s/page). Use this for Murphy instead of `render`; chart labels come out as noise lines |

Tips: pipe `text` through `head`/`grep` for long ranges; for scanned PDFs (`textLayer=false` in `info`)
use `ocr` (or `render` to see charts). Render into the session scratchpad, not into the workspace.

## gemini_relay (AI illustrations for the study pages, via a signed-in Gemini in the browser pane)

Turns `<book>/illus/scenes*.json` prompts into `<book>/illus/<name>.webp` images, one at a time.
Gemini blocks fetches to localhost, so data travels in URL hashes through top-level navigation:
relay `/go` → Gemini `#job=…` → page script sends prompt, waits for a NEW blob image → relay `/save#<base64>` → `/go`.

```bash
python3 tools/gemini_relay.py Notes/system_design/ddia Notes/llm/ai_engineering   # port 8799, run in background
```

1. Store `gemini_relay_page.js` once in the Gemini tab: `localStorage.__relay = <file text>` (javascript tool).
2. Open `http://127.0.0.1:8799/go` in that tab, then repeat the TICK one-liner from the top of
   `gemini_relay_page.js` every ~10 s. It throws when the relay says STOPPED (failure / usage limit) or DONE.
3. `/status` = counts per book; `/resume` clears a stop. Log: `tools/gemini_relay.log`.
4. Put images into pages: `python3 Notes/tools/illus_insert.py <book_dir>` (idempotent, skips missing images).

Style A (flat vector, teal/amber/plum on off-white) is appended to every scene by the relay.
Never rotate accounts/incognito to dodge Gemini limits: stop, report, resume after the reset.

### SVG fallback (when Gemini is not available)
Hand-drawn `<book>/illus/<name>.svg` per `tools/SVG_ILLUS_STYLE.md` (reference: `Notes/system_design/ddia/illus/ch01_sweet_shop_scaling.svg`).
`illus_insert.py` uses `<name>.webp` if present, else `<name>.svg`. To review SVGs: `qlmanage -t` crops 960×640 to a square,
so render a copy with a square viewBox, or open a grid of `<img>` tags in the browser. `tools/contact_sheet.py` handles webp only.

## aira_images (pictures through the user's own AIRA account)

Sends each scene as a real chat turn to a locally running AIRA backend, signed in as the user, exactly like the
mobile app (`omni.send_user_query`, then `omni.resolve_slot` → `generate_image` for the model's `GeneratedImage`),
and saves the Gemini picture AIRA returns as `<name>.webp`. Full steps: skill `.claude/skills/aira-pictures/SKILL.md`.

| File | What it does |
|------|--------------|
| `aira_images/make_jobs.py <book> <jobs.json> [--replace-svg]` | scenes still needing a picture (or only an SVG) |
| `aira_images/helper.py <jobs.json> <out_dir> [8790]` | local CORS helper: serves jobs + `driver.js`, downloads and converts results |
| `aira_images/driver.js` | runs inside the signed-in AIRA page (`localhost:8000`); 2 lanes, one session per chapter |
| `aira_images/install.py <out_dir> <book>` | copies webps into `<book>/illus/` (skips repeated descriptions) and runs `illus_insert.py` |

Backend: `.claude/launch.json` entry `aira-api` (port 8000). The user signs in with Google themselves; the link
lives 10 minutes. Never reload the AIRA tab during a run.

## SVG illustrations and review

- `SVG_ILLUS_STYLE.md` — the drawing contract for hand-made SVG pictures (canvas, palette, figures, labels).
  Used by the `svg-illustrator` agent (`.claude/agents/svg-illustrator.md`).
- `contact_sheet.py <out.jpg> <image> [...]` — thumbnails of many illustrations in one image, for a quick
  visual review (duplicates, off-topic pictures). Needs Pillow.

## Page scripts (they live in Notes, not here)

`theme_toggle.py`, `annotate_inject.py`, `check_page.py`, `illus_insert.py`, `illus_status.py`, `build_llm_index.py` and
`build_home.py` are in `Notes/tools/` so the Notes repo can rebuild its own pages; they work for every book group
(pass the book folder as an argument). See `docs/PIPELINE.md`.

## Git

This folder is part of the workspace repo `learning-os`. `bin/` (built pdftool) and `gemini_relay.log` are git-ignored.

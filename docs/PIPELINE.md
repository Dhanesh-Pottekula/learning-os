# Pipeline: from a book chapter to a finished study page

Every study page in `Notes/` was made with these steps. Paths are relative to the workspace root (`GFV/`).
Who does each step: you, a helper agent from `.claude/agents/`, or a script.

```
 1 pick the book + chapter        books/<category>/AGENTS.md            (chapter → pdf page range)
 2 crop the book's figures        Notes/<group>/<book>/figs/            (fig-<ch>-<n>.png + MANIFEST.tsv)
 3 write the page                 agent: page-builder                   → Notes/<group>/<book>/chNN_<slug>.html
 4 review + enrich                agent: page-builder (passes 2 and 3)
 5 picture prompts                agent: scene-writer                   → <book>/illus/scenes*.json
 6 pictures                       Gemini relay (.webp) or agent: svg-illustrator (.svg)  → <book>/illus/
 7 place pictures in the page     python3 Notes/tools/illus_insert.py Notes/<group>/<book>
 8 light/dark switch              python3 Notes/tools/theme_toggle.py Notes/<group>
 8b highlights + notes            python3 Notes/tools/annotate_inject.py Notes/<group>
 9 index page (LLM books)         python3 Notes/tools/build_llm_index.py
 9a index page (other books)      python3 Notes/tools/build_book_index.py   (books listed in its BOOKS; hand-made indexes are kept)
 9b home page (every book)        python3 Notes/tools/build_home.py  (new book → add it to SECTIONS first)
10 check                          agent: page-checker  (runs Notes/tools/check_page.py + browser checks)
11 commit                         inside Notes/, then `git add Notes` + commit in learning-os
```

## 1. Pick the chapter
Open `books/<category>/AGENTS.md`; it lists every book's chapters with **pdf page** ranges. Read PDFs only
with `tools/bin/pdftool` (`text`, `ocr` for scanned books, `render` to see a page as PNG).

## 2. Figures
The book's own figures are cropped once per book into `figs/fig-<chapter>-<n>.png`, listed in
`figs/MANIFEST.tsv` (`id  pdfPage  caption`). Every figure must appear exactly once in its chapter page
(the checker enforces it). Books without cropped figures (trading) have no `figs/`; their pages draw
their own charts in `<canvas>`/SVG.

## 3–4. Write the page (page-builder)
One standalone HTML file per chapter. The spec is `docs/PAGE_SPEC.md` (which points to the detailed
per-group briefs). The helper writes plate by plate so a cut-off run leaves a resumable file, then does a
completeness pass (re-read the PDF against the page) and an enrich pass (more examples, analogies, visuals).

## 5–7. Pictures for "Picture it" boxes
See `docs/ILLUSTRATIONS.md`. In short: `scenes*.json` holds one prompt per picture; an image arrives as
`<name>.webp` (Gemini) or `<name>.svg` (hand-drawn); `illus_insert.py` places each image inside its box.
All three steps can be re-run safely.

## 8–9. Theme switch and index
`theme_toggle.py` adds the ☀/☾ button (light/dark, remembered across pages) between
`<!-- theme:start -->`/`<!-- theme:end -->` markers; canvases redraw on the `themechange` event.
`build_llm_index.py` rebuilds `Notes/llm/index.html` and the LLM book indexes (and adds the switch to them).
`build_home.py` rebuilds `Notes/index.html`, the home page that links every page; new chapters of a listed book
appear on their own, a new book needs one line in its `SECTIONS` (until then it shows under "Other pages").

`annotate_inject.py` adds one `<script src=".../assets/annotate/annotate.js">` tag (between `<!-- annotate:start -->`/
`<!-- annotate:end -->`) so the page gets a highlighter dock (5 colours, pin a note anywhere, eraser, show/hide) and
draggable note cards in the side margin, joined to the text by a line (hidden until shown on phones). Read pages through `python3 Notes/serve_notes.py` (http://127.0.0.1:8780, launch.json
`notes-server`) so each page's notes save beside it as `<page>.notes.json`; otherwise they stay in the browser only.
`build_llm_index.py` adds the tag to the index pages too.

## 10. Check
`python3 Notes/tools/check_page.py <book dir> <page.html> <chapter no.>` — figures used once, every image
exists, no external scripts, every inline script parses. Then in the browser pane (preview servers in
`.claude/launch.json`): no console errors, readable contrast in both themes, no horizontal scroll at 375px.

## 11. Commit
Commit the page and its `figs/`/`illus/` inside `Notes/`. Then in the workspace: `git add Notes` and
commit, so `learning-os` points at the new Notes commit. Push Notes first, then learning-os.
Only when the user asks.

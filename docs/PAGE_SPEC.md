# Page spec: what every chapter study page must be

The **detailed briefs** already exist next to the pages and stay the source of truth:

| Group | Brief | Rules for the writing agent |
|---|---|---|
| LLM books (`Notes/llm/`) | `Notes/llm/BRIEF.md` (page structure, rules, chapter table with pdf ranges) | `Notes/llm/AGENT_RULES.md` |
| DDIA (`Notes/system_design/ddia/`) | `Notes/system_design/ddia/BRIEF.md` | same rules as the LLM books |
| Database Internals, Murphy, Carter, Grimes | no brief file left (the original kit was in a temporary folder); use the DDIA brief and copy the structure of that book's finished pages | same rules |

**Style reference** for every new page: `Notes/system_design/ddia/ch05_replication.html` — copy its whole
`<head>` (Google Fonts link, the full `<style>` block with light and dark colour tokens).

## The page, top to bottom
1. Breadcrumbs: ← All chapters, previous, next.
2. Hero: `AUTHOR · BOOK · CHAPTER N · PDF pX–Y`, a plain-English title, a 4–6 sentence lede.
3. "How the chapter fits together": the chapter's argument as a chain (problem → idea → trade-off → …).
4. Numbered table of contents.
5. One **plate** per section and sub-section, in the book's order, each with a `pdf pA–B · Fig X-Y` chip:
   explanation in simple words (every definition, number, example, caveat) · the book's figures
   (`<figure class="bookfig">`, each exactly once) + "How to read this figure" · an own visual (SVG,
   step-through or small simulator; at least one interactive per major section) · **"Picture it"** box
   (everyday analogy + where it breaks; may hold an illustration, see `docs/ILLUSTRATIONS.md`) ·
   "What's happening behind it" · worked example · code explained (never copied) · "Interview angle" ·
   "Connects to" links.
6. Summary + key-terms table · "Where you meet this in real systems" · "Check yourself" (10–15 hidden
   answers) · References.

## Hard rules
- One self-contained HTML file: inline CSS and vanilla JS; the only external request is Google Fonts.
  Images are local: `figs/` (book figures) and `illus/` (illustrations).
- **Own words only** — never copy the book's sentences or long code listings (one short quote per plate max).
  Things from beyond the book are labelled "Beyond the book"; invented numbers are labelled "modelled".
- Works at 375 px wide with no page-level horizontal scroll (wide tables/SVGs scroll in their own box;
  grid columns use `minmax(0, 1fr)`). Light and dark both readable. No JS errors.
- Light/dark: light tokens on `:root`, dark ones under `@media (prefers-color-scheme: dark)
  :root:not([data-theme="light"])` and `:root[data-theme="dark"]`; canvases redraw on `themechange`.
- Thin pages are wrong: finished pages are 120–400 KB. Completeness is the main goal.
- Passes: write → completeness review against the PDF → enrich → `check_page.py` clean.

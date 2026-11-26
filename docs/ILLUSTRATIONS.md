# Illustrations for "Picture it" boxes

Each chapter page has analogy boxes: `<div class="box picture"><b>Picture it…</b><p>…</p></div>`.
Where a picture helps, an illustration is placed inside the box, right after its title.

## Files (per book)
```
Notes/<group>/<book>/illus/
├── scenes.json            first pass of prompts (4 per chapter)
├── scenes_ch05.json       DDIA only: the 4 pilot scenes
├── scenes_more_a.json     second pass ("as many as the chapter needs"), split by chapter range
├── scenes_more_b.json
├── <name>.webp            Gemini picture (preferred when present)
├── <name>.svg             hand-drawn fallback
└── pilot/                 DDIA only: the Style A vs B pilot (not used in pages)
```
One scene = one picture:
```json
{"page": "ch05_replication.html", "key": "The official scorer at a cricket match is the leader",
 "name": "ch05_leader_follower", "alt": "A cricket scorer writes runs …", "scene": "A wide … Labels: \"LEADER\" …"}
```
- `key`: a piece of the box's text (tags removed, entities unescaped, spaces collapsed) that matches exactly one box.
- `name`: the image file name without extension; unique in the book.
- `scene`: 1,000–1,500 characters, detailed (the user asked for long, specific descriptions), exact ALL-CAPS labels.

## Who writes what
| Step | How | Instructions |
|---|---|---|
| Prompts | agent `scene-writer` | `.claude/agents/scene-writer.md` — no fixed count; skip chart descriptions, number examples, repeats |
| Gemini pictures | `tools/gemini_relay.py` + `tools/gemini_relay_page.js` in a signed-in Gemini tab | `tools/AGENTS.md`. Message sent = `"Generate an image. " + scene + " " + STYLE` (STYLE lives in `gemini_relay_page.js`) |
| AIRA pictures | skill `aira-pictures` + `tools/aira_images/` through the user's AIRA account | `.claude/skills/aira-pictures/SKILL.md`. Message sent = `"Generate an image of this scene for me: " + scene`; AIRA's house style (square watercolour) is added by AIRA's backend |
| SVG pictures | agent `svg-illustrator` | `.claude/agents/svg-illustrator.md` + `tools/SVG_ILLUS_STYLE.md` |
| Placing | `python3 Notes/tools/illus_insert.py Notes/<group>/<book>` | uses `.webp` if present, else `.svg`; skips scenes without an image; re-runnable (`<!-- illus -->` markers) |
| Review | `python3 tools/contact_sheet.py <out.jpg> <images…>` then look at it | catches duplicates and off-topic pictures |

## Style (both sources)
Flat vector editorial: deep teal, warm amber, muted plum, coral accents, warm greys on off-white `#f6f1e7`,
simple Indian characters, 3:2. In pages the picture sits on an off-white card, so it reads in light and dark mode.

## Limits and rules
- Gemini (consumer app) allows ~20 images a day on this account. When it says the limit is reached: stop,
  report, resume after the reset. Never switch accounts or use incognito to get around it.
- No API key is configured. The AiRA (work) GCP credentials must not be used for this.
- `illus_insert.py` stops with an error if a scene that has an image matches 0 or 2+ boxes — validate keys first.
  Two scenes on the same box would stack two pictures: a box gets at most one scene.

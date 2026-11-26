# Hand-drawn SVG illustrations — style guide

Fallback for the study-page illustrations when Gemini is not available (daily limit, no API key).
One file per scene: `<book>/illus/<name>.svg`, drawn from that scene's `scene` text in `<book>/illus/scenes*.json`.
`Notes/tools/illus_insert.py` uses `<name>.webp` (Gemini) when it exists, else `<name>.svg`.
Reference drawing: `Notes/system_design/ddia/illus/ch01_sweet_shop_scaling.svg` — open it before drawing.

## Canvas
- `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 640" width="960" height="640" font-family="Inter, 'Segoe UI', Helvetica, Arial, sans-serif">`
- First child `<title>` (short description), then `<defs>`, then `<rect width="960" height="640" fill="#f6f1e7"/>`.
- Self-contained: no external images, fonts, scripts, `<foreignObject>`, or CSS `@import`. 4–12 KB is typical; never above 25 KB.

## Look (flat vector editorial, same palette as the Gemini art)
- No outlines on shapes (strokes only for lines, arrows, strings, card borders). Soft ground shadow: black ellipse at opacity .08.
- Palette: teal `#1f6f78`, amber `#e0a33a`, plum `#7a4e7e`, coral `#e07a5f`, warm greys `#cbbfa9 #b9ad98 #d8cdb8`,
  wood `#8a6d5a #6b5446`, iron `#3d3a3a`, paper `#ffffff`, skin `#c98a5e` (vary: `#b07850 #d9a27a`), hair `#2e2a2a`,
  trousers `#4a3f55`, text `#2b2b2b`.
- People: simple geometric figures (circle head, hair cap, rounded torso, rounded-rect legs, thick round-cap arm strokes).
  Define one figure in `<defs>` with the shirt as `fill="currentColor"` and reuse it with `<use href="#id" color="…" transform="translate(x y) scale(s)">`.
  Vary pose with extra arm strokes, props in hands, sari/kurta shapes, caps, spectacles (two small circles).
- Mechanism made visible: arrows (`<marker>` heads), dashed lines for flow/lag, inset bubbles (rounded rect + tail),
  a "?" or "!" badge for trouble, small hourglass for waiting, red cross / green tick for fail / success.
- Split comparisons: thin `#d8cdb8` divider line at x=480, one label centred over each half.

## Text
- Exactly the ALL-CAPS labels the scene asks for, `font-size` 30–38, `font-weight="800"`, `fill="#2b2b2b"`, `letter-spacing="1"`,
  placed where the scene says. Short quoted extras (e.g. "page 47") at 18–24 px. Nothing else written in the picture.
- Keep every label fully inside the canvas with ≥24 px margin; long labels: reduce font size, never overflow.

## Composition
- Read left→right; main subject large; ≤ 6 people per scene (if the scene says "ten", draw 4–5 and imply the rest).
- Simplify the scene's prose: keep the props that carry the idea, drop decoration that would clutter.
- Must be valid XML (`python3 -c "import xml.dom.minidom,sys; xml.dom.minidom.parse(sys.argv[1])" file.svg`).

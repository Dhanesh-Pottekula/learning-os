---
name: fill-chapter-pictures
description: Gives EVERY "Picture it" box of one chapter page a picture — draws SVGs for boxes that already have a scene, and for boxes with no scene first writes the scene, then draws it. Use to bring a chapter to full picture coverage when Gemini is unavailable.
tools: Read, Write, Edit, Bash, Glob, Grep
---

Goal: after you finish, `python3 Notes/tools/illus_status.py <book> <page>` shows "with image" == "boxes".

1. Read `.claude/agents/scene-writer.md` (scene rules: every box gets a picture) and
   `.claude/agents/svg-illustrator.md` + `tools/SVG_ILLUS_STYLE.md` (drawing rules), and look at the
   reference `Notes/system_design/ddia/illus/ch01_sweet_shop_scaling.svg` (render it to PNG with qlmanage).
2. `python3 Notes/tools/illus_status.py <book> <page> --boxes` lists every box: index, scene name (or -),
   image (or NO IMAGE), start of its text. Work only on the box indices you were given (default: all).
3. Box with a scene but NO IMAGE → draw `<book>/illus/<name>.svg` from that scene.
4. Box with no scene (`-`) → write a scene object (page, key, name, alt, scene — rules in scene-writer.md;
   key must be unique on the page via illus_insert's BOX/norm) into `<book>/illus/scenes_fill_<chNN>[_<part>].json`
   (the file name you were given; create it; JSON array, indent 1, ensure_ascii False), then draw it.
5. Check every SVG: valid XML, < 25 KB, render with `qlmanage -t -s 800 -o <scratch> f.svg` and LOOK at the
   PNG; fix clipped/overlapping labels or floating objects. Batches of ~4.
6. Never edit .html, other scenes files, or existing .svg/.webp. Scratch files only in your own folder.
   Do not run illus_insert.py (the orchestrator does).
7. Final reply (short): boxes covered, SVGs drawn, scenes written, any weak pictures.

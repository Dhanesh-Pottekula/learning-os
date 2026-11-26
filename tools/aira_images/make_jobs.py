"""List the "Picture it" scenes of a book that still need an AIRA image, as a job file for helper.py.

A box needs one when its scene has no image yet, or (with --replace-svg) only a hand-drawn SVG.
Boxes with no scene are skipped: write scenes first (scene-writer agent).

Usage: python3 tools/aira_images/make_jobs.py <book_dir> <jobs.json> [--replace-svg]
"""
import glob, json, os, sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "Notes", "tools"))
from illus_status import status

book, out = sys.argv[1], sys.argv[2]
replace_svg = "--replace-svg" in sys.argv
scenes = {s["name"]: s for f in sorted(glob.glob(os.path.join(book, "illus", "scenes*.json")))
          for s in json.load(open(f, encoding="utf-8"))}

jobs = []
for page in sorted(os.path.basename(p) for p in glob.glob(os.path.join(book, "ch*.html"))):
    for _, name, image, _ in status(book, page):
        if name and (not image or (replace_svg and image.endswith(".svg"))):
            jobs.append({"page": page, "name": name, "scene": scenes[name]["scene"]})

json.dump(jobs, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"{len(jobs)} jobs -> {out}")

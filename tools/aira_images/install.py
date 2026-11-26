"""Put a finished AIRA run into a book: copy OUT/*.webp into <book>/illus/ and re-insert the pictures.

Refuses images whose model description repeats an earlier one in the log (a sign the driver picked up
another prompt's picture); delete those from OUT and rerun them instead.

Usage: python3 tools/aira_images/install.py <out_dir> <book_dir>
"""
import glob, json, os, shutil, subprocess, sys

out, book = sys.argv[1], sys.argv[2]
# Only each image's latest save counts: a redone image replaces the bad one it was redone for.
latest = {}
for line in open(os.path.join(out, "log.jsonl"), encoding="utf-8"):
    row = json.loads(line)
    if row["ok"] and row.get("desc"):
        latest[row["name"]] = row["desc"][:200]
seen, repeats = {}, set()
for name, key in latest.items():
    if key in seen:
        repeats.add(name)
    seen.setdefault(key, name)

copied = 0
for path in sorted(glob.glob(os.path.join(out, "*.webp"))):
    name = os.path.basename(path)[:-5]
    if name in repeats:
        print("SKIP repeated description:", name)
        continue
    shutil.copy2(path, os.path.join(book, "illus", name + ".webp"))
    copied += 1
print(f"copied {copied} images into {book}/illus")

insert = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "Notes", "tools", "illus_insert.py")
subprocess.run([sys.executable, insert, book], check=True)

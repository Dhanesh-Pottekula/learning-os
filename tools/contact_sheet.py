"""Contact sheet of illustrations for a quick visual check: contact_sheet.py <out.jpg> <img> [...]"""
import sys
from PIL import Image, ImageDraw
out, files = sys.argv[1], sys.argv[2:]
W, H, COLS = 384, 258, 4
rows = (len(files) + COLS - 1) // COLS
sheet = Image.new("RGB", (W * COLS, (H + 18) * rows), "white")
d = ImageDraw.Draw(sheet)
for i, f in enumerate(files):
    im = Image.open(f).convert("RGB"); im.thumbnail((W, H))
    x, y = (i % COLS) * W, (i // COLS) * (H + 18)
    sheet.paste(im, (x, y)); d.text((x + 4, y + H + 3), f.split("/")[-1][:60], fill="black")
sheet.save(out, quality=80)

"""Build an approval-pack PDF (cover + one page per PNG) with PIL. Bengali shaped via raqm.
Usage: python scripts/build_pack_pdf.py <dir> <out.pdf> "<title>" "<subtitle line>" ["<line2>" ...]"""
import sys, glob, os
from PIL import Image, ImageDraw, ImageFont, features

d, out, title = sys.argv[1], sys.argv[2], sys.argv[3]
lines = sys.argv[4:]
assert features.check('raqm'), 'raqm needed for Bengali shaping'
F = os.path.join(os.path.dirname(__file__), '..', 'public', 'fonts')
fb = lambda s: ImageFont.truetype(os.path.join(F, 'HindSiliguri-Bold.ttf'), s, layout_engine=ImageFont.Layout.RAQM)
fr = lambda s: ImageFont.truetype(os.path.join(F, 'HindSiliguri-Regular.ttf'), s, layout_engine=ImageFont.Layout.RAQM)
pngs = sorted(glob.glob(os.path.join(d, '*.png')))
cover = Image.new('RGB', (1920, 1080), '#f6efe2')
dr = ImageDraw.Draw(cover)
dr.rectangle([0, 0, 1920, 220], fill='#2f2326')
dr.text((80, 70), title, font=fb(64), fill='#f6efe2')
for i, l in enumerate(lines):
    dr.text((80, 290 + i * 60), l, font=fr(36), fill='#2a1d18')
y = 290 + len(lines) * 60 + 40
for i, p in enumerate(pngs):
    dr.text((80 + (i // 9) * 900, y + (i % 9) * 46), '• ' + os.path.splitext(os.path.basename(p))[0], font=fr(30), fill='#5a4a40')
pages = [Image.open(p).convert('RGB').resize((1920, 1080)) for p in pngs]
cover.save(out, save_all=True, append_images=pages, resolution=150)
print(out, len(pages) + 1, 'pages', os.path.getsize(out) // 1024, 'KB')

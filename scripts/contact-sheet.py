# 여러 PNG를 한 장으로 묶어 한 번에 확인 (visual-builder용)
# Usage: python contact-sheet.py out.png img1.png img2.png ... [--cols 4]
import sys
from PIL import Image
args = sys.argv[1:]
cols = 4
if "--cols" in args:
    i = args.index("--cols"); cols = int(args[i + 1]); del args[i:i + 2]
out, files = args[0], args[1:]
ims = [Image.open(f).convert("RGB") for f in files]
w, h = ims[0].size
rows = (len(ims) + cols - 1) // cols
sheet = Image.new("RGB", (cols * w + (cols - 1) * 10, rows * h + (rows - 1) * 10), "#888")
for k, im in enumerate(ims):
    sheet.paste(im.resize((w, h)), ((k % cols) * (w + 10), (k // cols) * (h + 10)))
scale = min(1.0, 2400 / sheet.width)
sheet.resize((int(sheet.width * scale), int(sheet.height * scale))).save(out)
print(out)

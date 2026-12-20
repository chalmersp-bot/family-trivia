#!/usr/bin/env python3
"""Make the family memories keepsake pictures from a finished game.

Usage:
  python3 tools/keepsake.py ROOM_CODE [out_dir]      # reads answers from Supabase (trivia_memories) over HTTPS
  python3 tools/keepsake.py --json answers.json [out_dir]
answers.json: {"family": [{"name": "...", "text": "..."}], "christmas": [...]}

Writes family.png (words shaped into FAMILY), tree.png (a Christmas tree of words)
and memories.png (every full answer with its name).
"""
import json, os, random, re, sys, urllib.request
import numpy as np
from PIL import Image, ImageDraw, ImageFont

SB_URL = "https://lhholquyjzvikancakzq.supabase.co"
SB_KEY = None  # read from site/common.js if not set
KEYS = {"family": "What's your favorite memory with Mom and Dad?", "christmas": "What's your favorite Christmas memory as a family?"}

BG = (253, 248, 238)
RED, GREEN, GOLD, DARK = (176, 40, 40), (30, 110, 60), (200, 150, 40), (40, 40, 40)
FONT_DIRS = [os.path.join(os.path.dirname(os.path.abspath(__file__)), "fonts"), "/usr/share/fonts/truetype/dejavu/", "/usr/share/fonts/truetype/liberation/", "/Library/Fonts/", "C:/Windows/Fonts/"]

def font(names, size):
    for d in FONT_DIRS:
        for n in names:
            p = os.path.join(d, n)
            if os.path.exists(p):
                return ImageFont.truetype(p, size)
    return ImageFont.load_default(size)

BOLD = ["DejaVuSans-Bold.ttf", "LiberationSans-Bold.ttf", "Arial Bold.ttf", "arialbd.ttf"]
SERIF = ["DejaVuSerif-Bold.ttf", "LiberationSerif-Bold.ttf", "Georgia Bold.ttf", "georgiab.ttf"]
TEXT = ["DejaVuSerif.ttf", "LiberationSerif-Regular.ttf", "Georgia.ttf", "georgia.ttf"]

STOP = set("""a an the and or but so to of in on at for with from by as is was were be been being it its this that these those
i me my we our us you your he she they them their his her him mom dad mom's dad's would could should will just very really
all every each when then than there here what which who whom how why where while had have has did do does done get got
about into out up down over after before again also too some any one two most more much many like went going go our
favorite memory memories christmas family time times always remember remembering""".split())

def words_of(items, extra):
    out = []
    for it in items:
        for w in re.findall(r"[A-Za-z][A-Za-z'\-]*", it["text"]):
            w = w.strip("'-")
            if len(w) >= 3 and w.lower() not in STOP:
                out.append(w)
    seen = set(); uniq = []
    for w in out:
        if w.lower() not in seen:
            seen.add(w.lower()); uniq.append(w)
    return uniq or extra

def fill(img, mask, words, palette, rng, sizes, cell=3, spots=120):
    """Pack words into the mask (bool array, image-sized), spreading the words evenly."""
    H, W = mask.shape
    gh, gw = H // cell, W // cell
    m = mask[: gh * cell, : gw * cell].reshape(gh, cell, gw, cell).all(axis=(1, 3))
    occ = ~m
    ys, xs = np.nonzero(m)
    if not len(ys):
        return
    d = ImageDraw.Draw(img)
    used = {w: 0 for w in words}
    for size in sizes:
        f = font(SERIF if size >= 40 else BOLD, size)
        live = list(words)
        while live:
            low = min(used[w] for w in live)
            w = rng.choice([x for x in live if used[x] == low])
            rot = rng.random() < 0.22
            l, t, r, b = d.textbbox((0, 0), w, font=f)
            ww, hh = (b - t, r - l) if rot else (r - l, b - t)
            cw, ch = -(-ww // cell) + 1, -(-hh // cell) + 1
            placed = False
            for _ in range(spots):
                i = rng.randrange(len(ys))
                gy, gx = ys[i] - ch // 2, xs[i] - cw // 2
                if gy < 0 or gx < 0 or gy + ch > gh or gx + cw > gw or occ[gy:gy + ch, gx:gx + cw].any():
                    continue
                occ[gy:gy + ch, gx:gx + cw] = True
                col = palette[rng.randrange(len(palette))]
                x0, y0 = gx * cell + cell // 2, gy * cell + cell // 2
                if rot:
                    tmp = Image.new("RGBA", (r - l + 2, b - t + 2), (0, 0, 0, 0))
                    ImageDraw.Draw(tmp).text((-l + 1, -t + 1), w, font=f, fill=col)
                    tmp = tmp.rotate(90, expand=True)
                    img.paste(tmp, (x0, y0), tmp)
                else:
                    d.text((x0 - l, y0 - t), w, font=f, fill=col)
                used[w] += 1; placed = True
                break
            if not placed or (size >= 40 and used[w] >= 1):
                live.remove(w)

def title(img, text, sub):
    d = ImageDraw.Draw(img); W = img.width
    f = font(SERIF, 58); l, t, r, b = d.textbbox((0, 0), text, font=f)
    d.text(((W - (r - l)) // 2 - l, 40 - t), text, font=f, fill=RED)
    f2 = font(TEXT, 30); l2, t2, r2, b2 = d.textbbox((0, 0), sub, font=f2)
    d.text(((W - (r2 - l2)) // 2 - l2, 40 + (b - t) + 18 - t2), sub, font=f2, fill=(110, 110, 110))
    return 40 + (b - t) + 18 + (b2 - t2) + 30

def family_png(items, sub, path, seed=7):
    W = 2000
    probe = ImageDraw.Draw(Image.new("L", (10, 10)))
    size = 700
    while True:
        f = font(BOLD, size); l, t, r, b = probe.textbbox((0, 0), "FAMILY", font=f)
        if r - l <= W - 120: break
        size -= 10
    top0 = 200
    H = top0 + (b - t) + 70
    img = Image.new("RGB", (W, H), BG)
    top = title(img, "Our Favorite Memories with Mom and Dad", sub)
    mk = Image.new("L", (W, H), 0); md = ImageDraw.Draw(mk)
    x = (W - (r - l)) // 2 - l; y = top + 10 - t
    md.text((x, y), "FAMILY", font=f, fill=255)
    # faint letters behind the words
    ImageDraw.Draw(img).text((x, y), "FAMILY", font=f, fill=(246, 234, 214))
    words = words_of(items, ["Mom", "Dad", "love", "together", "family", "home"])
    fill(img, np.array(mk) > 128, words, [RED, GREEN, GOLD, (150, 30, 30), (20, 80, 45)], random.Random(seed), [74, 60, 48, 40, 32, 26, 21, 17, 14, 12, 10, 9, 8], cell=2)
    img.save(path)

def star(cx, cy, R, r):
    import math
    return [(cx + (R if i % 2 == 0 else r) * math.sin(i * math.pi / 5), cy - (R if i % 2 == 0 else r) * math.cos(i * math.pi / 5)) for i in range(10)]

def tree_png(items, sub, path, seed=11):
    W, H = 1500, 1830
    img = Image.new("RGB", (W, H), BG)
    top = title(img, "Our Favorite Christmas Memories", sub)
    cx = W // 2
    sy = top + 70
    mk = Image.new("L", (W, H), 0); md = ImageDraw.Draw(mk)
    tiers = [(sy + 40, 260, sy + 470), (sy + 300, 420, sy + 860), (sy + 650, 600, sy + 1300)]  # (top y, half width at bottom, bottom y)
    for ty, hw, by in tiers:
        md.polygon([(cx, ty), (cx + hw, by), (cx - hw, by)], fill=255)
    trunk_top, trunk_bot = sy + 1300, min(H - 50, sy + 1520)
    tk = Image.new("L", (W, H), 0); ImageDraw.Draw(tk).rectangle([cx - 110, trunk_top, cx + 110, trunk_bot], fill=255)
    # faint shapes behind the words
    d = ImageDraw.Draw(img)
    for ty, hw, by in tiers: d.polygon([(cx, ty), (cx + hw, by), (cx - hw, by)], fill=(228, 240, 228))
    d.rectangle([cx - 110, trunk_top, cx + 110, trunk_bot], fill=(236, 224, 208))
    words = words_of(items, ["Christmas", "family", "carols", "lights", "presents", "together"])
    rng = random.Random(seed)
    fill(img, np.array(mk) > 128, words, [GREEN, GREEN, (20, 90, 45), (60, 140, 70), RED, GOLD], rng, [64, 52, 42, 34, 28, 23, 19, 16, 13, 11, 9], cell=3)
    fill(img, np.array(tk) > 128, words, [(110, 70, 35), (140, 90, 45)], rng, [30, 24, 19, 15, 12, 10], cell=3)
    d.polygon(star(cx, sy, 70, 30), fill=(235, 185, 40), outline=(190, 140, 20))
    img.save(path)

def wrap(d, text, f, width):
    lines = []
    for para in text.split("\n"):
        cur = ""
        for w in para.split():
            t = (cur + " " + w).strip()
            if d.textlength(t, font=f) <= width: cur = t
            else:
                if cur: lines.append(cur)
                cur = w
        lines.append(cur)
    return lines

def list_png(sections, sub, path):
    W, M = 1500, 90
    tmp = ImageDraw.Draw(Image.new("RGB", (10, 10)))
    fq, fn, ft = font(SERIF, 40), font(BOLD, 28), font(TEXT, 30)
    blocks = []
    for q, items in sections:
        blocks.append(("q", wrap(tmp, q, fq, W - 2 * M)))
        for it in items or [{"name": "", "text": "No answers were saved for this one."}]:
            blocks.append(("n", it["name"])); blocks.append(("t", wrap(tmp, it["text"], ft, W - 2 * M - 30)))
    H = 260 + sum(len(b[1]) * 52 + 40 if b[0] == "q" else 42 if b[0] == "n" else len(b[1]) * 40 + 26 for b in blocks) + 60
    img = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(img)
    y = title(img, "Chalmers Family Memories", sub) + 10
    for kind, val in blocks:
        if kind == "q":
            d.line([(M, y), (W - M, y)], fill=(210, 175, 90), width=3); y += 26
            for l in val: d.text((M, y), l, font=fq, fill=DARK); y += 52
            y += 14
        elif kind == "n":
            d.text((M, y), val, font=fn, fill=RED); y += 42
        else:
            for l in val: d.text((M + 30, y), l, font=ft, fill=DARK); y += 40
            y += 26
    img.save(path)

def fetch(room):
    key = SB_KEY
    if not key:
        here = os.path.dirname(os.path.abspath(__file__))
        cands = [os.path.join(here, "..", "common.js"), os.path.join(here, "..", "site", "common.js")]
        src = open(next(c for c in cands if os.path.exists(c))).read()
        key = re.search(r'SB_KEY\s*=\s*"([^"]+)"', src).group(1)
    url = f"{SB_URL}/rest/v1/trivia_memories?room_code=eq.{room.upper()}&select=topic,question,player_name,answer,answered_ms&order=answered_ms"
    req = urllib.request.Request(url, headers={"apikey": key, "Authorization": "Bearer " + key})
    rows = json.load(urllib.request.urlopen(req))
    out = {"family": [], "christmas": []}
    for r in rows:
        k = r.get("topic") or ("christmas" if "christmas" in r["question"].lower() else "family")
        out[k].append({"name": r["player_name"], "text": r["answer"]})
    return out

def main():
    a = sys.argv[1:]
    if not a: print(__doc__); sys.exit(1)
    if a[0] == "--json": data = json.load(open(a[1])); out = a[2] if len(a) > 2 else "."
    else: data = fetch(a[0]); out = a[1] if len(a) > 1 else "."
    os.makedirs(out, exist_ok=True)
    sub = "Christmas " + str(__import__("datetime").date.today().year)
    family_png(data.get("family", []), sub, os.path.join(out, "family.png"))
    tree_png(data.get("christmas", []), sub, os.path.join(out, "tree.png"))
    list_png([(KEYS["family"], data.get("family", [])), (KEYS["christmas"], data.get("christmas", []))], sub, os.path.join(out, "memories.png"))
    print("wrote", ", ".join(os.path.join(out, n) for n in ("family.png", "tree.png", "memories.png")))

if __name__ == "__main__":
    main()

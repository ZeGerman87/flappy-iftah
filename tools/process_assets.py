#!/usr/bin/env python3
"""Turn the AI-generated art (baked gray checkerboard, no real alpha) into
individual, correctly-named transparent PNGs for Flappy Iftah — and composite
Iftah's real face onto every bird flap-frame.

Pipeline (mirrors the other games):
  1. You generate each asset in Gemini / "Nano Banana" from the prompts in
     docs/ASSETS.md (flat #CCCCCC background). Downloads land in assets/raw/
     either as a loose file or as a `<descriptive name>/screen.png` folder.
  2. Drop your portrait at assets/raw/iftah-face.jpg (clear, front-on).
  3. Run:  python3 tools/process_assets.py
     -> keys out the checkerboard, slices the bird strip + pipe + medals,
        circle-composites the face onto each bird frame, trims/resizes, and
        writes named PNGs to assets/sprites/ (+ a contact sheet in docs/).
  4. The game auto-loads sprites by name; anything missing keeps its hand-drawn
     procedural placeholder, so the game is always playable.
"""
import os, glob
from collections import deque
import numpy as np
from PIL import Image, ImageFilter, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "assets", "raw")      # AI-generated sources
OUT = os.path.join(ROOT, "assets", "sprites")  # game-ready named PNGs

SAT_T = 24      # max(RGB)-min(RGB) <= this  => "gray" (checkerboard)
LUMA_TOL = 14   # widen the detected shade band by this on each side

# Where Iftah's face sits on the bird sprite, as fractions of the bird frame.
# Tune these if the composite lands off the head (see docs/ASSETS.md).
FACE_CX = 0.60  # center x (0=left, 1=right)
FACE_CY = 0.42  # center y (0=top, 1=bottom)
FACE_D = 0.50   # face diameter as a fraction of the bird-frame width

# (substrings to match a raw folder/file, cols, rows, [names row-major])
GRIDS = [
    (["bird", "flappy_bird", "3_frame", "strip"], 3, 1, ["bird-up", "bird-mid", "bird-down"]),
    (["medal"], 2, 2, ["medal-bronze", "medal-silver", "medal-gold", "medal-platinum"]),
]

TARGET_W = {
    "bird-up": 150, "bird-mid": 150, "bird-down": 150,
    "pipe-cap": 200, "pipe-body": 180, "coin": 96,
    "ground": 720, "logo": 700,
    "medal-bronze": 150, "medal-silver": 150, "medal-gold": 150, "medal-platinum": 150,
}


def find_raw(subs):
    """Find a raw source by substring: a `*/screen.png` folder or a loose image."""
    for p in glob.glob(os.path.join(RAW, "*", "screen.png")):
        name = os.path.basename(os.path.dirname(p)).lower()
        if any(s in name for s in subs):
            return p
    for ext in ("png", "jpg", "jpeg", "webp"):
        for p in glob.glob(os.path.join(RAW, f"*.{ext}")):
            name = os.path.basename(p).lower()
            if any(s in name for s in subs):
                return p
    return None


def remove_checker(rgb):
    """rgb: HxWx3 uint8 -> alpha HxW uint8 (0 = background)."""
    h, w, _ = rgb.shape
    f = rgb.astype(np.int16)
    sat = f.max(2) - f.min(2)
    luma = f.mean(2)
    gray = sat <= SAT_T

    border = np.zeros((h, w), bool)
    b = max(2, min(h, w) // 80)
    border[:b, :] = border[-b:, :] = border[:, :b] = border[:, -b:] = True
    bl = luma[border & gray]
    if bl.size < 50:
        return np.full((h, w), 255, np.uint8)  # no detectable bg
    lo, hi = np.percentile(bl, 3) - LUMA_TOL, np.percentile(bl, 97) + LUMA_TOL
    cand = gray & (luma >= lo) & (luma <= hi)

    filled = border & cand
    while True:
        d = filled.copy()
        d[1:, :] |= filled[:-1, :]
        d[:-1, :] |= filled[1:, :]
        d[:, 1:] |= filled[:, :-1]
        d[:, :-1] |= filled[:, 1:]
        d &= cand
        if d.sum() == filled.sum():
            break
        filled = d
    return np.where(filled, 0, 255).astype(np.uint8)


def key(im):
    """RGB(A) PIL image -> keyed RGBA (checkerboard removed)."""
    rgb = np.array(im.convert("RGB"))
    return Image.fromarray(np.dstack([rgb, remove_checker(rgb)]).astype(np.uint8))  # HxWx4 -> RGBA


def desparkle(img, min_frac=0.03):
    """Drop tiny isolated blobs (Gemini bakes a sparkle ✦ into a corner) while keeping
    every component at least `min_frac` of the largest — so single subjects AND the
    multi-letter logo survive, but the watermark doesn't inflate the bounding box.
    Labels on a downscaled mask for speed, then maps the keep-mask back to full res."""
    a = np.array(img.split()[3])
    H, W = a.shape
    s = max(1, max(H, W) // 400)
    small = a[::s, ::s] > 8
    h, w = small.shape
    label = np.zeros((h, w), np.int32)
    areas, cur = {}, 0
    for i in range(h):
        for j in range(w):
            if small[i, j] and label[i, j] == 0:
                cur += 1; cnt = 0; q = deque([(i, j)]); label[i, j] = cur
                while q:
                    y, x = q.popleft(); cnt += 1
                    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        ny, nx = y + dy, x + dx
                        if 0 <= ny < h and 0 <= nx < w and small[ny, nx] and label[ny, nx] == 0:
                            label[ny, nx] = cur; q.append((ny, nx))
                areas[cur] = cnt
    if len(areas) <= 1:
        return img
    thresh = max(areas.values()) * min_frac
    keep_small = np.isin(label, [k for k, v in areas.items() if v >= thresh])
    keep = np.repeat(np.repeat(keep_small, s, 0), s, 1)
    full = np.zeros((H, W), bool)
    full[:keep.shape[0], :keep.shape[1]] = keep[:H, :W]
    img.putalpha(Image.fromarray(np.where(full, a, 0).astype(np.uint8)))
    return img


def refine_and_trim(img):
    img = desparkle(img)                          # kill the baked-in corner sparkle
    a = img.split()[3]
    a = a.filter(ImageFilter.MinFilter(3))       # erode 1px -> kill gray fringe
    a = a.filter(ImageFilter.GaussianBlur(0.6))  # soft anti-alias
    img.putalpha(a)
    bbox = img.getbbox()
    if not bbox:
        return None
    img = img.crop(bbox)
    pad = max(2, int(0.04 * max(img.size)))
    out = Image.new("RGBA", (img.width + 2 * pad, img.height + 2 * pad), (0, 0, 0, 0))
    out.paste(img, (pad, pad), img)
    return out


def fit(img, name):
    tw = TARGET_W.get(name)
    if tw and img.width != tw:
        nh = max(1, round(img.height * tw / img.width))
        img = img.resize((tw, nh), Image.LANCZOS)
    return img


def save(img, name):
    img = fit(img, name)
    dst = os.path.join(OUT, name + ".png")
    img.save(dst)
    print(f"  -> {name}.png  {img.size}")
    return name


def process_single(im, name):
    out = refine_and_trim(key(im))
    if out is None:
        print(f"  !! {name}: empty after keying")
        return None
    return save(out, name)


def composite_face(bird_path, face):
    """Circle-crop the portrait into the bird's face zone."""
    bird = Image.open(bird_path).convert("RGBA")
    W, H = bird.size
    d = int(W * FACE_D)
    cx, cy = int(W * FACE_CX), int(H * FACE_CY)
    f = face.resize((d, d), Image.LANCZOS)
    mask = Image.new("L", (d, d), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, d - 1, d - 1), fill=255)
    # feather the mask edge so the face blends into the cartoon head
    mask = mask.filter(ImageFilter.GaussianBlur(d * 0.03))
    bird.paste(f, (cx - d // 2, cy - d // 2), mask)
    bird.save(bird_path)
    print(f"  face -> {os.path.basename(bird_path)} (d={d} at {cx},{cy})")


def square_face(path):
    face = Image.open(path).convert("RGBA")
    s = min(face.size)
    return face.crop(((face.width - s) // 2, (face.height - s) // 2,
                      (face.width + s) // 2, (face.height + s) // 2))


def process_pipe(saved):
    """Slice one generated pipe into a cap (lip) and a tileable body shaft."""
    p = find_raw(["pipe"])
    if not p:
        print("MISSING source for 'pipe' (cap+body) — keeping placeholder")
        return
    img = refine_and_trim(key(Image.open(p)))
    if img is None:
        print("  !! pipe empty after keying")
        return
    W, H = img.size
    cap = img.crop((0, 0, W, max(1, int(0.24 * H))))          # the lip
    body = img.crop((0, int(0.45 * H), W, int(0.60 * H)))     # a clean shaft slice
    saved.append(save(cap, "pipe-cap"))
    saved.append(save(body, "pipe-body"))


def process_grids(saved):
    for subs, cols, rows, names in GRIDS:
        p = find_raw(subs)
        if not p:
            print(f"MISSING source for {names[0]}.. ({'/'.join(subs)}) — keeping placeholder")
            continue
        print(f"[{os.path.basename(os.path.dirname(p)) or os.path.basename(p)}] {cols}x{rows}")
        im = Image.open(p).convert("RGB")
        W, H = im.size
        cw, ch = W // cols, H // rows
        for r in range(rows):
            for c in range(cols):
                idx = r * cols + c
                if idx >= len(names):
                    continue
                cell = im.crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch))
                n = process_single(cell, names[idx])
                if n:
                    saved.append(n)


def process_background(saved):
    p = find_raw(["background", "sky"])
    if not p:
        print("MISSING source for 'background' — keeping placeholder")
        return
    im = Image.open(p).convert("RGB")
    bw = 720
    im.resize((bw, round(im.height * bw / im.width)), Image.LANCZOS).save(
        os.path.join(OUT, "background.jpg"), quality=80, optimize=True)
    print("  -> background.jpg (compressed)")
    saved.append("background")


def contact_sheet(names):
    names = sorted(n for n in names if n != "background")
    if not names:
        return
    cell, cols, pad, label_h = 150, 4, 12, 18
    rows = (len(names) + cols - 1) // cols
    cw, chh = cell + pad, cell + label_h + pad
    sheet = Image.new("RGB", (cols * cw + pad, rows * chh + pad), (143, 214, 232))
    try:
        font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial.ttf", 13)
    except Exception:
        font = ImageFont.load_default()
    dr = ImageDraw.Draw(sheet)
    for i, n in enumerate(names):
        r, c = divmod(i, cols)
        x, y = pad + c * cw, pad + r * chh
        try:
            sp = Image.open(os.path.join(OUT, n + ".png")).convert("RGBA")
        except FileNotFoundError:
            continue
        sp.thumbnail((cell, cell), Image.LANCZOS)
        sheet.paste(sp, (x + (cell - sp.width) // 2, y + (cell - sp.height) // 2), sp)
        dr.text((x, y + cell + 2), n, fill=(40, 30, 18), font=font)
    out = os.path.join(ROOT, "docs", "asset_preview.png")
    sheet.save(out)
    print("contact sheet ->", out)


def run():
    os.makedirs(OUT, exist_ok=True)
    saved = []
    process_grids(saved)          # bird strip (3 frames) + medals (2x2)
    process_pipe(saved)           # pipe -> cap + body
    for nm, subs in [("ground", ["ground"]), ("logo", ["logo", "flappy_iftah", "title"]), ("coin", ["coin"])]:
        p = find_raw(subs)
        if p:
            n = process_single(Image.open(p), nm)
            if n:
                saved.append(n)
        else:
            print(f"MISSING source for '{nm}' — keeping placeholder")
    process_background(saved)

    # Composite Iftah's face onto every bird frame that got generated.
    face_src = None
    for ext in ("jpg", "jpeg", "png"):
        cand = os.path.join(RAW, f"iftah-face.{ext}")
        if os.path.exists(cand):
            face_src = cand
            break
    if face_src:
        face = square_face(face_src)
        for n in ("bird-up", "bird-mid", "bird-down"):
            bp = os.path.join(OUT, n + ".png")
            if os.path.exists(bp):
                composite_face(bp, face)
    else:
        print("note: assets/raw/iftah-face.{jpg,png} not found — bird keeps the cartoon face")

    return saved


if __name__ == "__main__":
    s = run()
    print(f"\nsaved {len(s)} sprites")
    contact_sheet(s)

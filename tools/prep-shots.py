#!/usr/bin/env python3
"""Crop and shrink source screenshots before Claude reads them.

    python3 tools/prep-shots.py 7575 7588
    python3 tools/prep-shots.py 7575 7588 --src "../1st batch" --out /tmp/shots

Why this exists
---------------
Reading an image costs Claude tokens roughly in proportion to its area. The raw
phone screenshots are 1170 x 2532, and on a typical Instagram carousel slide only
the middle ~45% is the poster — the rest is the iOS status bar, the account header,
the like/comment row and the next post bleeding in at the bottom. All of that is
paid for and none of it is content.

This script finds the poster automatically (the bright notebook-paper block between
the dark chrome), crops to it, and downscales to a width that is still comfortably
legible. In practice that is a 60-70% cut in image tokens per slide with no loss of
readable detail — the single largest saving available on this project.

Run it first, point Claude at the output folder, and never let it read the originals.
"""

import argparse
import os
import sys

try:
    from PIL import Image
except ImportError:
    sys.exit("Pillow is not installed.  pip3 install --break-system-packages pillow")

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_SRC = os.path.normpath(os.path.join(HERE, "..", "..", "1st batch"))
DEFAULT_OUT = os.path.normpath(os.path.join(HERE, "..", ".shots"))

# A row counts as "poster" if its mean brightness clears this. Notebook paper sits
# near 240; the Instagram chrome is near 0-30. The gap is wide, so this is safe.
BRIGHT = 140
MIN_BAND = 200      # ignore bright bands shorter than this many rows
MERGE_GAP = 150     # dark rules *inside* a poster are thin; the gap to the next
                    # post is hundreds of rows. Merge across anything shorter.
PAD = 12            # keep a few rows either side so nothing is clipped
TARGET_W = 1000     # output width; below ~850 the small print starts to go


def poster_box(im):
    """Return (top, bottom) of the tallest bright band, merging thin dark rules."""
    g = im.convert("L").resize((60, im.height))     # 60px wide is plenty for a row mean
    px = g.load()
    means = [sum(px[x, y] for x in range(60)) / 60.0 for y in range(g.height)]

    # 1. raw bright runs
    runs, start = [], None
    for y, m in enumerate(means + [0.0]):
        if m >= BRIGHT and start is None:
            start = y
        elif m < BRIGHT and start is not None:
            runs.append([start, y])
            start = None
    if not runs:
        return None

    # 2. merge runs separated by only a thin dark gap — a rule, a diagram, a
    #    dark-filled table header. A real boundary between two posts is far wider.
    merged = [runs[0]]
    for a, b in runs[1:]:
        if a - merged[-1][1] <= MERGE_GAP:
            merged[-1][1] = b
        else:
            merged.append([a, b])

    # 3. tallest merged band that clears the minimum
    best = max(merged, key=lambda r: r[1] - r[0])
    return tuple(best) if best[1] - best[0] >= MIN_BAND else None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("first", type=int, help="first IMG_ number, e.g. 7575")
    ap.add_argument("last", type=int, help="last IMG_ number, e.g. 7588")
    ap.add_argument("--src", default=DEFAULT_SRC)
    ap.add_argument("--out", default=DEFAULT_OUT)
    ap.add_argument("--width", type=int, default=TARGET_W)
    ap.add_argument("--no-crop", action="store_true", help="downscale only")
    args = ap.parse_args()

    os.makedirs(args.out, exist_ok=True)
    done = skipped = 0
    saved_px = total_px = 0

    for n in range(args.first, args.last + 1):
        path = None
        for ext in (".PNG", ".png", ".JPG", ".jpg", ".jpeg", ".HEIC"):
            p = os.path.join(args.src, f"IMG_{n}{ext}")
            if os.path.exists(p):
                path = p
                break
        if path is None:
            skipped += 1
            continue

        im = Image.open(path)
        before = im.width * im.height
        note = "full frame"

        if not args.no_crop:
            box = poster_box(im)
            if box:
                top = max(0, box[0] - PAD)
                bot = min(im.height, box[1] + PAD)
                im = im.crop((0, top, im.width, bot))
                note = f"rows {top}-{bot}"

        if im.width > args.width:
            im = im.resize(
                (args.width, round(im.height * args.width / im.width)),
                Image.LANCZOS,
            )

        after = im.width * im.height
        total_px += before
        saved_px += before - after

        dest = os.path.join(args.out, f"{n}.jpg")
        im.convert("RGB").save(dest, quality=80, optimize=True)
        print(f"  {n}  {note:>16s}  ->  {im.width}x{im.height}")
        done += 1

    if not done:
        sys.exit(f"\n  nothing found in {args.src}")

    pct = 100.0 * saved_px / total_px if total_px else 0
    print(f"\n  {done} prepared" + (f", {skipped} not found" if skipped else ""))
    print(f"  pixel area cut by {pct:.0f}% — roughly the same cut in image tokens")
    print(f"  output: {args.out}\n")
    print("  Point Claude at that folder. Do not let it read the originals.")


if __name__ == "__main__":
    main()

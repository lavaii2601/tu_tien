"""
Ma Tu paper-doll: cut the hand-painted parts sheet into a clean atlas for the game.

  python tools/paperdoll/build_ma_tu.py            (needs: pip install pillow numpy scipy)

Input : tools/paperdoll/ma-tu-parts.png   (the artist's sheet, any edits welcome)
Output: apps/client/src/art/assets/maTu-doll.png   packed, cleaned parts
        apps/client/src/art/assets/maTu-doll.json  { frames: {id: {x,y,w,h,sx,sy}}, palettes }

How parts are found: opaque cores (alpha > 245) are labelled as connected pieces and given to
the part whose rectangle (PARTS below, sheet coordinates) contains them; the soft edge pixels
then go to the nearest core. That separates parts that only touch through their fringe.
The red halo left by background removal is removed by snapping alpha and recolouring edge
pixels from the nearest opaque pixel.
Positions/scales on the body live in the client (art/maTuDoll.ts), not here.
"""
from __future__ import annotations

import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / 'tools/paperdoll/ma-tu-parts.png'
OUT_PNG = ROOT / 'apps/client/src/art/assets/maTu-doll.png'
OUT_JSON = ROOT / 'apps/client/src/art/assets/maTu-doll.json'

R = tuple[int, int, int, int]  # x0, y0, x1, y1 (sheet pixels)

PARTS: dict[str, R] = {
    'body.front': (15, 10, 125, 290), 'body.back': (125, 10, 240, 290),
    # hair: front view (with a blank face) / back view
    'hair.1.front': (244, 5, 376, 125), 'hair.1.back': (376, 5, 496, 125),
    'hair.2.front': (499, 5, 632, 152), 'hair.2.back': (632, 5, 745, 152),
    'hair.3.front': (755, 0, 890, 158), 'hair.3.back': (890, 0, 1025, 158),
    'hair.4.front': (796, 155, 906, 320), 'hair.4.back': (906, 158, 1025, 320),
    'hair.5.front': (1030, 0, 1192, 178), 'hair.5.back': (1192, 0, 1315, 178),
    'hair.6.front': (1018, 146, 1160, 318), 'hair.6.back': (1160, 146, 1300, 318),
    'hair.7.front': (250, 146, 394, 310), 'hair.7.back': (394, 146, 508, 310),
    'hair.8.front': (506, 155, 654, 310), 'hair.8.back': (654, 155, 795, 310),
    # ears (l = viewer's left)
    'ear.1.l': (1276, 305, 1332, 370), 'ear.1.r': (1350, 305, 1405, 370),
    'ear.2.l': (1276, 370, 1332, 432), 'ear.2.r': (1350, 370, 1405, 432),
}

# Eyes: 6 pairs, brows: 8 pairs (column 1/3 = viewer-left eye, 2/4 = right).
_EYE_ROWS = [(300, 352), (352, 397), (397, 440)]
_EYE_COLS = [(18, 98), (100, 183), (185, 268), (270, 356)]
for r, (y0, y1) in enumerate(_EYE_ROWS):
    for pair in range(2):
        n = r * 2 + pair + 1
        for side, c in (('l', pair * 2), ('r', pair * 2 + 1)):
            PARTS[f'eye.{n}.{side}'] = (_EYE_COLS[c][0], y0, _EYE_COLS[c][1], y1)
_BROW_ROWS = [(305, 331), (337, 370), (377, 401), (402, 426)]
_BROW_COLS = [(380, 455), (457, 535), (543, 614), (620, 692)]
for r, (y0, y1) in enumerate(_BROW_ROWS):
    for pair in range(2):
        n = r * 2 + pair + 1
        for side, c in (('l', pair * 2), ('r', pair * 2 + 1)):
            PARTS[f'brow.{n}.{side}'] = (_BROW_COLS[c][0], y0, _BROW_COLS[c][1], y1)
# Mouths: rows 2–3 of the mouth block.
for n, rect in enumerate([(718, 344, 772, 372), (788, 342, 834, 380), (860, 342, 908, 378), (928, 344, 982, 372),
                          (720, 384, 772, 424), (792, 392, 834, 426), (868, 388, 906, 428), (936, 388, 980, 422)], 1):
    PARTS[f'mouth.{n}'] = rect

# Outfits: 6 columns × (top, two sleeves, skirt, belt, two boots).
_COLS = [(4, 168), (168, 313), (313, 462), (462, 606), (606, 754), (754, 916)]
for n, (x0, x1) in enumerate(_COLS, 1):
    mid = (x0 + x1) // 2
    PARTS[f'top.{n}'] = (x0, 430, x1, 568)
    PARTS[f'sleeve.{n}.l'] = (x0, 562, mid, 656)
    PARTS[f'sleeve.{n}.r'] = (mid, 562, x1, 656)
    PARTS[f'skirt.{n}'] = (x0, 640, x1, 762)
    PARTS[f'belt.{n}'] = (x0, 758, x1, 878)
    PARTS[f'boot.{n}.l'] = (x0, 872, mid, 952)
    PARTS[f'boot.{n}.r'] = (mid, 872, x1, 952)

PARTS.update({
    'head.crown': (910, 432, 1068, 516), 'head.tiara': (1068, 444, 1182, 524),
    'orn.lily': (1192, 428, 1278, 545), 'orn.pin': (1278, 448, 1348, 540), 'orn.lily2': (1364, 438, 1440, 538),
    'back.scarf': (918, 522, 1062, 702), 'back.cape': (1052, 530, 1238, 686),
    'waist.gourd': (1238, 518, 1322, 725), 'waist.tassel': (1327, 525, 1380, 673), 'waist.tassel2': (1382, 544, 1430, 673),
    'waist.bag': (1252, 818, 1392, 946), 'wrist.bracelet': (982, 870, 1088, 961),
    'held.scroll': (922, 700, 1080, 888), 'held.fan': (1032, 690, 1172, 884), 'held.sword': (1128, 700, 1212, 958),
    'held.blade': (1205, 656, 1272, 962), 'held.talisman': (1260, 700, 1346, 810), 'held.lantern': (1346, 674, 1445, 888),
})

SKIN_SWATCHES = [(64 + 70 * i, 1004) for i in range(6)]
HAIR_SWATCHES = [(round(527.5 + 80.9 * i), 1004) for i in range(11)]

CORE_ALPHA = 245      # opaque cores used to find and separate parts
EDGE_ALPHA = 14       # faintest pixel that still belongs to a part
EDGE_REACH = 6        # max distance (px) of an edge pixel from its part's core
DROP_ALPHA = 40       # after cleanup: fainter than this → transparent (kills the red halo)
SOLID_ALPHA = 230     # after cleanup: at least this → fully opaque
FACE = ('eye', 'brow', 'mouth', 'ear')  # thin, faint strokes: cut by rectangle, not by opaque cores
RECT_CUT = FACE + ('orn', 'wrist')      # also cut by rectangle: ornaments with thin dangling tassels
KEEP_GAP = {'hair': 12, 'belt': 70, 'waist': 70, 'held': 60, 'head': 40}  # px a loose piece may sit from its part


def area(r: R) -> int:
    return (r[2] - r[0]) * (r[3] - r[1])


def inside(r: R, x: float, y: float) -> bool:
    return r[0] <= x < r[2] and r[1] <= y < r[3]


def main() -> None:
    img = np.array(Image.open(SRC).convert('RGBA'))
    alpha = img[..., 3].astype(np.int32)
    names = list(PARTS)
    rects = [PARTS[n] for n in names]

    # 1. opaque cores → parts (components spanning several rectangles are split per pixel)
    cores, n_cores = ndimage.label(alpha > CORE_ALPHA, structure=np.ones((3, 3)))
    owner = np.zeros(alpha.shape, np.int32)  # part index + 1
    for k, sl in enumerate(ndimage.find_objects(cores), 1):
        if sl is None:
            continue
        ys, xs = np.nonzero(cores[sl] == k)
        ys += sl[0].start
        xs += sl[1].start
        if len(xs) < 4:
            continue
        counts = []
        for i, r in enumerate(rects):
            m = (xs >= r[0]) & (xs < r[2]) & (ys >= r[1]) & (ys < r[3])
            if m.any():
                counts.append((i, int(m.sum())))
        if not counts:
            continue
        main_i = max(counts, key=lambda c: (c[1], -area(rects[c[0]])))[0]
        # Split only real merges (each side ≥ 25%), not a boot that pokes past its column middle.
        candidates = [i for i, c in counts if c >= 0.25 * len(xs)]
        if len(candidates) <= 1:
            owner[ys, xs] = main_i + 1
            continue
        for y, x in zip(ys, xs):  # spans parts: smallest candidate rectangle containing the pixel
            hit = [i for i in candidates if inside(rects[i], x, y)]
            owner[y, x] = (min(hit, key=lambda i: area(rects[i])) if hit else main_i) + 1

    # 2. stray fragments (ribbon tips, hair ends): keep them if close to their own part's body,
    #    otherwise give them to the nearest other part body (or drop them).
    mains = np.zeros_like(owner)
    frags: list[tuple[int, np.ndarray]] = []
    for i, name in enumerate(names):
        if name.split('.')[0] in RECT_CUT:
            continue
        lab, n = ndimage.label(owner == i + 1, structure=np.ones((3, 3)))
        if n == 0:
            continue
        sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
        big = int(np.argmax(sizes)) + 1
        mains[lab == big] = i + 1
        frags += [(i, lab == k) for k in range(1, n + 1) if k != big]
    near_d, (ny, nx) = ndimage.distance_transform_edt(mains == 0, return_indices=True)
    near_part = mains[ny, nx]
    for i, mask in frags:
        ys, xs = np.nonzero(mask)
        gap = KEEP_GAP.get(names[i].split('.')[0], 45)
        y0, y1 = max(0, ys.min() - gap - 1), ys.max() + gap + 2
        x0, x1 = max(0, xs.min() - gap - 1), xs.max() + gap + 2
        own = mains[y0:y1, x0:x1] == i + 1
        if own.any() and ndimage.distance_transform_edt(~own)[mask[y0:y1, x0:x1]].min() <= gap:
            continue  # a tassel or ribbon of this very part
        to = int(np.bincount(near_part[mask]).argmax())
        owner[mask] = to if (to != i + 1 and near_d[mask].min() <= 30) else 0

    # 3. thin/faint parts (face strokes) and dangling ornaments: take every visible pixel of their
    #    own rectangle that no other part owns. Face parts keep only the main stroke and what
    #    touches it (drops hair tips poking in from above); ornaments keep all their tassels.
    for i, name in enumerate(names):
        cat = name.split('.')[0]
        if cat not in RECT_CUT:
            continue
        x0, y0, x1, y1 = rects[i]
        box = (alpha[y0:y1, x0:x1] > 20) & ((owner[y0:y1, x0:x1] == 0) | (owner[y0:y1, x0:x1] == i + 1))
        lab, n = ndimage.label(box, structure=np.ones((3, 3)))
        if n == 0:
            continue
        if cat in FACE:
            sizes = ndimage.sum(box, lab, range(1, n + 1))
            main = lab == int(np.argmax(sizes)) + 1
            near = ndimage.distance_transform_edt(~main) <= 4
            keep = np.isin(lab, np.unique(lab[near & (lab > 0)]))
        else:  # ornaments: every tassel near the main piece; specks far away are neighbours' crumbs
            sizes = ndimage.sum(box, lab, range(1, n + 1))
            main = lab == int(np.argmax(sizes)) + 1
            near = ndimage.distance_transform_edt(~main) <= 70
            ok = [k for k in range(1, n + 1) if sizes[k - 1] >= 25 and near[lab == k].any()]
            keep = np.isin(lab, ok)
        view = owner[y0:y1, x0:x1]
        view[view == i + 1] = 0
        view[keep] = i + 1

    # 4. soft edges → nearest owned pixel
    dist, (iy, ix) = ndimage.distance_transform_edt(owner == 0, return_indices=True)
    nearest = owner[iy, ix]
    full_owner = np.where((alpha > EDGE_ALPHA) & (dist <= EDGE_REACH), nearest, 0)

    # 5. cut, clean, collect
    pieces: dict[str, tuple[np.ndarray, int, int]] = {}
    for i, name in enumerate(names):
        mask = full_owner == i + 1
        if not mask.any():
            print(f'!! {name}: empty')
            continue
        ys, xs = np.nonzero(mask)
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        crop = img[y0:y1, x0:x1].copy()
        m = mask[y0:y1, x0:x1]
        a = np.where(m, crop[..., 3].astype(np.int32), 0)
        a = np.where(a < DROP_ALPHA, 0, np.where(a >= SOLID_ALPHA, 255, a))
        solid = a == 255
        if solid.any() and (~solid).any():
            _, (sy, sx) = ndimage.distance_transform_edt(~solid, return_indices=True)
            edge = (a > 0) & ~solid
            crop[edge, :3] = crop[sy[edge], sx[edge], :3]  # edge takes the colour of the nearest opaque pixel
        crop[..., 3] = a.astype(np.uint8)
        crop[a == 0, :3] = 0
        pieces[name] = (crop, int(x0), int(y0))

    # 6. shelf-pack
    pad, width = 2, 2048
    order = sorted(pieces, key=lambda n: -pieces[n][0].shape[0])
    x = y = shelf = 0
    places: dict[str, tuple[int, int]] = {}
    for name in order:
        h, w = pieces[name][0].shape[:2]
        if x + w + pad > width:
            x, y, shelf = 0, y + shelf + pad, 0
        places[name] = (x, y)
        x += w + pad
        shelf = max(shelf, h)
    atlas = np.zeros((y + shelf, width, 4), np.uint8)
    frames = {}
    for name in names:
        if name not in pieces:
            continue
        crop, sx0, sy0 = pieces[name]
        px, py = places[name]
        h, w = crop.shape[:2]
        atlas[py:py + h, px:px + w] = crop
        frames[name] = {'x': px, 'y': py, 'w': w, 'h': h, 'sx': sx0, 'sy': sy0}

    def swatch(cx: int, cy: int) -> str:
        reg = img[cy - 8:cy + 9, cx - 8:cx + 9, :3].reshape(-1, 3)
        r, g, b = np.median(reg, axis=0).astype(int)
        return f'#{r:02x}{g:02x}{b:02x}'

    Image.fromarray(atlas).save(OUT_PNG, optimize=True)
    OUT_JSON.write_text(json.dumps({
        'source': 'tools/paperdoll/ma-tu-parts.png',
        'size': [width, atlas.shape[0]],
        'frames': frames,
        'palettes': {'skin': [swatch(*p) for p in SKIN_SWATCHES], 'hair': [swatch(*p) for p in HAIR_SWATCHES]},
    }, indent=1), encoding='utf-8')
    print(f'{len(frames)} parts -> {OUT_PNG.name} {width}x{atlas.shape[0]}, {OUT_JSON.name}')


if __name__ == '__main__':
    main()

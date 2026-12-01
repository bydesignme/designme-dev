# The reel's compositor: one 1920 x 1200 frame per plan entry. Every source (a tile's shot, the head, a blank shell) was rendered
# unmoved, at a fixed raster scale (its tier: 0.75, 1.5, 3.75 and deeper for the zoom-throughs, always at least twice what the
# frame shows), and is placed here by the camera at sub-pixel precision: each source's box in the frame is cut from it exactly
# (PIL resize with a fractional box, Lanczos), so a move is a true 60 fps move. Tiles keep their own rounded (squircle) corners
# from Chrome's own drawing of the corner, Blueprint tiles are square.
# usage: comp.py plan.json outdir [k n]
import sys, os, json, math
import numpy as np
from PIL import Image
plan = json.load(open(sys.argv[1])); out = sys.argv[2]
K, NW = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (0, 1)
W, H = 1920, 1200
G = plan['geo']; TW, TH = G['TW'], G['TH']
BG = tuple(G['bg']); SHELL = tuple(G['shell'])
CORNER16 = 255 - np.asarray(Image.open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[1])), 'corner16.png')).convert('L'), dtype=np.float32)
CS = 48   # the corner piece, in css px
_corner = {}
def corner(T):
    if T not in _corner:
        n = int(round(CS * T))
        im = Image.fromarray(CORNER16.astype(np.uint8)).resize((n, n), Image.BOX)
        a = np.asarray(im, dtype=np.float32) / 255
        _corner[T] = a
    return _corner[T]
def tile_mask(clip, T, rounded):
    cx, cy, cw, ch = clip
    w, h = int(round(cw * T)), int(round(ch * T))
    m = np.ones((h, w), np.float32)
    if rounded:
        c = corner(T); n = c.shape[0]
        for (ox, oy, fx, fy) in ((0, 0, False, False), (TW - CS, 0, True, False), (0, TH - CS, False, True), (TW - CS, TH - CS, True, True)):
            # the corner square in clip px
            x0 = int(round((ox - cx) * T)); y0 = int(round((oy - cy) * T))
            if x0 >= w or y0 >= h or x0 + n <= 0 or y0 + n <= 0: continue
            assert T <= 16, 'a corner at a deep tier'
            p = c[:, ::-1] if fx else c
            p = p[::-1, :] if fy else p
            sx0, sy0 = max(0, -x0), max(0, -y0); dx0, dy0 = max(0, x0), max(0, y0)
            ww = min(n - sx0, w - dx0); hh = min(n - sy0, h - dy0)
            m[dy0:dy0 + hh, dx0:dx0 + ww] = np.minimum(m[dy0:dy0 + hh, dx0:dx0 + ww], p[sy0:sy0 + hh, sx0:sx0 + ww])
    return m
def place(canvas, src, msk, clip, T, ox, oy, cam, alpha=1.0, edges=(True, True, True, True)):
    """src: float32 HxWx3 (0..255) of the clip at tier T; msk: float32 HxW (0..1); (ox, oy): the clip's origin in wall px."""
    cx, cy, s = cam
    cw, ch = clip[2], clip[3]
    X0 = (ox - cx) * s + W / 2; Y0 = (oy - cy) * s + H / 2; X1 = X0 + cw * s; Y1 = Y0 + ch * s
    ix0, iy0, ix1, iy1 = max(0, math.floor(X0)), max(0, math.floor(Y0)), min(W, math.ceil(X1)), min(H, math.ceil(Y1))
    if ix1 <= ix0 or iy1 <= iy0: return
    r = T / s
    P = int(math.ceil(4 * r)) + 2
    # pad: the source's own edge colour, the mask with nothing past the tile's edges (edges: l, t, r, b are the tile's edges)
    src = np.pad(src, ((P, P), (P, P), (0, 0)), mode='edge')
    mp = np.pad(msk, ((P, P), (P, P)), mode='edge')
    l, t, rr, b = edges
    if l: mp[:, :P] = 0
    if rr: mp[:, -P:] = 0
    if t: mp[:P, :] = 0
    if b: mp[-P:, :] = 0
    box = ((ix0 - X0) * r + P, (iy0 - Y0) * r + P, (ix1 - X0) * r + P, (iy1 - Y0) * r + P)
    size = (ix1 - ix0, iy1 - iy0)
    rgb = np.stack([np.asarray(Image.fromarray(src[:, :, k]).resize(size, Image.LANCZOS, box=box), dtype=np.float32) for k in range(3)], -1)
    a = np.asarray(Image.fromarray(mp).resize(size, Image.LANCZOS, box=box), dtype=np.float32)
    a = np.clip(a, 0, 1)[:, :, None] * alpha
    reg = canvas[iy0:iy1, ix0:ix1]
    canvas[iy0:iy1, ix0:ix1] = reg + (np.clip(rgb, 0, 255) - reg) * a
_img = {}
def load(p):
    # (a small cache: frozen tiles reuse their landing shot every frame)
    if p not in _img:
        if len(_img) > 48: _img.clear()
        _img[p] = np.asarray(Image.open(p).convert('RGB'))
    return _img[p].astype(np.float32)
def edges_of(clip):
    cx, cy, cw, ch = clip
    return (cx <= 0, cy <= 0, cx + cw >= TW, cy + ch >= TH)
def render_layer(L):
    cam = L['cam']
    canvas = np.empty((H, W, 3), np.float32); canvas[:] = BG
    hd = L.get('head')
    if hd:
        img = load(hd['shot'])
        place(canvas, img, np.ones(img.shape[:2], np.float32), hd['clip'], hd['T'], G['headX'] + hd['clip'][0], G['headY'] + hd['clip'][1], cam, 1.0, (False, False, False, False))
    for tl in L['tiles']:
        tx, ty = tl['x'], tl['y'] + tl.get('dy', 0)
        rounded = tl['round']
        if tl.get('shell', 0) > 0:
            T = .75; clip = [0, 0, TW, TH]
            sh = np.empty((int(TH * T), int(TW * T), 3), np.float32); sh[:] = SHELL
            place(canvas, sh, tile_mask(clip, T, tl.get('shellRound', rounded)), clip, T, tl['x'], tl['y'], cam, tl['shell'], (True, True, True, True))
        if not tl.get('src'): continue
        S = tl['src']
        clip, T = S['clip'], S['T']
        img = load(S['shot']); m = tile_mask(clip, T, S['round'])
        if S.get('wipe'):
            # the style wipe: the new look shows left of a feathered edge (at, in tile px; feather in tile px)
            W2 = S['wipe']; img2 = load(W2['shot']); m2 = tile_mask(clip, T, W2['round'])
            xs = clip[0] + (np.arange(img.shape[1]) + .5) / T
            w = np.clip((W2['at'] + W2['feather'] / 2 - xs) / W2['feather'], 0, 1).astype(np.float32)
            img = img + (img2 - img) * w[None, :, None]; m = m + (m2 - m) * w[None, :]
        place(canvas, img, m, clip, T, tx + clip[0], ty + clip[1], cam, tl.get('alpha', 1.0), edges_of(clip))
    return canvas
def frame(f):
    F = plan['frames'][f]
    acc = None
    for L in F['layers']:
        c = render_layer(L)
        acc = c * L['w'] if acc is None else acc + c * L['w']
    Image.fromarray(np.clip(acc + .5, 0, 255).astype(np.uint8)).save(os.path.join(out, 'f_%05d.png' % f), compress_level=1)
if __name__ == '__main__':
    os.makedirs(out, exist_ok=True)
    only = os.environ.get('ONLY')
    ids = [int(x) for x in only.split(',')] if only else range(len(plan['frames']))
    for f in ids:
        if f % NW != K: continue
        if os.environ.get('SKIP') and os.path.exists(os.path.join(out, 'f_%05d.png' % f)): continue
        frame(f)
        if f % 60 == K: print('comp', f, flush=True)

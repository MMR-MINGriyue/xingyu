# -*- coding: utf-8 -*-
"""用 Pillow 生成星谕 PWA 图标（深蓝底 + 银色八芒星），与 icon.svg 视觉一致。"""
import math, os
from PIL import Image, ImageDraw, ImageFont

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'icons')
os.makedirs(OUT, exist_ok=True)

BG = (11, 23, 48)        # #0B1730
LAYER = (26, 46, 88)     # #1A2E58
SILVER = (220, 230, 245) # #DCE6F5
MUTED = (159, 178, 208)  # #9FB2D0


def make(size):
    S = size
    # 径向渐变底
    img = Image.new('RGB', (S, S), BG)
    px = img.load()
    cx = cy = S * 0.5
    maxr = S * 0.72
    for y in range(S):
        for x in range(S):
            d = math.hypot(x - cx, y - cy) / maxr
            t = max(0.0, 1.0 - d)
            px[x, y] = tuple(int(BG[i] * (1 - t * .55) + LAYER[i] * t * .55) for i in range(3))
    d = ImageDraw.Draw(img)

    # 星点
    pts = [(0.19, 0.21, 3), (0.29, 0.14, 2), (0.80, 0.19, 3), (0.88, 0.31, 2),
           (0.14, 0.43, 2), (0.86, 0.65, 2), (0.21, 0.78, 2.5), (0.77, 0.86, 2)]
    for fx, fy, r in pts:
        x, y, rr = fx * S, fy * S, r * S / 512
        d.ellipse([x - rr, y - rr, x + rr, y + rr], fill=MUTED)

    # 八芒星：外圆 + 4 条直径（横/竖/两斜）
    c = (S * .5, S * .49)
    R = S * .258
    w = max(2, int(S * .0137))
    d.ellipse([c[0] - R, c[1] - R, c[0] + R, c[1] + R], outline=SILVER, width=w)
    for ang in (0, 90, 45, 135):
        a = math.radians(ang)
        dx, dy = math.cos(a) * R, math.sin(a) * R
        d.line([c[0] - dx, c[1] - dy, c[0] + dx, c[1] + dy], fill=SILVER, width=w)

    # 中心实心 + 内挖
    cr = S * .09
    d.ellipse([c[0] - cr, c[1] - cr, c[0] + cr, c[1] + cr], fill=SILVER)
    ir = S * .05
    d.ellipse([c[0] - ir, c[1] - ir, c[0] + ir, c[1] + ir], fill=BG)

    # 底部「星谕」文字（尽力用系统中文字体）
    txt = '星谕'
    fs = int(S * .09)
    font = None
    for cand in ['C:/Windows/Fonts/simsun.ttc', 'C:/Windows/Fonts/msyh.ttc',
                 'C:/Windows/Fonts/simhei.ttf']:
        if os.path.exists(cand):
            try:
                font = ImageFont.truetype(cand, fs)
                break
            except Exception:
                pass
    if font:
        bb = d.textbbox((0, 0), txt, font=font)
        tw = bb[2] - bb[0]
        d.text(((S - tw) / 2, S * .85), txt, font=font, fill=SILVER)
    return img


for sz in (192, 512):
    im = make(sz)
    p = os.path.join(OUT, f'icon-{sz}.png')
    im.save(p, 'PNG', optimize=True)
    print('WROTE', p, os.path.getsize(p), 'bytes')

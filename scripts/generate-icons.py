#!/usr/bin/env python3
"""Generate SafeRoute Karachi PWA icons (Onyx + Crimson shield)."""
import os
from PIL import Image, ImageDraw

OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'icons')
os.makedirs(OUT, exist_ok=True)

ONYX = (17, 17, 17)
CRIMSON = (220, 38, 38)
BRIGHT = (255, 107, 107)
WHITE = (255, 255, 255)


def draw_icon(size, maskable=False):
    img = Image.new('RGB', (size, size), ONYX)
    d = ImageDraw.Draw(img)
    pad = size * (0.20 if maskable else 0.10)
    # Rounded-square crimson tile
    d.rounded_rectangle([pad, pad, size - pad, size - pad], radius=size * 0.22, fill=CRIMSON)
    # Shield outline (white) centred
    cx, cy = size / 2, size / 2
    w, h = size * 0.34, size * 0.42
    shield = [
        (cx - w / 2, cy - h / 2),
        (cx + w / 2, cy - h / 2),
        (cx + w / 2, cy + h * 0.08),
        (cx, cy + h / 2),
        (cx - w / 2, cy + h * 0.08),
    ]
    d.polygon(shield, fill=WHITE)
    inner = [(x + (cx - x) * 0.22, y + (cy - y) * 0.18) for x, y in shield]
    d.polygon(inner, fill=CRIMSON)
    # Route path through shield
    lw = max(4, int(size * 0.045))
    d.line([(cx - w * 0.22, cy + h * 0.20), (cx - w * 0.05, cy - h * 0.02),
            (cx + w * 0.10, cy + h * 0.08), (cx + w * 0.24, cy - h * 0.22)],
           fill=WHITE, width=lw, joint='curve')
    r = size * 0.035
    d.ellipse([cx - w * 0.22 - r, cy + h * 0.20 - r, cx - w * 0.22 + r, cy + h * 0.20 + r], fill=BRIGHT)
    d.ellipse([cx + w * 0.24 - r, cy - h * 0.22 - r, cx + w * 0.24 + r, cy - h * 0.22 + r], fill=WHITE)
    return img


for name, size, maskable in [
    ('icon-192.png', 192, False),
    ('icon-512.png', 512, False),
    ('icon-maskable-512.png', 512, True),
    ('apple-touch-icon.png', 180, False),
    ('favicon.png', 64, False),
]:
    draw_icon(size, maskable).save(os.path.join(OUT, name))
    print('wrote', name)

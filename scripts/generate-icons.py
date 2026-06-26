#!/usr/bin/env python3
"""Chrome toolbar icons: trim padding, transparent bg, fill the tile like other extensions."""

from __future__ import annotations

import sys
from pathlib import Path

from PIL import Image

ICON_SIZES = (16, 32, 48, 128)
FILL_DEFAULT = 0.94
# Toolbar slots are tiny — isometric cube needs extra fill vs flat shield icons.
FILL_BY_SIZE = {16: 1.0, 32: 0.98, 48: 0.96, 128: 0.94}
BG_THRESHOLD = 40


def load_rgba_trimmed(path: Path) -> Image.Image:
    img = Image.open(path).convert('RGBA')
    pixels = img.load()
    width, height = img.size
    for y in range(height):
        for x in range(width):
            r, g, b, a = pixels[x, y]
            if r < BG_THRESHOLD and g < BG_THRESHOLD and b < BG_THRESHOLD:
                pixels[x, y] = (0, 0, 0, 0)
    bbox = img.getbbox()
    return img.crop(bbox) if bbox else img


def render_icon(content: Image.Image, size: int) -> Image.Image:
    fill = FILL_BY_SIZE.get(size, FILL_DEFAULT)
    canvas = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    cw, ch = content.size
    target = int(size * fill)
    scale = min(target / cw, target / ch)
    nw = max(1, int(cw * scale))
    nh = max(1, int(ch * scale))
    resized = content.resize((nw, nh), Image.Resampling.LANCZOS)
    ox = (size - nw) // 2
    oy = (size - nh) // 2
    canvas.paste(resized, (ox, oy), resized)
    return canvas


def main() -> None:
    if len(sys.argv) != 3:
        print('usage: generate-icons.py <source.png> <out-dir>', file=sys.stderr)
        sys.exit(1)

    src = Path(sys.argv[1])
    out_dir = Path(sys.argv[2])
    out_dir.mkdir(parents=True, exist_ok=True)

    trimmed = load_rgba_trimmed(src)
    for size in ICON_SIZES:
        render_icon(trimmed, size).save(out_dir / f'icon-{size}.png', optimize=True)

    Image.open(src).save(out_dir / 'platarium-wallet-logo.png')


if __name__ == '__main__':
    main()

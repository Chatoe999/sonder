#!/usr/bin/env python3
"""Generate the Sonder social preview (1200x630).

Requires Pillow. Fraunces is fetched on first run into tools/_fonts/; DejaVu Sans
Mono is expected from the system. Rerun this script after changing the copy.

    python3 tools/make-og.py
"""

import urllib.request
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "og.png"
FONT_DIR = ROOT / "tools" / "_fonts"

FRAUNCES_URL = (
    "https://github.com/google/fonts/raw/main/ofl/fraunces/"
    "Fraunces%5BSOFT%2CWONK%2Copsz%2Cwght%5D.ttf"
)
FRAUNCES_ITALIC_URL = (
    "https://github.com/google/fonts/raw/main/ofl/fraunces/"
    "Fraunces-Italic%5BSOFT%2CWONK%2Copsz%2Cwght%5D.ttf"
)

PAPER = (245, 240, 230)
PAPER_HI = (253, 250, 243)
INK = (25, 21, 18)
INK_SOFT = (62, 55, 46)
MUTED = (110, 100, 86)
FAINT = (149, 138, 121)
RULE = (216, 207, 189)
ACCENT = (191, 67, 28)

SERIF = FONT_DIR / "Fraunces.ttf"
SERIF_ITALIC = FONT_DIR / "Fraunces-Italic.ttf"
MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"


def ensure_fonts() -> None:
    FONT_DIR.mkdir(parents=True, exist_ok=True)
    for path, url in ((SERIF, FRAUNCES_URL), (SERIF_ITALIC, FRAUNCES_ITALIC_URL)):
        if path.exists():
            continue
        print(f"downloading {path.name}…")
        urllib.request.urlretrieve(url, path)


def mono(size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(MONO, size)

W, H = 1200, 630


def serif(size: int, weight: int = 560, soft: int = 30):
    font = ImageFont.truetype(SERIF, size)
    font.set_variation_by_axes([100, weight, soft, 1])
    return font


def italic(size: int, weight: int = 520):
    font = ImageFont.truetype(SERIF_ITALIC, size)
    font.set_variation_by_axes([100, weight, 40, 1])
    return font


def tracked(draw: ImageDraw.ImageDraw, xy, text: str, font, fill, tracking: int = 0):
    """Draw text with manual letter-spacing (Pillow has none)."""
    x, y = xy
    for char in text:
        draw.text((x, y), char, font=font, fill=fill)
        x += draw.textlength(char, font=font) + tracking


def note_card() -> Image.Image:
    """A small paper note, drawn at 2x then rotated and downsampled."""
    scale = 2
    card = Image.new("RGBA", (300 * scale, 390 * scale), PAPER_HI + (255,))
    d = ImageDraw.Draw(card)

    m = 26 * scale
    d.rectangle([0, 0, card.width - 1, card.height - 1], outline=RULE, width=scale)

    tracked(d, (m, m), "FEB 14 · 09:41", mono(9 * scale), ACCENT, tracking=2)

    d.text((m, 56 * scale), "On", font=serif(36 * scale), fill=INK)
    d.text((m, 96 * scale), "attention", font=italic(36 * scale), fill=INK)

    d.line([(m, 160 * scale), (card.width - m, 160 * scale)], fill=RULE, width=1 * scale)

    body = serif(15 * scale, weight=440)
    lines = [
        "The best ideas arrive as",
        "fragments. A line at a red",
        "light. A link you almost",
        "didn’t save.",
    ]
    y = 182 * scale
    for line in lines:
        d.text((m, y), line, font=body, fill=INK_SOFT)
        y += 25 * scale

    tags = ["#attention", "#work"]
    x = m
    for tag in tags:
        tw = d.textlength(tag, font=mono(8 * scale))
        d.rounded_rectangle(
            [x, 330 * scale, x + tw + 14 * scale, 350 * scale],
            radius=6 * scale,
            outline=RULE,
            width=scale,
        )
        d.text((x + 7 * scale, 334 * scale), tag, font=mono(8 * scale), fill=MUTED)
        x += tw + 24 * scale

    card = card.rotate(-4, expand=True, resample=Image.BICUBIC)
    return card.resize((card.width // scale, card.height // scale), Image.LANCZOS)


def build() -> Image.Image:
    canvas = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(canvas)

    # masthead
    d.text((72, 44), "Sonder", font=serif(40, weight=600), fill=INK)
    d.text((72 + d.textlength("Sonder", font=serif(40, weight=600)), 34), "®", font=mono(16), fill=ACCENT)

    tracked(d, (72, 112), "ISSUE 04 — ON ATTENTION", mono(11), FAINT, tracking=2)

    # headline
    d.text((72, 168), "Keep the", font=serif(92), fill=INK)
    d.text((72, 258), "thought.", font=italic(96), fill=ACCENT)
    d.text((72, 356), "Lose the mess.", font=serif(76, weight=520), fill=INK)

    # rule + subcopy
    d.line([(72, 470), (660, 470)], fill=RULE, width=2)
    d.text(
        (72, 494),
        "A notebook for people who think in fragments.",
        font=serif(21, weight=430),
        fill=INK_SOFT,
    )
    tracked(d, (72, 566), "SONDER.APP", mono(12), MUTED, tracking=3)

    # note card
    card = note_card()
    shadow = Image.new("RGBA", (card.width + 80, card.height + 80), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    sd.rounded_rectangle([40, 46, card.width + 40, card.height + 42], radius=3, fill=(25, 21, 18, 60))
    shadow = shadow.filter(ImageFilter.GaussianBlur(18))
    canvas.paste(shadow, (812, 232), shadow)
    canvas.paste(card, (830, 214), card)

    # accent dot
    d.ellipse([1088, 566, 1106, 584], fill=ACCENT)
    d.ellipse([1124, 566, 1132, 574], fill=RULE)

    return canvas


if __name__ == "__main__":
    ensure_fonts()
    OUT.parent.mkdir(parents=True, exist_ok=True)
    build().save(OUT, optimize=True)
    print(f"wrote {OUT} ({OUT.stat().st_size // 1024} KB)")

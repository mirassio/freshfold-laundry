"""Prints size-adjusted fallback @font-face rules so text wraps the same before and after Fira loads.

Why: with font-display: swap the page first paints in a system font. Fallbacks differ a lot in width
(DejaVu Sans on Linux is ~15% wider than Fira Sans, and far wider than Fira Sans Condensed), so the
late swap re-wrapped text and shifted the page (CLS up to 0.35). Each fallback below is scaled with
size-adjust to Fira's average advance width over the site's real Russian, Kazakh and English text,
and given Fira's vertical metrics. All chosen fallbacks contain the Kazakh letters.

Usage (needs: pip install fonttools):
    python scripts/fallback_metrics.py <fonts dir>
<fonts dir> holds the Fira TTFs (see subset_fonts.py) plus the fallback fonts:
segoeui.ttf, seguisb.ttf, segoeuib.ttf (C:/Windows/Fonts), Roboto-VF.ttf (google/fonts ofl/roboto),
DejaVuSans.ttf, DejaVuSans-Bold.ttf, DejaVuSansCondensed-Bold.ttf (dejavu-fonts release 2.37).
Paste the output into site/css/styles.css, then run npm run build.
"""
import json
import re
import sys
from collections import Counter
from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = Path(__file__).resolve().parent.parent

# Fira face -> fallbacks: (css family suffix, local() names, file, variable-font weight or None)
PLAN = {
    ("Fira Sans", 400, "FiraSans-Regular.ttf"): [
        ("Segoe", ["Segoe UI"], "segoeui.ttf", None),
        ("Roboto", ["Roboto", "Roboto Regular", "Roboto-Regular"], "Roboto-VF.ttf", 400),
        ("DejaVu", ["DejaVu Sans", "DejaVuSans"], "DejaVuSans.ttf", None),
    ],
    ("Fira Sans", 600, "FiraSans-SemiBold.ttf"): [
        ("Segoe", ["Segoe UI Semibold", "SegoeUI-Semibold"], "seguisb.ttf", None),
        ("Roboto", ["Roboto Medium", "Roboto-Medium"], "Roboto-VF.ttf", 500),
        ("DejaVu", ["DejaVu Sans Bold", "DejaVuSans-Bold"], "DejaVuSans-Bold.ttf", None),
    ],
    ("Fira Sans Condensed", 600, "FiraSansCondensed-SemiBold.ttf"): [
        ("Segoe", ["Segoe UI Semibold", "SegoeUI-Semibold"], "seguisb.ttf", None),
        ("Roboto", ["Roboto Medium", "Roboto-Medium"], "Roboto-VF.ttf", 500),
        ("DejaVu", ["DejaVu Sans Condensed Bold", "DejaVuSansCondensed-Bold"], "DejaVuSansCondensed-Bold.ttf", None),
    ],
    ("Fira Sans Condensed", 700, "FiraSansCondensed-Bold.ttf"): [
        ("Segoe", ["Segoe UI Bold", "SegoeUI-Bold"], "segoeuib.ttf", None),
        ("Roboto", ["Roboto Bold", "Roboto-Bold"], "Roboto-VF.ttf", 700),
        ("DejaVu", ["DejaVu Sans Condensed Bold", "DejaVuSansCondensed-Bold"], "DejaVuSansCondensed-Bold.ttf", None),
    ],
}


def sample_text() -> Counter:
    text = ""
    for lang in ("ru", "kk", "en"):
        text += " ".join(json.loads((ROOT / "src/i18n" / f"{lang}.json").read_text(encoding="utf-8")).values())
    text = re.sub(r"<[^>]+>|&\w+;", " ", text)
    return Counter(text)


def load(path: Path, wght):
    font = TTFont(str(path))
    if wght is not None and "fvar" in font:
        font = instancer.instantiateVariableFont(font, {"wght": wght, "wdth": 100})
    return font


def avg_width(font, chars: Counter) -> float:
    cmap, hmtx, upm = font.getBestCmap(), font["hmtx"], font["head"].unitsPerEm
    total = count = 0
    for ch, n in chars.items():
        g = cmap.get(ord(ch))
        if g is None:
            continue
        total += hmtx[g][0] / upm * n
        count += n
    return total / count


def main(fonts: Path) -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    chars = sample_text()
    for (family, weight, fira_file), fallbacks in PLAN.items():
        fira = load(fonts / fira_file, None)
        upm, hhea = fira["head"].unitsPerEm, fira["hhea"]
        fira_w = avg_width(fira, chars)
        for suffix, names, file, wght in fallbacks:
            fb = load(fonts / file, wght)
            adj = fira_w / avg_width(fb, chars)
            asc = hhea.ascent / upm / adj * 100
            desc = -hhea.descent / upm / adj * 100
            gap = hhea.lineGap / upm / adj * 100
            src = ", ".join(f'local("{n}")' for n in names)
            print(f'@font-face {{ font-family: "{family} {suffix}"; font-weight: {weight}; src: {src}; '
                  f"size-adjust: {adj * 100:.1f}%; ascent-override: {asc:.1f}%; descent-override: {desc:.1f}%; "
                  f"line-gap-override: {gap:.1f}%; }}")


if __name__ == "__main__":
    main(Path(sys.argv[1]))

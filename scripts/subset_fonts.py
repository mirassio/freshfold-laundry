"""Builds the self-hosted web fonts: one WOFF2 per weight with Latin + all Cyrillic.

Why one file and not separate latin / cyrillic / cyrillic-ext files: browsers do not
apply kerning or shaping across font files, and the Kazakh letters (ә ғ қ ң ө ұ ү һ)
live in cyrillic-ext while the rest of the alphabet is in cyrillic. Split files made
Kazakh words look unevenly spaced.

Usage (needs: pip install fonttools brotli):
    python scripts/subset_fonts.py <dir with Fira TTFs> site/fonts
Source TTFs: https://github.com/google/fonts/tree/main/ofl/firasans and .../firasanscondensed
"""
import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

FONTS = {
    "FiraSans-Regular.ttf": "fira-sans-400.woff2",
    "FiraSans-SemiBold.ttf": "fira-sans-600.woff2",
    "FiraSansCondensed-SemiBold.ttf": "fira-sans-condensed-600.woff2",
    "FiraSansCondensed-Bold.ttf": "fira-sans-condensed-700.woff2",
}

# Basic Latin + Latin-1, Cyrillic + Cyrillic Supplement, general punctuation,
# currency signs (incl. tenge U+20B8), numero sign, arrows/math used in the UI.
UNICODES = (
    "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,"
    "U+0400-052F,U+2000-206F,U+20A0-20C0,U+2116,U+2122,U+2190-2193,U+2212,U+2215,U+FEFF,U+FFFD"
)
KAZAKH = "ӘәҒғҚқҢңӨөҰұҮүҺһІі"


def main(src: Path, out: Path) -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    out.mkdir(parents=True, exist_ok=True)
    for ttf, woff2 in FONTS.items():
        options = subset.Options()
        options.flavor = "woff2"
        options.layout_features = ["*"]      # keep kerning, ligatures, locl, etc.
        options.name_IDs = ["*"]
        options.notdef_outline = True
        font = subset.load_font(str(src / ttf), options)
        subsetter = subset.Subsetter(options)
        subsetter.populate(unicodes=subset.parse_unicodes(UNICODES))
        subsetter.subset(font)
        subset.save_font(font, str(out / woff2), options)

        cmap = TTFont(str(out / woff2)).getBestCmap()
        missing = [ch for ch in KAZAKH + "₸№" if ord(ch) not in cmap]
        status = ("missing " + ", ".join(f"U+{ord(c):04X}" for c in missing)) if missing else "all Kazakh letters present"
        print(f"{woff2}: {(out / woff2).stat().st_size // 1024} KB, {status}")
        if [ch for ch in KAZAKH if ord(ch) not in cmap]:
            sys.exit(f"{woff2} lacks Kazakh glyphs")


if __name__ == "__main__":
    main(Path(sys.argv[1]), Path(sys.argv[2]))

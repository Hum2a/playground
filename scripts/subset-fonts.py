#!/usr/bin/env python3
"""Regenerate the subset webfonts in src/assets/fonts/.

Why: the full @fontsource-variable latin files (Archivo 88 KiB,
Inter Tight 44 KiB, JetBrains Mono 40 KiB) were all preloaded and
sat on the mobile critical path, pushing simulated-mobile LCP to
~3.5-3.9s (issue #40). The app only uses a narrow slice of each
family, so we instance + subset them:

  Archivo        wght 700, wdth 125 (shell wordmark, .display,
                 specimen titles — the only Archivo the archive
                 chrome uses)
  Archivo        wght 800, wdth 125 + wght 700-800, wdth 100
                 (Persona headings; declared in persona.css so
                 they only download on /persona)
  Inter Tight    wght 400-800 (body text through Persona display)
  JetBrains Mono wght 400-700 (mono labels, code)

Glyph coverage: Latin + Latin Extended-A/B, general punctuation,
currency, letterlike symbols, arrows, math operators and dingbats.
Anything outside that (e.g. CJK in specimen titles) already fell
back to system fonts with the latin-only Fontsource files.

Requires: python3 -m pip install fonttools brotli
Run from the repo root after `npm install`:
  python3 scripts/subset-fonts.py
The outputs are committed; CI does not run this script.
"""

import os
import shutil
import sys

try:
    from fontTools import subset
    from fontTools.ttLib import TTFont
    from fontTools.varLib.instancer import instantiateVariableFont
except ImportError:
    sys.exit("fontTools missing: python3 -m pip install fonttools brotli")

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "src", "assets", "fonts")

UNICODES = (
    "U+0000-00FF,U+0100-024F,U+2000-206F,U+2070-209F,U+20A0-20BF,"
    "U+2100-214F,U+2190-21FF,U+2200-22FF,U+2600-27BF,U+FEFF,U+FFFD"
)

JOBS = [
    # (source package file, output name, axis limits)
    (
        "@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2",
        "archivo-expanded-700.woff2",
        {"wght": 700, "wdth": 125},
    ),
    (
        "@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2",
        "archivo-expanded-800.woff2",
        {"wght": 800, "wdth": 125},
    ),
    (
        "@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2",
        "archivo-normal-700-800.woff2",
        {"wght": (700, 800), "wdth": 100},
    ),
    (
        "@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2",
        "inter-tight-400-800.woff2",
        {"wght": (400, 800)},
    ),
    (
        "@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2",
        "jetbrains-mono-400-700.woff2",
        {"wght": (400, 700)},
    ),
]

LICENSES = [
    ("@fontsource-variable/archivo/LICENSE", "LICENSE-archivo.txt"),
    ("@fontsource-variable/inter-tight/LICENSE", "LICENSE-inter-tight.txt"),
    ("@fontsource-variable/jetbrains-mono/LICENSE", "LICENSE-jetbrains-mono.txt"),
]


def main() -> None:
    os.makedirs(OUT, exist_ok=True)
    for source, output, axes in JOBS:
        src = os.path.join(ROOT, "node_modules", source)
        font = TTFont(src)
        options = subset.Options(
            flavor="woff2",
            layout_features=["kern", "liga", "tnum", "onum"],
            name_IDs=["*"],
            notdef_outline=True,
        )
        subsetter = subset.Subsetter(options)
        subsetter.populate(unicodes=subset.parse_unicodes(UNICODES))
        subsetter.subset(font)
        instantiateVariableFont(font, axes, inplace=True)
        font.flavor = "woff2"
        dst = os.path.join(OUT, output)
        font.save(dst)
        print(f"{output}: {os.path.getsize(dst) / 1024:.1f} KiB")
    for source, output in LICENSES:
        shutil.copyfile(
            os.path.join(ROOT, "node_modules", source), os.path.join(OUT, output)
        )
        print(f"{output}: copied")


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""
Build the self-hosted font subsets in public/fonts/ from Fontsource packages.

Run once after `npm install`, and again only if the approved weights or the
unicode ranges change:

    python3 scripts/build-fonts.py

Requires: pip install fonttools brotli

Weights, per docs/design-system.md §3:
  - Tiro Bangla: 400 normal + 400 italic (Latin only — Bengali is never italicised)
  - Hind Siliguri: 400 + 600
Each family ships separate Bengali and Latin files with `unicode-range` so an
English page never downloads Bengali glyphs it does not show, and vice versa.
The Bengali files cover the whole Bengali block, so new Bengali copy never
falls through to a missing glyph.
"""
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "node_modules", "@fontsource")
OUT = os.path.join(ROOT, "public", "fonts")

BENGALI = "U+0951-0952,U+0964-0965,U+0980-09FE,U+200C-200D,U+20B9,U+25CC,U+A8F1,U+09E6-09EF"
LATIN = (
    "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,"
    "U+2000-200B,U+200E-206F,U+20AC,U+2122,U+2212,U+2215,U+FEFF,U+FFFD"
)

JOBS = [
    # package, source file, output file, unicode range
    ("hind-siliguri", "hind-siliguri-bengali-400-normal.woff2", "hind-siliguri-bengali-400.woff2", BENGALI),
    ("hind-siliguri", "hind-siliguri-bengali-600-normal.woff2", "hind-siliguri-bengali-600.woff2", BENGALI),
    ("hind-siliguri", "hind-siliguri-latin-400-normal.woff2", "hind-siliguri-latin-400.woff2", LATIN),
    ("hind-siliguri", "hind-siliguri-latin-600-normal.woff2", "hind-siliguri-latin-600.woff2", LATIN),
    ("tiro-bangla", "tiro-bangla-bengali-400-normal.woff2", "tiro-bangla-bengali-400.woff2", BENGALI),
    ("tiro-bangla", "tiro-bangla-latin-400-normal.woff2", "tiro-bangla-latin-400.woff2", LATIN),
    ("tiro-bangla", "tiro-bangla-latin-400-italic.woff2", "tiro-bangla-latin-400-italic.woff2", LATIN),
]


def main():
    os.makedirs(OUT, exist_ok=True)
    for package, source_name, out_name, unicodes in JOBS:
        source = os.path.join(SRC, package, "files", source_name)
        target = os.path.join(OUT, out_name)
        if not os.path.exists(source):
            sys.exit(f"missing font source: {source} — run npm install first")
        subprocess.run(
            [
                sys.executable, "-m", "fontTools.subset", source,
                f"--unicodes={unicodes}",
                "--layout-features=*",
                "--flavor=woff2",
                "--no-hinting",
                f"--output-file={target}",
            ],
            check=True,
        )
        print(f"{out_name}: {os.path.getsize(target) / 1024:.1f} KB")
    # Licences (SIL OFL 1.1) travel with the font files.
    for package, licence_name in [("hind-siliguri", "LICENSE-hind-siliguri.txt"), ("tiro-bangla", "LICENSE-tiro-bangla.txt")]:
        src = os.path.join(SRC, package, "LICENSE")
        if os.path.exists(src):
            with open(src, "rb") as fh:
                data = fh.read()
            with open(os.path.join(OUT, licence_name), "wb") as fh:
                fh.write(data)


if __name__ == "__main__":
    main()

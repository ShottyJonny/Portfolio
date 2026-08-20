"""Convert dropped PNG/JPG exports into the .webp files the markup references.

Drop a high-res capture into public/assets/** using the filename listed in that
folder's SHOTS.md, then run `npm run shots`.

The markup is the manifest: this only builds a .webp that some file under src/
actually references, so an unused export in public/ is never silently turned
into another shipped file. To add a new shot, reference the .webp in a
component first, then drop the source next to it.

Widths come from how each asset is displayed, not from the source. A phone-frame
screen renders at 272 CSS px (.device--phone is min(290px, 78%) less 9px of
padding), so 816 is 3x with nothing to spare.

Requires Pillow (pip install Pillow).
"""

import re
import sys
from pathlib import Path

try:
    from PIL import Image
except ImportError:
    sys.exit("Pillow is required: pip install Pillow")

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
PUBLIC = ROOT / "public"

# (path fragment, max width, quality, keep alpha) — first match wins.
RULES = [
    ("/screens/", 816, 82, False),   # phone + browser device frames
    ("cloudmark-", 240, 90, True),   # nav/footer/contact marks, <=40px
    ("/photography/", 800, 82, False),  # thumbnails + hover preview, <=400px
]
DEFAULT_RULE = (1600, 82, False)

WEBP_REF = re.compile(r"/assets/[A-Za-z0-9._/-]+\.webp")
SOURCE_SUFFIXES = (".png", ".jpg", ".jpeg")


def referenced_webps():
    """Every /assets/**.webp path mentioned anywhere under src/."""
    found = set()
    for f in SRC.rglob("*"):
        if f.is_file() and f.suffix in (".astro", ".ts", ".tsx", ".js", ".css", ".md"):
            found.update(WEBP_REF.findall(f.read_text(encoding="utf-8", errors="ignore")))
    return sorted(found)


def rule_for(ref):
    for fragment, width, quality, alpha in RULES:
        if fragment in ref:
            return width, quality, alpha
    return DEFAULT_RULE


def main():
    refs = referenced_webps()
    if not refs:
        sys.exit("No .webp references found under src/ — nothing to build.")

    total_before = total_after = 0
    built = missing = 0

    for ref in refs:
        dst = PUBLIC / ref.lstrip("/")
        src = next((c for s in SOURCE_SUFFIXES if (c := dst.with_suffix(s)).exists()), None)

        if src is None:
            if not dst.exists():
                print(f"MISSING  {ref} — no source export found; drop one next to it")
                missing += 1
            continue

        # Skip when the .webp is already newer than the export it came from.
        if dst.exists() and dst.stat().st_mtime >= src.stat().st_mtime:
            continue

        width, quality, alpha = rule_for(ref)
        with Image.open(src) as im:
            w = min(width, im.width)  # never upscale a source
            h = round(im.height * w / im.width)
            out = im.convert("RGBA" if alpha else "RGB").resize((w, h), Image.LANCZOS)
            out.save(dst, "WEBP", quality=quality, method=6)

        before, after = src.stat().st_size, dst.stat().st_size
        total_before += before
        total_after += after
        built += 1
        print(
            f"{src.relative_to(ROOT)}  {before/1048576:.2f} MB\n"
            f"  -> {dst.name}  {after/1024:.1f} KB  {w}x{h}  "
            f"({100 * (1 - after / before):.1f}% smaller)"
        )

    if built:
        print(
            f"\n{built} file(s): {total_before/1048576:.2f} MB -> "
            f"{total_after/1024:.1f} KB ({100 * (1 - total_after / total_before):.1f}% smaller)"
        )
    else:
        print(f"{len(refs)} referenced .webp, all up to date.")

    if missing:
        sys.exit(f"{missing} referenced .webp have no source export.")


if __name__ == "__main__":
    main()

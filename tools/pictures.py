"""Makes small pictures for both sites out of tools/raw:  python tools/pictures.py   Needs Pillow."""
from pathlib import Path

from PIL import Image

here = Path(__file__).resolve().parents[1]
for file in sorted((here / "tools/raw").glob("*.png")):
    for site in (here, here.parent / "Karna-Guide"):
        if (site / "pictures").is_dir():
            Image.open(file).convert("RGB").save(site / "pictures" / f"{file.stem}.webp", quality=82, method=6)

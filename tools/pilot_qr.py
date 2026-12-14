"""Rebuild the pilot's offline QR images with qrcode==8.2."""

import re
from pathlib import Path

import qrcode


ROOT = Path(__file__).resolve().parents[1]
CONTENT = (ROOT / "TeachAI" / "content.js").read_text(encoding="utf-8")
BASE = re.search(r"publicUrl:'([^']+)'", CONTENT).group(1)
TASKS = re.findall(r"id:'([^']+)'[^}]+task:'[ABCZ]'", CONTENT)
OUT = ROOT / "assets" / "pilot"


def write_qr(scene, suffix, dest=None):
    code = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M)
    code.add_data(f"{BASE}#diak{suffix}")
    matrix = code.get_matrix()
    size = len(matrix)
    marks = "".join(
        f"M{x} {y}h1v1h-1z"
        for y, row in enumerate(matrix)
        for x, dark in enumerate(row)
        if dark
    )
    (dest or OUT / f"qr-{scene}.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" '
        f'shape-rendering="crispEdges"><rect width="{size}" height="{size}" fill="#fff"/>'
        f'<path d="{marks}" fill="#141b17"/></svg>\n',
        encoding="utf-8",
        newline="\n",
    )


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    write_qr("vision", "", OUT.parent / "qr-vision.svg")
    write_qr("indulas", "/indulas")
    for task in TASKS:
        write_qr(task, f"/{task}")

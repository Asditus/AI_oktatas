"""Rebuild the lesson QR with qrcode==8.2."""

from pathlib import Path

import qrcode


ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://asditus.github.io/AI_oktatas/d/'


def write_qr():
    code = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M)
    code.add_data(BASE)
    matrix = code.get_matrix()
    size = len(matrix)
    marks = "".join(
        f"M{x} {y}h1v1h-1z"
        for y, row in enumerate(matrix)
        for x, dark in enumerate(row)
        if dark
    )
    (ROOT / "assets/qr-vision.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" '
        f'shape-rendering="crispEdges"><rect width="{size}" height="{size}" fill="#fff"/>'
        f'<path d="{marks}" fill="#141b17"/></svg>\n',
        encoding="utf-8",
        newline="\n",
    )


if __name__ == "__main__":
    write_qr()

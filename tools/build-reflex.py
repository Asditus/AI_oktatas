"""Extract only head, shoulder girdle and one arm from the pinned CC0 mesh. No runtime download."""
import base64
import hashlib
import json
from pathlib import Path
import struct
import sys

SOURCE = "https://raw.githubusercontent.com/makehumancommunity/makehuman/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data/3dobjs/base.obj"
SHA256 = "8e761e6624b8f54536409135d1636da63b32486a90d4897f84e121d144f6fb4c"
OUT = Path(__file__).resolve().parents[1] / "TeachAI" / "assets" / "reflex-mesh.js"


def encode(numbers, code):
    return base64.b64encode(struct.pack(f"<{len(numbers)}{code}", *numbers)).decode("ascii")


def extract(raw):
    if hashlib.sha256(raw).hexdigest() != SHA256:
        raise ValueError(f"Expected {SHA256} from {SOURCE}")
    vertices = [None]
    lookup, positions, indices = {}, [], []
    group = None
    for line in raw.decode("utf8").splitlines():
        p = line.split()
        if not p:
            continue
        if p[0] == "v":
            vertices.append(tuple(map(float, p[1:4])))
        if p[0] == "g":
            group = p[1]
        if p[0] != "f" or group != "body":
            continue
        face = [int(x.split("/")[0]) for x in p[1:]]
        # Flatten the lower edge of the teaching bust at the collarbone.
        if not any(y > 4.77 or (x > 1.53 and y > 1.08) for x, y, _ in (vertices[i] for i in face)):
            continue
        for i in face:
            if i not in lookup:
                x, y, z = vertices[i]
                if x < 1.53:
                    y = max(y, 4.77)
                lookup[i] = len(lookup)
                positions.extend(round(v * 3000) for v in (x, y, z))
        for j in range(1, len(face) - 1):
            indices.extend(lookup[i] for i in (face[0], face[j], face[j+1]))
    assert len(lookup) < 65536
    return {"positions": encode(positions, "h"), "indices": encode(indices, "H")}


if __name__ == "__main__":
    data = extract(Path(sys.argv[1]).read_bytes())
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(f"// MakeHuman CC0, see docs/sources.md and tools/build-reflex.py\n"
                   f"const ReflexMesh = {json.dumps(data, separators=(',', ':'))};\n",
                   encoding="utf8", newline="\n")

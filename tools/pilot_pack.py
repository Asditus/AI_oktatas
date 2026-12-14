"""Build a reproducible classroom ZIP from a reviewed allowlist and browser evidence."""

import argparse
import hashlib
from html import escape
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
VERSION = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))["version"]
MANIFEST = json.loads((ROOT / "tools/release.json").read_text(encoding="utf-8"))
SHOTS = {
    "vision-kep": "Képpontok",
    "vision-agy": "Az agy kapcsolatai",
    "vision-sejt": "Akciós potenciál",
    "vision-suly": "A zaj kiszűrése",
    "vision-el": "Élkeresés",
    "vision-halok": "Két érzékelő együtt",
    "vision-tanitas": "A hiba csökkentése",
    "vision-iras": "A kettes felismerése",
    "vision-qwen": "A Qwen 24 blokkja",
    "indulas": "Indulás és csatlakozás",
    "robot": "Két érzékelő a gyártósoron",
    "reflex": "A reflexív",
    "reflex-blokkolt": "A mozgatóág megszakítása",
    "idegsejt": "Öt szinaptikus hatás",
    "idegsejt-jel": "Gátlással együtt is elérhető a küszöb",
    "neuron": "Az ötágú neuron",
    "neuron-kapu": "Két bemenet és egy küszöb",
    "valogato": "Két téves döntés a hatból",
    "valogato-ket-szabaly": "Két hibátlan szabály",
    "valogato-proba-1366": "Új minta a szalagon",
    "tanulas": "Az első tanítási példa",
    "tanulas-kesz": "Rögzített paraméterek",
    "halozat": "Négy pont és egyetlen határ",
    "halozat-kapuk": "Két küszöbös kapu",
    "zaro": "Zárópróba",
}


def launcher():
    images = "".join(
        f'<figure><a href="kepek/{name}.png"><img loading="lazy" src="kepek/{name}.png" '
        f'alt="{escape(label)}"></a><figcaption>{i:02} · {escape(label)}</figcaption></figure>\n'
        for i, (name, label) in enumerate(SHOTS.items(), start=1)
    )
    return f"""<!doctype html>
<html lang="hu"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>TeachAI · Helyi tantermi csomag</title><link rel="icon" href="TeachAI/mark.svg">
<style>
body{{margin:3rem auto;max-width:72rem;padding:0 5%;font:17px/1.5 "Segoe UI",sans-serif;background:#f6f5ee;color:#17302a}}
h1,h2{{font:normal clamp(1.7rem,5vw,3.8rem)/1.08 Georgia,serif;letter-spacing:-.04em;margin:.4em 0;max-width:22ch}}
h2{{font-size:2rem;margin-top:1.75em}}p{{max-width:68ch}}
nav,main{{display:flex;flex-wrap:wrap;gap:12px;margin:1.4rem 0}}
a{{color:#12543e}}nav a{{padding:.72rem 1rem;background:white;border:1px solid #b1c6b7;border-radius:6px;text-decoration:none}}
nav a:first-child{{background:#15523c;color:white}}a:focus-visible{{outline:3px solid #a85808}}
figure{{margin:0 0 1.4rem;flex:1 1 27rem}}img{{width:100%;border-radius:8px}}
</style>
<b>TeachAI · {VERSION} · Helyi példány</b>
<h1>Hogyan olvas a gép?</h1>
<p>Az órához a teljes kicsomagolt mappát tartsd együtt. A tanári nézet internet nélkül is működik.
A QR-kódok a nyilvános oldalra vezetnek. Hálózat nélkül a helyi diákoldalt használjátok a kicsomagolt mappából.</p>
<nav><a href="TeachAI/index.html#ora/kep">Tanóra indítása</a><a href="docs/tananyag/oramenet.md">Óramenet</a>
<a href="docs/tananyag/oravezeto.pdf">Nyomtatható PDF</a><a href="TeachAI/index.html#diak">Diákfeladatok</a>
<a href="LearnAI/index.html">LearnAI képeskönyv</a><a href="TeachAI/pilot.html#ora/indulas">Korábbi gyümölcsválogató</a></nav>
<h2>Tartalék képek</h2><p>Az első kilenc kép a kézírásórához, a többi a gyümölcsválogatóhoz tartozik. Kattints a kívánt képre. Nagyítva is megnyitható, ha az élő modell nem működik.</p>
<main>{images}</main>
<a href="docs/sources.md">Források és licencek</a></html>
""".encode("utf-8")


def build(archive, shots):
    files = {"START.html": launcher()}
    for name in MANIFEST["site"] + MANIFEST["offline"]:
        path = (ROOT / name).resolve(strict=True)
        if path.relative_to(ROOT).as_posix() != name or name in files:
            raise ValueError(f"Unexpected path {name}")
        files[name] = path.read_bytes()
    for name in SHOTS:
        data = (shots / f"{name}.png").read_bytes()
        if not data.startswith(b"\x89PNG\r\n\x1a\n"):
            raise ValueError(f"Invalid screenshot {name}")
        files[f"kepek/{name}.png"] = data

    archive.parent.mkdir(parents=True, exist_ok=True)
    temporary = archive.with_suffix(".partial")
    with ZipFile(temporary, "w") as bundle:
        for name, data in sorted(files.items()):
            entry = ZipInfo(name, (1980, 1, 1, 0, 0, 0))
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            bundle.writestr(entry, data, ZIP_DEFLATED, compresslevel=9)
    with ZipFile(temporary) as bundle:
        if bundle.namelist() != sorted(files) or any(bundle.read(k) != v for k, v in files.items()):
            raise ValueError("ZIP verification failed")
    temporary.replace(archive)
    print(f"{archive.name} · {len(files)} files · SHA-256 {hashlib.sha256(archive.read_bytes()).hexdigest()}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, default=ROOT / f".work/TeachAI-{VERSION}-offline.zip")
    parser.add_argument("--shots", type=Path, default=ROOT / ".work/pilot-shots")
    args = parser.parse_args()
    build(args.out, args.shots)

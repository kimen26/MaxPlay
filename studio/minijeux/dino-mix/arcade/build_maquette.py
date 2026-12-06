"""Construit une maquette arcade autonome à partir du moteur Dinomino déjà construit.

Le moteur (KIT + fonctions de dessin) est repris de dino-mix-demo.html, entre « var KIT = » et
« function fit( » exclus : la maquette garde un seul moteur, celui du jeu, sans copie à la main.

Les repères /*INCLUDE:fichier.js*/ sont remplacés par ce fichier du dossier arcade (code partagé entre maquettes).
Les repères /*IMG:chemin.webp*/ (dans un fichier inclus ou la page) deviennent l'image en data URI : la maquette
reste un seul fichier qu'on ouvre sur le téléphone.

Usage : python arcade/build_maquette.py arcade/choix.html  -> arcade/choix-demo.html
Prérequis : python build.py (dino-mix-demo.html à jour).
"""
import base64
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
DEMO = HERE.parent / "dino-mix-demo.html"
START, STOP, MARK = "var KIT = ", "function fit(", "/*ENGINE*/"


def engine(demo: str) -> str:
    i = demo.find(START)
    j = demo.find(STOP, i)
    if i < 0 or j < 0:
        raise SystemExit(f"moteur introuvable dans {DEMO} (repères {START!r} / {STOP!r})")
    k = demo.find("\n}", j)            # fin de function fit(...) : la maquette l'utilise aussi
    return demo[i:k + 2]


def include(path: Path) -> str:
    if not path.is_file():
        raise SystemExit(f"fichier inclus introuvable : {path}")
    return path.read_text(encoding="utf-8")


def image(path: Path) -> str:
    if not path.is_file():
        raise SystemExit(f"image introuvable : {path}")
    mime = {".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg"}.get(path.suffix.lower())
    if not mime:
        raise SystemExit(f"format d'image non pris : {path}")
    return f"data:{mime};base64," + base64.b64encode(path.read_bytes()).decode("ascii")


def main():
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    src = Path(sys.argv[1]).resolve()
    page = src.read_text(encoding="utf-8")
    if MARK not in page:
        raise SystemExit(f"repère {MARK} absent de {src}")
    page = re.sub(r"/\*INCLUDE:([\w.-]+)\*/", lambda m: include(src.parent / m.group(1)), page)
    page = re.sub(r"/\*IMG:([\w./-]+)\*/", lambda m: image(src.parent / m.group(1)), page)
    out = src.with_name(src.stem + "-demo.html")
    out.write_text(page.replace(MARK, engine(DEMO.read_text(encoding="utf-8"))), encoding="utf-8")
    print(f"OK {out} ({out.stat().st_size // 1024} Ko)")


if __name__ == "__main__":
    main()

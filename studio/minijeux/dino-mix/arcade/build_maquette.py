"""Construit une maquette arcade autonome à partir du moteur Dinomino déjà construit.

Le moteur (KIT + fonctions de dessin) est repris de dino-mix-demo.html, entre « var KIT = » et
« function fit( » exclus : la maquette garde un seul moteur, celui du jeu, sans copie à la main.

Les repères /*INCLUDE:fichier.js*/ sont remplacés par ce fichier du dossier arcade (code partagé entre maquettes).
Les repères /*IMG:chemin.webp*/ (dans un fichier inclus ou la page) deviennent l'image en data URI : la maquette
reste un seul fichier qu'on ouvre sur le téléphone.

Usage : python arcade/build_maquette.py arcade/choix.html  -> arcade/choix-demo.html
        python arcade/build_maquette.py arcade/choix.html --site ../../../site/dinomino/index.html
        (--site : page DÉPLOYÉE dans le site ; les liens __LIEN_*__ visent les pages du site et la flèche
         d'accueil apparaît. Sans --site : liens entre les maquettes -demo, pas de flèche d'accueil.)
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


LIENS_MAQUETTE = {"__LIEN_PONT__": "pont-demo.html", "__LIEN_TROUPE__": "choix-demo.html", "__LIEN_ACCUEIL__": ""}
LIENS_SITE = {"__LIEN_PONT__": "pont.html", "__LIEN_TROUPE__": "index.html", "__LIEN_ACCUEIL__": "../index.html"}


def main():
    args = sys.argv[1:]
    site_out = None
    if len(args) == 3 and args[1] == "--site":
        site_out = (Path.cwd() / args[2]).resolve()
        args = args[:1]
    if len(args) != 1:
        raise SystemExit(__doc__)
    src = Path(args[0]).resolve()
    page = src.read_text(encoding="utf-8")
    if MARK not in page:
        raise SystemExit(f"repère {MARK} absent de {src}")
    page = re.sub(r"/\*INCLUDE:([\w.-]+)\*/", lambda m: include(src.parent / m.group(1)), page)
    page = re.sub(r"/\*IMG:([\w./-]+)\*/", lambda m: image(src.parent / m.group(1)), page)
    for repere, lien in (LIENS_SITE if site_out else LIENS_MAQUETTE).items():
        page = page.replace(repere, lien)
    out = site_out or src.with_name(src.stem + "-demo.html")
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(page.replace(MARK, engine(DEMO.read_text(encoding="utf-8"))), encoding="utf-8")
    print(f"OK {out} ({out.stat().st_size // 1024} Ko)")


if __name__ == "__main__":
    main()

"""Réduit les pochettes validées pour le site : studio/chansons/pochettes/<slug>.png -> site/img/chansons/<slug>.webp.

Usage : python studio/chansons/scripts/publier-pochettes.py
Les essais (nom commençant par _) sont ignorés.
"""
from pathlib import Path
from PIL import Image

RACINE = Path(__file__).resolve().parents[3]
COTE_PX = 640
QUALITE = 82

sortie = RACINE / "site/img/chansons"
sortie.mkdir(parents=True, exist_ok=True)
for source in sorted((RACINE / "studio/chansons/pochettes").glob("[!_]*.png")):
    cible = sortie / f"{source.stem}.webp"
    with Image.open(source) as image:
        image.convert("RGB").resize((COTE_PX, COTE_PX), Image.LANCZOS).save(cible, quality=QUALITE, method=6)
    print(f"{cible.name} : {cible.stat().st_size // 1024} Ko")

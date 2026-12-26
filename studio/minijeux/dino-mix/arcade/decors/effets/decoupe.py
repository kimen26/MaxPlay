"""Planches ChatGPT (6 cases de 512 px, 3 x 2) -> planches du jeu : chaque case recalée sur le même point d'ancrage.

ANCRES : pied du dessin mesuré dans chaque case (px, sur 512) ; il est ramené en (256, 480) pour que l'effet ne saute pas
d'une image à l'autre. Usage : python decoupe.py  -> explosion.webp, eruption.webp, fumee.webp (cases de 320 px).
"""
from pathlib import Path
from PIL import Image

HERE, CASE, SORTIE, PIED, VOILE = Path(__file__).resolve().parent, 512, 320, (256, 480), 14
ANCRES = {
    "explosion": [(263, 448), (249, 448), (253, 448), (263, 427), (246, 424), (249, 426)],
    "eruption": [(263, 470), (249, 472), (241, 472), (246, 470), (241, 470), (234, 465)],
    "fumee": [(265, 487), (256, 487), (249, 487), (263, 489), (256, 489), (249, 486)],
}

for nom, ancres in ANCRES.items():
    src = Image.open(HERE / f"source-{nom}.webp").convert("RGBA")
    src.putalpha(src.getchannel("A").point(lambda a: 0 if a < VOILE else a))   # voile presque invisible du fond
    out = Image.new("RGBA", (SORTIE * 3, SORTIE * 2))
    for i, (ax, ay) in enumerate(ancres):
        x, y = i % 3 * CASE, i // 3 * CASE
        case = Image.new("RGBA", (CASE, CASE))
        case.paste(src.crop((x, y, x + CASE, y + CASE)), (PIED[0] - ax, PIED[1] - ay))
        out.paste(case.resize((SORTIE, SORTIE), Image.LANCZOS), (i % 3 * SORTIE, i // 3 * SORTIE))
    out.save(HERE / f"{nom}.webp", quality=86, method=6)
    print(nom, (HERE / f"{nom}.webp").stat().st_size // 1024, "Ko")

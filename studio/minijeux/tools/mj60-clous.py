"""mj-60 v2 : pions en forme de clou (dino en relief sur la tete), indices noir/blanc, trous, couvercle, bois.

Entrees : studio/minijeux/docs/jeux/sources-mj-60/planche-{pions-clous,indices,trous,emplacement-cache}.png, bois-v1.png
Sorties : <dossier --out> (obligatoire, pas de sortie par defaut dans site/)
  pion-{rouge,jaune,bleu,vert,rose}.webp 256x256, centre de la tete en (128,120)
  indice-noir.webp, indice-blanc.webp   96x96, centre de la tete en (48,45)
  trou-grand.webp 128x128, trou-petit.webp 64x64, cache.webp 256x256, bois.webp 512x512
Lancer : python -I studio/minijeux/tools/mj60-clous.py --out <dossier> [--contour]
Reutilise les fonctions de mj60-decoupe.py (composantes, silhouette_propre, avec_contour, couvercle dore).
"""
import importlib.util
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageOps

if "--out" not in sys.argv:
    raise SystemExit("--out <dossier> obligatoire (aucune ecriture directe dans site/)")
_spec = importlib.util.spec_from_file_location("decoupe", Path(__file__).with_name("mj60-decoupe.py"))
dec = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(dec)

SRC, OUT = dec.SRC, dec.OUT
CASE = 256
TETE_CY = 120                 # ordonnee du centre de la tete dans le pion 256
BOIS_NOIR, BOIS_CLAIR = (52, 22, 14), (132, 60, 36)     # acajou brun-rouge sombre du plateau
CONTOUR_FIN = (214, 214, 214)  # liseré clair du pion noir
RELIEF = "--relief" in sys.argv or True


def decouper(img, mini):
    comps = dec.composantes(img.getchannel("A"), mini)
    return [(sum(p % img.width for p in c) / len(c), sum(p // img.width for p in c) / len(c), c) for c in comps]


def pion_dans_case(net, taille, cy, marge):
    """Place un pion decoupe dans une case carree : centre de la tete (0,5 x largeur sous le haut) en (taille/2, cy)."""
    bb = net.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
    net = net.crop(bb)
    w, h = net.size
    tete = 0.5 * w
    s = min((taille - 2 * marge) / w, (taille - 2 * marge) / h, (taille - marge - cy) / (h - tete), (cy - marge) / tete)
    petit = net.resize((round(w * s), round(h * s)), Image.LANCZOS)
    toile = Image.new("RGBA", (taille, taille), (0, 0, 0, 0))
    toile.alpha_composite(petit, (round(taille / 2 - petit.width / 2), round(cy - tete * s)))
    return toile


MARRON_NOIR, MARRON_MILIEU, MARRON_BLANC = (86, 52, 30), (192, 128, 78), (248, 190, 128)   # chocolat au lait / caramel


def eclaircir_marron(toile):
    """Reteinte le pion marron en chocolat au lait : on garde le relief (luminance), contraste >= 3:1 contre le bois."""
    gris = ImageOps.autocontrast(toile.convert("L"), cutoff=1)
    teint = ImageOps.colorize(gris, MARRON_NOIR, MARRON_BLANC, mid=MARRON_MILIEU).convert("RGBA")
    teint.putalpha(toile.getchannel("A"))
    return teint


def pions(extra=False):
    """extra=False : planche des 5 premiers pions ; extra=True : planche des 3 pions du niveau 3 (rangee unique)."""
    img = Image.open(SRC / ("planche-pions-clous-2.png" if extra else "planche-pions-clous.png")).convert("RGBA")
    items = decouper(img, 20000)
    assert len(items) == (3 if extra else 5), len(items)
    if extra:
        ordre, noms = sorted(items, key=lambda i: i[0]), ["orange", "marron", "violet"]
    else:
        haut = sorted([i for i in items if i[1] < 650], key=lambda i: i[0])
        bas = sorted([i for i in items if i[1] >= 650], key=lambda i: i[0])
        ordre, noms = haut + bas, ["rouge", "jaune", "bleu", "vert", "rose"]
    res = {}
    for (cx, cy, pts), nom in zip(ordre, noms):
        net = dec.silhouette_propre(img, pts)
        rgb = net.convert("RGB").filter(ImageFilter.UnsharpMask(radius=7, percent=170, threshold=1))  # renforce le relief du dino
        rgb = ImageEnhance.Contrast(rgb).enhance(1.12)
        net = Image.merge("RGBA", (*rgb.split(), net.getchannel("A")))
        toile = pion_dans_case(net, CASE, TETE_CY, 6)
        if nom == "marron":
            toile = eclaircir_marron(toile)
        res[nom] = dec.avec_contour(toile) if dec.CONTOUR else toile
    return res


def indices():
    img = Image.open(SRC / "planche-indices.png").convert("RGBA")
    items = sorted(decouper(img, 20000), key=lambda i: i[0])
    assert len(items) == 2
    res = {}
    for (cx, cy, pts), nom in zip(items, ["noir", "blanc"]):
        net = dec.silhouette_propre(img, pts)
        toile = pion_dans_case(net, 96, 45, 3)
        a = toile.getchannel("A")
        for _ in range(2):
            a = a.filter(ImageFilter.MaxFilter(3))
        liseré = Image.new("RGBA", toile.size, (CONTOUR_FIN if nom == "noir" else (60, 40, 28)) + (255,))
        liseré.putalpha(a.filter(ImageFilter.GaussianBlur(0.5)))
        res[nom] = Image.alpha_composite(liseré, toile)
    return res


def trou(centre, rayon, sortie):
    img = Image.open(SRC / "planche-trous.png").convert("RGBA")
    d = dec.circulaire(img, centre[0], centre[1], rayon)
    rgb = ImageEnhance.Brightness(d.convert("RGB")).enhance(0.78)   # se fond dans l'acajou sombre du plateau
    d = Image.merge("RGBA", (*rgb.split(), d.getchannel("A")))
    return d.resize((sortie, sortie), Image.LANCZOS)


def cache():
    img = Image.open(SRC / "planche-emplacement-cache.png").convert("RGBA")
    droite = dec.point_interrogation_dore(img, 945, 625).crop((627, 0, 1254, 1254))
    pts = max(dec.composantes(droite.getchannel("A"), 20000), key=len)
    net = dec.silhouette_propre(droite, pts)
    net = net.crop(net.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox())
    net = dec.noyer_sauf_laiton(net)
    w = 236
    petit = net.resize((w, round(net.height * w / net.width)), Image.LANCZOS)
    toile = Image.new("RGBA", (CASE, CASE), (0, 0, 0, 0))
    toile.alpha_composite(petit, ((CASE - w) // 2, TETE_CY - petit.height // 2))
    return toile


def bois():
    img = Image.open(SRC / "bois-v1.png").convert("L").resize((512, 512), Image.LANCZOS)
    gris = ImageOps.autocontrast(img, cutoff=1)
    return ImageOps.colorize(gris, BOIS_NOIR, BOIS_CLAIR)


def sauver(img, nom, q):
    chemin = OUT / f"{nom}.webp"
    img.save(chemin, "WEBP", quality=q, method=6)
    print(f"{nom}.webp {chemin.stat().st_size / 1024:.1f} Ko")


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    if "--extra-seulement" in sys.argv:   # ecrit uniquement orange, marron, violet
        for nom, im in pions(True).items():
            sauver(im, f"pion-{nom}", 84)
        raise SystemExit(0)
    for nom, im in {**pions(), **pions(True)}.items():
        sauver(im, f"pion-{nom}", 84)
    for nom, im in indices().items():
        sauver(im, f"indice-{nom}", 84)
    sauver(trou((303, 619), 190, 128), "trou-grand", 84)
    sauver(trou((939, 619), 86, 64), "trou-petit", 84)
    sauver(cache(), "cache", 84)
    sauver(bois(), "bois", 62)

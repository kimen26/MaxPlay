"""mj-60 : decoupe des planches ChatGPT en pieces webp 256x256 (PIL seul, sans numpy).

Entrees : studio/minijeux/docs/jeux/sources-mj-60/*.png
Sorties : site/img/mj-60/{dino-*.webp, trou.webp, cache.webp, bois.webp, coffret.webp}
Lancer : python -I studio/minijeux/tools/mj60-decoupe.py
"""
from pathlib import Path
import colorsys
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parents[3]
SRC = ROOT / "studio/minijeux/docs/jeux/sources-mj-60"
OUT = ROOT / "site/img/mj-60"
if "--out" in sys.argv:   # sortie alternative (essais de teinte sans toucher au site)
    OUT = Path(sys.argv[sys.argv.index("--out") + 1])

CASE = 256            # cote d'une piece
FOOT = 246            # ligne de pied commune des dinos (bas du socle)
PLEIN = 240           # plus grande dimension de chaque dino dans sa case
MARGE = 8             # marge minimale au bord de la case
BOIS_SOMBRE = (78, 54, 34)    # brun chaud lumineux, entre acajou et noyer, sans dominante rouge
BOIS_CLAIR = (150, 108, 70)
CACHE_SOMBRE = (40, 27, 18)   # couvercle brun fonce : le ? dore ressort (>= 4.5:1)
CACHE_CLAIR = (96, 67, 44)
OR_POINT = (255, 214, 92)     # point d'interrogation dore
OR_CONTOUR = (52, 32, 16)
CONTOUR = "--contour" in sys.argv   # variante : fin contour creme autour des dinos
CONTOUR_PX = 3
CONTOUR_COULEUR = (244, 235, 221)
BORD_CLAIR = (214, 178, 134)  # bord du trou, lumiere en haut a gauche
ALPHA_SEUIL = 128
HALO = 3              # px gardes autour de la silhouette (anti-aliasing)

# ordre de la planche dinos par position du centre de la silhouette
LARGEURS = {}
DINO_NOMS = {"trex": "rouge", "trice": "jaune", "diplo": "bleu", "stego": "vert", "para": "rose"}


def composantes(alpha: Image.Image, mini_pixels: int):
    """Composantes connexes (8-voisins) de alpha > seuil, par parcours en pile."""
    w, h = alpha.size
    data = alpha.point(lambda v: 255 if v > ALPHA_SEUIL else 0).tobytes()
    vu = bytearray(w * h)
    comps = []
    for start in range(w * h):
        if data[start] == 0 or vu[start]:
            continue
        pile, pts = [start], []
        vu[start] = 1
        while pile:
            p = pile.pop()
            pts.append(p)
            x, y = p % w, p // w
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < w and 0 <= ny < h:
                        q = ny * w + nx
                        if data[q] and not vu[q]:
                            vu[q] = 1
                            pile.append(q)
        if len(pts) >= mini_pixels:
            comps.append(pts)
    return comps


def masque_de(pts, size):
    m = Image.new("L", size, 0)
    px = m.load()
    w = size[0]
    for p in pts:
        px[p % w, p // w] = 255
    return m


def silhouette_propre(img: Image.Image, pts):
    """Garde la silhouette + HALO px, supprime les eclaboussures semi-transparentes alentour."""
    m = masque_de(pts, img.size)
    m = m.filter(ImageFilter.MaxFilter(2 * HALO + 1))
    out = img.copy()
    out.putalpha(ImageChops.multiply(img.getchannel("A"), m))
    return out


def dessiner_dinos():
    img = Image.open(SRC / "planche-dinos-v1.png").convert("RGBA")
    comps = composantes(img.getchannel("A"), 20000)
    assert len(comps) == 5, f"5 silhouettes attendues, {len(comps)} trouvees"
    items = []
    for pts in comps:
        xs = [p % img.width for p in pts]
        ys = [p // img.width for p in pts]
        items.append((sum(xs) / len(xs), sum(ys) / len(ys), pts))
    # rangee haute (3) puis basse (2), de gauche a droite
    haut = sorted([i for i in items if i[1] < 650], key=lambda i: i[0])
    bas = sorted([i for i in items if i[1] >= 650], key=lambda i: i[0])
    ordre = haut + bas  # trex, trice, diplo, stego, para
    noms = list(DINO_NOMS.values())
    res = {}
    for (cx, cy, pts), nom in zip(ordre, noms):
        net = silhouette_propre(img, pts)
        bb = net.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
        net = net.crop(bb)
        w, h = net.size
        # centre du socle = centre en x des pixels des 8 % du bas
        bas_h = max(4, int(h * 0.08))
        socle = net.crop((0, h - bas_h, w, h)).getchannel("A").point(lambda v: 255 if v > ALPHA_SEUIL else 0).getbbox()
        sx0, sx1 = socle[0], socle[2]
        base_w = sx1 - sx0
        bcx = (sx0 + sx1) / 2
        s = min(PLEIN / max(w, h), (FOOT - MARGE) / h)
        nw, nh = round(w * s), round(h * s)
        petit = net.resize((nw, nh), Image.LANCZOS)
        toile = Image.new("RGBA", (CASE, CASE), (0, 0, 0, 0))
        # socle centre autant que possible, sans couper tete ni queue
        gauche = round(CASE / 2 - bcx * s)
        gauche = max(MARGE // 2, min(CASE - MARGE // 2 - nw, gauche))
        toile.alpha_composite(petit, (gauche, FOOT - nh))
        LARGEURS[nom] = base_w * s
        print(f"dino-{nom}: source {w}x{h}, echelle {s:.3f}, socle {base_w * s:.0f}px, decalage socle {gauche + bcx * s - CASE / 2:+.0f}px")
        res[nom] = avec_contour(toile) if CONTOUR else toile
    return res


def avec_contour(toile: Image.Image) -> Image.Image:
    """Ajoute un fin contour clair (aide la lecture sur bois sombre)."""
    a = toile.getchannel("A")
    for _ in range(CONTOUR_PX):
        a = a.filter(ImageFilter.MaxFilter(3))
    a = a.filter(ImageFilter.GaussianBlur(0.6))
    fond = Image.new("RGBA", toile.size, CONTOUR_COULEUR + (255,))
    fond.putalpha(a)
    return Image.alpha_composite(fond, toile)


def circulaire(img, cx, cy, r):
    m = Image.new("L", img.size, 0)
    ImageDraw.Draw(m).ellipse((cx - r, cy - r, cx + r, cy + r), fill=255)
    m = m.filter(ImageFilter.GaussianBlur(1.2))
    out = img.copy()
    out.putalpha(m)
    return out.crop((cx - r, cy - r, cx + r, cy + r))


def noyer(img: Image.Image) -> Image.Image:
    """Rend le bois d'acajou en noyer brun fonce : on garde les reliefs (luminance), on change la teinte."""
    rgba = img.convert("RGBA")
    gris = ImageOps.autocontrast(rgba.convert("L"), cutoff=1)
    teint = ImageOps.colorize(gris, BOIS_SOMBRE, BOIS_CLAIR).convert("RGBA")
    teint.putalpha(rgba.getchannel("A"))
    return teint


def noyer_sauf_laiton(img: Image.Image) -> Image.Image:
    """Comme noyer() mais le laiton (teinte jaune-or) garde sa couleur."""
    rgba = img.convert("RGBA")
    bois = ImageOps.autocontrast(rgba.convert("L"), cutoff=1)
    bois = ImageOps.colorize(bois, CACHE_SOMBRE, CACHE_CLAIR).convert("RGBA")
    hsv = rgba.convert("RGB").convert("HSV")
    h = hsv.getchannel("H").point(lambda v: 255 if 22 <= v <= 50 else 0)   # ~31 a 70 degres : or
    s_ = hsv.getchannel("S").point(lambda v: 255 if v > 110 else 0)
    laiton = ImageChops.multiply(h, s_).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    out = Image.composite(rgba, bois, laiton)
    out.putalpha(rgba.getchannel("A"))
    return out


def trou():
    img = Image.open(SRC / "planche-emplacement-cache.png").convert("RGBA")
    disque = noyer(circulaire(img, 313, 584, 188))
    # creuser davantage : l'interieur s'assombrit, le bord reste clair
    w, h = 206, 88
    petit = disque.resize((w, h), Image.LANCZOS)
    creux = Image.new("L", (w, h), 0)
    ImageDraw.Draw(creux).ellipse((int(w * .13), int(h * .15), int(w * .87), int(h * .85)), fill=255)
    creux = creux.filter(ImageFilter.GaussianBlur(5))
    sombre = Image.new("RGBA", (w, h), (6, 4, 3, 255))
    sombre.putalpha(creux.point(lambda v: int(v * 0.7)))
    petit = Image.alpha_composite(petit, sombre)
    # bord clair net, plus lumineux en haut a gauche (lumiere haut gauche)
    bord = Image.new("RGBA", (w * 4, h * 4), (0, 0, 0, 0))
    d = ImageDraw.Draw(bord)
    d.ellipse((6, 6, w * 4 - 7, h * 4 - 7), outline=BORD_CLAIR + (235,), width=14)
    d.arc((6, 6, w * 4 - 7, h * 4 - 7), 120, 300, fill=(244, 214, 170, 255), width=14)
    petit = Image.alpha_composite(petit, bord.resize((w, h), Image.LANCZOS))
    toile = Image.new("RGBA", (CASE, CASE), (0, 0, 0, 0))
    toile.alpha_composite(petit, ((CASE - w) // 2, 206 - h // 2))
    return toile


def police():
    for nom in ("arialbd.ttf", "DejaVuSans-Bold.ttf", "segoeuib.ttf"):
        try:
            return ImageFont.truetype(nom, 350)
        except OSError:
            continue
    raise SystemExit("police grasse introuvable pour le point d'interrogation")


def point_interrogation_dore(img: Image.Image, cx: int, cy: int) -> Image.Image:
    """Repeint un ? dore a gros trait par-dessus la gravure d'origine (lisible a 45 px)."""
    out = img.copy()
    # efface la gravure d'origine : zone floutee du couvercle, fondue sur les bords
    lisse = img.filter(ImageFilter.GaussianBlur(38))
    zone = Image.new("L", img.size, 0)
    ImageDraw.Draw(zone).ellipse((cx - 150, cy - 190, cx + 150, cy + 190), fill=255)
    out.paste(lisse, (0, 0), zone.filter(ImageFilter.GaussianBlur(14)))
    ImageDraw.Draw(out).text((cx, cy), "?", font=police(), anchor="mm", fill=OR_POINT + (255,),
                             stroke_width=10, stroke_fill=OR_CONTOUR + (255,))
    return out


def cache():
    img = Image.open(SRC / "planche-emplacement-cache.png").convert("RGBA")
    droite = point_interrogation_dore(img, 945, 625).crop((627, 0, 1254, 1254))
    comps = composantes(droite.getchannel("A"), 20000)
    pts = max(comps, key=len)
    net = silhouette_propre(droite, pts)
    net = net.crop(net.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox())
    net = noyer_sauf_laiton(net)
    w = 176
    h = round(net.height * w / net.width)
    petit = net.resize((w, h), Image.LANCZOS)
    toile = Image.new("RGBA", (CASE, CASE), (0, 0, 0, 0))
    toile.alpha_composite(petit, ((CASE - w) // 2, 232 - h))
    return toile


def bois():
    img = Image.open(SRC / "bois-v1.png").convert("RGB")
    return noyer(img.resize((640, 640), Image.LANCZOS)).convert("RGB")


def coffret():
    img = Image.open(SRC / "coffret-v1.png").convert("RGBA")
    comps = composantes(img.getchannel("A"), 50000)
    pts = max(comps, key=len)
    net = silhouette_propre(img, pts)
    net = net.crop(net.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox())
    net = noyer_sauf_laiton(net)
    w = 240
    h = round(net.height * w / net.width)
    petit = net.resize((w, h), Image.LANCZOS)
    toile = Image.new("RGBA", (CASE, CASE), (0, 0, 0, 0))
    toile.alpha_composite(petit, ((CASE - w) // 2, CASE - 8 - h))
    return toile


def lum(rgb):
    def c(v):
        v /= 255
        return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
    r, g, b = rgb
    return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b)


def contraste(a, b):
    la, lb = sorted((lum(a), lum(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


def moyenne(img):
    d = img.convert("RGBA").tobytes()
    px = [(d[i], d[i + 1], d[i + 2]) for i in range(0, len(d), 4) if d[i + 3] > 200]
    return tuple(sum(c[k] for c in px) / len(px) for k in range(3))


def controle_contraste(dinos, bois_img):
    """Contraste WCAG de chaque dino contre le bois : couleur moyenne, et teinte de base (socle)."""
    fond = moyenne(bois_img.convert("RGBA"))
    print(f"bois moyen {tuple(round(c) for c in fond)}")
    for nom, im in dinos.items():
        socle = im.crop((0, FOOT - 20, CASE, FOOT)).convert("RGBA")
        cm, cs = moyenne(im), moyenne(socle)
        print(f"  {nom}: corps {contraste(cm, fond):.1f}:1, socle {contraste(cs, fond):.1f}:1")


def sauver(img, nom, q):
    chemin = OUT / f"{nom}.webp"
    img.save(chemin, "WEBP", quality=q, method=6)
    print(f"{nom}.webp {chemin.stat().st_size / 1024:.1f} Ko")


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    dinos = dessiner_dinos()
    for nom, im in dinos.items():
        sauver(im, f"dino-{nom}", 82)
    sauver(trou(), "trou", 82)
    sauver(cache(), "cache", 82)
    b = bois()
    sauver(b, "bois", 60)
    sauver(coffret(), "coffret", 78)
    controle_contraste(dinos, b)

"""Ombre chinoise : PNG noir sur fond clair (sortie brute du dessinateur) -> noir plein sur alpha, 600 px de large.

Pourquoi pas rembg : sur une silhouette noire déjà nette il mange les pattes et le cou (Apatosaurus, 2026-12-17).
Méthode : alpha = noirceur du pixel (seuil franc comme clean_ombre.py), recadrage au contenu, marge 6 px.
Usage : python ombre_seuil.py <brut.png> <out_ombre.png> [--largeur 600]
"""
import sys
from PIL import Image

LARGEUR_DEFAUT = 600
SEUIL_BAS, SEUIL_HAUT = 90, 170   # en dessous : opaque ; au-dessus : transparent ; entre : dégradé
PAD = 6


def convertir(src, dst, largeur):
    im = Image.open(src)
    # Brut déjà transparent (le dessinateur rend parfois un alpha propre) : l'alpha est la silhouette.
    if im.mode == 'RGBA' and im.getchannel('A').getextrema()[0] < 250:
        gris = im.getchannel('A').point(lambda v: 255 - v)
    else:
        gris = im.convert('L')
    alpha = gris.point(lambda v: 255 if v <= SEUIL_BAS else (0 if v >= SEUIL_HAUT else int(255 * (SEUIL_HAUT - v) / (SEUIL_HAUT - SEUIL_BAS))))
    box = alpha.point(lambda v: 255 if v > 128 else 0).getbbox()
    if not box:
        sys.exit('image sans silhouette noire : ' + src)
    box = (max(box[0] - PAD, 0), max(box[1] - PAD, 0), min(box[2] + PAD, alpha.width), min(box[3] + PAD, alpha.height))
    alpha = alpha.crop(box)
    hauteur = max(1, round(alpha.height * largeur / alpha.width))
    alpha = alpha.resize((largeur, hauteur), Image.LANCZOS)
    out = Image.new('RGBA', alpha.size, (0, 0, 0, 0))
    out.putalpha(alpha)
    out.save(dst, optimize=True)
    print('ombre', dst, out.size)


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    larg = int(sys.argv[sys.argv.index('--largeur') + 1]) if '--largeur' in sys.argv else LARGEUR_DEFAUT
    if '--largeur' in sys.argv:
        args.remove(str(larg))
    convertir(args[0], args[1], larg)

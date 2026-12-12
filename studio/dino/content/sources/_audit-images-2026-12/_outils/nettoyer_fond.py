"""Retire le fond blanc que rembg laisse entre les épines, plumes ou doigts d'un sprite détouré.

Cause (revue du 2026-12-10, Amargasaurus et Baryonyx) : rembg garde opaques les creux étroits de fond
blanc entre deux épines. Ces creux touchent toujours le vide extérieur : on part donc des pixels
transparents et on rend transparents, de proche en proche (4 voisins), les pixels quasi blancs et
sans couleur qui y sont reliés. Un ventre crème ou une tache claire au milieu de l'animal n'est pas
relié au vide par du blanc pur et reste intact.

Usage : python nettoyer_fond.py <sprite.png> [--essai]   (--essai : compte sans écrire)
"""
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

BLANC_MIN = 185      # chaque canal au moins à cette valeur (le liseré gris clair du bord compte)
GRIS_MAX = 18        # écart max entre canaux : blanc ou gris neutre, pas crème ni beige
TRANSPARENT = 16     # alpha sous ce seuil = vide extérieur
POCHE_MIN = 400      # poche fermée de blanc PUR (fond emprisonné, ex. entre trompe et joue) : px minimum
BLANC_PUR = 248      # seuil du blanc pur pour ces poches fermées (l'ivoire, la crème restent)
PONT = 3             # distance max (px) entre le vide et un creux blanc pour l'y rattacher


def nettoyer(chemin, ecrire=True):
    im = np.array(Image.open(chemin).convert('RGBA'))
    rgb, alpha = im[..., :3].astype(int), im[..., 3]
    blanc = (rgb.min(axis=2) >= BLANC_MIN) & (rgb.max(axis=2) - rgb.min(axis=2) <= GRIS_MAX) & (alpha >= TRANSPARENT)
    vide = alpha < TRANSPARENT
    croix = ndimage.generate_binary_structure(2, 1)
    # Blanc atteignable depuis le vide en ne traversant que du blanc.
    # Graines : blanc à moins de PONT px du vide (rembg laisse souvent un liseré sombre d'1-2 px).
    graines = ndimage.binary_dilation(vide, structure=croix, iterations=PONT) & blanc
    atteint = ndimage.binary_propagation(graines, structure=croix, mask=blanc)
    # Poches fermées : grand amas de blanc pur sans lien au vide (mammouth, 2026-12-12).
    pur = (rgb.min(axis=2) >= BLANC_PUR) & (rgb.max(axis=2) - rgb.min(axis=2) <= 6) & (alpha >= TRANSPARENT) & ~atteint
    lab, nb = ndimage.label(pur, structure=croix)
    if nb:
        tailles = ndimage.sum(pur, lab, index=np.arange(1, nb + 1))
        grandes = np.flatnonzero(tailles >= POCHE_MIN) + 1
        atteint = atteint | np.isin(lab, grandes)
    n = int(atteint.sum())
    if ecrire and n:
        im[..., 3][atteint] = 0
        # Adoucit le nouveau bord : les voisins immédiats passent à demi-transparence s'ils sont clairs.
        bord = ndimage.binary_dilation(atteint, structure=croix) & ~atteint & (rgb.min(axis=2) >= 200)
        im[..., 3][bord] = np.minimum(im[..., 3][bord], 128)
        Image.fromarray(im).save(chemin)
    return n, int((alpha >= TRANSPARENT).sum())


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    n, opaques = nettoyer(sys.argv[1], ecrire='--essai' not in sys.argv)
    print(f'  fond blanc retiré : {n} px sur {opaques} opaques ({100 * n / max(opaques, 1):.2f} %)')

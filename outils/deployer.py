#!/usr/bin/env python3
"""Met MaxPlay en ligne (https://maxplay.maxworld.app). Depuis le PC perso seulement.

    python outils/deployer.py              # dit ce qui serait fait, n'envoie rien, sort en code 1
    python outils/deployer.py --envoyer    # le fait, après l'accord écrit de Yann

Mode d'emploi commun à toutes les applis : skill /socle:mettre-en-ligne.
"""
import argparse
import shutil
import subprocess
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
COMMANDE = ["node", "cloudflare/deployer.mjs"]  # contrôle les brouillons, essaie le portier, puis envoie


def lire(*commande: str) -> str:
    return subprocess.run(commande, cwd=RACINE, check=True, capture_output=True, text=True, encoding="utf-8").stdout.strip()


def empechement() -> str:
    """Ce qui empêche de publier exactement ce qui est sur GitHub, ou une chaîne vide."""
    lire("git", "fetch", "--quiet")
    if lire("git", "rev-parse", "HEAD") != lire("git", "rev-parse", "@{upstream}"):
        return "ce poste et GitHub ne sont pas au même commit : git pull ou git push d'abord"
    return ""


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--envoyer", action="store_true", help="envoyer pour de vrai, depuis le PC perso")
    a = p.parse_args()
    commande = COMMANDE
    if not a.envoyer:
        print("RIEN N'EST ENVOYÉ. Avec --envoyer, sur le PC perso :", " ".join(commande))
        return 1
    if motif := empechement():
        print(f"ARRÊT : {motif}")
        return 1
    return subprocess.run([shutil.which(commande[0]) or commande[0], *commande[1:]], cwd=RACINE).returncode


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.exit(main())

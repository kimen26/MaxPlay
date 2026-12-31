# Deux sites, deux façons de publier

| Site | Branche | Comment il se met à jour |
|---|---|---|
| Ancien, https://kimen26.github.io/MaxPlay/ (Max y joue encore) | `master` | tout seul, à chaque push sur `master`. Ne rien y pousser sans l'accord de Yann |
| Nouveau, https://maxplay.maxworld.app (derrière connexion) | `cloudflare`, dossier `.claude/worktrees/cloudflare` | `python outils/deployer.py --envoyer` dans ce dossier, PC perso, après l'accord de Yann |

- Un push sur `cloudflare` ne publie rien. Ne pas fusionner `cloudflare` dans `master` avant que la progression de Max soit reprise.
- Ajouter ou retirer une personne : https://admin.maxworld.app, pas le code.
- Mode d'emploi commun : skill `/socle:mettre-en-ligne`.

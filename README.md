# January Challenge

Le site du défi familial : objectifs, course de limaces, stats de chacun, règles en anglais et en français.

- `docs/` : le site, publié par GitHub Pages.
- `google/Code.gs` : le petit serveur, collé dans la feuille Google (Extensions > Apps Script). Il enregistre les activités dans l’onglet « Activités ».

## Changer un participant ou un objectif

1. Modifie `docs/challenge.js`.
2. Si tu ajoutes une personne ou un sport, ajoute aussi la ligne dans `GOALS`, dans Apps Script.
3. Dans Apps Script : **Déployer > Gérer les déploiements > Modifier > Nouvelle version**. L’adresse reste la même.

Ne change pas les `id` ni les `key` une fois le défi lancé : les activités y sont rattachées.

## Admin

Le lien « admin » est tout en bas de chaque page. L’admin peut seulement supprimer des activités.
Le compte est réglé uniquement dans Apps Script. Ne mets jamais le mot de passe ni son empreinte dans ce dépôt public.
Les activités supprimées vont dans l’onglet « Supprimées » de la feuille.

## Bon à savoir

- Les durées se saisissent en **minutes** et s’affichent en heures.
- La position dans la course est la moyenne des objectifs de chacun, chaque objectif étant plafonné à 100 %.

# ADR-005 — Pages statiques par leçon pour le SEO et l'aperçu sur les réseaux sociaux

- **Statut :** accepté et mis en œuvre (27/11/2026), avec un changement par rapport à la proposition (voir « Décision », point 3)
- **Date :** 27/11/2026
- **Mise à jour (31/12/2026) :** avec le français, il y a 81 pages, dont celles de `fr/lecon/<id>/` ([ADR-008](ADR-008-french.md))
- **Contexte du plan :** `docs/IMPLEMENTATION_PLAN.md`, C3 (SEO par leçon)

## Contexte

Le site est une page unique avec des routes par hash (`#pods-1`). Les moteurs de recherche et les robots des réseaux sociaux ignorent ce qui suit le `#` : tout lien vers une leçon montre le même titre, la même description et le même aperçu, et seule la racine peut être indexée. Les liens existants avec hash ne doivent pas casser.

## Décision

1. **Une page par leçon et par langue**, générée par `scripts/gen-lesson-pages.mjs` à partir des données du site (`data/scenes.js`, `i18n/*.js`) et **versionnée** dans le dépôt, pour que GitHub Pages continue de servir la racine de `main` sans build :
   - `licao/<id>/` (PT) et `en/lesson/<id>/` (EN) : 27 leçons × 2 = 54 pages.
2. **Des métadonnées propres à chaque page :** `<title>`, description, canonical, `hreflang` (pt-BR, en et `x-default` pour la racine), Open Graph et Twitter Card avec le titre et le résumé de la leçon, et JSON-LD `LearningResource` dans le `Course`.
3. **Changement par rapport à la proposition :** l'idée était que la page **redirige** vers le hash. Google traite une redirection immédiate (meta refresh 0 ou JavaScript) comme une redirection, et n'indexerait alors que la racine. La page **ne redirige donc pas** : elle contient le texte complet de la leçon (objectifs, étapes, notes, tableaux et commandes) et un bouton « Ouvrir la leçon interactive », qui mène à `?lang=<langue>#<id>-1`. Le robot de LinkedIn lit l'Open Graph de la même façon.
4. **Langue par le lien :** `js/boot.js` accepte `?lang=pt|en` et enregistre le choix, pour qu'une personne arrivée par la page anglaise ouvre le cours en anglais.
5. **Sitemap :** généré en même temps, avec la racine et les 54 pages, chacune avec ses variantes de langue (`xhtml:link`).
6. **Mise à jour garantie :** `node scripts/gen-lesson-pages.mjs --check` et un test unitaire échouent si le contenu du disque diffère de ce que produit le générateur. Modifier une leçon sans régénérer les pages casse donc la CI.

## Vérification

- Tests unitaires : pages identiques au générateur ; canonical, `hreflang`, Open Graph, description et JSON-LD valides partout ; sitemap avec 1 + 54 URL.
- E2E : `licao/nodefail/` et `en/lesson/nodefail/` affichent le titre et les 12 étapes ; le bouton ouvre la leçon interactive dans la langue de la page, même si une autre langue est enregistrée dans le navigateur.
- Les anciens liens (`/#pods-1`) restent identiques.

## Alternatives envisagées

- **History API (`/licao/pods/3` dans l'application) :** casserait les liens avec hash et demanderait un repli 404 sur Pages.
- **Une page qui ne fait que rediriger :** règle l'aperçu social, mais pas l'indexation (point 3).
- **Générer dans la CI et publier par Actions :** obligerait à changer la publication de Pages (« servir la racine de `main` »), que l'ADR-001 a conservée.

## Conséquences

- Après avoir modifié une leçon, il faut lancer `make pages` (ou `node scripts/gen-lesson-pages.mjs`) et versionner le résultat.
- Le dépôt gagne environ 55 fichiers générés (environ 600 Ko sur le disque). Ils ne se modifient pas à la main.
- La date du sitemap (`lastmod`) est une constante du générateur, pour que la sortie soit déterministe ; mettez-la à jour quand vous publiez des changements de contenu.

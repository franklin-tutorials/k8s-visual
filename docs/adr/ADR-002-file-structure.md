# ADR-002 — Séparer `index.html` en fichiers par responsabilité, avec des scripts classiques

- **Statut :** accepté et mis en œuvre (publié avec la Phase 1 le 27/11/2026)
- **Lié à :** ADR-001 (Docker), `docs/IMPLEMENTATION_PLAN.md`, élément F4

## Contexte

`index.html` faisait 80 Ko : tout le CSS, l'interface et le moteur du diagramme dans un seul bloc `{ … }`. `term.js` (121 Ko) mélangeait l'interpréteur du terminal, les données de chaque leçon et les fichiers YAML d'exemple. Il était donc difficile de relire les changements, de tester des parties isolées et d'ajouter les simulateurs prévus dans les phases 2 à 4.

Le plan d'origine proposait des modules ES (`<script type="module">`). Or les modules ES **ne se chargent pas quand `index.html` est ouvert directement depuis le disque (`file://`)**, à cause de la politique CORS des navigateurs. Aujourd'hui cela fonctionne, et aucun gain ne justifie de perdre cette compatibilité ni d'introduire un bundler (ADR-001 : production sans build).

## Décision

Séparer en fichiers par responsabilité, en gardant des **scripts classiques**. Les déclarations de premier niveau (`const`/`let`/`function`) des scripts classiques vivent dans la même portée lexicale globale et sont partagées entre fichiers : le code a donc été découpé **sans changer une seule ligne de logique**, seulement son emplacement.

```
index.html              structure de la page (7 Ko)
css/app.css             tous les styles
data/certs.js           domaines et compétences CKA/CKAD/CKS
data/scenes.js          scènes des leçons (identiques dans les deux langues)
i18n/pt.js, i18n/en.js  textes
js/term/lessons.js      terminal : ajustements par leçon/étape (données)
js/term/files.js        terminal : YAML d'exemple (données)
js/term/engine.js       terminal : dérivation de l'état + interpréteur (logique)
js/geometry.js          projection isométrique, couleurs, icônes, fonctions d'aide des scènes
js/content.js           langue active et assemblage des leçons
js/renderer.js          dessin : blocs, flèches, paquets, caméra, anti-chevauchement
js/ui.js                interface, navigation et initialisation
```

**L'ordre de chargement compte** ; il est documenté dans `index.html` et dans l'en-tête de chaque fichier :
1. données (`data/*.js`, `i18n/*.js`) ;
2. terminal (`lessons.js` et `files.js` avant `engine.js`) ;
3. application (`geometry` → `content` → `renderer` → `ui`).

Les données du terminal sont dans `window.K8STERM_DATA`. Le moteur les lit là : pour ajouter une leçon au terminal, il suffit de modifier `js/term/lessons.js`.

## Vérification

- Le DOM des **236 étapes + onglets CKA/CKAD** a été capturé avant et après (SVG du diagramme, panneau, en-tête, menu et terminal) puis comparé : **identique**. La seule différence est la phase aléatoire des paquets animés (`begin="…"`), qui variait déjà à chaque chargement.
- `make test` (unitaires, parité PT/EN et 10 E2E) passe dans le conteneur.
- L'image `preview` sert les nouveaux chemins (200) et renvoie 404 pour les anciens (`/term.js`).

## Conséquences

- **Positives :**
  - Des fichiers plus petits, au rôle clair.
  - Données séparées de la logique dans le terminal.
  - Les tests unitaires ne chargent que le nécessaire.
  - Ouvrir `index.html` directement depuis le disque fonctionne toujours.
- **Négatives :**
  - Sans `import`/`export`, les dépendances entre fichiers sont implicites (noms globaux) et l'ordre des balises `<script>` doit être respecté. Un test E2E signale toute erreur de chargement.
  - Les noms de premier niveau ne peuvent pas se répéter entre fichiers (le navigateur lève une erreur de redéclaration, ce qui aide à le détecter).
- **À l'avenir :** si un build apparaît un jour (par exemple pour minifier), on pourra migrer vers des modules ES fichier par fichier, sans changer la conception.

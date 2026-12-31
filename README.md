# Kubernetes Visual

🇫🇷 Français · [🇬🇧 English](README.en.md) · [🇧🇷 Português](README.pt-BR.md)

Un cours Kubernetes gratuit, visuel et interactif, en **français, anglais et portugais**. Chaque concept est un diagramme isométrique animé que vous parcourez étape par étape, avec un terminal `kubectl` simulé et des parcours pour les examens **CKA**, **CKAD** et **CKS**.

**En ligne :** https://franklin-tutorials.github.io/k8s-visual/

![Leçon « Quand un nœud tombe »](docs/img/preview-docker.png)

## Contenu

- **27 leçons, 288 étapes** en 6 modules : fondamentaux, faire tourner des apps, exploitation, administration du cluster, sécurité, sécurité avancée (CKS). Le contenu vise **Kubernetes v1.37**, la version des examens CKA et CKAD au 27/11/2026 (le programme CKS est aussi en v1.37) ([`data/meta.js`](data/meta.js)).
- **Diagrammes animés :** contrôleurs qui créent des pods, trafic qui passe par les Services, nœuds en panne, probes, rollouts…
- **Terminal simulé** dans 10 leçons : `kubectl get/describe/logs/exec/scale/rollout…`, avec des sorties tirées du diagramme de chaque étape. C'est une simulation déterministe, pas un vrai cluster.
- **Examens blancs KCNA et KCSA :** 30 questions originales chacun, réparties selon le programme officiel, avec minuteur, correction et liens vers la documentation.
- **Simulateur de panne de nœud :** éteignez des nœuds, revenez dans le temps, changez les délais ([ADR-004](docs/adr/ADR-004-simulation-engine.md)).
- **Pages CKA, CKAD et CKS :** domaines et poids officiels ([`cncf/curriculum`](https://github.com/cncf/curriculum) v1.37), lien entre compétences et leçons, liste de suivi et conseils d'examen.

## Développement (Docker)

Le développement passe d'abord par Docker ([ADR-001](docs/adr/ADR-001-docker-first.md)). Il suffit d'avoir Docker (et `make`).

```bash
make up          # site sur http://localhost:8082 — sert le dossier : modifiez et rechargez
make test        # tests unitaires + parité PT/EN/FR + bout en bout (Playwright/Chromium)
make shell       # terminal dans le conteneur de développement
make preview     # image proche de la production sur http://localhost:8081
make lighthouse  # Lighthouse (mobile + ordinateur) dans docs/lighthouse/
make pages       # régénère les pages statiques des leçons et le sitemap
make manifests   # valide le YAML des leçons avec kubeconform (aussi dans la CI)
make down        # arrête tout
```

**Sous Windows, sans `make` :**

```powershell
docker compose up site                                    # http://localhost:8082
docker compose --profile dev run --rm dev npm test        # tests
docker compose --profile preview up --build preview       # http://localhost:8081
```

Le site s'ouvre aussi directement depuis le disque (`index.html`), sans serveur.

## Organisation du projet

| Chemin                              | Contenu                                                                                                               |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `index.html`                        | Structure de la page et ordre des scripts                                                                             |
| `css/app.css`                       | Styles                                                                                                                |
| `data/`                             | `scenes.js` (diagrammes par étape), `certs.js` (CKA/CKAD/CKS), `meta.js` (version de référence)                       |
| `i18n/`                             | `pt.js`, `en.js`, `fr.js` (textes, seule la langue active est chargée), `labels.js` (mots des diagrammes)             |
| `licao/`, `en/lesson/`, `fr/lecon/` | Une page statique par leçon, générée par `scripts/gen-lesson-pages.mjs` ([ADR-005](docs/adr/ADR-005-lesson-pages.md)) |
| `js/`                               | `geometry.js`, `content.js`, `renderer.js`, `ui.js` (moteur et interface)                                             |
| `js/quiz/`, `data/quiz/`            | Examens blancs KCNA et KCSA, chargés à la demande                                                                     |
| `js/sim/`                           | Simulateurs, chargés à la demande : `engine.js` (horloge), `nodefail.js` (modèle), `ui.js` (écran)                    |
| `js/term/`                          | Terminal simulé : `lessons.js` (données), `files.js` (YAML d'exemple), `engine.js` (interpréteur)                     |
| `tests/`                            | `unit/`, `e2e/`, `tools/`                                                                                             |

## Documentation

- [Architecture](docs/ARCHITECTURE.md) · [ADR](docs/adr/) · [Plan de mise en œuvre](docs/IMPLEMENTATION_PLAN.md) · [Feuille de route](ROADMAP.md) · [Journal des changements](CHANGELOG.md)
- [Ajouter une leçon](docs/guides/NEW_LESSON.md) · [Diagrammes et animations](docs/guides/ANIMATIONS.md)
- [Contribuer](CONTRIBUTING.md) · [Code de conduite](CODE_OF_CONDUCT.md) · [Sécurité](SECURITY.md)
- [Mesures Lighthouse](docs/lighthouse/README.md)

## Licence

Code sous licence [MIT](LICENSE). Contenu pédagogique (textes, scènes, exemples et images) sous [CC BY 4.0](LICENSE-CONTENT.md).
Ce projet est une version modifiée (traduction française et adaptations) d'un projet existant de @andrentfs ; les mentions de copyright d'origine figurent dans les fichiers de licence.
Kubernetes® est une marque déposée de The Linux Foundation. Ce projet est indépendant et n'est affilié ni à la CNCF ni à The Linux Foundation.

# ADR-001 — Développement centré sur Docker, production statique sans build

- **Statut :** accepté et mis en œuvre (approuvé par l'auteur et publié le 27/11/2026)
- **Date :** 27/11/2026
- **Contexte du plan :** `docs/IMPLEMENTATION_PLAN.md`, Phase 1

## Contexte

Kubernetes Visual est un site statique : HTML + JavaScript, sans étape de build, publié par GitHub Pages depuis la racine de la branche `main`. Jusqu'ici, les vérifications (parcourir les étapes, contrôler les chevauchements dans le diagramme, faire tourner le terminal) étaient des scripts isolés, dépendants de ce qui était installé sur la machine de chacun.

Le plan prévoit des tests unitaires, E2E, d'accessibilité et de régression visuelle, la validation des manifestes et Lighthouse. Chacun de ces outils demande une version de Node, de navigateur et de bibliothèques système. Sans standardisation, le résultat change d'une machine à l'autre, et entre la machine locale et la CI.

## Décision

1. **Tout le développement tourne dans des conteneurs.** Pour servir le site, tester et (plus tard) mesurer, la seule dépendance sur la machine est Docker. Les commandes sont dans le `Makefile` :

   | Commande | Ce qu'elle fait | Conteneur |
   |---|---|---|
   | `make up` | Sert le dossier sur http://localhost:8082, sans cache : modifiez et rechargez | `site` (`nginx:1.27-alpine`) |
   | `make test` | Tests unitaires (`node:test`) + parité PT/EN + E2E (Playwright/Chromium) | `dev` |
   | `make test-unit` / `test-i18n` / `test-e2e` | Chaque suite séparément | `dev` |
   | `make shell` | Terminal dans l'environnement de développement | `dev` |
   | `make serve` | Site servi par le conteneur de dev sur http://localhost:4173 | `dev` |
   | `make preview` | Image fermée, identique à ce qui est publié, sur http://localhost:8081 | `preview` |

2. **L'image de développement** (`docker/Dockerfile.dev`) part de l'image officielle `mcr.microsoft.com/playwright:v1.63.0-noble`, qui contient déjà Node.js, Chromium et les dépendances système. La version est fixe et doit être la même que celle de `@playwright/test` dans `package.json`. Les dépendances sont installées avec `npm ci`, à partir de `package-lock.json`.
3. **La production reste statique et sans build.** GitHub Pages continue de servir la racine de `main`. Les outils de développement (`package.json`, `tests/`, `docker/`, `Makefile`) ne sont pas chargés par le site.
4. **La CI utilise la même image** (`.github/workflows/test.yml` lance `docker compose ... run dev npm test`) : le résultat local est donc celui de la CI.
5. **Les tests sont hermétiques :** les requêtes externes (ex. : Google Fonts) reçoivent une réponse vide, et le résultat ne dépend pas du réseau.

## Conséquences

**Positives**
- L'environnement est reproductible : mêmes versions de Node, de Chromium et des dépendances sur toutes les machines et dans la CI.
- Une personne qui contribue pour la première fois n'a besoin que de Docker et de `make test`.
- Les outils futurs (axe, Lighthouse CI, kubeconform, lychee) entrent dans l'image `dev`, sans rien installer sur l'hôte.
- L'image `preview` reproduit le serveur statique et renvoie 404 pour les fichiers inexistants, comme Pages.

**Négatives / coûts**
- Docker doit être installé (Docker Desktop sur macOS/Windows).
- Premier `make test` : télécharge l'image de Playwright (environ 1 à 2 Go).
- Changer la version de Playwright demande de modifier deux endroits (`package.json` et l'`ARG` de `Dockerfile.dev`). Un test pourra le vérifier plus tard.

**Neutres**
- `npm test` fonctionne toujours hors de Docker, pour qui préfère, mais la voie officielle est le conteneur.

## Alternatives envisagées

- **Tout lancer sur l'hôte** (Node + `npx playwright install`) : plus simple au début, mais non reproductible. Rejetée.
- **Dev Containers (VS Code) :** excellente expérience, mais liée à un éditeur. Peut être ajoutée plus tard, en réutilisant le même `Dockerfile.dev`.
- **Build avec un bundler (Vite, etc.) dans Docker :** changerait le processus de publication. Rejetée pour l'instant (voir ADR-002 dans le plan).

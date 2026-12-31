# Lighthouse — mesures

Mesures réelles, faites avec **Lighthouse 13.6.0** (Chromium 1243, headless) dans le conteneur `dev`, contre le conteneur `site` (nginx). Aucun chiffre n'est estimé.

Pour les refaire : `make lighthouse` (génère `docs/lighthouse/<nom>-mobile|desktop.report.{html,json}`).

## « Avant » — 27/11/2026 (commit `442c767`, avant les Phases 2 à 6)

| Profil | Performance | Accessibilité | Bonnes pratiques | SEO |
|---|:-:|:-:|:-:|:-:|
| Mobile (réglage par défaut de Lighthouse) | 71 | 94 | 74 | 100 |
| Ordinateur (`--preset=desktop`) | 99 | 95 | 74 | 100 |

Rapports complets : [`before-mobile.report.html`](before-mobile.report.html) · [`before-desktop.report.html`](before-desktop.report.html)

### Ce qui a fait perdre des points

| Catégorie | Audit | Situation | Remarque |
|---|---|---|---|
| Performance (mobile) | Cumulative Layout Shift **0,63** | Vrai problème | La mise en page change après le premier affichage (construction du menu, des métriques et du diagramme). À traiter en Phase 6 |
| Performance (mobile) | FCP 2,4 s · LCP 2,6 s | Améliorable | Ne charger que la langue active et héberger la police localement (ADR-003, Phase 6) |
| Accessibilité | `color-contrast` | Vrai problème | Textes en gris clair (`--muted`) et certaines étiquettes sous 4,5:1. Phase 6 (WCAG 2.2 AA) |
| Accessibilité | `landmark-one-main` | Vrai problème | L'élément `<main>` manque. Correction simple, Phase 6 |
| Bonnes pratiques | `is-on-https` / `redirects-http` | **Artefact de l'environnement local** | Le conteneur sert en `http://`. GitHub Pages sert en HTTPS |
| Bonnes pratiques | `errors-in-console` | **Artefact de l'environnement local** | L'environnement de mesure n'atteint pas Google Fonts, et l'échec réseau apparaît dans la console. Cela n'arrive pas avec un réseau normal, et disparaîtra quand la police sera hébergée sur le site (Phase 6) |

L'objectif (plus de 90 dans les quatre catégories, quand c'est techniquement possible) sera mesuré de nouveau à la fin de la Phase 6, avec les mêmes commandes.

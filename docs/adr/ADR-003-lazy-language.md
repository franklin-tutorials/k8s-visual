# ADR-003 — Ne charger que les textes de la langue utilisée

- **Statut :** accepté et mis en œuvre (27/11/2026)
- **Date :** 27/11/2026
- **Contexte du plan :** `docs/IMPLEMENTATION_PLAN.md`, Phase 6 (C2, performance)

## Contexte

`index.html` chargeait toujours `i18n/pt.js` et `i18n/en.js`, alors que chaque visiteur n'utilise qu'une langue. Mesuré le 27/11/2026 (gzip -9) : `pt.js` 70,1 Ko et `en.js` 68,5 Ko, soit 203 Ko et 202 Ko sans compression. La moitié était téléchargée et interprétée pour rien.

Deux contraintes :

1. **Pas de modules ES** ([ADR-002](ADR-002-file-structure.md)) : le site doit s'ouvrir directement depuis le disque (`file://`), où `import()` ne fonctionne pas.
2. **Le terminal simulé construit la scène en anglais** même quand le site est en portugais (`js/ui.js` : `LANG='en'` pendant `st.s()`), car les noms des objets du cluster simulé sont en anglais. Il a donc besoin des étiquettes anglaises (`TXT.en.lbl`).

La proposition d'origine était `import()` ; la contrainte 1 l'a écartée.

## Décision

1. **Étiquettes à part :** les étiquettes courtes des diagrammes (`lbl`) des deux langues sont passées de `pt.js`/`en.js` à `i18n/labels.js` (3,1 Ko, 1,5 Ko gzip), toujours chargé. Elles sont restées identiques (comparaison faite lors de la migration).
2. **Chargeur** `js/boot.js`, dernier `<script>` statique :
   - choisit la langue comme avant (`localStorage` `k8s-lang`, sinon la langue du navigateur) et l'expose dans `window.K8S_LANG` ;
   - insère, avec `async=false`, `i18n/<langue>.js`, `js/content.js`, `js/renderer.js` et `js/ui.js`. Les scripts classiques insérés ainsi s'exécutent dans l'ordre d'insertion, y compris en `file://`.
3. **Changement de langue :** `setLang()` appelle `window.K8S_loadLang(l, cb)`, qui télécharge l'autre fichier une seule fois, puis redessine l'écran.

## Résultat

Première visite : 70,1 + 68,5 = 138,6 Ko gzip de textes deviennent 1,5 + 70,1 Ko (PT) ou 1,5 + 68,5 Ko (EN). Soit environ **67 à 69 Ko gzip de moins** (≈ 200 Ko de moins à interpréter). L'effet sur Lighthouse sera réellement mesuré dans le « après » de la Phase 6, sans estimation.

## Vérification

- Test E2E : à l'ouverture en PT, seuls `labels.js` et `pt.js` sont demandés ; au passage en EN, `en.js` est téléchargé et le titre change.
- Test unitaire : `index.html` ne référence ni `pt.js` ni `en.js` ; `labels.js` ne contient que des étiquettes, dans les deux langues.
- Ouverture en `file://` vérifiée dans les deux sens (PT → EN et EN → PT), sans erreur.
- Les 288 étapes × 2 langues restent sans erreur et sans flèche traversant un bloc.

## Alternatives envisagées

- **`import()` dynamique :** casse `file://`.
- **`document.write` :** synchrone et simple, mais déconseillé par les navigateurs et les audits de performance.
- **Un fichier par leçon :** gain plus grand, mais la recherche (Ctrl K) a besoin de tous les titres ; à voir plus tard, si cela en vaut la peine.

## Conséquences

- **Une nouvelle étiquette de diagramme va dans `i18n/labels.js`**, dans les deux langues, et non plus dans `pt.js`/`en.js` (le guide des leçons a été mis à jour).
- Les outils qui lisent les textes dans Node chargent `i18n/labels.js` avant `pt.js`/`en.js`.
- Le changement de langue devient asynchrone la première fois (un fichier d'environ 70 Ko gzip).

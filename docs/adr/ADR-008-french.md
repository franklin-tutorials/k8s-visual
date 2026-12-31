# ADR-008 — Le français comme troisième langue

- **Statut :** accepté et mis en œuvre (31/12/2026)
- **Date :** 31/12/2026

## Contexte

Le site est né avec deux langues (PT-BR et EN), et plusieurs parties traitaient « l'autre langue » comme unique : la détection dans le navigateur, le terminal (`LANG==='pt'?…:…`), les pages statiques et les tests. Pour ajouter le français, elles ont dû accepter une liste de langues.

## Décision

1. **Textes dans `i18n/fr.js`**, avec les mêmes lignes que `en.js` (la ligne N de l'un correspond à la ligne N de l'autre), ce qui facilite la comparaison et la maintenance. Seule la langue utilisée est téléchargée (ADR-003).
2. **Choix de la langue :** `?lang=`, puis le choix enregistré, puis le navigateur : `pt*` ouvre en PT, `fr*` en FR et toute autre langue en EN.
3. **Terminal :** les phrases sont dans `T.fr` et dans les appels `tr(pt, en, fr)` ; les commentaires des YAML, dans `CMT_FR`. La sortie de `kubectl` reste la même dans toutes les langues.
4. **Pages statiques dans `fr/lecon/<id>/`** (ADR-005), avec `hreflang="fr"` : 27 leçons × 3 = 81 pages.
5. **Ce qui ne se traduit pas :** les commandes, les noms de ressources du cluster d'exemple (`loja`, `financeiro`…), les termes consacrés (pod, Service, taint, rolling update…) et les noms officiels des domaines d'examen.
6. **Typographie :** espace insécable avant `: ; ? ! %` et à l'intérieur de `« »`, jamais dans les commandes ni le YAML.

## Conséquences

- Tout changement de texte vaut désormais pour trois langues ; le contrôle de parité compare EN et FR avec PT.
- Une quatrième langue suivrait le même chemin : `i18n/<lang>.js`, `labels.js`, `certs.js`, examens blancs, terminal, `js/boot.js`, `js/content.js`, menu de `index.html` et générateur de pages.

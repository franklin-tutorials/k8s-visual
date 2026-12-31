# ADR-006 — Valider les YAML des leçons avec kubeconform dans la CI

- **Statut :** accepté et mis en œuvre (27/11/2026)
- **Date :** 27/11/2026
- **Contexte du plan :** `docs/IMPLEMENTATION_PLAN.md`, F3 et la règle « ne rien inventer »

## Contexte

Le terminal simulé affiche 28 manifestes d'exemple (`js/term/files.js`) : Pod, Deployment, StatefulSet, Service, Ingress, HTTPRoute, NetworkPolicy et d'autres. Les personnes qui étudient les lisent et les copient vers de vrais clusters. Un champ mal nommé ou mal placé passerait inaperçu, car rien sur le site n'applique ces YAML à un cluster.

## Décision

1. **Extracteur :** `tests/tools/extract-manifests.mjs` lit `FILES` et `FILEV` dans `js/term/files.js` et écrit un fichier par manifeste dans `build/manifests/` (dossier ignoré par git). Avec `--k8s-version`, il affiche la version de référence de `data/meta.js` (aujourd'hui `1.37.0`), pour que le schéma suive le contenu.
2. **Validation :** le job `manifests` de la CI lance l'image officielle `ghcr.io/yannh/kubeconform:v0.8.0` en mode `-strict` (un champ inconnu est une erreur), avec :
   - `-schema-location default` → schémas de Kubernetes dans `yannh/kubernetes-json-schema` (`v1.37.0-standalone-strict`, vérifié dans le dépôt le 27/11/2026) ;
   - le catalogue `datreeio/CRDs-catalog` pour les CRD (HTTPRoute de la Gateway API, `gateway.networking.k8s.io/httproute_v1.json`, également vérifié).
3. **Liens :** le job `links` lance `lycheeverse/lychee-action@v2.9.0` sur tous les `.md`, en ignorant les adresses locales (`localhost`) et LinkedIn, qui bloque les robots.
4. **En local :** `make manifests` fait la même chose avec Docker. Un test unitaire (`tests/unit/manifests.test.mjs`) fait un contrôle rapide sans réseau : `apiVersion`, `kind`, `metadata.name` et aucune tabulation.

## Vérification faite avant l'activation

Les 28 manifestes ont été validés avec Ajv contre les mêmes schémas JSON `v1.37.0-standalone-strict` (et celui de HTTPRoute) : 28 valides. Un test négatif, où `containerPort` devient `containerPortt`, a été refusé comme prévu.

## Alternatives envisagées

- **Installer kubeconform dans l'image `dev` :** téléchargerait un binaire à chaque build de l'image ; l'image officielle dans la CI est plus simple et a déjà une version fixe.
- **Valider avec `kubectl apply --dry-run=server` :** exige un vrai cluster dans la CI ; plus lourd et plus lent.
- **Relecture manuelle :** c'est ce qui existait, et cela ne passe pas à l'échelle.

## Conséquences

- Modifier `K8S_REF` dans `data/meta.js` change automatiquement le schéma utilisé.
- Si le schéma d'une version n'est pas encore publié, le job échoue. C'est le comportement voulu : la version de référence doit avoir un schéma.
- Le job dépend du réseau (ghcr.io, raw.githubusercontent.com). Une panne de réseau apparaît comme une erreur de la CI, pas du contenu.

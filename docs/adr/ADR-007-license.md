# ADR-007 — Licence : MIT pour le code, CC BY 4.0 pour le contenu

- **Statut :** accepté et mis en œuvre (décision de l'auteur, publié le 27/11/2026)
- **Date :** 27/11/2026
- **Contexte du plan :** `docs/IMPLEMENTATION_PLAN.md`, Phase 1 (F7)

## Contexte

Le dépôt n'avait pas de licence. Sans elle, personne ne peut légalement réutiliser ou adapter le projet, ni y contribuer, même s'il est public. Le projet mélange deux types de contenu : du **code** (moteur isométrique, terminal simulé, tests, Docker) et du **contenu pédagogique** (textes des leçons, légendes, conseils d'examen, scènes et correspondances avec les certifications).

## Décision

- **Code : MIT** ([`LICENSE`](../../LICENSE)). Permissive et courte, compatible avec un usage en entreprise et en formation.
- **Contenu : CC BY 4.0** ([`LICENSE-CONTENT.md`](../../LICENSE-CONTENT.md)). Permet de copier et d'adapter les leçons, y compris commercialement, à condition de citer l'auteur.
- `LICENSE-CONTENT.md` liste ce qui est du contenu (`i18n/`, scènes et correspondances dans `data/`) et ce qui est du code.
- Mention de marque : Kubernetes® est une marque déposée de The Linux Foundation ; CKA, CKAD et CKS sont des certifications de la CNCF / The Linux Foundation ; le projet est indépendant.

## Alternatives envisagées

- **Apache-2.0 pour le code :** apporte une concession explicite de brevets, mais elle est plus longue ; pour un site éducatif statique, la MIT suffit.
- **Une seule licence pour tout :** les licences logicielles conviennent mal à un texte pédagogique, et la CC BY 4.0 n'est pas recommandée pour du code.

## Conséquences

- Les contributions entrent sous les mêmes licences (voir `CONTRIBUTING.md`).
- Qui réutilise le contenu doit créditer l'auteur.

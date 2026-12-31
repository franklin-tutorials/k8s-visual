# Kubernetes Visual — Plan de mise en œuvre

> Statut (27/11/2026) : **Phase 1 terminée et publiée. Parcours CKS complet** (page de l'examen, conseils et module 06, avancés depuis le point 16 de la Phase 5). **ADR 001 à 007 acceptés et mis en œuvre**, y compris le moteur de simulation (S1). Également avancés depuis la Phase 6 : langue à la demande (ADR-003) et pages par leçon (C3, ADR-005). **Simulateur de panne de nœud (S2) prêt.** Prochaine étape : S3, S4 et S5 de la Phase 2. Voir « Avancement » ci-dessous.
> Légende du backlog : ✅ fait · 🟡 partiel · sans marque = non commencé.
> Date de l'analyse : 27/11/2026 · Commit analysé : `7ad7b9f` (branche `main`).

---

## Avancement

| Date | Élément | Situation |
|---|---|---|
| 27/11/2026 | ADR-001 (Docker) | Mis en œuvre localement : `Dockerfile`, `docker/Dockerfile.dev`, `docker-compose.yml`, `Makefile`, CI dans `.github/workflows/test.yml` (pas encore envoyé) |
| 27/11/2026 | F1 Tests E2E | Mis en œuvre : 10 tests Playwright (236 étapes × 2 langues, terminal, onglets, langue, clavier, mise en page ordinateur/mobile) |
| 27/11/2026 | F2 Parité i18n | Mis en œuvre : `npm run test:i18n` |
| 27/11/2026 | Tests unitaires du terminal | Mis en œuvre : 11 tests `node:test` |
| 27/11/2026 | Bug trouvé par les tests | L'encadré « À l'examen » dépassait la largeur à l'étape `sched-1` (défilement horizontal de la page) — corrigé |
| 27/11/2026 | F4 Refactorisation (ADR-002) | Mis en œuvre localement : `index.html` 80 Ko → 7 Ko + `css/app.css` + `js/{geometry,content,renderer,ui}.js` ; `term.js` → `js/term/{lessons,files,engine}.js` ; données dans `data/` et `i18n/`. DOM des 236 étapes identique avant/après |
| 27/11/2026 | F5 Version de référence + EndpointSlice | Mis en œuvre localement : `data/meta.js` avec **Kubernetes v1.37** (version des examens CKA/CKAD sur la page officielle de la Linux Foundation, vérifiée le 27/11/2026), affichée dans le menu latéral avec le lien de la source ; le terminal simule la v1.37.0 ; `kubectl get endpointslices` (avec `-l kubernetes.io/service-name=`), `get endpoints` affiche le vrai avertissement deprecated (v1.33+) ; textes et commandes des leçons passés à EndpointSlice ; l'exemple de mise à niveau kubeadm devient 1.35 → 1.36 → 1.37 ; `node-monitor-grace-period` = 50 s (valeur par défaut depuis la v1.32, selon la documentation officielle), avec la chronologie de « Quand un nœud tombe » recalculée (NotReady à ~50 s, expulsion à ~5 min 50 s) |
| 27/11/2026 | F6 Programme CKA/CKAD | Vérifié dans le dépôt officiel `cncf/curriculum` (commit `f5ab45e`) : `CKA_Curriculum_v1.37.pdf` et `CKAD_Curriculum_v1.37.pdf`. Tous les poids de domaine et les compétences correspondent 1:1 à `data/certs.js`. Source et date affichées dans les onglets CKA/CKAD ; un test unitaire fixe les poids officiels |
| 27/11/2026 | F8 SEO de base | `<title>`, description, canonical, Open Graph (avec `assets/og-image.png` 1200×630), Twitter Card, JSON-LD `Course` (259 min de contenu), `robots.txt` et `sitemap.xml` ; tests unitaires. L'aperçu sur LinkedIn ne peut être validé qu'après publication (LinkedIn Post Inspector) |
| 27/11/2026 | F7 Documentation et licence | Licence MIT (code) + CC BY 4.0 (contenu), approuvées par l'auteur ; README en anglais et `README.pt-BR.md` ; CONTRIBUTING, CODE_OF_CONDUCT (Contributor Covenant 2.1), SECURITY, CHANGELOG, ROADMAP ; `docs/ARCHITECTURE.md` ; guides de leçon et d'animation ; modèles d'issue et de PR |
| 27/11/2026 | F9 Lighthouse « avant » | Mesuré (Lighthouse 13.6.0, conteneur) : mobile 71/94/74/100, ordinateur 99/95/74/100 (performance/accessibilité/bonnes pratiques/SEO). Détails et artefacts de l'environnement local dans `docs/lighthouse/README.md` ; `make lighthouse` |
| 27/11/2026 | F3 CI | Envoyée sur GitHub avec la Phase 1 (autorisé par l'auteur) |
| 27/11/2026 | Parcours CKS (étape 1) | `CKS_Curriculum v1.37.pdf` vérifié dans `cncf/curriculum` (commit `f5ab45e`) : 6 domaines (15/15/10/20/20/20) et 26 compétences dans `data/certs.js`, avec une couverture honnête (4 couvertes, 12 partielles, 10 « bientôt », chaque lacune pointant vers une leçon prévue). Onglet CKS en haut et troisième onglet dans l'encadré « À l'examen » de 9 leçons. Tests : poids officiels de la CKS, plan pour chaque lacune, parité de `examS`, E2E. Étape 2 (module « Sécurité avancée », 5 leçons) à faire une leçon à la fois, avec relecture de l'auteur |
| 27/11/2026 | Parcours CKS (étape 2) | À la demande de l'auteur, les 5 leçons ont été faites ensemble : `hardening`, `sistema`, `isolamento`, `supply`, `runtime` (module 06, niveau Avancé, 52 étapes, PT/EN, conseils CKS). Couverture CKS : 26/26 compétences. L'encadré « À l'examen » apparaît désormais aussi dans les leçons qui n'ont que des conseils CKS. Nouveaux tests : les leçons citées dans les correspondances existent, CKS couverte à 100 %, étapes et légendes identiques entre scènes et textes. L'E2E parcourt 288 étapes × 2 langues sans erreur et sans flèche traversant un bloc |
| 27/11/2026 | ADR-006 kubeconform + liens | Jobs `manifests` (kubeconform v0.8.0 strict, schéma v1.37.0 + CRD de HTTPRoute) et `links` (lychee) dans la CI ; `make manifests`. Les 28 YAML ont été validés au préalable contre les mêmes schémas (28/28) et un test négatif a confirmé le refus d'un champ invalide |
| 27/11/2026 | ADR-003 langue à la demande | `i18n/labels.js` (étiquettes des deux langues) + `js/boot.js` ne charge que `pt.js` ou `en.js` ; ~67 à 69 Ko gzip de moins à la première visite ; `file://` vérifié |
| 27/11/2026 | ADR-005 pages par leçon | 54 pages (`licao/`, `en/lesson/`) avec métadonnées propres et texte complet, sans redirection ; sitemap avec `hreflang` ; un test échoue si elles ne sont pas à jour |
| 27/11/2026 | ADR-004 moteur de simulation (S1) | `js/sim/engine.js` avec 15 tests : vitesse 0,5× à 10×, pause, pas à pas, seek, retour exact dans le temps et actions de l'utilisateur |
| 27/11/2026 | S2 simulateur de panne de nœud | `#sim/nodefail` (bouton « Simulateur » dans la leçon) : éteindre/rallumer n'importe quel nœud ; Lease, NotReady, taint, EndpointSlice, expulsion, ReplicaSet, scheduler et StatefulSet dans la chronologie ; délais réglables ; aucun pod ne se déplace. 8 tests du modèle + E2E en PT/EN |
| 28/11/2026 | Correction : onglets de l'encadré « À l'examen » | Signalé par Júlio César (cluster-1, nodefail-1, module 06). Cause : une règle introduite avec le module CKS forçait le seul examen ayant des conseils, même après un clic. Règle unique `CERTS_TAB` (data/certs.js) + tests unitaires et E2E (27 leçons × 2 langues, ordinateur et mobile). Messages « pas de conseils » corrigés ; conseil CKA de la leçon `tudo` |
| 28/11/2026 | Examens blancs KCNA et KCSA | Onglet « Examens blancs » (`#quiz`) : 30 questions originales par examen, PT/EN, réparties selon les poids de `KCNA_Curriculum.pdf` et `KCSA Curriculum.pdf` (commit `f5ab45e`) ; format réel vérifié dans la documentation de la Linux Foundation (60 questions, 90 min, 75 %). 9 tests unitaires (poids, répartition, parité, choix) + 5 E2E ; liens des questions vérifiés par la CI via `docs/quiz-references.md` |
| 31/12/2026 | Français | Troisième langue du site, pages `fr/lecon/`, README et documentation du projet en français ([ADR-008](adr/ADR-008-french.md)) |

## 1. Diagnostic de l'architecture au moment de l'analyse

### 1.1 Vue d'ensemble

Site 100 % statique, sans build, publié à la racine de la branche `main` par GitHub Pages (`.nojekyll`). Il n'y a ni `package.json`, ni tests, ni CI, ni LICENSE, ni dossier `docs/`.

| Fichier | Taille | Lignes | Responsabilité |
|---|---:|---:|---|
| `index.html` | 80 Ko | 552 | Tout le CSS, le HTML de l'interface et **tout le moteur** : projection isométrique, dessin des blocs et des dalles, routes des flèches, paquets animés, caméra, placement anti-chevauchement, routage par hash, recherche, progression, thème, langue, écrans CKA/CKAD |
| `scenes.js` | 64 Ko | 327 | Scènes des 22 leçons, sans texte et identiques dans les deux langues (`window.buildScenes(H)`, `LESSON_ORDER`) |
| `pt.js` / `en.js` | 157 / 156 Ko | 421 / 421 | Textes : interface, leçons (étapes, objectifs, « À l'examen »), légendes et étiquettes |
| `certs.js` | 15 Ko | 48 | Domaines et poids de CKA/CKAD, compétences → leçons, état de couverture |
| `term.js` | 121 Ko | 1 202 | Terminal simulé : déduit l'état du cluster du diagramme, interpréteur `kubectl`/shell, ajustements par leçon/étape, fichiers YAML d'exemple |

**Total :** environ 593 Ko sans minification, tous chargés au premier accès. Les deux langues sont toujours téléchargées, alors qu'une seule est utilisée. La police vient de Google Fonts.

### 1.2 Déroulement de l'exécution

1. `pt.js`, `en.js`, `scenes.js`, `certs.js` et `term.js` définissent des variables globales dans `window`.
2. Le script intégré à `index.html` construit la liste `L` (ordre du parcours + textes + scènes) et enregistre les écouteurs.
3. `show()` lit `location.hash` (`#<leçon>-<étape>`, `#cka`, `#ckad`), construit l'interface et appelle `paint(scene, fresh)`.
4. `paint` calcule les tailles (`fitSizes`), écarte les étiquettes (`deconflict`), crée ou met à jour les groupes SVG par différence et anime avec des transitions CSS. Flèches et paquets utilisent `route()`/`link()` et SMIL (`animateMotion`).
5. `K8STERM.step()` reçoit la scène (toujours générée en anglais, pour être déterministe) et en déduit l'état simulé du cluster.

### 1.3 Points forts (à préserver)

- L'identité visuelle isométrique est cohérente, avec le même langage de couleurs, d'icônes, d'étiquettes et d'animation d'entrée.
- Les scènes sont séparées des textes : on peut ajouter une langue sans toucher aux diagrammes.
- Le dessin est mis à jour par différence : le même objet survit d'une étape à l'autre et s'anime.
- Le terminal est **déterministe** et déduit du diagramme : diagramme et sortie ne se contredisent jamais.
- Parité PT/EN : 236 étapes dans chaque langue, avec 0 clé manquante selon le contrôle actuel.
- Aucune dépendance à l'exécution, et le site fonctionne sur n'importe quel hébergement statique.

### 1.4 Problèmes techniques identifiés

| # | Problème | Impact | Gravité |
|---|---|---|---|
| T1 | `index.html` monolithique (CSS + moteur + interface dans le même fichier) | Difficile de tester, de relire des PR et de réutiliser le moteur dans de nouveaux simulateurs | Haute |
| T2 | `term.js` mélange le moteur de l'interpréteur et les données des leçons (ajustements, YAML) | Le fichier grandit à chaque leçon | Moyenne |
| T3 | Les deux langues sont toujours chargées (environ 313 Ko) | Gaspillage au premier chargement, surtout sur mobile | Moyenne |
| T4 | Pas de `<meta description>`, d'Open Graph, de Twitter Card, de `lang` dynamique dans le `<html>` initial, de sitemap ni de robots | Pas d'aperçu sur LinkedIn et indexation faible | Haute (diffusion) |
| T5 | Routes par hash (`#pods-3`) : le robot ne voit qu'une seule page | SEO par leçon impossible sans pré-rendu | Moyenne |
| T6 | Ni tests ni CI. Les vérifications (chevauchement, parcours de toutes les étapes, balayage du terminal) n'existent que sous forme de scripts ad hoc hors du dépôt | Les régressions visuelles passent inaperçues | Haute |
| T7 | Pas de LICENSE | Juridiquement, le code n'est pas open source ; les contributions sont bloquées | Haute (décision de l'auteur) |
| T8 | Google Fonts externe | Requête vers un tiers (vie privée/LGPD) et +1 RTT | Basse |
| T9 | Points d'accès de débogage exposés (`window.__dbg`, `window.__audit`) | Inoffensifs, mais encombrent l'API globale | Basse |
| T10 | Règle globale `[hidden]{display:none!important}` (correction récente) | Correcte, mais doit rester documentée | Basse |
| T11 | Accessibilité non mesurée : le diagramme SVG n'a pas de description textuelle équivalente hors de la légende ; focus et contraste des couleurs d'état non audités ; terminal sans annonce du résultat pour les lecteurs d'écran au-delà de `aria-live` | Risque de ne pas atteindre WCAG 2.2 AA | Moyenne |
| T12 | Animation des paquets par SMIL et transitions CSS ; pas de contrôle de la vitesse | Le nouveau besoin (vitesse, avancer/reculer) exige une horloge propre | Moyenne |

### 1.5 Exactitude technique — points à revoir

| # | Point | Situation |
|---|---|---|
| P1 ✅ | Version de référence | Le contenu cite les versions v1.27 à v1.36 selon les endroits et le terminal simule la v1.31.2. Il faut **définir une version de référence unique** (ex. : celle de l'examen à la date de consultation) et l'afficher sur le site |
| P2 ✅ | Endpoints × EndpointSlice | Les leçons et le terminal utilisent `Endpoints` (4 mentions en PT) et ne citent EndpointSlice qu'une fois. L'API `Endpoints` est *deprecated* depuis la v1.33 ; le contenu doit privilégier EndpointSlice |
| P3 | Réseau : Service, kube-proxy et NetworkPolicy apparaissent comme des blocs avec des flèches | Il faut distinguer visuellement **objet déclaratif**, **contrôleur** et **plan de données**, selon l'exigence §5 |
| P4 | DNAT/SNAT, IP source et destination, ports | Pas encore affichés |
| P5 ✅ | `node-monitor-grace-period` (40 s → 50 s en v1.32) | Vérifié dans la documentation officielle : 50 s par défaut. Chronologie de « Quand un nœud tombe » recalculée (F5) |
| P6 ✅ | Poids et compétences CKA/CKAD dans `certs.js` | Consultés de nouveau le 27/11/2026 dans `cncf/curriculum` (commit `f5ab45e`), version v1.37 : CKA et CKAD correspondent 1:1. La CKS (v1.37) a été ajoutée ensuite, avec ses 26 compétences couvertes |
| P7 | Badges GA/Beta/Alpha/deprecated | Inexistants ; chaque fonctionnalité citée doit avoir son badge et sa version |
| P8 | Références officielles par leçon | Inexistantes |

---

## 2. Inventaire des fonctionnalités existantes

> État du commit `7ad7b9f`, avant la Phase 1. L'état actuel est dans « Avancement » et dans le [CHANGELOG](../CHANGELOG.md) : il y a aujourd'hui 27 leçons et 288 étapes en 6 modules, avec les onglets CKA, CKAD et CKS.

**Contenu**
- 22 leçons, 236 étapes par langue, en 5 modules :
  - Fondamentaux : intro, cluster, images.
  - Faire tourner des apps : pods, workloads, config, storage, service, network, netpol.
  - Exploitation : escala, sched, rollout, probes, nodefail, helm, observ.
  - Administration : kubeadm, trouble, extend.
  - Sécurité et vue d'ensemble : rbac, tudo.
- Chaque étape a un titre, des paragraphes, « Idée clé / Bon à savoir / Attention », « Ce qui a changé », un tableau facultatif, une commande facultative avec Copier et quatre métriques.
- Encadré « À l'examen (CKA) » par leçon, avec conseils et commandes.
- Onglets CKA et CKAD avec domaines, poids, compétences → leçons, liste de suivi persistante et ordre d'étude.

**Diagrammes**
- Moteur isométrique avec animation d'entrée (chute, apparition, tracé des lignes), caméra avec zoom, ajustement automatique de la taille et étiquettes sans chevauchement, flèches au sol à pointe unique dans le sens du flux, paquets animés (`req/heavy/hc/bad`) et mise en évidence.
- Commandes : rejouer, pause et plein écran. Raccourcis : ←, →, R, Espace et Échap.

**Terminal simulé** (10 leçons : pods, workloads, config, storage, service, network, netpol, probes, nodefail, trouble)
- `get` (pods, deploy, rs, svc, ep, nodes, ing, ds, sts, jobs, cj, cm, secret, pv, pvc, sc, netpol, events, ns, leases, gateway, httproute, all), avec `-o wide|yaml|name|jsonpath`, `-A`, `-n`, `-l`, `-w` et `--show-labels`.
- `describe`, `logs` (`--previous`, `-c`, `-l`), `exec` (env, id, cat, nc, wget, curl, nslookup), `scale`, `delete`, `run`, `create`, `apply`, `expose`, `patch`, `label`, `taint`, `rollout`, `set image`, `top`, `cordon`, `drain`, `--dry-run=client -o yaml`.
- Tubes `| grep`, `| grep -v`, `| head`, `| tail` et `| base64 -d`.
- `systemctl`, `journalctl` et `crictl` dans la leçon de dépannage.
- Fichiers YAML en lecture seule (`ls`, `cat`, `more`).
- Mention « simulé », historique (↑/↓), suggestions de commandes par étape et mise en évidence, dans le diagramme, des objets cités.

**Plateforme**
- Recherche (Ctrl K), progression par leçon (`k8s-done`), liste des compétences (`k8s-chk`), thème clair/sombre (`k8s-theme`) et langue avec détection du navigateur (`k8s-lang`).
- Liens directs par étape (`#leçon-étape`), mise en page adaptative (ordinateur, portable, mobile) et prise en charge partielle de `prefers-reduced-motion`.

---

## 3. Écarts par rapport à l'objectif

> Mise à jour du 27/11/2026 : §13 (SEO de base), §14 (documentation), §15 (tests et CI) et la version de référence du §16 ont été résolus en Phase 1. Au §9, le parcours CKS est prêt. Restent ouverts : pages par leçon et `hreflang` (§13), références par leçon et badges de maturité (§16).

| Domaine (section de la demande) | Existe déjà | Manque |
|---|---|---|
| §4 Panne de nœud | Leçon `nodefail` : 12 étapes avec chronologie, taints, tolérance, StatefulSet, out-of-service et terminal | Mode **simulateur libre** : bouton « éteindre un nœud », horloge avec vitesse, pause/avancer/reculer, temps réel × accéléré, EndpointSlices, scheduler qui choisit le nœud ; comparatif restart × replacement × failure × drain × graceful shutdown × eviction × PDB |
| §5 Réseau | Leçons `service`, `network` et `netpol` | Flux par paquet (IP, ports, DNAT/SNAT, choix de l'endpoint), même pod / même nœud / autre nœud, EndpointSlice, eBPF, MetalLB, Ingress × Gateway côte à côte, séparation objet/contrôle/plan de données, « envoyer une requête » |
| §6 Dépannage | Leçon `trouble` : 11 étapes avec terminal | Mode **incident guidé** : symptômes → enquête → hypothèses → cause racine révélée seulement après → solution. Sur les 16 scénarios, environ 7 existent sous forme d'étapes (CrashLoop, ImagePull, OOM, Pending, NotReady, Service sans endpoints, probes) ; il manque FailedMount, DNS, NetworkPolicy, PVC Pending, RBAC, Ingress/Gateway et HPA sans métriques. Commandes `auth can-i` (répond toujours « yes » aujourd'hui) et `rollout status` plus réalistes |
| §7 Autoscaling | Leçon `escala` (HPA et Cluster Autoscaler) | Curseurs (CPU, RPS, file, min/max, fenêtre de stabilisation), graphiques dynamiques, VPA, KEDA (avec RabbitMQ) et Karpenter |
| §8 YAML interactif | YAML d'exemple en lecture seule dans le terminal | YAML à côté du diagramme avec l'extrait de l'étape en évidence, explication par champ, paramètres modifiables et validés qui changent la simulation |
| §9 Parcours | Parcours unique + onglets CKA/CKAD | Parcours indépendants (Fundamentals, CKA, CKAD, Networking, Troubleshooting, Advanced Ops) et structure prête pour KCNA/KCSA/CKS |
| §10 Apprentissage | Progression, liste de suivi, recherche | Favoris, historique, « reprendre où j'en étais » (partiel), glossaire, prérequis, quiz, exercices, révision des erreurs, mode révision, exporter/importer/réinitialiser la progression |
| §11 UX | Thème, adaptatif, plein écran, raccourcis, liens directs | Contrôle de la vitesse, fil d'Ariane complet, menu latéral par parcours, audit WCAG 2.2 AA, reduced-motion complet (paquets SMIL) |
| §12 Performance | Petits fichiers, sans framework | Langue chargée à la demande, minification facultative, police hébergée sur le site, mesure avec Lighthouse (avant/après) |
| §13 SEO | — | Balises meta, OG/Twitter, image d'aperçu, sitemap, robots, Schema.org (`Course`/`LearningResource`), `hreflang`, pages statiques par leçon |
| §14 Documentation | README de 4 lignes | README EN/PT, CONTRIBUTING, CODE_OF_CONDUCT, CHANGELOG, ROADMAP, SECURITY, architecture, guides de leçon et d'animation, modèles |
| §15 Tests/CI | Scripts ad hoc hors du dépôt | Suite versionnée + GitHub Actions |
| §16 Exactitude | — | Références par leçon, badges de maturité, version de référence |

---

## 4. Décisions d'architecture proposées (ADR, à approuver)

| ADR | Proposition | Motif | Alternative écartée |
|---|---|---|---|
| **ADR-001** ✅ | **Développement centré sur Docker ; production statique sans build.** Servir, tester et mesurer toujours dans des conteneurs (`make up/test/shell/preview`) ; image `dev` basée sur `mcr.microsoft.com/playwright` en version fixe ; la CI utilise la même image. Détails dans [`docs/adr/ADR-001-docker-first.md`](adr/ADR-001-docker-first.md) | Environnement reproductible (local = CI), seul Docker est nécessaire pour contribuer ; GitHub Pages reste sans build | Outils installés sur l'hôte ; Vite/Next avec build obligatoire |
| **ADR-002** ✅ | Séparer `index.html` et `term.js` en fichiers par responsabilité (`css/`, `data/`, `i18n/`, `js/`, `js/term/`) avec des **scripts classiques** (pas de modules ES, qui ne fonctionnent pas en `file://`). Détails dans [`docs/adr/ADR-002-file-structure.md`](adr/ADR-002-file-structure.md) | Testabilité et réutilisation sans perdre l'ouverture directe du fichier ni exiger de build | Modules ES (cassent `file://`) ; garder le monolithe |
| **ADR-003** ✅ | Charger la langue active à la demande. *Mis en œuvre avec `js/boot.js` (scripts classiques en ordre, sans `import()`, pour garder `file://`). Détails dans [`docs/adr/ADR-003-lazy-language.md`](adr/ADR-003-lazy-language.md)* | Retire environ 150 Ko du premier chargement | Un bundle par langue, qui exigerait un build |
| **ADR-004** ✅ | **Moteur de simulation unique** (horloge avec vitesse, pause, pas à pas, états versionnés pour revenir dans le temps), utilisé par : panne de nœud, autoscaling, dépannage et YAML interactif. *Moteur dans `js/sim/engine.js`, relié à l'interface par le simulateur de panne de nœud (S2, `#sim/nodefail`). Détails dans [`docs/adr/ADR-004-simulation-engine.md`](adr/ADR-004-simulation-engine.md)* | Évite quatre implémentations parallèles (DRY) | Une animation ad hoc par simulateur |
| **ADR-005** ✅ | Garder les routes par hash (compatibilité) et **générer des pages statiques par leçon** (`/licao/pods/`, `/en/lesson/pods/`) avec leurs propres métadonnées, qui redirigent vers le hash. Générées par script dans la CI et versionnées, pour que Pages continue de servir la racine | SEO et aperçu par leçon sans casser de liens. *Mis en œuvre avec un changement : les pages contiennent le texte de la leçon et un bouton vers la version interactive, sans redirection (rediriger empêcherait l'indexation). Détails dans [`docs/adr/ADR-005-lesson-pages.md`](adr/ADR-005-lesson-pages.md)* | Passer à la History API, ce qui casserait les liens existants et exigerait un repli 404 |
| **ADR-006** ✅ | Valider les YAML des leçons avec `kubeconform` dans la CI, contre le schéma de la version de référence. Détails dans [`docs/adr/ADR-006-kubeconform.md`](adr/ADR-006-kubeconform.md) | « Ne rien inventer » : les manifestes deviennent vérifiables | Relecture manuelle |
| **ADR-007** ✅ | Licence : MIT pour le code et CC BY 4.0 pour le contenu. Détails dans [`docs/adr/ADR-007-license.md`](adr/ADR-007-license.md) | Décision de l'auteur | Apache-2.0 pour le code |

---

## 5. Feuille de route par priorité

Les phases suivent le document. Chaque élément est livré séparément, avec des tests et **sans publication** avant votre approbation.

### Phase 1 — Fondations (prérequis de tout le reste) ✅
1. Suite de tests versionnée à partir des scripts déjà utilisés : parcours des 236 étapes × 2 langues, audit des chevauchements, balayage du terminal et parité des traductions.
2. GitHub Actions lance les tests sur les PR, **sans toucher à la publication** (Pages continue de servir `main`/racine).
3. Refactorisation ADR-002 sans changement visuel, garantie par régression visuelle (captures avant/après).
4. Corrections d'exactitude P1, P2 et P6 (version de référence, EndpointSlice, programme consulté de nouveau avec sa date).
5. Documentation de base : README EN/PT, CONTRIBUTING, CODE_OF_CONDUCT, SECURITY, CHANGELOG et ROADMAP. LICENSE après votre choix.
6. SEO minimal : meta, OG, Twitter, image d'aperçu, `robots.txt` et `sitemap.xml`.
7. Lighthouse « avant », avec de vrais chiffres enregistrés dans `docs/lighthouse/`.

### Phase 2 — Simulations
8. Moteur de simulation (ADR-004) : horloge, vitesses 0,5× à 10×, pause, ±1 pas, recommencer, chronologie « temps réel × accéléré ».
9. Simulateur de panne de nœud sur la leçon `nodefail` (en réutilisant la scène) + panneau comparatif restart/replacement/failure/drain/graceful shutdown/eviction/PDB.
10. Réseau par paquet : mode « envoyer une requête » avec en-tête IP/port, DNAT/SNAT, choix de l'EndpointSlice, même pod / même nœud / autre nœud, couches objet/contrôle/plan de données, Ingress × Gateway, eBPF et MetalLB.
11. YAML synchronisé : panneau avec l'extrait en évidence, champs expliqués, copie et paramètres modifiables validés.

### Phase 3 — Dépannage
12. Mode incident (symptômes → enquête dans le terminal → hypothèses → cause → solution), avec la solution bloquée jusqu'à l'enquête.
13. Les 16 scénarios, en réutilisant le moteur du terminal ; `auth can-i` avec un vrai RBAC simulé.

### Phase 4 — Autoscaling
14. HPA avec curseurs et graphique (formule `desired = ceil(current × metric/target)`, fenêtre de stabilisation).
15. VPA, Cluster Autoscaler, Karpenter, KEDA + RabbitMQ.

### Phase 5 — Plateforme éducative
16. Parcours indépendants + structure pour KCNA/KCSA/CKS. *(Parcours CKS prêt le 27/11/2026 : page de l'examen, conseils par leçon et module 06 avec 5 leçons.)*
17. Quiz par leçon, révision des erreurs, mode révision, glossaire, favoris, historique, prérequis, exporter/importer/réinitialiser la progression.

### Phase 6 — Consolidation
18. Performance (ADR-003, police locale), accessibilité WCAG 2.2 AA (axe + relecture manuelle), SEO par leçon (ADR-005), Lighthouse « après », guides de leçon et d'animation, derniers ADR.

---

## 6. Backlog avec critères d'acceptation

Complexité relative : P (jusqu'à ~1 jour), M (2 à 3 jours), G (1 semaine), GG (plus d'une semaine).

| ID | Élément | Critères d'acceptation | Compl. | Dépend de |
|---|---|---|:-:|---|
| F1 ✅ | Tests E2E versionnés | `npm test` parcourt 236×2 étapes sans erreur de console ; l'audit signale 0 chevauchement ; balayage du terminal sans exception ; tourne en local et dans la CI | M | — |
| F2 ✅ | Parité i18n | Le script échoue s'il manque une clé, une étape, une légende ou un encadré d'examen dans une langue | P | — |
| F3 ✅ | GitHub Actions | Le workflow sur PR et push lance F1, F2, la vérification des liens et kubeconform ; **ne change pas** le déploiement. *Fait : F1 et F2 dans la CI, plus les jobs `manifests` (kubeconform) et `links` (lychee) de l'ADR-006.* | P | F1, F2 |
| F4 ✅ | Refactorisation en modules | Captures de toutes les étapes identiques avant/après (différence < 0,1 %) ; aucune URL ne change | G | F1 |
| F5 ✅ | Version de référence + EndpointSlice | Une constante `K8S_REF` affichée en pied de page ; textes et terminal utilisent EndpointSlice (`get endpointslices`) ; Endpoints cité comme *deprecated* | M | F4 |
| F6 ✅ | Programme CKA/CKAD consulté de nouveau | `certs.js` avec la date et le lien de la consultation ; poids et compétences vérifiés dans le dépôt officiel | P | accès web |
| F7 ✅ | Documentation open source | Fichiers du §14 présents, avec de vraies captures et des instructions d'exécution locale | M | ADR-007 |
| F8 🟡 | SEO de base | Aperçu correct dans LinkedIn Post Inspector ; `robots.txt` et `sitemap.xml` valides. *Fait : meta, OG, Twitter, JSON-LD, robots et sitemap, avec test unitaire. Reste à vérifier dans LinkedIn Post Inspector (nécessite le compte de l'auteur).* | P | — |
| F9 ✅ | Lighthouse avant | Vrais rapports JSON et HTML versionnés | P | — |
| S1 ✅ | Moteur de simulation | Tests unitaires de l'horloge : vitesse, pause, revenir à t−1 reproduit l'état exact | G | F4 |
| S2 ✅ | Simulateur de panne de nœud | L'utilisateur éteint et rallume n'importe quel worker ; Lease, Ready, taints, eviction, nouveau pod, EndpointSlice et scheduler visibles dans la chronologie ; aucun pod « ne se déplace » ; vrais délais réglables | GG | S1 |
| S3 | Comparatif des interruptions | Tableau et courte animation pour restart/replacement/failure/drain/graceful/eviction/PDB, validés dans la documentation officielle | M | S1 |
| S4 | Réseau par paquet | Pour chaque scénario du §5 : IP source→destination, port, DNAT/SNAT le cas échéant, endpoint choisi ; Service/EndpointSlice/NetworkPolicy dessinés comme des objets (pas comme des sauts) | GG | S1 |
| S5 | YAML synchronisé | Extrait de l'étape en évidence ; champs expliqués ; modification validée (ex. : `replicas` 0 à 10) qui relance la simulation | G | S1, F5 |
| T1 | Mode incident | La solution n'apparaît qu'après au moins N commandes pertinentes ou une demande d'indice ; hypothèses avec retour | G | S1 |
| T2 | 16 scénarios | Chacun avec les 10 éléments du §6, des logs et des événements au vrai format de kubectl | GG | T1 |
| A1 | HPA interactif | Le réglage du CPU/RPS change les réplicas selon la formule officielle ; graphique en direct ; fenêtre de stabilisation respectée | G | S1 |
| A2 | VPA, CA, Karpenter, KEDA + RabbitMQ | Différence workload × ressource × nœud claire ; KEDA met à l'échelle selon la file, y compris vers 0 | GG | A1 |
| E1 🟡 | Parcours | 6 parcours, chaque leçon reliée à des objectifs officiels datés | G | F6 |
| E2 🟡 | Quiz et révision | Quiz par leçon, révision des erreurs, mode révision par certification. *Fait : examens blancs KCNA et KCSA (30 questions chacun, poids officiels, correction avec explication et lien). Reste : quiz par leçon* | G | E1 |
| E3 | Progression complète | Favoris, historique, reprendre, exporter/importer/réinitialiser (JSON) | M | — |
| E4 | Glossaire | Termes avec lien vers la leçon et la documentation officielle ; recherche intégrée | M | — |
| C1 | Accessibilité AA | axe sans violation sérieuse ; navigation 100 % au clavier ; reduced-motion désactive les paquets | G | F4 |
| C2 | Performance | Lighthouse ≥ 90 (quand c'est possible), langue à la demande, police locale | M | F4, F9 |
| C3 ✅ | SEO par leçon | Pages statiques par leçon avec leur propre OG et hreflang ; l'ancien hash fonctionne toujours | G | F4 |

---

## 7. Dépendances entre fonctionnalités

```
F1 ─┬─ F3 (CI)
F2 ─┘
F1 ── F4 (modules) ─┬─ F5 ── S5
                    ├─ S1 (moteur de simulation) ─┬─ S2, S3, S4
                    │                             ├─ T1 ── T2
                    │                             └─ A1 ── A2
                    ├─ C1, C2, C3
F6 ── E1 ── E2
ADR-007 (licence) ── F7
```

---

## 8. Stratégie de test

| Type | Outil (dev uniquement) | Ce qui est validé |
|---|---|---|
| Unitaire | `node:test` (natif, sans dépendance) | Projection iso, routes des flèches, `deconflict`, moteur du terminal (`exec` pur), horloge de la simulation |
| Intégration | `node:test` + jsdom (facultatif) | `derive()` diagramme → état ; parité scène × texte |
| E2E | Playwright | Navigation dans toutes les étapes, changement de langue et d'onglet, terminal, recherche, raccourcis |
| Régression visuelle | Playwright `toHaveScreenshot` | Une capture par étape × 3 largeurs (390, 1280, 1920) |
| Chevauchement | Script d'audit actuel (`__audit`) | 0 chevauchement de blocs, de flèches et d'étiquettes |
| Accessibilité | `@axe-core/playwright` | La part automatisable de WCAG 2.2 AA |
| Traductions | Script Node | Clés et structure identiques PT/EN |
| Liens | `lychee` (GitHub Action) | Liens externes et ancres |
| Manifestes | `kubeconform` | Tous les YAML des leçons et du terminal contre le schéma de la version de référence |
| Performance | Lighthouse CI | Rapports versionnés (sans chiffres inventés) |

---

## 9. Comment voir les changements avant publication

Jusqu'à votre autorisation, **rien ne va dans `main` ni sur GitHub Pages**. Options d'aperçu, au choix :

1. **Sur votre ordinateur** : j'envoie un `.zip` avec les fichiers. Vous le décompressez, lancez `python3 -m http.server 8082` dans le dossier, puis ouvrez `http://localhost:8082`.
2. **Branche d'aperçu sur GitHub** (ex. : `preview`), sans toucher à `main`. Exige l'autorisation de *push* sur cette branche.
3. **Page d'aperçu privée** séparée, visible de vous seul, sans toucher à la version publiée.

---

## 10. Risques, limites et points en suspens

- **Périmètre très large :** les six phases représentent plusieurs semaines de travail. La livraison est progressive, une étape approuvée à la fois.
- **Exactitude :** le comportement des composants, les poids des examens et les statuts GA/Beta doivent être vérifiés dans les sources officielles. F6 et P1 ont été résolus en Phase 1 en consultant ces sources (27/11/2026) ; chaque nouvelle affirmation demande la même vérification.
- **SEO avec hash :** ne se résout vraiment qu'avec des pages statiques par leçon (ADR-005).
- **Lighthouse :** les chiffres seront réellement mesurés (Chrome headless). Aucun résultat ne sera estimé.
- **Licence :** décidée par l'auteur : MIT pour le code et CC BY 4.0 pour le contenu ([ADR-007](adr/ADR-007-license.md)).
- **Outils de dev** (Playwright, axe, kubeconform) : uniquement dans la CI et l'environnement local, jamais sur le site publié.

### Approbations
1. ✅ ADR-001 et ADR-002 : approuvés et mis en œuvre.
2. ✅ Licence (ADR-007) : MIT + CC BY 4.0.
3. ✅ Aperçu : serveur local dans Docker (`make up`, port 8082) et aperçu privé dans Claude.
4. ✅ Phase 1 autorisée, terminée et publiée.
5. ✅ ADR-003, ADR-004 (moteur), ADR-005 et ADR-006 mis en œuvre (27/11/2026). Tous les ADR du plan sont acceptés.
6. ✅ S2 : simulateur de panne de nœud dans l'interface, avec le moteur (27/11/2026).
7. ⏳ Suite de la Phase 2 : S3 (comparatif des interruptions), S4 (réseau par paquet) et S5 (YAML synchronisé).

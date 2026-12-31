# ADR-004 — Un moteur de simulation unique

- **Statut :** accepté et mis en œuvre (27/11/2026). Première utilisation dans l'interface : le simulateur « quand un nœud tombe » (S2, `#sim/nodefail`).
- **Date :** 27/11/2026
- **Contexte du plan :** `docs/IMPLEMENTATION_PLAN.md`, Phase 2 (S1) puis S2, S4, S5, T1 et A1

## Contexte

À partir de la Phase 2, il faut des simulations où le temps compte : panne de nœud (Lease toutes les 10 s, NotReady après 50 s, expulsion après 300 s), réseau par paquet, autoscaling avec fenêtre de stabilisation et incidents guidés. Toutes ont les mêmes besoins : lancer, mettre en pause, changer la vitesse, avancer ou reculer d'un pas, sauter à un instant et recommencer. Le faire séparément dans chaque simulateur répéterait du code et donnerait des comportements différents aux mêmes boutons.

## Décision

Un seul moteur, dans `js/sim/engine.js`, exposé comme `window.K8SSIM` (script classique, comme le reste du site, conformément à l'[ADR-002](ADR-002-file-structure.md)).

1. **Définition déclarative :** `K8SSIM.create({ init, events, tick, dt, until, every })`.
   - `init` : état initial (objet simple, copiable).
   - `events` : événements planifiés `{ at, id, apply(state, t) }`, appliqués à l'instant exact et dans l'ordre de déclaration quand ils tombent au même instant.
   - `tick(state, t)` : règle continue appliquée à chaque pas (ex. : renouveler le Lease toutes les 10 s).
   - `dt` : taille du pas, en secondes de simulation (1 par défaut). `until` : fin.
2. **Temps discret et déterministe :** le temps avance par pas entiers de `dt`. L'état à `t = 0` est toujours `init` ; un événement avec `at: 0` vaut à partir du premier pas.
3. **Pas d'horloge propre :** l'appelant utilise `advance(ms)` avec le temps réel écoulé (par exemple depuis `requestAnimationFrame`). Le moteur convertit ce temps selon la vitesse (0,5× à 10×) et accumule les fractions. Il peut ainsi être testé sans attendre le temps réel.
4. **Revenir dans le temps :** points de restauration tous les `every` pas (10 par défaut). Pour reculer, le moteur restaure le point précédent et réapplique les pas. Comme `apply` et `tick` sont des fonctions de l'état, le résultat est exactement celui du premier passage, y compris l'historique des événements.
5. **Sortie immuable :** `get()` et les abonnés (`on`) reçoivent `{ t, tick, state, speed, playing, log, done }` figé. L'interface dessine à partir de là et ne peut pas modifier la simulation par accident.
6. **Commandes :** `play`, `pause`, `toggle`, `setSpeed`, `stepForward`, `stepBack`, `seek(t)`, `restart`, `nextEventAt()` (pour « aller au prochain événement ») et `events()` (pour dessiner la chronologie).
7. **Actions de l'utilisateur :** `act({ id, apply })` planifie une action au pas suivant (ex. : éteindre un nœud maintenant). Elle efface les actions de l'utilisateur situées **après** elle, et les actions au même instant s'additionnent : revenir dans le temps et agir de nouveau crée un nouveau futur, comme annuler et refaire. Les points de restauration à partir de là sont jetés et recalculés.

## Vérification

`tests/unit/sim.test.mjs` (15 tests) utilise un modèle « un nœud tombe » avec les délais de la leçon `nodefail` :

- l'horloge n'avance que pendant la lecture, à la vitesse choisie (1×, 10×, 0,5×), et accumule des images de 16 ms ;
- la vitesse reste entre 0,5× et 10× ;
- les événements se déclenchent à l'instant exact et entrent dans l'historique ;
- revenir à n'importe quel instant (avant, après et entre des points de restauration) donne le même état et le même historique que la première fois ;
- le pas à pas met en pause ; il ne va ni avant 0 ni après la fin, et s'arrête seul à la fin ;
- l'instantané est immuable, et recommencer ramène à l'état initial ;
- même définition, même chronologie, quel que soit le rythme de `advance` ;
- une définition invalide échoue avec un message clair ;
- les actions de l'utilisateur valent au pas suivant, créent un nouveau futur quand on revient dans le temps et s'additionnent au même instant.

## Première utilisation : simulateur « quand un nœud tombe » (S2)

- `js/sim/nodefail.js` : le modèle seul (état et règles, sans dessin), avec les valeurs par défaut de la v1.37 réglables à l'écran. Règles : Lease toutes les 10 s ; NotReady et taint `unreachable:NoExecute` après 50 s sans Lease ; les pods du nœud sortent de l'EndpointSlice (avant cela, les requêtes vers eux échouent) ; expulsion après 300 s (les pods restent Terminating) ; le ReplicaSet ne compte pas les Terminating et en crée un autre ; le scheduler choisit le nœud Ready avec le moins de pods ; le StatefulSet attend la disparition de l'ancien pod ; au retour du nœud, le kubelet confirme la suppression. Aucun pod ne change de nœud.
- `js/sim/ui.js` : l'écran, dessiné avec le même `paint()` que les leçons. Commandes : lancer/pause, vitesse, ±1 s (flèches du clavier), aller au prochain événement, barre de temps, éteindre/rallumer chaque nœud et régler les délais.
- Les trois fichiers ne sont téléchargés qu'à l'ouverture du simulateur (`window.K8S_load` dans `js/boot.js`) ; le premier chargement du site ne change pas.
- Tests : `tests/unit/sim-nodefail.test.mjs` (8, avec les instants exacts de chaque transition et la garantie qu'aucun pod ne change de nœud) et `tests/e2e/sim.spec.mjs` (parcours complet dans l'interface, en PT et EN).

## Alternatives envisagées

- **Une animation propre à chaque simulateur :** répète du code et donne des commandes différentes à chaque endroit.
- **Garder l'état de tous les pas :** plus simple, mais croît sans limite dans les longues simulations ; les points de restauration avec réapplication donnent le même résultat avec une mémoire limitée.
- **Une animation CSS/SMIL qui contrôle le temps :** ne permet ni de revenir à un état exact ni de tester sans navigateur.

## Conséquences

- Les nouveaux simulateurs ne décrivent que l'état, les événements et les règles, et réutilisent l'horloge, les commandes et la chronologie.
- `apply` et `tick` ne peuvent dépendre de rien hors de l'état (hasard, horloge système). Si un jour il faut du hasard, il entrera sous forme de graine dans l'état.
- Le moteur n'est pas chargé par `index.html` : il arrive à la demande avec le simulateur, pour ne pas télécharger de code inutile.

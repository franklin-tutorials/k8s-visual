# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Kubernetes Visual: a static, trilingual (PT-BR / EN / FR) interactive Kubernetes course. GitHub Pages serves the root of `main` directly: **no build, no runtime dependencies**.

## Commands

Development is Docker-first (ADR-001). `make` targets, with the plain equivalent for Windows without `make`:

| Task | make | without make |
|---|---|---|
| Site at http://localhost:8082 (edit and reload) | `make up` | `docker compose up site` |
| All tests | `make test` | `docker compose --profile dev run --rm dev npm test` |
| Unit / parity / E2E only | `make test-unit` / `test-i18n` / `test-e2e` | same, with `npm run test:unit` / `test:i18n` / `test:e2e` |
| Regenerate lesson pages + sitemap | `make pages` | `docker compose --profile dev run --rm dev node scripts/gen-lesson-pages.mjs` |
| Validate lesson YAMLs with kubeconform | `make manifests` | – |

If `package.json` or the lockfile changes, rebuild with `docker compose --profile dev build dev` (the `make` targets do this). The Playwright image version in `docker/Dockerfile.dev` must match `@playwright/test`.

Unit and parity tests have no dependencies, so they also run directly with Node ≥ 22:

```bash
node --test tests/unit/term.test.mjs                                  # one file
node --test --test-name-pattern="CrashLoop" tests/unit/term.test.mjs  # one test
node tests/tools/i18n-parity.mjs
node tests/tools/serve.mjs                                            # site at http://localhost:4173
```

One E2E test:

```bash
docker compose --profile dev run --rm dev npx playwright test tests/e2e/quiz.spec.mjs --project=desktop -g "name"
```

The generators (`scripts/gen-*.mjs`) have no dependencies either and run directly with Node, on Windows too.

There is no linter. CI (`.github/workflows/test.yml`) runs the tests, kubeconform on the lesson YAMLs, and lychee on the links of every `.md`.

## Architecture

`docs/ARCHITECTURE.md` has the full file map; decisions are in `docs/adr/` (architecture changes need a new ADR).

**Classic scripts, not ES modules** (ADR-002), so that `index.html` also opens from `file://`. Do not introduce `import`/`import()` in site code. Top-level `const`/`let`/`function` are shared across the `js/*.js` files, so load order matters and top-level names must be unique across files. `index.html` loads data, terminal and `geometry.js`; then `js/boot.js` picks the language and injects `i18n/<lang>.js` → `content.js` → `renderer.js` → `ui.js`. Mock exams and simulators load on demand through `window.K8S_load`.

**A lesson is split by concern and joined by id and step index** in `js/content.js` (`buildL`):
- `data/scenes.js`: order (`LESSON_ORDER`) and, per step, a function `s()` returning the language-neutral scene `{e: entities, f: animated flows, l: static lines}`.
- `i18n/pt.js`, `i18n/en.js` and `i18n/fr.js`: `les.<id>` (texts, one entry per step) and `cap.<id>` (captions, one per step).
- `i18n/labels.js`: words drawn inside diagrams, via `tl('key')`, for all languages. They cannot live in the per-language files, because only the active language is loaded.

**Rendering:** `show()` in `js/ui.js` routes on the hash (`#<lesson>-<step>`, `#cka`, `#ckad`, `#cks`, `#quiz`, `#sim/<id>`). `paint()` in `js/renderer.js` diffs the scene by entity `id`: same id across steps animates, new ids drop in, missing ids fade out. Keep ids stable for the same object.

**The simulated terminal reads the diagram.** On each step the scene is rebuilt with `LANG='en'` and passed to `K8STERM.step()`, which derives pods, nodes and Services from it. Changing a scene (ids, labels, states) can therefore change `kubectl` output. Per-step adjustments go in `OV` in `js/term/lessons.js`; `js/term/engine.js` rarely needs edits. Output must be deterministic and presented as a simulation.

**Simulators** (`js/sim/`, ADR-004): `engine.js` is a DOM-free clock that rewinds by replaying from checkpoints. `apply` and `tick` must depend only on the state: no randomness, no system clock. Models hold only state and rules; `ui.js` draws them with the same `paint()`.

**Tests** load the site scripts into a Node `vm` context (`loadSite` in `tests/tools/load.mjs`). E2E tests use the hooks `window.__dbg` and `window.__audit()` (links crossing blocks) from `js/ui.js`, and block external network access.

## Content rules

- Change PT, EN and FR together (`fr.js` matches `en.js` line by line; see ADR-008 for French conventions), with the same steps, paragraphs, fields and metrics; the parity test enforces it.
- After changing a lesson's texts, `cmd`, `min`, `lvl` or order, regenerate and commit the static pages. `licao/`, `en/lesson/`, `fr/lecon/` and `sitemap.xml` are generated: never edit them by hand (the generator deletes `licao/`, `en/` and `fr/` entirely). The sitemap date is the `DATE` constant in the generator; update it when publishing content changes.
- After changing `data/quiz/*.js`, run `scripts/gen-quiz-refs.mjs` to regenerate `docs/quiz-references.md`.
- Technical facts must be backed by official sources for the Kubernetes version in `data/meta.js`. Do not invent commands, flags, outputs or exam weights.
- Diagrams: never show a pod moving between nodes; show the controller creating a new one. Links must not cross blocks (E2E fails).
- Text style: simple language for someone outside IT, then the technical name.
- To add a lesson, follow `docs/guides/NEW_LESSON.md`; for scene helpers and flow kinds, see `docs/guides/ANIMATIONS.md`.

Code comments, test names and commit messages (`feat(scope): …`) are in Portuguese; ADRs, `docs/IMPLEMENTATION_PLAN.md`, `docs/lighthouse/README.md` and the generated `docs/quiz-references.md` are in French; `README.md` is in French (counterparts: `README.en.md`, `README.pt-BR.md`; update all three); `CHANGELOG.md`, `docs/ARCHITECTURE.md` and the guides are in English.

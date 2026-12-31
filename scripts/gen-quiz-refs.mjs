// Gera docs/quiz-references.md com todos os links de documentação usados nas questões dos simulados.
// O job "links" do CI (lychee) verifica os .md, então um link quebrado numa questão quebra o CI.
//   node scripts/gen-quiz-refs.mjs          → grava o arquivo
//   node scripts/gen-quiz-refs.mjs --check  → confere se está atualizado
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadSite, ROOT } from '../tests/tools/load.mjs';

export const FILE = 'docs/quiz-references.md';
export function build() {
  const { K8SQUIZ } = loadSite(['data/quiz/kcna.js', 'data/quiz/kcsa.js']);
  let md = '# Examens blancs : références des questions\n\nFichier généré par `scripts/gen-quiz-refs.mjs` à partir de `data/quiz/*.js`. Ne le modifiez pas à la main.\nLe job `links` de la CI vérifie chaque adresse.\n';
  for (const id of ['kcna', 'kcsa']) {
    const Q = K8SQUIZ[id];
    md += `\n## ${Q.name}\n\n- Programme : <${Q.source}>\n`;
    for (const q of Q.q) md += `- ${q.id}: ${q.ref ? `<${q.ref}>` : 'sans lien (concept général)'}\n`;
  }
  return md;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const md = build(), p = resolve(ROOT, FILE);
  if (process.argv.includes('--check')) {
    if (!existsSync(p) || readFileSync(p, 'utf8') !== md) { console.error(`✗ ${FILE} desatualizado. Rode: node scripts/gen-quiz-refs.mjs`); process.exit(1); }
    console.log(`✓ ${FILE} atualizado`);
  } else { writeFileSync(p, md); console.log(`✓ ${FILE} gravado`); }
}

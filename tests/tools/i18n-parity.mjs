// Confere a paridade PT-BR × EN-US × FR: mesmas chaves, mesmas lições, mesmos passos e campos.
// O português é a referência; cada outro idioma é comparado com ele.
import { loadSite } from './load.mjs';

const w = loadSite(['i18n/labels.js', 'i18n/pt.js', 'i18n/en.js', 'i18n/fr.js']);
const pt = w.TXT.pt;
const errors = [];
const keys = o => Object.keys(o || {}).sort();
const diff = (a, b) => a.filter(k => !b.includes(k));

for (const lang of ['en', 'fr']) {
  const tx = w.TXT[lang], X = lang.toUpperCase();
  for (const sec of ['ui', 'lbl', 'kinds', 'lv']) {
    const a = keys(pt[sec]), b = keys(tx[sec]);
    diff(a, b).forEach(k => errors.push(`${sec}.${k}: falta em ${X}`));
    diff(b, a).forEach(k => errors.push(`${sec}.${k}: falta em PT (existe em ${X})`));
  }
  if ((pt.mods || []).length !== (tx.mods || []).length) errors.push(`mods: quantidade diferente em ${X}`);

  for (const id of new Set([...keys(pt.les), ...keys(tx.les)])) {
    const a = pt.les[id], b = tx.les[id];
    if (!a || !b) { errors.push(`les.${id}: falta em ${a ? X : 'PT'}`); continue; }
    if (a.steps.length !== b.steps.length) errors.push(`les.${id}: ${a.steps.length} passos em PT, ${b.steps.length} em ${X}`);
    if ((a.ml || []).length !== (b.ml || []).length) errors.push(`les.${id}.ml: tamanho diferente em ${X}`);
    if ((a.goals || []).map(g => g[1]).join() !== (b.goals || []).map(g => g[1]).join()) errors.push(`les.${id}.goals: objetivos diferentes em ${X}`);
    for (const ex of ['exam', 'examD', 'examS']) {
      if (!!a[ex] !== !!b[ex]) errors.push(`les.${id}.${ex}: só em PT ou só em ${X}`);
      else if (a[ex] && (a[ex].t.length !== b[ex].t.length || (a[ex].c || []).length !== (b[ex].c || []).length)) errors.push(`les.${id}.${ex}: itens diferentes em ${X}`);
    }
    a.steps.forEach((s, i) => {
      const t = b.steps[i]; if (!t) return;
      const fa = keys(s).filter(k => s[k] != null), fb = keys(t).filter(k => t[k] != null);
      if (fa.join() !== fb.join()) errors.push(`les.${id}[${i + 1}]: campos PT=${fa} ${X}=${fb}`);
      if ((s.p || []).length !== (t.p || []).length) errors.push(`les.${id}[${i + 1}].p: parágrafos ${s.p.length}×${t.p.length} em ${X}`);
      if ((s.m || []).length !== (t.m || []).length) errors.push(`les.${id}[${i + 1}].m: métricas diferentes em ${X}`);
      if ((s.tbl?.r || []).map(r => r.length).join() !== (t.tbl?.r || []).map(r => r.length).join()) errors.push(`les.${id}[${i + 1}].tbl: tabela diferente em ${X}`);
    });
    const ca = (pt.cap || {})[id], cb = (tx.cap || {})[id];
    if ((ca || []).length !== (cb || []).length) errors.push(`cap.${id}: legendas ${ca?.length}×${cb?.length} em ${X}`);
  }
}

const lessons = keys(pt.les), total = lessons.reduce((n, id) => n + pt.les[id].steps.length, 0);
if (errors.length) { console.error(`✗ Paridade PT/EN/FR: ${errors.length} problema(s)\n  ` + errors.join('\n  ')); process.exit(1); }
console.log(`✓ Paridade PT/EN/FR: ${lessons.length} lições, ${total} passos em cada idioma`);

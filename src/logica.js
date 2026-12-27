/* Formules uit de propositielogica lezen, uitrekenen en in een waarheidstabel zetten. */
const lees = tekst => {
  const s = tekst.replace(/<=>|<->/g, '⇔').replace(/=>|->/g, '⇒').replace(/&&?|\^/g, '∧').replace(/\|\|?/g, '∨').replace(/[!~]/g, '¬').trim();
  const tok = s.match(/[A-Za-z][\w₀-₉]*|\S/gu) || []; let i = 0;
  const eet = t => tok[i] === t && ++i;
  const atoom = () => {
    if (eet('¬')) { const a = atoom(); return { op: '¬', a, v: m => !a.v(m) }; }
    if (eet('(')) { const a = laag(0); if (!eet(')')) throw Error('Er ontbreekt een haakje „)”.'); return a; }
    if (/^[A-Za-z]/.test(tok[i] || '')) { const x = tok[i++]; return { x, v: m => m[x] }; }
    throw Error(tok[i] ? `Onverwacht teken op plaats ${tok.slice(0, i).join('').length + 1}.` : 'De formule is niet af.');
  };
  // van zwakste naar sterkste binding
  const LAAG = [['⇔', (a, b) => a === b], ['⇒', (a, b) => !a || b], ['∨', (a, b) => a || b], ['∧', (a, b) => a && b]];
  const laag = n => {
    if (n === 4) return atoom();
    const [op, f] = LAAG[n]; let a = laag(n + 1);
    while (eet(op)) { const l = a, r = op === '⇒' ? laag(n) : laag(n + 1); a = { op, a: l, b: r, v: m => f(l.v(m), r.v(m)) }; }
    return a;
  };
  const uit = laag(0); if (i < tok.length) throw Error(`Onverwacht teken op plaats ${tok.slice(0, i).join('').length + 1}.`);
  return uit;
};
const STERK = { '⇔': 0, '⇒': 1, '∨': 2, '∧': 3, '¬': 4 };
const schrijf = f => {
  if (f.x) return f.x;
  const om = (g, rechts) => g.op && (STERK[g.op] < STERK[f.op] || (g.op !== '¬' && (f.op === '⇒' || f.op === '⇔')) || (rechts && g.op === f.op && f.op !== '¬')) ? `(${schrijf(g)})` : schrijf(g);
  return f.op === '¬' ? `¬${om(f.a)}` : `${om(f.a)} ${f.op} ${om(f.b, true)}`;
};
const letters = f => [...new Set(f.x ? [f.x] : [...letters(f.a), ...(f.b ? letters(f.b) : [])])].sort();
const werelden = vars => Array.from({ length: 2 ** vars.length }, (_, i) => Object.fromEntries(vars.map((v, k) => [v, !!(i >> (vars.length - 1 - k) & 1)])));
const tf = v => `<td class="${v ? 'tv waar' : 'tv onwaar'}">${v ? 'T' : 'F'}</td>`;
/* kolommen: formules als tekst; rij(m, i) geeft attributen voor een rij, extra(m, i) een laatste cel */
const waarheidstabel = (vars, kolommen, { rijen = werelden(vars), rij, extra, kop = '' } = {}) => {
  const f = kolommen.map(lees);
  return `<div class="schuif"><table class="smal tabelwaar"><tr>${[...vars, ...kolommen].map(k => `<th scope="col">${k}</th>`).join('')}${kop}</tr>${rijen.map((m, i) => `<tr ${rij?.(m, i) || ''}>${vars.map(v => tf(m[v])).join('')}${f.map(g => tf(g.v(m))).join('')}${extra?.(m, i) || ''}</tr>`).join('')}</table></div>`;
};
const alsModel = (vars, m) => `{${vars.map(v => (m[v] ? '' : '¬') + v).join(', ')}}`;

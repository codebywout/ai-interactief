/* Les 10 · gedeeld: leren uit ervaring. Het toeval heeft een vast startgetal, zodat elke pagina altijd dezelfde getallen toont. */
const toeval10 = z => () => { z = z + 0x6D2B79F5 | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const trek10 = (w, u) => { let q = u(); for (const x of w) if ((q -= x[1]) <= 0) return x; return w.at(-1); };

/* De weg naar de aula: kleine wereld om mee te rekenen. γ = 1.
   Een stap is [toestand, actie, volgende, reward]. In de eerste delen kiest een vaste policy telkens dezelfde actie. */
const STAD = { S: ['Kot', 'Bib', 'Plein', 'Werf', 'Aula'], A: s => ({ Kot: ['Fiets', 'Bus'], Bib: ['Fiets'], Plein: ['Kort', 'Lang'], Werf: ['Fiets'], Aula: [] })[s], P: (s, a) => ({ KotFiets: [['Plein', 1, -2]], KotBus: [['Aula', 1, 4]], BibFiets: [['Plein', 1, -2]], PleinKort: [['Aula', .75, 10], ['Werf', .25, -1]], PleinLang: [['Aula', 1, 6]], WerfFiets: [['Aula', 1, 2]] })[s + a] };
const KORT10 = { Kot: 'Fiets', Bib: 'Fiets', Plein: 'Kort', Werf: 'Fiets' };
const EP10 = [
  [['Kot', 'Fiets', 'Plein', -2], ['Plein', 'Kort', 'Aula', 10]],
  [['Kot', 'Fiets', 'Plein', -2], ['Plein', 'Kort', 'Werf', -1], ['Werf', 'Fiets', 'Aula', 2]],
  [['Bib', 'Fiets', 'Plein', -2], ['Plein', 'Kort', 'Aula', 10]],
  [['Bib', 'Fiets', 'Plein', -2], ['Plein', 'Kort', 'Aula', 10]]];
/* Som van de rewards vanaf elk bezoek */
const vanaf10 = (e, s) => e.flatMap((x, i) => x[0] === s ? [som9(e.slice(i).map(y => y[3]))] : []);
const direct10 = (E, s) => { const r = E.flatMap(e => vanaf10(e, s)); return r.length ? som9(r) / r.length : null; };

/* Q-learning op de robot van les 9. Geeft Q na elk gevraagd aantal episodes. kies(Qs, N, u, n) kiest de index van een actie. */
function qrobot10(punten, { zaad = 1, alfa = n => 60 / (59 + n), kies = (q, n, u) => Math.floor(u() * 4), start = null } = {}) {
  const u = toeval10(zaad), Q = Object.fromEntries(OPEN9.map(s => [s, [0, 0, 0, 0]])), N = Object.fromEntries(OPEN9.map(s => [s, [0, 0, 0, 0]])), uit = {}, max = Math.max(...punten);
  const bewaar = n => { if (punten.includes(n)) uit[n] = Object.fromEntries(OPEN9.map(s => [s, [...Q[s]]])); }; bewaar(0);
  for (let n = 1; n <= max; n++) {
    let s = start || START9;
    for (let t = 0; t < 200 && OPEN9.includes(s); t++) { const i = kies(Q[s], N[s], u, n), [z, , r] = trek10(WANDEL9.P(s, KR9[i]), u); N[s][i]++; Q[s][i] += alfa(N[s][i]) * (r + G9 * (OPEN9.includes(z) ? Math.max(...Q[z]) : 0) - Q[s][i]); s = z; }
    bewaar(n);
  }
  return uit;
}
/* Een vaste policy volgen en drie schattingen van de utility bijhouden: model-based, direct evaluation en TD */
function vast10(punten, zaad = 1) {
  const u = toeval10(zaad), T = {}, D = Object.fromEntries(OPEN9.map(s => [s, [0, 0]])), U = Object.fromEntries(VRIJ9.map(s => [s, 0])), N = Object.fromEntries(OPEN9.map(s => [s, 0])), uit = {};
  for (let n = 1; n <= Math.max(...punten); n++) {
    let s = START9; const pad = [];
    while (OPEN9.includes(s) && pad.length < 300) { const [z, , r] = trek10(WANDEL9.P(s, PR9[s]), u); pad.push([s, r]); ((T[s] ||= {})[z] ||= [0, r])[0]++; N[s]++; U[s] += 60 / (59 + N[s]) * (r + G9 * U[z] - U[s]); s = z; }
    let g = 0; for (const [q, r] of pad.reverse()) { g = r + G9 * g; D[q][0] += g; D[q][1]++; }
    if (punten.includes(n)) {
      const m = { S: VRIJ9, A: q => T[q] ? ['x'] : [], P: q => { const t = som9(Object.values(T[q]).map(v => v[0])); return Object.entries(T[q]).map(([z, [k, r]]) => [z, k / t, r]); } }, M = evalueer9(m, Object.fromEntries(OPEN9.map(q => [q, 'x'])), G9);
      uit[n] = { M, D: Object.fromEntries(OPEN9.map(q => [q, D[q][1] ? D[q][0] / D[q][1] : 0])), U: { ...U } };
    }
  }
  return uit;
}
const rms10 = (V, W = UR9) => Math.sqrt(som9(OPEN9.map(s => (V[s] - W[s]) ** 2)) / OPEN9.length);

/* Bandit: drie armen met een vast, onbekend gemiddelde. Geeft de gemiddelde regret per methode. */
const ARM10 = [4, 5, 6.5], ruis10 = u => (u() + u() + u() - 1.5) * 4;
const METH10 = { greedy: q => top10(q), eps: (q, n, u) => u() < .1 ? Math.floor(u() * 3) : top10(q), dalend: (q, n, u, t) => u() < 10 / t ? Math.floor(u() * 3) : top10(q), bonus: (q, n) => top10(q.map((x, i) => n[i] ? x + 10 / n[i] : 1e9)) };
const top10 = q => q.indexOf(Math.max(...q));
function bandiet10(kies, T, runs, zaad = 5) {
  const u = toeval10(zaad), R = Array(T + 1).fill(0);
  for (let k = 0; k < runs; k++) { const q = [0, 0, 0], n = [0, 0, 0]; let g = 0; for (let t = 1; t <= T; t++) { const i = kies(q, n, u, t); n[i]++; q[i] += (ARM10[i] + ruis10(u) - q[i]) / n[i]; g += 6.5 - ARM10[i]; R[t] += g / runs; } }
  return R;
}

/* Kaartje van de weg naar de aula. U: getal per plaats, nu: gekleurde pijlen, punt: klasse per plaats, alles: ook de extra acties */
const PLEK10 = { Kot: [46, 52], Bib: [46, 150], Plein: [176, 100], Werf: [288, 158], Aula: [372, 70] };
function stad10({ U = {}, nu = [], punt = {}, alles = false } = {}) {
  const L = [['Kot>Plein', 'M82 64L139 86', 0], ['Bib>Plein', 'M82 138L139 114', 0], ['Plein>Aula', 'M212 94L334 74', alles ? ['Kort', 272, 72] : 0], ['Plein>Werf', 'M210 118L252 140', alles ? ['Kort', 222, 144] : 0], ['Werf>Aula', 'M318 140L350 92', 0], ...(alles ? [['Lang', 'M176 78C190 30 300 24 344 48', ['Lang', 228, 44]], ['Bus', 'M76 30C150 -4 340 0 376 48', ['Bus', 180, 8]]] : [])];
  return `<div class="schuif"><svg class="beeld stad10" style="max-width:440px;--min:260px" viewBox="0 -4 416 190" role="img" aria-label="Plaatsen: Kot, Bib, Plein, Werf en Aula"><defs>${['', 'nu'].map(n => `<marker id="punt10${n}" class="${n}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L8 4L0 8z"/></marker>`).join('')}</defs>${L.map(([k, d, t]) => { const n = nu.includes(k) ? 'nu' : ''; return `<path class="weg10 ${n}" d="${d}" marker-end="url(#punt10${n})"/>${t ? `<text class="naam10" x="${t[1]}" y="${t[2]}">${t[0]}</text>` : ''}`; }).join('')}${Object.entries(PLEK10).map(([k, [x, y]]) => `<g class="punt ${punt[k] || ''}"><rect x="${x - 36}" y="${y - 21}" width="72" height="42" rx="4"/><text x="${x}" y="${k in U ? y - 8 : y}">${k}</text>${k in U ? `<text x="${x}" y="${y + 10}" style="font-weight:400">${U[k]}</text>` : ''}</g>`).join('')}</svg></div>`;
}
/* De episodes als regels. nu = [episode, stap] kleurt één overgang, wie(s) kleurt plaatsen. */
const eps10 = (E, { nu = [-1, -1], wie = () => '' } = {}) => `<div class="eps10">${E.map((e, i) => `<p><b>${i + 1}</b>${e.map(([s, , , r], j) => `<span class="${i === nu[0] && j === nu[1] ? 'nu' : wie(s)}">${s}</span><i>${komma(r)} →</i>`).join('')}<span>${e.at(-1)[2]}</span></p>`).join('')}</div>`;
const som10 = r => `<div class="som9">${r.map(x => `<p>${x}</p>`).join('')}</div>`;
const HK10 = v => v < 0 ? `(${komma(v)})` : komma(v);

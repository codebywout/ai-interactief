/* Gedeeld door les 9 en 10: MDP's oplossen en tekenen.
   Een MDP is { S, A(s), P(s, a) → [[s′, kans, reward]], eind: [toestanden zonder acties] }. */
const som9 = r => r.reduce((x, y) => x + y, 0), k9 = (v, n = 2) => { const t = Math.abs(v).toFixed(n).replace('.', ','); return (v < 0 && /[1-9]/.test(t) ? '−' : '') + t; };
const groot9 = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');
const nul9 = m => Object.fromEntries(m.S.map(s => [s, 0]));
const q9 = (m, s, a, U, g) => som9(m.P(s, a).map(([t, p, r]) => p * (r + g * U[t])));
const max9 = (m, s, U, g) => m.A(s).length ? Math.max(...m.A(s).map(a => q9(m, s, a, U, g))) : 0;
/* Bij gelijke waarden blijft de huidige actie staan, anders wint de eerste */
const arg9 = (m, s, U, g, nu) => { const b = max9(m, s, U, g), gelijk = m.A(s).filter(a => q9(m, s, a, U, g) > b - 1e-9); return gelijk.includes(nu) ? nu : gelijk[0]; };
const ronde9 = (m, U, g) => Object.fromEntries(m.S.map(s => [s, max9(m, s, U, g)]));
const policy9 = (m, U, g, pi = {}) => Object.fromEntries(m.S.filter(s => m.A(s).length).map(s => [s, arg9(m, s, U, g, pi[s])]));
const verschil9 = (U, V) => Math.max(...Object.keys(U).map(s => Math.abs(U[s] - V[s])));
const waarden9 = (m, g, n = 3000) => { let U = nul9(m); for (let i = 0; i < n; i++) { const V = ronde9(m, U, g), d = verschil9(U, V); U = V; if (d < 1e-13) break; } return U; };
/* Policy evaluation: los het stelsel U(s) − γ Σ P U(s′) = Σ P R exact op */
const evalueer9 = (m, pi, g) => {
  const S = m.S.filter(s => m.A(s).length), M = S.map(s => { const w = Object.fromEntries(S.map(t => [t, t === s ? 1 : 0])); let b = 0; for (const [t, p, r] of m.P(s, pi[s])) { b += p * r; if (t in w) w[t] -= g * p; } return [...S.map(t => w[t]), b]; });
  S.forEach((_, i) => { let p = i; M.forEach((r, j) => { if (j > i && Math.abs(r[i]) > Math.abs(M[p][i])) p = j; }); [M[i], M[p]] = [M[p], M[i]]; M.forEach((r, j) => { if (j !== i) { const f = r[i] / M[i][i]; M[j] = r.map((v, k) => v - f * M[i][k]); } }); });
  return { ...nul9(m), ...Object.fromEntries(S.map((s, i) => [s, M[i][S.length] / M[i][i]])) };
};

/* De student: twee toestanden, twee acties */
const STU = { S: ['Fris', 'Moe'], A: () => ['Werken', 'Rusten'], P: (s, a) => ({ FrisWerken: [['Fris', .5, 4], ['Moe', .5, 4]], FrisRusten: [['Fris', 1, 1]], MoeWerken: [['Moe', 1, 1]], MoeRusten: [['Fris', 1, 0]] })[s + a] };

/* De bezorgrobot: 5 kolommen, 3 rijen, rij 1 onderaan. DEUR geeft +1, VIJVER −1. */
const PIJL9 = { op: '↑', re: '→', ne: '↓', li: '←' }, NAAM9 = { op: 'Omhoog', re: 'Rechts', ne: 'Omlaag', li: 'Links' }, RI9 = { op: [0, 1], re: [1, 0], ne: [0, -1], li: [-1, 0] }, KR9 = ['op', 're', 'ne', 'li'];
const B9 = 5, H9 = 3, MUUR9 = ['2,2'], DEUR9 = '5,1', VIJ9 = ['3,1'], START9 = '1,1', G9 = .9;
const CEL9 = [3, 2, 1].flatMap(y => Array.from({ length: B9 }, (_, i) => `${i + 1},${y}`)), VRIJ9 = CEL9.filter(s => !MUUR9.includes(s)), OPEN9 = VRIJ9.filter(s => s !== DEUR9 && !VIJ9.includes(s));
const naar9 = (s, a) => { const [x, y] = s.split(',').map(Number), t = `${x + RI9[a][0]},${y + RI9[a][1]}`; return VRIJ9.includes(t) ? t : s; };
const robot9 = (r = -.04, p = .8) => {
  const beloon = t => t === DEUR9 ? 1 : VIJ9.includes(t) ? -1 : r;
  return { S: VRIJ9, A: s => OPEN9.includes(s) ? KR9 : [], P: (s, a) => { const i = KR9.indexOf(a), w = {}; for (const [b, k] of [[a, p], [KR9[(i + 3) % 4], (1 - p) / 2], [KR9[(i + 1) % 4], (1 - p) / 2]]) if (k > 1e-12) { const t = naar9(s, b); w[t] = (w[t] || 0) + k; } return Object.entries(w).map(([t, k]) => [t, k, beloon(t)]); } };
};

const WANDEL9 = robot9(), UR9 = waarden9(WANDEL9, G9), PR9 = policy9(WANDEL9, UR9, G9);
/* Het rooster. tekst(s) en pijl(s) vullen een vakje, klas(s) kleurt het, klik maakt open vakjes aanklikbaar. */
function veld9({ pijl = () => '', tekst = () => '', klas = () => '', klik, bij, aria = 'Rooster van 5 op 3 vakjes' }) {
  const W = 76, H = 58, L = 20;
  return `<div class="schuif"><svg class="beeld veld9" style="max-width:480px;--min:250px" viewBox="0 0 ${L + B9 * W + 2} ${H9 * H + 22}" role="img" aria-label="${aria}">${CEL9.map(s => {
    const [x, y] = s.split(',').map(Number), muur = MUUR9.includes(s), k = klik && OPEN9.includes(s), t = tekst(s), p = pijl(s), vast = s === DEUR9 ? 'deur +1' : VIJ9.includes(s) ? 'vijver −1' : '';
    return `<g class="${muur ? 'muur' : s === DEUR9 ? 'deur' : VIJ9.includes(s) ? 'vijver' : ''} ${klas(s)} ${k ? 'klik' : ''}" ${k ? `data-x="${s}" role="button" tabindex="0" aria-label="vakje ${s}${p ? `, ${p}` : ''}"` : ''} transform="translate(${L + (x - 1) * W},${1 + (H9 - y) * H})"><rect width="${W}" height="${H}"/>${muur ? '' : vast ? `<text x="${W / 2}" y="${t ? 20 : H / 2}" class="naam9">${vast}</text>${t ? `<text x="${W / 2}" y="41">${t}</text>` : ''}` : `${p ? `<text x="${W / 2}" y="${t ? 20 : H / 2}" class="pijl9">${p}</text>` : ''}${t ? `<text x="${W / 2}" y="${p ? 43 : H / 2}">${t}</text>` : ''}`}${s === bij ? `<circle class="robot9" cx="12" cy="12" r="7"/>` : ''}</g>`;
  }).join('')}${[1, 2, 3, 4, 5].map(x => `<text class="as9" x="${L + (x - .5) * W}" y="${H9 * H + 13}">${x}</text>`).join('')}${[1, 2, 3].map(y => `<text class="as9" x="8" y="${1 + (H9 - y + .5) * H}">${y}</text>`).join('')}</svg></div>`;
}
/* De student als diagram: cirkels zijn toestanden, blokjes zijn acties */
function stud9({ nu = [], U } = {}) {
  const kl = k => nu.includes(k) ? 'nu' : '', cirkel = (s, x) => `<g class="punt ${nu.includes(s) ? 'op' : ''}"><circle cx="${x}" cy="112" r="34"/><text x="${x}" y="${U ? 104 : 112}">${s}</text>${U ? `<text x="${x}" y="122" style="font-weight:400">${U[s]}</text>` : ''}</g>`;
  const actie = (k, t, x, y, lijnen, labels) => `<g class="actie9 ${kl(k)}">${lijnen.map((d, i) => `<path d="${d}"${i ? ` marker-end="url(#punt9${kl(k)})"` : ''}/>`).join('')}<rect x="${x - 38}" y="${y - 14}" width="76" height="28" rx="4"/><text x="${x}" y="${y}">${t}</text>${labels.map(([l, a, b]) => `<text class="uit9" x="${a}" y="${b}">${l}</text>`).join('')}</g>`;
  return `<div class="schuif"><svg class="beeld stud9" style="max-width:460px;--min:250px" viewBox="0 0 400 246" role="img" aria-label="Twee toestanden, Fris en Moe, met elk de acties Werken en Rusten"><defs>${['', 'nu'].map(n => `<marker id="punt9${n}" class="${n}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L8 4L0 8z"/></marker>`).join('')}</defs>${actie('FrisWerken', 'Werken', 200, 40, ['M98 91L162 50', 'M162 32C120 22 84 40 74 77', 'M238 40C290 40 318 55 326 77'], [['0,5 (+4)', 84, 22], ['0,5 (+4)', 318, 32]])}${actie('MoeRusten', 'Rusten', 200, 112, ['M296 112L238 112', 'M162 112L106 112'], [['1 (0)', 134, 100]])}${actie('FrisRusten', 'Rusten', 70, 204, ['M56 143L56 190', 'M84 190L84 145'], [['1 (+1)', 116, 168]])}${actie('MoeWerken', 'Werken', 330, 204, ['M344 143L344 190', 'M316 190L316 145'], [['1 (+1)', 284, 168]])}${cirkel('Fris', 70)}${cirkel('Moe', 330)}</svg></div>`;
}
/* Een afleiding: [[formule, reden]] */
const afl9 = r => `<div class="tabelvak">${tabel(null, r.map(([f, w], i) => [`${i ? '= ' : ''}${f}`, `<span class="zacht">${w}</span>`]), { cls: 'smal vol9' })}</div>`;
/* Q(s, a) uitgeschreven voor een vakje van de robot */
const uit9 = (s, a, U, g = G9) => WANDEL9.P(s, a).map(([t, p, r]) => `${komma(p)} · (${k9(r)} + ${komma(g)} · ${k9(U[t])})`).join(' + ');
const vak9 = s => `(${s.replace(',', ', ')})`;

/* Les 11 · gedeeld: decision trees leren en tekenen, nearest neighbors. Het toeval heeft een vast startgetal. */
const som11 = l => l.reduce((a, b) => a + b, 0);
const rng11 = z => () => { z = z + 0x6D2B79F5 | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const schud11 = (l, u) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(u() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* Information content in bits van een lijst kansen */
const I11 = (...p) => som11(p.map(x => x > 0 ? -x * Math.log2(x) : 0));
const pos11 = E => E.filter(e => e.y).length;
const H11 = E => E.length ? I11(pos11(E) / E.length, 1 - pos11(E) / E.length) : 0;
const rest11 = (E, a, W) => som11(W[a].map(v => { const D = E.filter(e => e[a] === v); return D.length / E.length * H11(D); }));
const gain11 = (E, a, W) => H11(E) - rest11(E, a, W);
const meest11 = (E, ouder = true) => pos11(E) * 2 === E.length ? ouder : pos11(E) * 2 > E.length;

/* Een boom leren. Met max groeit hij telkens in het blad met de grootste winst, tot max tests. */
function leer11(E, W, max = 1e9) {
  const maak = (D, A, o) => ({ E: D, A, klas: D.length ? meest11(D, o) : o, leeg: !D.length });
  const wortel = maak(E, Object.keys(W), true), open = [wortel];
  const best = b => { if (b.w) return b.w; const l = b.A.map(a => [a, gain11(b.E, a, W)]).sort((x, y) => y[1] - x[1])[0]; return b.w = l && H11(b.E) > 0 ? [l[0], l[1] * b.E.length] : [null, -1]; };
  for (let n = 0; n < max; n++) {
    const b = open.filter(x => best(x)[1] >= 0).sort((x, y) => best(y)[1] - best(x)[1])[0]; if (!b) break;
    b.a = b.w[0]; b.nr = n; b.k = W[b.a].map(v => [v, maak(b.E.filter(e => e[b.a] === v), b.A.filter(x => x !== b.a), b.klas)]);
    open.splice(open.indexOf(b), 1, ...b.k.map(x => x[1]));
  }
  return wortel;
}
const voorspel11 = (b, e) => { while (b.a) b = b.k.find(x => x[0] === e[b.a])[1]; return b.klas; };
const fout11 = (b, E) => E.filter(e => voorspel11(b, e) !== e.y).length / E.length;

/* De wereld van de fietser: wanneer neemt iemand de fiets (true) of de bus? */
const W11 = { Weer: ['zon', 'wolken', 'regen'], Afstand: ['kort', 'middel', 'lang'], Haast: ['ja', 'nee'], Wind: ['ja', 'nee'] };
const echt11 = e => e.Weer === 'zon' || (e.Weer === 'wolken' ? e.Afstand !== 'lang' : e.Haast === 'ja' && e.Afstand !== 'lang');
const E11 = [['zon', 'middel', 'ja', 'ja'], ['zon', 'kort', 'ja', 'nee'], ['zon', 'lang', 'nee', 'ja'], ['wolken', 'middel', 'ja', 'nee'], ['wolken', 'middel', 'nee', 'nee'], ['regen', 'kort', 'ja', 'ja'], ['wolken', 'lang', 'nee', 'ja'], ['wolken', 'lang', 'ja', 'nee'], ['regen', 'kort', 'nee', 'nee'], ['regen', 'middel', 'nee', 'ja'], ['regen', 'lang', 'nee', 'nee'], ['regen', 'lang', 'nee', 'ja']].map((r, i) => { const e = { nr: i + 1, Weer: r[0], Afstand: r[1], Haast: r[2], Wind: r[3] }; e.y = echt11(e); return e; });
const BOOM11 = leer11(E11, W11);

/* Grotere wereld voor de experimenten: zes attributes, waarvan er drie geen rol spelen. ruis = kans op een fout label. */
const W11B = { ...W11, Dag: ['ma', 'di', 'wo', 'do', 'vr'], Tas: ['licht', 'zwaar'] };
const trek11 = (n, u, ruis = 0) => Array.from({ length: n }, () => { const e = {}; for (const a in W11B) e[a] = W11B[a][Math.floor(u() * W11B[a].length)]; e.y = echt11(e) !== (u() < ruis); return e; });
/* Learning curve: gemiddeld aandeel juist op 100 nieuwe voorbeelden */
function curve11(N, keer = 40, zaad = 7) { const u = rng11(zaad); return N.map(n => [n, som11(Array.from({ length: keer }, () => 1 - fout11(leer11(trek11(n, u), W11B), trek11(100, u)))) / keer]); }
/* Fout op de training set en op nieuwe voorbeelden, per aantal tests in de boom */
function over11(M, { n = 60, ruis = .15, keer = 60, zaad = 3 } = {}) { const u = rng11(zaad), T = M.map(() => 0), V = M.map(() => 0); for (let k = 0; k < keer; k++) { const E = trek11(n, u, ruis), N = trek11(200, u, ruis); M.forEach((m, i) => { const b = leer11(E, W11B, m); T[i] += fout11(b, E) / keer; V[i] += fout11(b, N) / keer; }); } return M.map((m, i) => ({ m, T: T[i], V: V[i] })); }

/* Veelterm van graad d door punten, met least squares */
function past11(P, d) { const n = d + 1, A = Array.from({ length: n }, (_, i) => [...Array.from({ length: n }, (_, j) => som11(P.map(p => p[0] ** (i + j)))), som11(P.map(p => p[1] * p[0] ** i))]); for (let i = 0; i < n; i++) { let m = i; for (let r = i; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r; [A[i], A[m]] = [A[m], A[i]]; for (let r = 0; r < n; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let c = i; c <= n; c++) A[r][c] -= f * A[i][c]; } } const w = A.map((r, i) => r[n] / r[i]); return x => som11(w.map((v, i) => v * x ** i)); }
const mse11 = (f, P) => som11(P.map(([x, y]) => (f(x) - y) ** 2)) / P.length;
const VT11 = (() => { const u = rng11(119), f = x => 3 + 1.6 * Math.sin(1.3 * x + .2), pt = x => [x, f(x) + (u() + u() + u() - 1.5) * 1.5]; return { D: Array.from({ length: 8 }, (_, i) => pt(-1.75 + i * .5)), N: Array.from({ length: 8 }, (_, i) => pt(-1.6 + i * .46)) }; })();

/* Nearest neighbors: som |verschil|^p, en dan de p-de machtswortel */
const lp11 = (a, b, p = 2) => som11(b.map((v, i) => Math.abs(a[i] - v) ** p)) ** (1 / p);
const buren11 = (P, q, p = 2) => P.map(x => ({ x, d: lp11(x, q, p) })).sort((a, b) => a.d - b.d);
const stem11 = (P, q, k, p = 2) => { const n = buren11(P, q, p).slice(0, k); return som11(n.map(b => b.x[2])) * 2 > k; };
const KN11 = (() => { const u = rng11(5), g = () => (u() + u() + u() - 1.5) * 1.5, P = []; while (P.length < 32) { const y = P.length % 2, c = y ? [6.6, 5.1] : [3.2, 2.7], x = [c[0] + g() * 2.1, c[1] + g() * 1.5].map(v => Math.round(v * 10) / 10); if (x[0] > .4 && x[0] < 9.6 && x[1] > .4 && x[1] < 7.6 && !P.some(p => Math.hypot(p[0] - x[0], p[1] - x[1]) < .55)) P.push([...x, y]); } P.push([2.3, 2.2, 1], [7.4, 4.3, 0]); return P; })();

/* Alle 36 situaties, en de boom die ze allemaal juist heeft */
const ALLE11 = Object.keys(W11).reduce((l, a) => l.flatMap(o => W11[a].map(v => ({ ...o, [a]: v }))), [{}]).map(e => ({ ...e, y: echt11(e) }));
const ECHT11 = leer11(ALLE11, W11);
const FB11 = k => k ? 'fiets' : 'bus';
const pm11 = E => `${pos11(E)}+ ${E.length - pos11(E)}−`;
/* Voorbeeld als blokje: nummer en klasse */
const blok11 = E => E.length ? `<div class="rij blok11">${E.map(e => `<span class="woord ${e.y ? 'plus' : 'min'}">${e.nr}${e.y ? '+' : '−'}</span>`).join('')}</div>` : '<p class="zacht">geen voorbeelden</p>';

/* Decision tree tekenen. stap: tests met een hoger nummer zijn nog niet gekozen. pad: gekleurde weg. tel: aantallen onder elk vak. */
function boomFig11(b, { stap = 1e9, nu = -1, pad = [], tel = false, breedte = 66, naam = FB11, aria = 'Decision tree' } = {}) {
  let x = 0, diep = 0; const V = [], L = [], vol = n => n.a !== undefined && n.a !== null;
  const plaats = (n, d, dicht) => {
    diep = Math.max(diep, d); let m; const open = vol(n) && n.nr < stap && !dicht;
    if (vol(n)) { const k = n.k.map(([v, c]) => [v, c, plaats(c, d + 1, dicht || !open)]); m = (k[0][2] + k.at(-1)[2]) / 2; if (open) k.forEach(([v, c, cx]) => L.push([m, d, cx, v, pad.includes(c)])); } else m = (x++ + .5) * breedte;
    if (!dicht) V.push([n, m, d, open]); return m;
  };
  plaats(b, 0, false); const H = 84, Y = d => 20 + d * H, w = x * breedte + (tel ? 24 : 0);
  return `<div class="schuif"><svg class="beeld boom11" style="max-width:${w * 1.15}px;--min:${Math.min(w * .8, 420)}px" viewBox="0 0 ${w} ${Y(diep) + (tel ? 38 : 20)}" role="img" aria-label="${aria}">${L.map(([m, d, c, v, op]) => `<path class="tak11 ${op ? 'nu' : ''}" d="M${m} ${Y(d) + 14}L${c} ${Y(d + 1) - 14}"/><text class="naam10" x="${m + (c - m) * .62}" y="${Y(d) + 14 + (H - 28) * .62}">${v}</text>`).join('')}${V.map(([n, m, d, open]) => { const klaar = !vol(n), t = open ? n.a : klaar ? naam(n.klas) : '?', br = open ? 70 : 52, op = pad.includes(n) || open && n.nr === nu; return `<g class="punt ${op ? 'nu' : open ? '' : klaar ? n.klas ? 'ok' : 'fout' : 'dof11'}"><rect x="${m - br / 2}" y="${Y(d) - 14}" width="${br}" height="28" rx="${open ? 4 : 14}"/><text x="${m}" y="${Y(d)}">${t}</text></g>${tel ? `<text class="as" x="${open ? m + br / 2 + 5 : m}" y="${Y(d) + (open ? 0 : 25)}" ${open ? 'style="text-anchor:start"' : ''}>${pm11(n.E)}</text>` : ''}`; }).join('')}</svg></div>`;
}
/* De knopen van wortel tot blad voor één situatie */
const pad11 = (b, e) => { const p = [b]; while (b.a) { b = b.k.find(x => x[0] === e[b.a])[1]; p.push(b); } return p; };
const laat11 = f => { let v; return () => v ??= f(); };
const pct11 = v => `${komma(v * 100, 0)} %`;
const regels11 = r => `<div class="som9">${r.map(x => `<p>${x}</p>`).join('')}</div>`;

/* Les 12 · gedeeld: units, een klein netwerk met backpropagation, gradient descent. Het toeval heeft een vast startgetal. */
const som12 = l => l.reduce((a, b) => a + b, 0);
const rng12 = z => () => { z = z + 0x6D2B79F5 | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const norm12 = u => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
const laat12 = f => { let v; return () => v ??= f(); };
const sig12 = a => 1 / (1 + Math.exp(-a));
const softmax12 = a => { const m = Math.max(...a), e = a.map(x => Math.exp(x - m)), s = som12(e); return e.map(x => x / s); };
/* Activation functions: [naam, h, afgeleide van h] */
const ACT12 = { logistic: ['Logistic', sig12, a => sig12(a) * (1 - sig12(a))], tanh: ['tanh', Math.tanh, a => 1 - Math.tanh(a) ** 2], relu: ['ReLU', a => Math.max(0, a), a => a > 0 ? 1 : 0], lineair: ['Linear', a => a, () => 1] };

/* Netwerk met logistic units. W[laag][unit] = [bias, gewicht 1, gewicht 2, …] */
function vooruit12(W, x) { const z = [x], a = [x]; for (const L of W) { const v = [1, ...z.at(-1)]; a.push(L.map(w => som12(w.map((g, i) => g * v[i])))); z.push(a.at(-1).map(sig12)); } return { a, z, uit: z.at(-1) }; }
/* Eén backward pass. ce = cross-entropy, anders squared error. Geeft delta per laag en de gradient van elk gewicht. */
function terug12(W, x, y, ce = true) {
  const f = vooruit12(W, x), d = []; d[W.length] = f.uit.map((o, k) => (o - y[k]) * (ce ? 1 : o * (1 - o)));
  for (let l = W.length - 1; l > 0; l--) d[l] = f.z[l].map((z, j) => z * (1 - z) * som12(W[l].map((w, k) => w[j + 1] * d[l + 1][k])));
  return { ...f, d, g: W.map((L, l) => L.map((w, j) => [1, ...f.z[l]].map(v => d[l + 1][j] * v))) };
}
const stap12 = (W, g, e) => W.map((L, l) => L.map((w, j) => w.map((v, i) => v - e * g[l][j][i])));
const ce12 = (o, y) => -(y * Math.log(o) + (1 - y) * Math.log(1 - o));

/* Het voorbeeldnetwerk: is een mail spam? x1 = uitroeptekens, x2 = links. Deze mail is geen spam, dus y = 0. */
const SPAM12 = { W: [[[-1, 1, 1], [.5, -2, .5]], [[.5, 1, -2]]], x: [1, 2], y: 0 };

/* Gradient descent in één dimensie: lijst van punten */
const daal12 = (df, u, e, n) => { const l = [u]; for (let i = 0; i < n; i++) { u -= e * df(u); l.push(u); if (Math.abs(u) > 1e6) break; } return l; };
/* Een functie met een lokaal en een globaal minimum */
const DAL12 = { f: u => .05 * u ** 4 - .02 * u ** 3 - .75 * u ** 2 + .35 * u + 5, df: u => .2 * u ** 3 - .06 * u ** 2 - 1.5 * u + .35 };
/* Een langgerekt dal in twee dimensies: steil in de ene richting, vlak in de andere */
const DAL2 = { f: ([a, b]) => (a * a + 12 * b * b) / 2, df: ([a, b]) => [a, 12 * b] };
function pad12(e, n = 25, m = 0, p = [-9, 2.4]) { const l = [p]; let v = [0, 0]; for (let i = 0; i < n; i++) { const g = DAL2.df(p); v = v.map((x, k) => m * x + g[k]); p = p.map((x, k) => x - e * v[k]); l.push(p); if (Math.hypot(...p) > 1e4) break; } return l; }

/* Een lineaire unit leren uit 512 voorbeelden, met mini-batches van B. Geeft de gemiddelde loss na elk aantal bekeken voorbeelden. */
const LIN12 = laat12(() => { const u = rng12(4); return Array.from({ length: 512 }, () => { const x = 2 * u() - 1; return [x, 1 + 2 * x + .5 * norm12(u)]; }); });
const verlies12 = ([b, w]) => som12(LIN12().map(([x, y]) => (b + w * x - y) ** 2 / 2)) / LIN12().length;
function sgd12(B, e, epochs = 4, zaad = 2) {
  const D = [...LIN12()], u = rng12(zaad); let w = [-1, -1], n = 0; const l = [[0, verlies12(w)]];
  for (let q = 0; q < epochs; q++) {
    for (let i = D.length - 1; i > 0; i--) { const j = Math.floor(u() * (i + 1)); [D[i], D[j]] = [D[j], D[i]]; }
    for (let i = 0; i < D.length; i += B) { const M = D.slice(i, i + B), g = [0, 0]; for (const [x, y] of M) { const d = w[0] + w[1] * x - y; g[0] += d / M.length; g[1] += d * x / M.length; } w = [w[0] - e * g[0], w[1] - e * g[1]]; n += M.length; if (B > 1 || n % 16 === 0) l.push([n / D.length, verlies12(w)]); }
  }
  return l;
}
/* Spreiding van de geschatte gradient (van het gewicht) bij batchgrootte B */
function ruis12(B, keer = 4000) { const D = LIN12(), u = rng12(9), s = Array.from({ length: keer }, () => { let g = 0; for (let i = 0; i < B; i++) { const [x, y] = D[Math.floor(u() * D.length)]; g += (-1 - x - y) * x; } return g / B; }), m = som12(s) / keer; return Math.sqrt(som12(s.map(v => (v - m) ** 2)) / keer); }

/* Het 8-3-8 netwerk: output = input, geleerd met backpropagation en squared error */
function leer838(zaad, epochs = 5000, e = .5) {
  const u = rng12(zaad), w = (n, m) => Array.from({ length: n }, () => Array.from({ length: m + 1 }, () => (u() - .5) * .2)); let W = [w(3, 8), w(8, 3)];
  const X = Array.from({ length: 8 }, (_, i) => Array.from({ length: 8 }, (_, j) => +(i === j))), foto = [], E = [];
  const kijk = ep => { const R = X.map(x => vooruit12(W, x)); E.push([ep, som12(R.map((r, i) => som12(r.uit.map((o, k) => (o - X[i][k]) ** 2)))) / 8]); foto.push({ ep, h: R.map(r => r.z[1]), o: R.map(r => r.uit) }); };
  kijk(0); for (let ep = 1; ep <= epochs; ep++) { for (const x of X) W = stap12(W, terug12(W, x, x, false).g, e); if (ep % 100 === 0) kijk(ep); }
  return { foto, E, X };
}
const pct12 = (v, n = 0) => `${komma(v * 100, n)} %`;
const L838 = laat12(() => { const R = leer838(2, 2000); return R; });

/* Getal met een echt minteken */
const g12 = (v, n = 3) => komma(Math.abs(v) < .5 * 10 ** -n ? 0 : v, n).replace('-', '−');
/* Vlak in twee kleuren volgens f(x, y), van (x0, y0) tot (x1, y1); X en Y zetten om naar beeldpunten */
const vlak12 = (f, [x0, x1], [y0, y1], s, X, Y) => { let v = ''; for (let y = y0; y < y1 - 1e-9; y += s) { let a = x0, c = f(x0 + s / 2, y + s / 2); const zet = b => { v += `<rect class="r11 r${c ? 'v' : 'c'}" x="${X(a)}" y="${Y(y + s)}" width="${X(b) - X(a) + .5}" height="${Y(y) - Y(y + s) + .5}"/>`; }; for (let x = x0 + s; x < x1 - 1e-9; x += s) { const n = f(x + s / 2, y + s / 2); if (n !== c) { zet(x); a = x; c = n; } } zet(x1); } return v; };

/* Figuur van het voorbeeldnetwerk. o.t = tekst in een knoop, o.d = tekst onder een knoop, o.nu = knopen die nu berekend worden, o.lijn = pijlen die nu tellen, o.w = gewichten */
const PLAATS12 = { x0: [34, 48], x1: [34, 150], x2: [34, 252], z0: [226, 48], z1: [226, 150], z2: [226, 252], y: [404, 150] };
const NAAM12 = { x0: 'x₀', x1: 'x₁', x2: 'x₂', z0: 'z₀', z1: 'z₁', z2: 'z₂', y: 'ŷ' };
function net12({ W = SPAM12.W, t = {}, d = {}, nu = [], lijn = [], aria = 'Netwerk met twee inputs, twee hidden units en één output unit' } = {}) {
  const P = PLAATS12, L = [], S = ['x0', 'x1', 'x2'], T = ['z0', 'z1', 'z2'];
  S.forEach((s, i) => ['z1', 'z2'].forEach((z, j) => L.push([s, z, W[0][j][i], .27]))); T.forEach((z, i) => L.push([z, 'y', W[1][0][i], .42]));
  return `<div class="schuif"><svg class="beeld net12" style="max-width:520px;--min:290px" viewBox="0 0 440 296" role="img" aria-label="${aria}">${L.map(([a, b]) => `<path class="tak11 ${lijn.includes(a + b) ? 'nu' : ''}" d="M${P[a]}L${P[b]}"/>`).join('')}${L.map(([a, b, w, f]) => `<text class="gew12" x="${P[a][0] + (P[b][0] - P[a][0]) * f}" y="${P[a][1] + (P[b][1] - P[a][1]) * f}">${g12(w, 2)}</text>`).join('')}${Object.entries(P).map(([k, [x, y]]) => `<g class="punt ${nu.includes(k) ? 'nu' : k.endsWith('0') ? 'vast12' : ''}" transform="translate(${x},${y})"><circle r="24"/><text>${t[k] ?? (k.endsWith('0') ? '1' : '')}</text></g><text class="naam12" x="${x}" y="${y - 35}">${NAAM12[k]}</text>${d[k] ? `<text class="delta12" x="${x}" y="${y + 36}">${d[k]}</text>` : ''}`).join('')}</svg></div>`;
}
const duizend12 = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');

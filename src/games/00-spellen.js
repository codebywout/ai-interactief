/* Zelfstudie · gedeelde spellen: lucifers, Vier op een rij en Monte Carlo tree search */

/* ---- Lucifers ---- Neem om de beurt 1 of 2 lucifers. Wie de laatste neemt, wint. Een knoop is de rij zetten ernaartoe, bv. '12'. */
const over = (n, id) => n - [...id].reduce((s, c) => s + +c, 0);
const zettenVan = r => [1, 2].filter(z => z <= r);
/* Vaste volgorde van toevalsgetallen, zodat een demo altijd hetzelfde toont */
const toeval = zaad => () => { zaad = zaad + 0x6D2B79F5 | 0; let t = Math.imul(zaad ^ zaad >>> 15, 1 | zaad); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* ---- Monte Carlo tree search op het lucifersspel ----
   Speler 0 (blauw) is aan zet in de wortel. w telt de gewonnen playouts van de speler die de zet náár deze knoop deed. */
const ucb1 = (w, n, ouder, C) => w / n + C * Math.sqrt(Math.log(ouder) / n);
function maakMcts(start, rnd, C = 1.4) {
  const K = new Map([['', { w: 0, n: 0 }]]), wie = id => id.length % 2; // wie er aan zet is
  function ronde() {
    let id = '';
    const kan = () => zettenVan(over(start, id)).map(z => id + z);
    while (over(start, id) && kan().every(k => K.has(k))) { const o = K.get(id).n; id = kan().map(k => [k, ucb1(K.get(k).w, K.get(k).n, o, C)]).reduce((a, b) => b[1] > a[1] + 1e-12 ? b : a)[0]; }
    const blad = id; let nieuw = null;
    if (over(start, id)) { nieuw = id = kan().find(k => !K.has(k)); K.set(id, { w: 0, n: 0 }); }
    let s = id; const zetten = [];
    while (over(start, s)) { const z = zettenVan(over(start, s)), k = z[Math.floor(rnd() * z.length)]; zetten.push([wie(s), k]); s += k; }
    const wint = 1 - wie(s); // wie de laatste lucifer nam
    for (let d = 0; d <= id.length; d++) { const k = K.get(id.slice(0, d)); k.n++; if (1 - wie(id.slice(0, d)) === wint) k.w++; }
    return { blad, nieuw, id, zetten, wint };
  }
  return { K, ronde, foto: () => new Map([...K].map(([k, v]) => [k, { ...v }])) };
}

/* ---- Vier op een rij ---- bord: 42 vakjes, rij 0 bovenaan. 1 = blauw (MAX), −1 = rood (MIN). */
const LIJNEN = (() => { const L = []; for (let r = 0; r < 6; r++) for (let k = 0; k < 7; k++) for (const [dr, dk] of [[0, 1], [1, 0], [1, 1], [1, -1]]) { const l = [0, 1, 2, 3].map(i => [r + i * dr, k + i * dk]); if (l.every(([a, b]) => a < 6 && b >= 0 && b < 7)) L.push(l.map(([a, b]) => a * 7 + b)); } return L; })();
const MIDDEN = [3, 2, 4, 1, 5, 0, 6];
const vrijeRij = (b, k) => { for (let r = 5; r >= 0; r--) if (!b[r * 7 + k]) return r * 7 + k; return -1; };
/* Telt lijnen van vier met n schijven van één kleur en de rest leeg: [blauw, rood] voor drie en voor twee */
function telLijnen(b) {
  const t = { drie: [0, 0], twee: [0, 0], wint: 0, lijn: null };
  for (const l of LIJNEN) {
    let p = 0, m = 0; for (const i of l) if (b[i] === 1) p++; else if (b[i] === -1) m++;
    if (p && m || p + m < 2) continue;
    if (p + m === 4) { t.wint = p ? 1 : -1; t.lijn = l; } else t[p + m === 3 ? 'drie' : 'twee'][p ? 0 : 1]++;
  }
  return t;
}
const schat = (b, t = telLijnen(b)) => t.wint ? t.wint * 100 : 5 * (t.drie[0] - t.drie[1]) + t.twee[0] - t.twee[1];
/* Minimax tot een vaste diepte. snoei: met alpha-beta pruning. teller.n telt de posities die een score kregen. */
function denk(b, wie, diep, { snoei = true, volgorde = MIDDEN, teller = { n: 0 } } = {}) {
  const ga = (wie, d, a, z) => {
    const t = telLijnen(b);
    if (t.wint) { teller.n++; return t.wint * (100 + d); } // liever snel winnen en laat verliezen
    if (!d || b.every(Boolean)) { teller.n++; return schat(b, t); }
    let best = -wie * 1e9;
    for (const k of volgorde) {
      const i = vrijeRij(b, k); if (i < 0) continue;
      b[i] = wie; const v = ga(-wie, d - 1, a, z); b[i] = 0;
      if (wie > 0 ? v > best : v < best) best = v;
      if (wie > 0) a = Math.max(a, best); else z = Math.min(z, best);
      if (snoei && a >= z) break;
    }
    return best;
  };
  const w = volgorde.map(k => { const i = vrijeRij(b, k); if (i < 0) return null; b[i] = wie; const v = ga(-wie, diep - 1, -1e9, 1e9); b[i] = 0; return [k, v]; }).filter(Boolean);
  const top = w.reduce((p, q) => wie * q[1] > wie * p[1] ? q : p);
  return { kolom: top[0], waarden: Object.fromEntries(w), teller };
}
const speelUit = zetten => { const b = Array(42).fill(0); [...zetten].forEach((k, i) => { b[vrijeRij(b, +k)] = i % 2 ? 1 : -1; }); return b; };

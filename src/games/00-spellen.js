/* Zelfstudie · gedeelde spellen: Vier op een rij. Lucifers en MCTS staan in src/mcts.js. */
const { over, zettenVan, toeval, ucb1, maakMcts } = Mcts;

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

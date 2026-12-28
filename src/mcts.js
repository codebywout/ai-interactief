/* Het lucifersspel en Monte Carlo tree search, gedeeld door de zelfstudie over games en oefenzitting 3. */
const Mcts = (() => {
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
  return { over, zettenVan, toeval, ucb1, maakMcts };
})();

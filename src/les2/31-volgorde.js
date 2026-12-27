/* Les 2 · Welk doel vindt DFS of BFS eerst? Klik de knopen in volgorde. */
(() => {
  /* knoop = [doel, kinderen]; de boom uit de les, de grijze knopen zijn doelen */
  const k = (...kids) => ['', kids], doel = (naam, ...kids) => [naam, kids];
  const BOOM = k(
    k(k(k(k(k(k())), k(doel('D', k()), k(k()))), k()), k(k(k(), k(doel('B'), k(k()))), doel('C'))),
    k(k(k(k(), doel('E', k(), k(doel('F'), k())))), k(doel('A'), k(k(), k(k(), k())))));
  const ouders = new Map(), doelen = {}, kids = {};
  (function ga([naam, kinderen], id, o) { ouders.set(id, o); if (naam) doelen[id] = naam; kids[id] = kinderen.map((_, i) => id + i); kinderen.forEach((x, i) => ga(x, id + i, id)); })(BOOM, 'w', null);
  const pl = plan(ouders, 32, 8, 50);
  const frontier = (soort, rij) => rij.reduce((f, x) => { const rest = f.filter(y => y !== x); return soort === 'dfs' ? [...kids[x], ...rest] : [...rest, ...kids[x]]; }, ['w']);
  const TH = n => `${n}${n === 1 || n === 8 || n >= 20 ? 'ste' : 'de'}`;

  function bouw(root) {
    const el = add(root, `<section class="vak spel">${spelkop('Welk doel vind je eerst?')}<p>De knopen met een letter zijn doelen. Klik de knopen aan in de volgorde waarin het algoritme ze uit de frontier haalt, tot je een doel vindt.</p><div data-k></div><ul class="sleutel" style="margin:0"><li><i class="nu"></i>laatst bezocht</li><li><i class="wacht"></i>frontier</li><li><i></i>nog niet gemaakt of al bezocht</li></ul><div data-b></div><div class="bericht" role="status"></div>${spelvoet()}</section>`);
    let soort = 'dfs', rij = [], speelt = false, timer = 0;
    const stop = () => { clearTimeout(timer); speelt = false; };
    const teken = (tekst, kleur = '') => {
      const f = frontier(soort, rij), nu = rij.at(-1), klaar = !!doelen[nu];
      if (klaar) stop();
      toonBoom($('[data-b]', el), boomSvg(pl, new Map([...ouders.keys()].map(x => {
        const n = rij.indexOf(x);
        return [x, { cls: x === nu ? (klaar ? 'doel' : 'nu') : f.includes(x) ? 'wacht' : n >= 0 ? 'klaar' : '', tekst: [doelen[x] || (n >= 0 ? n + 1 : '')], attr: `role="button" tabindex="0" data-x="${x}" aria-label="${doelen[x] ? `Doel ${doelen[x]}` : `Knoop op diepte ${x.length - 1}`}${n >= 0 ? `, bezocht als ${n + 1}` : ''}"` }];
      })), { hk: 28, min: 560, aria: 'Zoekboom met doelen A tot F' }));
      $('[data-terug]', el).disabled = $('[data-opnieuw]', el).disabled = !rij.length; $('[data-los]', el).disabled = klaar; losKnop(el, speelt);
      meld(el, klaar ? 'goed' : kleur, klaar ? `${soort.toUpperCase()} vindt <b>${doelen[nu]}</b> eerst, als ${TH(rij.length)} knoop.` : tekst || (rij.length ? 'Welke knoop is nu aan de beurt?' : 'Begin bij de wortel, bovenaan.'), '', aantal(rij.length, 'knoop', 'knopen'));
    };
    keuze($('[data-k]', el), 'Algoritme', [['dfs', 'Depth-first'], ['bfs', 'Breadth-first']], 'dfs', s => { stop(); soort = s; rij = []; teken(); });
    opKnoop($('[data-b]', el), x => {
      if (speelt) { stop(); return teken(); }
      if (doelen[rij.at(-1)]) return;
      const f = frontier(soort, rij);
      if (x === f[0]) { rij.push(x); return teken(); }
      teken(rij.includes(x) ? 'Die knoop is al bezocht.' : !f.includes(x) ? 'Die knoop zit nog niet in de frontier.' : soort === 'dfs' ? 'Neem de nieuwste knopen eerst, en daarvan de meest linkse.' : 'Werk eerst de hoogste laag af, van links naar rechts.', 'laat');
    });
    $('.spelvoet', el).addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (speelt) { stop(); if (b.hasAttribute('data-los')) return teken(); }
      if (b.hasAttribute('data-terug')) rij.pop();
      else if (b.hasAttribute('data-opnieuw')) rij = [];
      else { speelt = true; const stap = () => { if (!speelt) return; rij.push(frontier(soort, rij)[0]); teken(); if (speelt) timer = setTimeout(stap, 450); }; timer = setTimeout(stap, 200); }
      teken();
    });
    vragen(root, 'En iterative deepening?', [['Welk doel vindt iterative deepening eerst?', 'Hetzelfde als BFS: <b>C</b>. Pas met dieptegrens 3 komt er een doel in beeld, en C staat links van A.']]);
    return stop;
  }
  registerOpgave({ id: 'les2-volgorde', zitting: -18, nr: '3', titel: 'Welk doel eerst?', tabs: [{ id: 'volgorde', titel: 'DFS en BFS', bouw }] });
})();

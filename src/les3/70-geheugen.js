/* Les 3 · deel 12 en 13: IDA* en recursive best-first search */
(() => {
  /* Boom met f-waarden; G is het doel */
  const BOOM = { S: [100, 'ABC'], A: [120, 'DG'], B: [130, ''], C: [120, 'EF'], D: [140, ''], G: [125, ''], E: [140, ''], F: [125, ''] };
  const ouders = new Map([['S', null]]); for (const x of 'SAC') for (const y of BOOM[x][1]) ouders.set(y, x);
  function ida() {
    const st = []; let grens = BOOM.S[0];
    for (let ronde = 1; ronde < 9; ronde++) {
      let nieuw = Infinity, stapel = ['S']; const gezien = {};
      while (stapel.length) {
        const x = stapel.shift(); gezien[x] = 'klaar';
        if (x === 'G') { st.push({ ronde, grens, nieuw, x, gezien: { ...gezien }, klaar: true }); return st; }
        const ja = [], nee = []; for (const y of BOOM[x][1]) (BOOM[y][0] <= grens ? ja : nee).push(y);
        ja.forEach(y => { gezien[y] = 'wacht'; }); nee.forEach(y => { gezien[y] = 'streep'; nieuw = Math.min(nieuw, BOOM[y][0]); });
        stapel = [...ja, ...stapel]; st.push({ ronde, grens, nieuw, x, ja, nee, gezien: { ...gezien }, einde: !stapel.length });
      }
      grens = nieuw;
    }
  }
  const knopen = l => lijst(l.map(y => `${y} (${BOOM[y][0]})`));

  /* Recursive best-first search op de kaart, zoals in het boek (terugkeren mag) */
  function rbfs(g, start, doel) {
    const st = [], F = new Map([[start, g.h[start]]]), mem = new Set([start]), v = x => x === Infinity ? '∞' : x, n = p => `<b>${STAD[p.at(-1)]}</b>`;
    const leg = (nu, limiet, t, klaar) => st.push({ nu, limiet, F: new Map(F), mem: [...mem], t, klaar });
    const ga = (p, limiet) => {
      if (p.at(-1) === doel) { leg(p, limiet, `${n(p)} is bereikt, met kost ${kostVan(g, p)}.`, true); return true; }
      const kids = buren(g, p.at(-1)).map(([y]) => p + y);
      kids.forEach(k => { F.set(k, Math.max(WAARDE.f(g, k), F.get(p))); mem.add(k); });
      for (let eerst = true; ; eerst = false) {
        const s = [...kids].sort((a, b) => F.get(a) - F.get(b)), [best, tweede] = s, alt = tweede ? F.get(tweede) : Infinity;
        const kop = eerst ? `Werk ${n(p)} uit, met limiet ${v(limiet)}. ` : `Terug in ${n(p)}, met limiet ${v(limiet)}. `;
        if (F.get(best) > limiet) {
          leg(p, limiet, `${kop}De beste successor is ${n(best)} (${F.get(best)}), en dat is boven de limiet. Vergeet de successors en onthoud ${F.get(best)} als nieuwe waarde.`);
          F.set(p, F.get(best)); kids.forEach(k => mem.delete(k)); return false;
        }
        leg(p, limiet, `${kop}De beste successor is ${n(best)} (${F.get(best)}). Het beste alternatief is nu ${v(Math.min(limiet, alt))}: dat wordt de limiet voor ${STAD[best.at(-1)]}.`);
        if (ga(best, Math.min(limiet, alt))) return true;
      }
    };
    ga(start, Infinity); return st;
  }

  deel(3, 12, 'geheugen', 'Iterative deepening A*', {
    lead: 'Beam search spaart geheugen, maar kan de oplossing missen. IDA* spaart ook geheugen en vindt wel altijd het goedkoopste pad.',
    bron: 'Russell &amp; Norvig §3.5.5 · Slides 03',
    bouw(root) {
      tekst(root, `<h2>Herinner je iterative deepening</h2>
        <p>In les 2 zocht je depth-first tot een bepaalde diepte. Vond je niets, dan begon je opnieuw met een grotere diepte. Dat kost weinig geheugen: je onthoudt enkel het pad waar je nu op zit, met zijn zijtakken.</p>
        <h2>Het idee van IDA*</h2>
        <p>IDA* doet hetzelfde, maar met een grens op <b>f</b> in plaats van op de diepte:</p>
        <ol><li>Begin met als grens de f van de start.</li><li>Zoek depth-first, enkel langs knopen met f ≤ grens.</li><li>Onthoud de <b>kleinste f die je afwees</b>. Dat is de volgende grens.</li><li>Geen oplossing? Begin helemaal opnieuw met de nieuwe grens.</li></ol>
        <p>In de boom hieronder staat bij elke knoop zijn f. G is het doel.</p>`);
      const st = ida(), pl = plan(ouders, 56, 16, 66), b = zoekblad(root, { boom: '' }, { vorm: 'naast' }), blok = (y, cls) => [`${y} ${BOOM[y][0]}`, cls];
      const rijen = i => {
        const s = st[i], grens = ['Grens', [], `<b>${s.grens}</b> (ronde ${s.ronde})`];
        if (s.klaar) return [grens, ['Nu', [blok(s.x, 'doel')], `het doel: stop, met kost ${s.grens}`]];
        return [grens, ['Nu', [blok(s.x, 'nu')]], ['Mag', s.ja.map(y => blok(y)), s.ja.length ? 'f ≤ grens' : 'niets'], ['Te duur', s.nee.map(y => blok(y, 'weg')), s.nee.length ? '' : 'niets'], ['Volgende grens', [], `${s.nieuw === Infinity ? 'nog niet gekend' : `<b>${s.nieuw}</b>, de kleinste f die te duur was`}${s.einde ? '. De ronde is klaar' : ''}`]];
      };
      const stop = speler(b.balk, st.length, i => {
        const s = st[i], kn = new Map(['S', 'A', 'B', 'C', 'D', 'G', 'E', 'F'].filter(x => s.gezien[x]).map(x => [x, { cls: x === s.x ? (s.klaar ? 'doel' : 'nu') : s.gezien[x] === 'streep' ? 'weg' : s.gezien[x], tekst: [x, BOOM[x][0]], lijn: s.gezien[x] === 'streep' ? 'stippel' : '' }]));
        toonBoom(b.beeld('boom'), boomSvg(pl, kn, { schaal: 1.2 })); b.zet(rijen(i));
      }, 2200);
      tekst(root, `<p>De grens ging van 100 naar 120 en dan naar 125. Elke ronde bekijkt zo één contour meer. Omdat de grens nooit een f overslaat, is de eerste oplossing ook de goedkoopste.</p>`);
      oordeel(root, [['Complete?', 'Ja', 'Onder dezelfde voorwaarden als A*.'], ['Optimal?', 'Ja', 'Als h admissible is.'], ['Tijd', 'hangt af van h', 'Vooral van het aantal rondes.'], ['Geheugen', 'O(b · C*/ε)', 'Enkel het huidige pad met zijn broers. Een pad heeft hoogstens C*/ε stappen.']]);
      tekst(root, `<p>C* is de kost van de beste oplossing en ε de kleinste kost van een stap, zoals in les 2.</p>
        <h2>Wanneer werkt het goed?</h2>
        <p>Bij de 8-puzzel is f altijd een geheel getal. Er zijn dus weinig verschillende waarden, en weinig rondes.</p>
        <p>Maar stel dat bijna elk pad een <b>andere f</b> heeft, zoals 100,1 en 100,2 en 100,3. Dan laat elke ronde maar één pad extra toe. Met 4 paden doe je 1 + 2 + 3 + 4 = 10 keer werk. Met N paden is dat N(N + 1)/2, dus ongeveer N<sup>2</sup>.</p>
        <p>Een oplossing: verhoog de grens telkens met minstens een vaste <b>δ</b>. Er zijn dan minder rondes, maar je kan een f overslaan. De oplossing kan daardoor tot δ duurder zijn dan de beste.</p>
        <p>Een closed-lijst past hier niet bij, want die kost net veel geheugen. Loop detection gebruik je wel.</p>
`);
      check(root, 'IDA* heeft grens 50. In deze ronde wijst het knopen af met f = 58, 53 en 61. Wat is de volgende grens?', [
        ['51', 'Tussen 50 en 53 ligt niets, dus die ronde zou niets nieuws opleveren.'], ['53', 'De kleinste f die je afwees.'], ['61', 'Dan kan je een te duur pad vinden voor je het beste gezien hebt.'],
      ], 1);
      return stop;
    },
  });

  deel(3, 13, 'rbfs', 'Recursive best-first search', {
    lead: 'IDA* onthoudt tussen twee rondes maar één getal en begint telkens helemaal opnieuw. RBFS onthoudt iets meer, en keert enkel terug als het elders beter is.',
    bron: 'Russell &amp; Norvig §3.5.5',
    bouw(root) {
      tekst(root, `<h2>Het idee</h2>
        <p>Stel dat je een weg inslaat die 413 mijl belooft. De beste andere weg belooft 415. Je rijdt door zolang jouw weg hoogstens 415 belooft. Wordt het meer, dan keer je terug en probeer je de andere. Op je briefje schrijf je wat de eerste weg nu belooft.</p>
        <p>Zo werkt RBFS:</p>
        <ol><li>Volg telkens de knoop met de laagste f.</li><li>Onthoud de f van het <b>beste alternatief</b> elders. Dat is je <b>limiet</b>.</li><li>Komt alles hier boven de limiet? Keer terug en <b>vergeet</b> de knopen onderweg.</li><li>Onthoud wel hun <b>laagste f</b>. Zo weet je later of terugkomen de moeite waard is.</li></ol>
        <h2>Van Arad naar Boekarest</h2>
        <p>Bij elke stad staat de waarde die RBFS nu onthoudt.</p>`);
      const rs = rbfs(ROEMENIE, 'A', 'B'), po = new Map([['A', null]]); rs.forEach(s => s.mem.forEach(p => { if (p.length > 1) po.set(p, p.slice(0, -1)); }));
      const rp = plan(po, 82, 5, 62), balk2 = add(root, '<div></div>'), y = add(root, `<section class="vak stapkaart"><div class="bericht" aria-live="polite" style="min-height:100px"></div><ul class="sleutel" style="margin:0"><li><i class="nu"></i>nu aan de beurt</li><li><i class="wacht"></i>in het geheugen</li></ul><div data-b></div></section>`);
      const stop2 = speler(balk2, rs.length, i => {
        const s = rs[i];
        toonBoom($('[data-b]', y), boomSvg(rp, new Map(s.mem.map(p => [p, { cls: p === s.nu ? (s.klaar ? 'doel' : 'nu') : s.nu.startsWith(p) ? 'klaar' : 'wacht', tekst: [KORT[p.at(-1)], s.F.get(p)], lijn: s.nu.startsWith(p) ? 'pad' : '' }])), { min: Math.min(rp.breed, 700) }));
        const b = $('.bericht', y); b.className = `bericht ${s.klaar ? 'goed' : ''}`; b.innerHTML = `<div>${s.t}</div>`;
      }, 3600);
      tekst(root, `<p>RBFS verandert hier twee keer van gedacht: van Rimnicu Vilcea naar Fagaras, en weer terug. Telkens maakt het vergeten knopen opnieuw. Dat is de prijs voor weinig geheugen.</p>
        <p>RBFS is optimal als h admissible is. Het geheugen groeit enkel mee met de diepte, niet met het aantal knopen.</p>`);
      check(root, 'RBFS werkt in een tak met limiet 90. De beste successor heeft f = 95. Wat doet het?', [
        ['Doorgaan, want 95 is de beste hier', 'Elders wacht een knoop met f = 90. Die is beter.'], ['Terugkeren en 95 onthouden', 'De successors vergeet het. Het getal 95 zegt later of terugkomen loont.'], ['Terugkeren en alles vergeten', 'Dan zou het niet weten of die tak nog de moeite is.'],
      ], 1);
      return stop2;
    },
  });
})();

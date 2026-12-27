/* Les 3 · deel 11: IDA* en recursive best-first search */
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

  deel(3, 11, 'geheugen', 'Zoeken met weinig geheugen', {
    lead: 'A* bewaart alle knopen die het maakt. Meestal is het geheugen dus eerder op dan de tijd. Twee algoritmes lossen dat op door te vergeten.',
    bron: 'Russell &amp; Norvig §3.5.5 · Slides 03',
    bouw(root) {
      tekst(root, `<h2>Iterative deepening A* (IDA*)</h2>
        <p>Je kent iterative deepening uit les 2: depth-first met een dieptegrens, en telkens een grotere grens. IDA* doet hetzelfde, maar met een grens op <b>f</b>.</p>
        <ol><li>Begin met als grens de f van de start.</li><li>Zoek depth-first, enkel langs knopen met f ≤ grens.</li><li>Onthoud de <b>kleinste f die je afwees</b>. Dat is de volgende grens.</li><li>Geen oplossing? Begin helemaal opnieuw met de nieuwe grens.</li></ol>
        <p>Elke ronde bekijkt zo één contour meer.</p>`);
      const st = ida(), pl = plan(ouders, 56, 16, 66), balk = add(root, '<div></div>'), z = add(root, '<div class="zoek"><section class="vak"><h2 data-h></h2><ul class="sleutel"><li><i class="nu"></i>nu aan de beurt</li><li><i class="wacht"></i>f ≤ grens</li><li><i class="streep"></i>afgewezen</li><li><i></i>uitgewerkt</li></ul><div data-b></div></section><section class="vak stapkaart"><div class="bericht" aria-live="polite" style="min-height:100px"></div><div data-t></div></section></div>');
      const stop = speler(balk, st.length, i => {
        const s = st[i], kn = new Map(['S', 'A', 'B', 'C', 'D', 'G', 'E', 'F'].filter(x => s.gezien[x]).map(x => [x, { cls: x === s.x ? (s.klaar ? 'doel' : 'nu') : s.gezien[x], tekst: [x, BOOM[x][0]], lijn: s.gezien[x] === 'streep' ? 'stippel' : '' }]));
        $('[data-h]', z).textContent = `Ronde ${s.ronde}: grens = ${s.grens}`;
        toonBoom($('[data-b]', z), boomSvg(pl, kn, { schaal: 1.2 }));
        $('[data-t]', z).innerHTML = tabel(null, [['Grens', `<b>${s.grens}</b>`], ['Kleinste afgewezen f', `<b>${s.nieuw === Infinity ? '∞' : s.nieuw}</b>`]]);
        const b = $('.bericht', z); b.className = `bericht ${s.klaar ? 'goed' : ''}`;
        b.innerHTML = `<div>${s.klaar ? `<b>G</b> is aan de beurt: gevonden, met kost ${s.grens}.` : `Werk <b>${s.x}</b> uit. ${s.ja.length ? `Binnen de grens: ${knopen(s.ja)}. ` : ''}${s.nee.length ? `Afgewezen: ${knopen(s.nee)}. ` : ''}${s.ja.length + s.nee.length ? '' : 'Geen successors. '}${s.einde ? `De ronde is klaar. De nieuwe grens is <b>${s.nieuw}</b>.` : ''}`}</div>`;
      }, 2200);
      oordeel(root, [['Complete?', 'Ja', 'Onder dezelfde voorwaarden als A*.'], ['Optimal?', 'Ja', 'Als h admissible is.'], ['Tijd', 'hangt af van h', 'Vooral van het aantal rondes.'], ['Geheugen', 'O(b · C*/ε)', 'Enkel het huidige pad met zijn broers. Een pad heeft hoogstens C*/ε stappen.']]);
      tekst(root, `<p>C* is de kost van de beste oplossing en ε de kleinste kost van een stap, zoals in les 2.</p>
        <p>IDA* werkt goed als f weinig verschillende waarden heeft, zoals bij de 8-puzzel. Heeft bijna elk pad een <b>andere f</b>, dan laat elke ronde maar één pad extra toe. Bij N paden doe je dan 1 + 2 + … + N = N(N + 1)/2 keer werk: ongeveer N<sup>2</sup>.</p>
        <p>Een oplossing: verhoog de grens telkens met minstens een vaste <b>δ</b>. Er zijn dan minder rondes, maar de oplossing kan tot δ duurder zijn dan de beste.</p>
        <p>Een closed-lijst past hier niet bij, want die kost net veel geheugen. Loop detection gebruik je wel.</p>
        <h2>Recursive best-first search (RBFS)</h2>
        <p>IDA* onthoudt tussen twee rondes maar één getal. RBFS onthoudt iets meer. Het volgt het beste pad en houdt een <b>limiet</b> bij: de f van het beste alternatief elders.</p>
        <p>Wordt het pad slechter dan die limiet, dan keert RBFS terug. Het vergeet de knopen onderweg, maar onthoudt de beste f die daar te vinden was. Zo weet het later of terugkomen de moeite waard is.</p>`);
      const rs = rbfs(ROEMENIE, 'A', 'B'), po = new Map([['A', null]]); rs.forEach(s => s.mem.forEach(p => { if (p.length > 1) po.set(p, p.slice(0, -1)); }));
      const rp = plan(po, 82, 5, 62), balk2 = add(root, '<div></div>'), y = add(root, `<section class="vak stapkaart"><div class="bericht" aria-live="polite" style="min-height:100px"></div><ul class="sleutel" style="margin:0"><li><i class="nu"></i>nu aan de beurt</li><li><i class="wacht"></i>in het geheugen</li></ul><div data-b></div></section>`);
      const stop2 = speler(balk2, rs.length, i => {
        const s = rs[i];
        toonBoom($('[data-b]', y), boomSvg(rp, new Map(s.mem.map(p => [p, { cls: p === s.nu ? (s.klaar ? 'doel' : 'nu') : s.nu.startsWith(p) ? 'klaar' : 'wacht', tekst: [KORT[p.at(-1)], s.F.get(p)], lijn: s.nu.startsWith(p) ? 'pad' : '' }])), { min: Math.min(rp.breed, 700) }));
        const b = $('.bericht', y); b.className = `bericht ${s.klaar ? 'goed' : ''}`; b.innerHTML = `<div>${s.t}</div>`;
      }, 3600);
      tekst(root, `<p>RBFS verandert hier twee keer van gedacht: van Rimnicu Vilcea naar Fagaras, en weer terug. Telkens moet het vergeten knopen opnieuw maken. Dat is de prijs voor weinig geheugen.</p>
        <p>RBFS is optimal als h admissible is. Het geheugen groeit enkel mee met de diepte, niet met het aantal knopen.</p>`);
      check(root, 'IDA* heeft grens 50. In deze ronde wijst het knopen af met f = 58, 53 en 61. Wat is de volgende grens?', [
        ['51', 'Tussen 50 en 53 ligt niets, dus die ronde zou niets nieuws opleveren.'], ['53', 'De kleinste afgewezen f.'], ['61', 'Dan kan je een te duur pad vinden voor je het beste gezien hebt.'],
      ], 1);
      return [stop, stop2];
    },
  });
})();

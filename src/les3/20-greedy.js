/* Les 3 · deel 2 en 3: greedy en beam search */
deel(3, 2, 'greedy', 'Greedy search', {
  lead: 'De eenvoudigste manier om een heuristic te gebruiken: ga altijd naar de plaats die het dichtst bij het doel lijkt.',
  bron: 'Russell &amp; Norvig §3.5.1 · Slides 03',
  bouw(root) {
    tekst(root, `<h2>Het idee</h2>
      <p>Sorteer de frontier op <b>h(n)</b>. Hoe ver je al gereden hebt, telt niet mee. In het boek heet dit <i>greedy best-first search</i>. Greedy betekent gulzig.</p>
      <h2>Van Arad naar Boekarest</h2>
      <p>Bij elke stad staat h, de straight-line distance naar Boekarest.</p>`);
    const stop = zoekVenster(root, ROEMENIE, { waarde: 'h', start: 'A', doel: 'B' });
    const a = kostVan(ROEMENIE, 'ASFB'), b = kostVan(ROEMENIE, 'ASRPB');
    tekst(root, `<p>Dat gaat snel: greedy werkt hier geen enkele stad uit die niet op het gevonden pad ligt. Maar de weg is ${a} mijl, en via Rimnicu Vilcea en Pitesti kan het in ${b}. Greedy koos Fagaras omdat 176 kleiner is dan 193. Dat Sibiu–Fagaras 99 mijl kost en Sibiu–Rimnicu Vilcea maar 80, zag het niet.</p>`);
    oordeel(root, [['Complete?', 'Nee', 'Het kan blijven heen en weer lopen tussen twee toestanden met een lage h. Met controle op herhaalde toestanden wel, als er eindig veel toestanden zijn.'], ['Optimal?', 'Nee', 'Het kijkt niet naar de kost.'], ['Tijd', 'O(b<sup>m</sup>)', 'In het slechtste geval, als een slecht gestuurde depth-first. Met een goede h veel minder.'], ['Geheugen', 'O(b<sup>m</sup>)', 'Alle knopen blijven in de frontier.']]);
    check(root, 'Vanuit de start kan je naar A (kost 1, h = 5) of naar B (kost 50, h = 4). Wat kiest greedy?', [
      ['A', 'A is veel goedkoper om te bereiken, maar daar kijkt greedy niet naar.'], ['B', 'Enkel h telt, en 4 is kleiner dan 5.'], ['Dat hangt van de rest van de graaf af', 'De keuze hangt enkel af van h in de frontier.'],
    ], 1);
    return stop;
  },
});

/* Per laag: alle nieuwe paden, en welke k er blijven. Zonder lussen. */
function beamLagen(g, k, start, doel) {
  let hou = [start]; const lagen = [{ alle: hou, hou }];
  while (hou.length && !hou.some(p => p.at(-1) === doel) && lagen.length < 9) {
    const alle = hou.flatMap(p => volgers(g, p.at(-1)).filter(([y]) => !p.includes(y)).map(([y]) => p + y));
    hou = [...alle].sort((a, b) => g.h[a.at(-1)] - g.h[b.at(-1)]).slice(0, k); lagen.push({ alle, hou });
  }
  return lagen;
}
/* A lijkt dichter bij G dan B, maar loopt dood */
const DOOD = { punten: { S: [40, 110], A: [170, 48], B: [170, 172], G: [300, 110] }, bogen: { S: 'A1 B1', A: '', B: 'G1', G: '' }, h: { S: 2, A: 1, B: 2, G: 0 } };
deel(3, 3, 'beam', 'Beam search', {
  lead: 'Greedy onthoudt elk pad dat het maakt. Beam search is strenger: na elke laag blijven enkel de beste paden over.',
  bron: 'Russell &amp; Norvig §3.5.5 · Slides 03',
  bouw(root) {
    tekst(root, `<h2>Het idee</h2>
      <p>Werk laag per laag, zoals breadth-first. Maar hou na elke laag enkel de <b>k</b> paden met de laagste h over. De rest gooi je definitief weg. Dat getal k heet de <b>breedte</b> van de beam.</p>
      <p>Belangrijk: maak eerst de <b>hele</b> laag, en gooi dan pas weg.</p>`);
    const kop = demo(root, 'Kies de breedte k'), w = wissel(add(root, '<div class="blad"></div>'));
    keuze(kop, 'k', [[1, 'k = 1'], [2, 'k = 2'], [3, 'k = 3']], 2, k => w.zet(v => {
      const L = beamLagen(ROEMENIE, +k, 'A', 'B'), st = [], ouders = new Map([['A', null]]);
      L.slice(1).forEach(l => l.alle.forEach(p => ouders.set(p, p.slice(0, -1))));
      L.forEach((l, i) => { if (i) st.push({ i, snoei: false }); if (!i || l.alle.length > l.hou.length || i === L.length - 1) st.push({ i, snoei: true }); });
      const pl = plan(ouders, 82, 8, 62), balk = add(v, '<div></div>'), z = add(v, '<section class="vak stapkaart"><div class="bericht" aria-live="polite" style="min-height:76px"></div><div data-b></div></section>');
      return speler(balk, st.length, n => {
        const s = st[n], l = L[s.i], kn = new Map(), eind = s.snoei && l.hou.find(p => p.at(-1) === 'B');
        L.slice(0, s.i + 1).forEach((q, i) => q.alle.forEach(p => kn.set(p, { cls: i === s.i && !s.snoei ? 'nieuw' : !q.hou.includes(p) ? 'weg' : p === eind ? 'doel' : i === s.i ? 'wacht' : 'klaar', tekst: [KORT[p.at(-1)], ROEMENIE.h[p.at(-1)]], lijn: eind && eind.startsWith(p) ? 'pad' : '' })));
        toonBoom($('[data-b]', z), boomSvg(pl, kn, { min: Math.min(pl.breed, 560), schaal: 1.2 }));
        const b = $('.bericht', z); b.className = `bericht ${eind ? 'goed' : ''}`;
        b.innerHTML = `<div>${!s.i ? 'Begin in Arad.' : !s.snoei ? `Laag ${s.i}: maak alle successors. Dat zijn er ${l.alle.length}.` : eind ? `Boekarest is gevonden, met kost ${kostVan(ROEMENIE, eind)}.` : `Hou de ${l.hou.length} beste: ${lijst(l.hou.map(p => `${STAD[p.at(-1)]} (${ROEMENIE.h[p.at(-1)]})`))}. De rest valt weg.`}</div>`;
      }, 2200);
    }));
    tekst(root, `<h2>Weg is weg</h2>
      <p>In deze graaf lijkt A dichter bij G dan B. Maar A loopt dood. Met k = 1 gooi je B weg en vind je nooit iets, terwijl er wel een oplossing is.</p>`);
    add(root, `<section class="vak">${gerichteGraaf(DOOD, { h: DOOD.h, punt: x => x === 'A' ? 'fout' : x === 'G' ? 'doel' : '' })}</section>`);
    oordeel(root, [['Complete?', 'Nee', 'De weg naar het doel kan weggegooid zijn.'], ['Optimal?', 'Nee', 'Om dezelfde reden.'], ['Tijd', 'O(k · b · s)', 'Per laag maak je hoogstens k · b paden. Zonder oplossing: O(k · b · m).'], ['Geheugen', 'O(k · b)', 'Je houdt er k over, maar je maakt er eerst k · b.']]);
    tekst(root, '<p>b is de branching factor, s de diepte van de oplossing en m de grootste diepte, zoals in les 2. Met k = 1 heet dit <b>hill climbing</b>: je volgt altijd de beste successor en kijkt nooit terug.</p>');
    check(root, 'Hoe maak je beam search zekerder om een oplossing te vinden?', [
      ['k groter maken', 'Dan gooi je minder weg. Het kost wel meer tijd en geheugen.'], ['k kleiner maken', 'Dan gooi je net meer weg.'], ['Sorteren op de letter', 'Dan gebruik je de tip van de heuristic niet meer.'],
    ], 0);
    return w.stop;
  },
});

/* Les 3 · deel 3 en 11: greedy en beam search */
deel(3, 3, 'greedy', 'Greedy search', {
  lead: 'De eenvoudigste manier om een heuristic te gebruiken: ga altijd naar de plaats die het dichtst bij het doel lijkt.',
  bron: 'Russell &amp; Norvig §3.5.1 · Slides 03',
  bouw(root) {
    tekst(root, `<h2>Het idee</h2>
      <p>Sorteer de frontier op <b>h</b> in plaats van op g. Neem dus telkens het pad waarvan het einde het dichtst bij het doel lijkt. Wat je al betaald hebt, telt niet mee.</p>
      <p>Greedy betekent gulzig: je grijpt wat er nu het best uitziet. In het boek heet het <i>greedy best-first search</i>.</p>
      <h2>Op de kleine graaf</h2>
      <p>Dit is de graaf uit deel 1, nu met h bij elke knoop. Let op wat er na a gebeurt.</p>`);
    const stop0 = zoekVenster(root, DRIE, { waarde: 'h' });
    tekst(root, `<p>Greedy laat b en c links liggen: die hebben een hoge h. Dat is winst. Maar het kiest e, want h(e) = 1 is lager dan h(d) = 2. Dat de stap naar e <b>8</b> kost, ziet het niet. Het vindt <code>SaeG</code> met kost ${kostVan(DRIE, 'SaeG')}, terwijl <code>SadG</code> maar ${kostVan(DRIE, 'SadG')} kost.</p>
      <h2>Van Arad naar Boekarest</h2>
      <p>Bij elke stad staat h, de straight-line distance naar Boekarest. De gekleurde steden staan in de frontier. Groen is net toegevoegd.</p>`);
    const stop = zoekVenster(root, ROEMENIE, { waarde: 'h', start: 'A', doel: 'B' });
    const a = kostVan(ROEMENIE, 'ASFB'), b = kostVan(ROEMENIE, 'ASRPB');
    tekst(root, `<p>Dat gaat snel: greedy werkt geen enkele stad uit die niet op het gevonden pad ligt. Maar de weg is ${a} mijl, en via Rimnicu Vilcea en Pitesti kan het in ${b}. In Sibiu koos greedy voor Fagaras (h = ${ROEMENIE.h.F}) in plaats van Rimnicu Vilcea (h = ${ROEMENIE.h.R}). Dat Fagaras ${kost(ROEMENIE, 'SF')} mijl ver ligt en Rimnicu Vilcea maar ${kost(ROEMENIE, 'SR')}, telde niet mee.</p>
      <h2>Het kan ook vastlopen</h2>
      <p>Stel dat je van Iasi naar Fagaras wil. Neamt lijkt dichterbij dan Vaslui, dus greedy rijdt naar Neamt. Dat is een doodlopende weg: je kan enkel terug naar Iasi. Daar lijkt Neamt weer het best. Zonder controle op herhaalde toestanden rijdt greedy eeuwig heen en weer.</p>`);
    oordeel(root, [['Complete?', 'Nee', 'Zie Iasi en Neamt. Met controle op herhaalde toestanden wel, als er eindig veel toestanden zijn.'], ['Optimal?', 'Nee', 'Het kijkt niet naar de kost.'], ['Tijd', 'O(b<sup>m</sup>)', 'In het slechtste geval bekijkt het de hele boom. Met een goede h veel minder.'], ['Geheugen', 'O(b<sup>m</sup>)', 'Alle knopen blijven in de frontier.']]);
    check(root, 'Vanuit de start kan je naar A (kost 1, h = 5) of naar B (kost 50, h = 4). Wat kiest greedy?', [
      ['A', 'A is veel goedkoper om te bereiken, maar daar kijkt greedy niet naar.'], ['B', 'Enkel h telt, en 4 is kleiner dan 5.'], ['Dat hangt van de rest van de graaf af', 'De keuze hangt enkel af van h in de frontier.'],
    ], 1);
    return [stop0, stop];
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
deel(3, 11, 'beam', 'Beam search', {
  lead: 'A* en greedy bewaren elk pad dat ze maken. Bij grote problemen is het geheugen snel vol. De eerste oplossing is eenvoudig: gooi de slechtste paden weg.',
  bron: 'Russell &amp; Norvig §3.5.5 · Slides 03',
  bouw(root) {
    tekst(root, `<h2>Het idee</h2>
      <p>Beam search werkt laag per laag, zoals breadth-first. Per laag doe je twee dingen:</p>
      <ol><li><b>Maak</b> de hele volgende laag: verleng elk pad dat je nog hebt met elke mogelijke stap.</li><li><b>Hou</b> enkel de <b>k</b> paden met de laagste h over. De rest gooi je definitief weg.</li></ol>
      <p>k heet de <b>breedte</b> van de beam. Hieronder zoek je weer van Arad naar Boekarest, met h de straight-line distance.</p>`);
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
      <p>Neem deze graaf met k = 1. Vanuit S maak je <code>SA</code> (h = 1) en <code>SB</code> (h = 2). Je houdt enkel <code>SA</code>. Maar A loopt dood, en <code>SB</code> is weg. Beam search vindt dus niets, terwijl <code>SBG</code> wel een oplossing is.</p>`);
    add(root, `<section class="vak">${gerichteGraaf(DOOD, { h: DOOD.h, punt: x => x === 'A' ? 'fout' : x === 'G' ? 'doel' : '' })}</section>`);
    oordeel(root, [['Complete?', 'Nee', 'De weg naar het doel kan weggegooid zijn.'], ['Optimal?', 'Nee', 'Om dezelfde reden.'], ['Tijd', 'O(k · b · s)', 'Per laag maak je hoogstens k · b paden. Zonder oplossing: O(k · b · m).'], ['Geheugen', 'O(k · b)', 'Je houdt er k over, maar je maakt er eerst k · b.']]);
    tekst(root, '<p>b is de branching factor, s de diepte van de oplossing en m de grootste diepte, zoals in les 2. Met k = 1 heet dit <b>hill climbing</b>: je volgt altijd de beste successor en kijkt nooit terug.</p>');
    check(root, 'Hoe maak je beam search zekerder om een oplossing te vinden?', [
      ['k groter maken', 'Dan gooi je minder weg. Het kost wel meer tijd en geheugen.'], ['k kleiner maken', 'Dan gooi je net meer weg.'], ['Sorteren op de letter', 'Dan gebruik je de tip van de heuristic niet meer.'],
    ], 0);
    return w.stop;
  },
});

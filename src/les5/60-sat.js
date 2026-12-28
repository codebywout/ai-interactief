/* Les 5 · deel 11 tot 13: SAT, DPLL, hoe moeilijk is het, en WalkSAT */
const SAT_VB = { model: ['Satisfiable', '¬A B, ¬A ¬B C, ¬A ¬C, A D, ¬D B C, ¬B ¬C'], geen: ['Unsatisfiable', 'A B, A ¬B, ¬A C, ¬A ¬C'], los: ['Weinig verband', 'A B, C D'] };
deel(5, 11, 'dpll', 'SAT en DPLL', {
  lead: 'SAT is de vraag of een formule een model heeft. Veel andere problemen kan je omzetten naar die vraag. DPLL is een algoritme dat ze beantwoordt.',
  bron: 'Russell &amp; Norvig §7.6.1 · Slides 05',
  bouw(root) {
    tekst(root, `<h2>Het SAT-probleem</h2>
      ${kader('SAT', '<p>Je krijgt een formule in CNF. Is ze <b>satisfiable</b>, dus is er een interpretation waarin alle clauses waar zijn?</p>')}
      <p>Dat probleem is om twee redenen belangrijk:</p>
      <ul><li>Je kan er elke entailment mee controleren: KB ⊨ φ precies wanneer KB ∪ {¬φ} unsatisfiable is.</li><li>Je kan veel andere problemen omzetten naar SAT, zoals planning, uurroosters, CSP’s en controleren of een chip correct ontworpen is.</li></ul>
      ${kader('Herhaling: P en NP', '<ul><li><b>P</b>: je kan een oplossing <b>vinden</b> in polynomiale tijd. Sorteren bijvoorbeeld.</li><li><b>NP</b>: je kan een gegeven oplossing <b>controleren</b> in polynomiale tijd. SAT zit in NP, want je kan een gegeven interpretation invullen en nakijken of elke clause waar is.</li><li><b>NP-compleet</b>: de moeilijkste problemen in NP. Elk ander probleem in NP kan je er snel naar omzetten. SAT is NP-compleet, en CSP’s met eindige domains zijn dat ook.</li></ul><p>Niemand kent een polynomiaal algoritme voor een NP-compleet probleem. Of zo’n algoritme bestaat, is nog altijd niet bewezen. Dat is de vraag of P = NP. De meeste onderzoekers denken van niet.</p>', 'vb')}
      <h2>DPLL</h2>
      <p>DPLL is backtracking uit les 4, toegepast op een formule in CNF. De variabelen zijn nu de atoms, en de waarden zijn waar (1) en onwaar (0). Kies een atom en probeer eerst de waarde 1. Lukt dat niet, probeer dan 0. Dat heet <b>splitsen</b>. Na elke keuze <b>vereenvoudig</b> je de clauses:</p>
      <ul><li>Is een literal waar, dan is de hele clause waar. Schrap de clause.</li><li>Is een literal onwaar, dan moet een andere literal de clause waar maken. Schrap de onware literal uit de clause.</li></ul>
      <p>Daarna zijn er drie mogelijkheden:</p>
      <ul><li>Er zijn geen clauses meer over. Dan zijn ze allemaal waar en is de formule <b>satisfiable</b>.</li><li>Er is een empty clause. Die kan niet meer waar worden. Dat heet een <b>conflict</b>, en je keert terug.</li><li>In alle andere gevallen kies je een volgend atom.</li></ul>
      <h2>Twee versnellingen</h2>
      <ul><li><b>Unit propagation</b>: een clause met één literal kan maar op één manier waar worden. Geef het atom dus meteen de waarde die daarvoor nodig is. Door te vereenvoudigen kan er een nieuwe clause met één literal ontstaan, en dan herhaal je dit.</li><li><b>Pure symbol</b>: staat een atom in alle clauses zonder ¬, of in alle clauses met ¬, maak die literal dan waar. Daardoor worden clauses waar, en er wordt nergens een literal geschrapt. Deze keuze kan dus geen conflict veroorzaken.</li></ul>
      <h2>Stap voor stap</h2><p>Zet unit propagation en pure symbols aan of uit, en kijk hoe de search tree verandert.</p>`);
    const z = demo(root, 'DPLL'), rij = add(z, '<div class="rij" style="gap:12px"></div>'), w = wissel(add(root, '<div class="blad"></div>')), o = { f: 'model', unit: 'nee', puur: 'nee' }; let klaar = false;
    const her = () => klaar && w.zet(v => toonDpll(v, leesS(SAT_VB[o.f][1]), { unit: o.unit === 'ja', puur: o.puur === 'ja' }));
    keuze(rij, 'Formule', Object.entries(SAT_VB).map(([k, v]) => [k, v[0]]), 'model', v => { o.f = v; her(); });
    keuze(rij, 'Unit propagation', [['nee', 'Zonder unit propagation'], ['ja', 'Met']], 'nee', v => { o.unit = v; her(); });
    keuze(rij, 'Pure symbols', [['nee', 'Zonder pure symbols'], ['ja', 'Met']], 'nee', v => { o.puur = v; her(); }); klaar = true; her();
    const T = (f, u) => dpll(leesS(SAT_VB[f][1]), { unit: u }).knopen;
    tekst(root, `<p>Voor de eerste formule heeft de search tree ${T('model', false)} knopen zonder unit propagation en ${T('model', true)} knopen met unit propagation.</p>
      <h2>Vergelijking met les 4</h2>`);
    add(root, `<section class="vak">${tabel(['Bij CSP', 'Bij SAT'], [['variabele met domain {0, 1}', 'atom'], ['constraint', 'clause'], ['MRV: kies de variabele met één waarde over', 'unit propagation'], ['degree heuristic', 'kies het atom dat in de meeste clauses voorkomt'], ['losse stukken apart oplossen', 'groepen clauses zonder gemeenschappelijke atoms apart oplossen'], ['constraint learning (no-goods)', '<b>clause learning</b>: sla de oorzaak van een conflict op als nieuwe clause']])}</section>`);
    tekst(root, `<p>Moderne SAT-solvers gebruiken nog twee andere technieken. Soms <b>herstarten</b> ze met een andere volgorde van de atoms, terwijl ze de geleerde clauses behouden. Ze houden ook lijsten bij waarmee ze snel vinden in welke clauses een atom staat. Zo kunnen ze problemen met tientallen miljoenen atoms oplossen.</p>
      ${kader('Eigenschappen', '<p>DPLL is <b>sound</b> en <b>complete</b>, en stopt altijd. Is de formule satisfiable, dan geeft DPLL ook een model. In het slechtste geval kost het exponentieel veel tijd.</p>')}`);
    check(root, 'Welke stap doet DPLL met unit propagation op (A ∨ B) ∧ ¬B ∧ (¬A ∨ C)?', [
      ['Splitsen op A', 'Er is een clause met één literal, namelijk ¬B. Unit propagation gaat altijd voor op splitsen.'], ['B = 0, dan A = 1, dan C = 1', 'De clause ¬B heeft één literal, dus B = 0. Dan blijft van A ∨ B enkel A over, dus A = 1. Daarna blijft van ¬A ∨ C enkel C over. Je hoeft nooit te splitsen.'], ['B = 1', '¬B is waar als B onwaar is.'],
    ], 1);
    return w.stop;
  },
});

/* Willekeurige 3-SAT: n letters, m clauses */
function drieSat(n, m, r) { return Array.from({ length: m }, () => { const s = new Set(); while (s.size < 3) s.add(1 + Math.floor(r() * n)); return [...s].map(x => r() < .5 ? x : -x); }); }
const FASE = {};
function fase(n) {
  return FASE[n] ??= Array.from({ length: 15 }, (_, i) => { const v = 1 + i / 2, r = dobbel(n * 100 + i), uit = Array.from({ length: 80 }, () => dpllSnel(drieSat(n, Math.round(v * n), r))); return { v, p: uit.filter(u => u.sat).length / 80, k: uit.map(u => u.n).sort((a, b) => a - b)[40] }; });
}
deel(5, 12, 'moeilijk', 'Hoe moeilijk is SAT?', {
  lead: 'In het slechtste geval kost SAT exponentieel veel tijd. Maar veel formules zijn veel makkelijker. In dit deel zie je welke formules makkelijk zijn en welke moeilijk.',
  bron: 'Russell &amp; Norvig §7.6.3 · Slides 05',
  bouw(root) {
    tekst(root, `<h2>Horn-clauses zijn makkelijk</h2>
      <p>Bestaat je formule enkel uit Horn-clauses, dan heeft DPLL maar <b>polynomiaal</b> veel tijd nodig. Dat zie je zo:</p>
      <ol><li>Doe unit propagation tot er geen clause met één literal meer is.</li><li>Elke clause die overblijft, heeft minstens twee literals. In een Horn-clause staat hoogstens één literal zonder ¬. Elke clause heeft dus minstens één literal <b>met</b> ¬.</li><li>Maak alle overgebleven atoms onwaar. Dan is elke literal met ¬ waar, en dus ook elke clause. Na stap 1 is de formule dus satisfiable, tenzij je in stap 1 al een conflict vond.</li></ol>
      <p>Is een keuze bij het splitsen verkeerd, dan vind je het conflict dus al tijdens de unit propagation erna. Je hoeft nooit dieper te zoeken. Met n atoms splits je daarom hoogstens n keer.</p>
      <h2>Willekeurige formules</h2>
      <p>Neem formules met 3 literals in elke clause (<b>3-SAT</b>), en kies die literals willekeurig. Hoe moeilijk zo’n formule is, hangt af van het aantal clauses m per atom. Met n atoms is dat de verhouding m / n:</p>
      <ul><li><b>Weinig clauses</b>: er zijn meestal veel modellen, dus je vindt er snel een.</li><li><b>Veel clauses</b>: er is bijna nooit een model, en je vindt snel conflicten.</li><li><b>Ertussen</b>: je vindt een conflict vaak pas nadat je al veel atoms een waarde gaf, en dan moet je ver terugkeren. Dat zijn de moeilijkste formules.</li></ul>
      <p>De grafieken hieronder worden op deze pagina berekend, met 80 willekeurige formules per punt. Verander het aantal atoms en bekijk wat er gebeurt.</p>`);
    const z = demo(root, 'De phase transition'), u = add(z, '<div style="margin-top:12px"></div>');
    keuze(z, 'Aantal atoms n', [10, 15, 20, 25].map(n => [n, String(n)]), 20, n => {
      const D = fase(+n), top = Math.max(...D.map(d => d.k)), max = Math.max(4, Math.ceil(top * 1.1)), piek = D.find(d => d.k === top), lijn43 = (X, Y) => `<path class="hulp" style="stroke:var(--zacht);stroke-width:1.5;stroke-dasharray:5 4" d="M${X(4.3)} 14V${184}"/>`, o = { x: [1, 8], xt: [1, 2, 3, 4, 5, 6, 7, 8], xl: 'clauses per atom (m / n)', extra: lijn43 };
      u.innerHTML = `<div class="twee"><div><p class="kopje">Kans dat de formule satisfiable is</p>${lijnSvg([['', D.map(d => [d.v, d.p])]], { ...o, y: [0, 1], yt: [0, .5, 1], aria: 'De kans dat de formule satisfiable is, daalt van 1 naar 0' })}</div><div><p class="kopje">Werk voor DPLL (aantal aanroepen, mediaan)</p>${lijnSvg([['', D.map(d => [d.v, d.k])]], { ...o, y: [0, max], yt: [0, Math.round(max / 2), max], aria: 'Het werk heeft een piek rond de overgang' })}</div></div><p style="margin-top:8px">De stippellijn staat op 4,3. DPLL heeft hier het meeste werk bij ${komma(piek.v, 1)} clauses per atom: ${aantal(top, 'aanroep', 'aanroepen')}.</p>`;
    }); z.append(u);
    tekst(root, `<p>Hoe meer atoms, hoe steiler de kans daalt en hoe hoger de piek in het werk. Voor 3-SAT ligt de overgang bij grote n rond <b>4,3 clauses per atom</b>. Zo’n plotse overgang heet een <b>phase transition</b>, naar het voorbeeld van water dat bij 0 °C plots bevriest. Bij andere NP-complete problemen, zoals grafen kleuren, zie je iets gelijkaardigs.</p>
      <p>Problemen uit de praktijk zijn niet willekeurig. Hun clauses hebben een structuur, en SAT-solvers gebruiken die. Daarom zijn ze vaak makkelijker dan een willekeurige formule van dezelfde grootte.</p>`);
    check(root, 'Een willekeurige 3-SAT-formule heeft 100 atoms en 200 clauses. Wat verwacht je?', [
      ['Makkelijk, en satisfiable', 'Er zijn 2 clauses per atom, en dat is ver onder 4,3.'], ['Heel moeilijk', 'Met 100 atoms zijn de formules met ongeveer 430 clauses het moeilijkst.'], ['Makkelijk, en unsatisfiable', 'Een formule is pas bijna zeker unsatisfiable als ze veel meer clauses heeft.'],
    ], 0);
  },
});

/* WalkSAT op een kleine formule; geeft de stappen */
const WALK = { model: ['Er is een model', leesS('¬A ¬B ¬C, A D ¬E, B ¬C D, A B ¬D, ¬A ¬B C, ¬A B ¬D, ¬A C D, ¬A C ¬D, ¬B ¬C ¬D, ¬A B E, C ¬D E, A D E')], geen: ['Er is geen model', leesS('A B, A ¬B, ¬A C, ¬A ¬C')] };
function walkSat(S, p, zaad, max = 40) {
  const V = lettersS(S), r = dobbel(zaad), m = Object.fromEntries(V.map(x => [x, r() < .5 ? 1 : 0])), fout = m => S.filter(c => !c.some(l => (l[0] === '¬') !== !!m[letter(l)])), st = [{ m: { ...m }, F: fout(m) }];
  while (st.at(-1).F.length && st.length <= max) {
    const F = st.at(-1).F, c = F[Math.floor(r() * F.length)], gok = r() < p, na = c.map(l => { const x = letter(l); return [x, fout({ ...m, [x]: 1 - m[x] }).length]; }), min = Math.min(...na.map(q => q[1])), x = gok ? na[Math.floor(r() * na.length)][0] : na.find(q => q[1] === min)[0];
    m[x] = 1 - m[x]; st.push({ m: { ...m }, F: fout(m), c, gok, x, na });
  }
  return { V, st };
}
deel(5, 13, 'walksat', 'WalkSAT', {
  lead: 'DPLL doorzoekt alle mogelijkheden. Soms vind je sneller een model door met een willekeurige interpretation te beginnen en die stap voor stap te verbeteren.',
  bron: 'Russell &amp; Norvig §7.6.2 · Slides 05',
  bouw(root) {
    tekst(root, `<h2>Lokaal zoeken</h2>
      <p>Geef elk atom een willekeurige waarde en tel hoeveel clauses onwaar zijn. Verander dan telkens de waarde van <b>één</b> atom, tot alle clauses waar zijn. We noemen dat een atom <b>omdraaien</b>: waar wordt onwaar, en onwaar wordt waar.</p>
      <p>Draai je altijd het atom om dat de minste onware clauses overlaat, dan kan je vastzitten in een <b>local optimum</b>. Daar zijn nog clauses onwaar, maar welk atom je ook omdraait, het aantal onware clauses daalt niet. Door soms een willekeurig atom om te draaien, kan je daar weer uit geraken.</p>
      ${kader('WalkSAT', '<ol><li>Kies willekeurig een clause die <b>onwaar</b> is.</li><li>Draai met kans p een <b>willekeurig</b> atom uit die clause om.</li><li>Draai in het andere geval het atom uit die clause om dat de <b>minste</b> onware clauses overlaat.</li><li>Herhaal dit tot alle clauses waar zijn, of tot je een vooraf gekozen aantal stappen gedaan hebt.</li></ol>')}
      <p>De gekozen clause is onwaar, dus al haar literals zijn onwaar. Welk atom uit die clause je ook omdraait, de clause wordt waar.</p>`);
    const z = demo(root, 'Probeer het', '<p>De eerste formule heeft precies één model. Bij p = 0 kiest WalkSAT nooit een willekeurig atom. Bekijk of het dan het model nog vindt.</p>'), rij = add(z, '<div class="rij" style="gap:12px"></div>'), w = wissel(add(root, '<div class="blad"></div>')), o = { f: 'model', p: '0.5', zaad: 3 }; let klaar = false;
    const her = () => klaar && w.zet(v => {
      const S = WALK[o.f][1], { V, st } = walkSat(S, +o.p, o.zaad);
      return stapblad(v, st.map((s, i) => { const op = !s.F.length, laatst = i === st.length - 1; return { soort: op ? 'goed' : laatst ? 'laat' : '', t: `${s.c ? `Kies de onware clause <code>${toonC(s.c)}</code>. ${s.gok ? `<b>Willekeurig atom:</b> draai ${s.x} om.` : `<b>Beste atom:</b> draai ${s.x} om. Aantal onware clauses daarna: ${s.na.map(([x, n]) => `${n} bij ${x}`).join(', ')}.`}` : 'Begin met een willekeurige interpretation.'} ${op ? '<b>Alle clauses zijn waar.</b>' : `Er ${s.F.length > 1 ? `zijn nog ${s.F.length} clauses` : 'is nog 1 clause'} onwaar.${laatst ? ` We stoppen na ${st.length - 1} stappen. We weten nu niet of de formule satisfiable is.` : ''}`}`, fig: `<h2>Clauses</h2>${inBlokken(S, c => s.F.includes(c) ? 'mis' : 'ok')}`, rest: `<p class="kopje">Interpretation</p>${tabel(V, [V.map(x => [String(s.m[x]), x === s.x ? 'ok' : ''])])}` }; }), { min: 110, tempo: 1800 });
    });
    keuze(rij, 'Formule', Object.entries(WALK).map(([k, v]) => [k, v[0]]), 'model', v => { o.f = v; her(); });
    keuze(rij, 'Kans p op een willekeurig atom', [['0', 'p = 0'], ['0.5', 'p = 0,5'], ['1', 'p = 1']], '0.5', v => { o.p = v; her(); });
    add(rij, '<button type="button">Nieuwe start</button>').addEventListener('click', () => { o.zaad++; her(); }); klaar = true; her();
    tekst(root, `<h2>Wat kan het niet?</h2>
      <p>Vindt WalkSAT een model, dan is de formule satisfiable. Vindt het geen model, dan kan je daar <b>niets</b> uit besluiten. Misschien bestaat er geen model, of misschien moest je langer zoeken. WalkSAT is dus <b>incomplete</b>.</p>
      <p>Is p groter dan 0 en is er geen grens op het aantal stappen, dan vindt WalkSAT vroeg of laat een model als er een bestaat. Bestaat er geen, dan stopt het nooit.</p>
      <p>Meestal zijn er al snel nog maar enkele clauses onwaar. Daarna blijft dat aantal vaak veel stappen lang gelijk. Zo’n gebied heet een <b>plateau</b>. Je moet dus ook stappen toelaten die het aantal onware clauses niet verlagen, want anders zit je daar vast.</p>`);
    add(root, `<section class="vak">${tabel(['', 'DPLL', 'WalkSAT'], [['<b>Werkt met</b>', 'een partial interpretation', 'een complete interpretation'], ['<b>Kan bewijzen dat er geen model is</b>', ['Ja', 'ja'], ['Nee', 'nee']], ['<b>Bruikbaar voor KB ⊨ φ</b>', ['Ja', 'ja'], ['Nee', 'nee']], ['<b>Sterk in</b>', 'echte problemen met structuur', 'grote willekeurige formules die satisfiable zijn']])}</section>`);
    check(root, 'Je wil bewijzen dat vakje (2,2) veilig is. Kan dat met WalkSAT?', [
      ['Ja, als je lang genoeg zoekt', 'Dat WalkSAT geen model vindt, bewijst niet dat er geen model is.'], ['Nee', 'Je moet tonen dat KB ∪ {P₂₂} unsatisfiable is. Dat kan WalkSAT niet.'], ['Ja, met p = 0', 'Met p = 0 kan WalkSAT vastzitten, en het bewijst nog altijd niet dat er geen model is.'],
    ], 1);
    return w.stop;
  },
});

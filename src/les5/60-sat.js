/* Les 5 · deel 11 tot 13: SAT, DPLL, hoe moeilijk is het, en WalkSAT */
const SAT_VB = { model: ['Vervulbaar', '¬A B, ¬A ¬B C, ¬A ¬C, A D, ¬D B C, ¬B ¬C'], geen: ['Onvervulbaar', 'A B, A ¬B, ¬A C, ¬A ¬C'], los: ['Weinig verband', 'A B, C D'] };
deel(5, 11, 'dpll', 'SAT en DPLL', {
  lead: 'Is er een interpretatie die alles waar maakt? Die ene vraag is een van de belangrijkste in de informatica.',
  bron: 'Russell &amp; Norvig §7.6.1 · Slides 05',
  bouw(root) {
    tekst(root, `<h2>Het SAT-probleem</h2>
      ${kader('SAT', '<p>Gegeven een formule in CNF. Is ze <b>vervulbaar</b>?</p>')}
      <p>Waarom is dat zo belangrijk?</p>
      <ul><li>Je kan er elk logisch gevolg mee controleren: KB ⊨ φ precies wanneer KB ∪ {¬φ} onvervulbaar is.</li><li>Veel andere problemen kan je omzetten naar SAT: planning, uurroosters, CSP’s, chips nakijken.</li></ul>
      ${kader('Herhaling: P en NP', '<ul><li><b>P</b>: je kan een oplossing <b>vinden</b> in polynomiale tijd. Sorteren bijvoorbeeld.</li><li><b>NP</b>: je kan een gegeven oplossing <b>controleren</b> in polynomiale tijd. SAT zit in NP: vul in en kijk.</li><li><b>NP-compleet</b>: de moeilijkste problemen in NP. Elk ander probleem in NP kan je er snel naar omzetten. SAT is er zo een, CSP’s met eindige domeinen ook.</li></ul><p>Niemand kent een polynomiaal algoritme voor een NP-compleet probleem. Of het bestaat (P = NP?) is een open vraag. De meeste mensen denken van niet.</p>', 'vb')}
      <h2>DPLL</h2>
      <p>DPLL is backtracking uit les 4, maar dan voor formules. Neem een letter, probeer waar (1), en als dat mislukt onwaar (0). Na elke keuze <b>vereenvoudig</b> je:</p>
      <ul><li>Is een literal waar, dan is de hele clause waar. Schrap de clause.</li><li>Is een literal onwaar, dan helpt hij niet. Schrap de literal.</li></ul>
      <p>Daarna kijk je:</p>
      <ul><li>geen clauses meer over: <b>vervulbaar</b>;</li><li>een lege clause: <b>conflict</b>, keer terug.</li></ul>
      <h2>Twee versnellingen</h2>
      <ul><li><b>Unit propagation</b>: een clause met één literal heeft maar één manier om waar te zijn. Vul die meteen in. Daardoor kan er weer een nieuwe zo’n clause ontstaan.</li><li><b>Zuivere letter</b> (pure symbol): komt een letter overal met hetzelfde teken voor, maak die literal dan waar. Dat kan nooit iets stukmaken.</li></ul>
      <h2>Stap voor stap</h2><p>Zet de versnellingen aan en uit en kijk naar de boom.</p>`);
    const z = demo(root, 'DPLL'), rij = add(z, '<div class="rij" style="gap:12px"></div>'), w = wissel(add(root, '<div class="blad"></div>')), o = { f: 'model', unit: 'nee', puur: 'nee' }; let klaar = false;
    const her = () => klaar && w.zet(v => toonDpll(v, leesS(SAT_VB[o.f][1]), { unit: o.unit === 'ja', puur: o.puur === 'ja' }));
    keuze(rij, 'Formule', Object.entries(SAT_VB).map(([k, v]) => [k, v[0]]), 'model', v => { o.f = v; her(); });
    keuze(rij, 'Unit propagation', [['nee', 'Zonder unit propagation'], ['ja', 'Met']], 'nee', v => { o.unit = v; her(); });
    keuze(rij, 'Zuivere letters', [['nee', 'Zonder zuivere letters'], ['ja', 'Met']], 'nee', v => { o.puur = v; her(); }); klaar = true; her();
    const T = (f, u) => dpll(leesS(SAT_VB[f][1]), { unit: u }).knopen;
    tekst(root, `<p>Voor de eerste formule zijn dat ${T('model', false)} knopen zonder unit propagation en ${T('model', true)} ermee.</p>
      <h2>Herken je les 4?</h2>`);
    add(root, `<section class="vak">${tabel(['Bij CSP', 'Bij SAT'], [['variabele met domein {0, 1}', 'letter'], ['constraint', 'clause'], ['MRV: kies de variabele met één waarde over', 'unit propagation'], ['graadheuristiek', 'kies de letter die het meeste voorkomt'], ['losse stukken apart oplossen', 'clauses zonder gedeelde letters apart oplossen'], ['constraint learning (no-goods)', '<b>clause learning</b>: sla de oorzaak van een conflict op als nieuwe clause']])}</section>`);
    tekst(root, `<p>Daarbij komen nog <b>herstarten</b> met een andere volgorde (geleerde clauses hou je), en slimme lijsten om clauses snel terug te vinden. Zo lossen moderne SAT-solvers problemen op met tientallen miljoenen letters.</p>
      ${kader('Eigenschappen', '<p>DPLL is <b>correct</b> en <b>volledig</b>, en stopt altijd. Is er een model, dan geeft het dat ook. In het slechtste geval kost het exponentieel veel tijd.</p>')}`);
    check(root, 'Welke stap doet DPLL met unit propagation op (A ∨ B) ∧ ¬B ∧ (¬A ∨ C)?', [
      ['Splitsen op A', 'Er staat een clause met één literal. Die gaat altijd voor.'], ['B = 0, dan A = 1, dan C = 1', '¬B staat alleen. Daarna staat A alleen, en dan C. Je hoeft nooit te splitsen.'], ['B = 1', '¬B is waar als B onwaar is.'],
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
  lead: 'In het slechtste geval exponentieel. Maar niet elke formule is een slechtste geval.',
  bron: 'Russell &amp; Norvig §7.6.3 · Slides 05',
  bouw(root) {
    tekst(root, `<h2>Horn-clauses zijn makkelijk</h2>
      <p>Bestaat je formule enkel uit Horn-clauses, dan is DPLL <b>polynomiaal</b>. Waarom?</p>
      <ol><li>Doe unit propagation tot er geen clause met één literal meer is.</li><li>Elke clause die overblijft, heeft minstens twee literals. Hoogstens één daarvan staat zonder ¬. Dus elke clause heeft minstens één literal <b>met</b> ¬.</li><li>Maak alle letters onwaar, en elke clause is waar. Na stap 1 is de formule dus altijd vervulbaar, tenzij je al een conflict had.</li></ol>
      <p>Een verkeerde keuze bij het splitsen merk je dus meteen. De boom heeft hoogstens n vertakkingen.</p>
      <h2>Willekeurige formules</h2>
      <p>Neem formules met 3 literals per clause (<b>3-SAT</b>), willekeurig gekozen. Wat telt, is de verhouding tussen het aantal clauses m en het aantal letters n:</p>
      <ul><li><b>Weinig clauses</b>: er zijn veel oplossingen. Je vindt er snel een.</li><li><b>Veel clauses</b>: er is bijna nooit een oplossing. Je botst snel.</li><li><b>Ertussen</b>: je geraakt vaak ver, en het loopt dan toch nog mis. Dat zijn de moeilijke.</li></ul>
      <p>We rekenen het hier echt uit: 80 formules per punt. Verander het aantal letters.</p>`);
    const z = demo(root, 'De faseovergang'), u = add(z, '<div style="margin-top:12px"></div>');
    keuze(z, 'Aantal letters n', [10, 15, 20, 25].map(n => [n, String(n)]), 20, n => {
      const D = fase(+n), top = Math.max(...D.map(d => d.k)), max = Math.max(4, Math.ceil(top * 1.1)), piek = D.find(d => d.k === top), lijn43 = (X, Y) => `<path class="hulp" style="stroke:var(--zacht);stroke-width:1.5;stroke-dasharray:5 4" d="M${X(4.3)} 14V${184}"/>`, o = { x: [1, 8], xt: [1, 2, 3, 4, 5, 6, 7, 8], xl: 'clauses per letter (m / n)', extra: lijn43 };
      u.innerHTML = `<div class="twee"><div><p class="kopje">Kans dat er een oplossing is</p>${lijnSvg([['', D.map(d => [d.v, d.p])]], { ...o, y: [0, 1], yt: [0, .5, 1], aria: 'De kans op een oplossing daalt van 1 naar 0' })}</div><div><p class="kopje">Werk voor DPLL (aantal aanroepen, mediaan)</p>${lijnSvg([['', D.map(d => [d.v, d.k])]], { ...o, y: [0, max], yt: [0, Math.round(max / 2), max], aria: 'Het werk heeft een piek rond de overgang' })}</div></div><p style="margin-top:8px">De stippellijn staat op 4,3. Het meeste werk is er hier bij ${komma(piek.v, 1)} clauses per letter: ${aantal(top, 'aanroep', 'aanroepen')}.</p>`;
    }); z.append(u);
    tekst(root, `<p>Hoe meer letters, hoe steiler de daling en hoe hoger de piek. Voor 3-SAT ligt de overgang bij grote n rond <b>4,3 clauses per letter</b>. Dat heet een <b>faseovergang</b>, zoals bij water dat bevriest. Bij andere NP-complete problemen, zoals grafen kleuren, zie je iets gelijkaardigs.</p>
      <p>Echte problemen zijn niet willekeurig. Ze hebben een structuur, en daar maken solvers gebruik van.</p>`);
    check(root, 'Een willekeurige 3-SAT-formule heeft 100 letters en 200 clauses. Wat verwacht je?', [
      ['Makkelijk, en vervulbaar', 'Dat is 2 clauses per letter, ver onder 4,3.'], ['Heel moeilijk', 'De moeilijke liggen rond 430 clauses.'], ['Makkelijk, en onvervulbaar', 'Daarvoor heb je net veel clauses nodig.'],
    ], 0);
  },
});

/* WalkSAT op een kleine formule; geeft de stappen */
const WALK = { model: ['Er is een oplossing', leesS('¬A ¬B ¬C, A D ¬E, B ¬C D, A B ¬D, ¬A ¬B C, ¬A B ¬D, ¬A C D, ¬A C ¬D, ¬B ¬C ¬D, ¬A B E, C ¬D E, A D E')], geen: ['Er is geen oplossing', leesS('A B, A ¬B, ¬A C, ¬A ¬C')] };
function walkSat(S, p, zaad, max = 40) {
  const V = lettersS(S), r = dobbel(zaad), m = Object.fromEntries(V.map(x => [x, r() < .5 ? 1 : 0])), fout = m => S.filter(c => !c.some(l => (l[0] === '¬') !== !!m[letter(l)])), st = [{ m: { ...m }, F: fout(m) }];
  while (st.at(-1).F.length && st.length <= max) {
    const F = st.at(-1).F, c = F[Math.floor(r() * F.length)], gok = r() < p, na = c.map(l => { const x = letter(l); return [x, fout({ ...m, [x]: 1 - m[x] }).length]; }), min = Math.min(...na.map(q => q[1])), x = gok ? na[Math.floor(r() * na.length)][0] : na.find(q => q[1] === min)[0];
    m[x] = 1 - m[x]; st.push({ m: { ...m }, F: fout(m), c, gok, x, na });
  }
  return { V, st };
}
deel(5, 13, 'walksat', 'WalkSAT', {
  lead: 'DPLL zoekt alles af. Soms ben je sneller met een gok die je telkens een beetje verbetert.',
  bron: 'Russell &amp; Norvig §7.6.2 · Slides 05',
  bouw(root) {
    tekst(root, `<h2>Lokaal zoeken</h2>
      <p>Geef alle letters een willekeurige waarde. Tel hoeveel clauses nog onwaar zijn. Draai dan telkens de waarde van <b>één</b> letter om, tot alles waar is.</p>
      <p>Neem je altijd de beste letter, dan kan je vastzitten in een <b>lokaal optimum</b>: elke letter omdraaien maakt het erger, maar je bent er nog niet. Toeval helpt je eruit.</p>
      ${kader('WalkSAT', '<ol><li>Kies willekeurig een clause die <b>onwaar</b> is.</li><li>Met kans p: draai een <b>willekeurige</b> letter uit die clause om.</li><li>Anders: draai de letter uit die clause om die de <b>minste</b> onware clauses overlaat.</li><li>Herhaal tot alles waar is, of tot je te veel stappen deed.</li></ol>')}
      <p>De clause was onwaar, dus al haar literals waren onwaar. Draai je er eender welke om, dan wordt ze waar.</p>`);
    const z = demo(root, 'Probeer het', '<p>De eerste formule heeft precies één model. Kijk wat er gebeurt met p = 0.</p>'), rij = add(z, '<div class="rij" style="gap:12px"></div>'), w = wissel(add(root, '<div class="blad"></div>')), o = { f: 'model', p: '0.5', zaad: 3 }; let klaar = false;
    const her = () => klaar && w.zet(v => {
      const S = WALK[o.f][1], { V, st } = walkSat(S, +o.p, o.zaad);
      return stapblad(v, st.map((s, i) => { const op = !s.F.length, laatst = i === st.length - 1; return { soort: op ? 'goed' : laatst ? 'laat' : '', t: `${s.c ? `Kies de onware clause <code>${toonC(s.c)}</code>. ${s.gok ? `<b>Gok:</b> draai ${s.x} om.` : `<b>Beste letter:</b> draai ${s.x} om (${s.na.map(([x, n]) => `${x} laat er ${n} over`).join(', ')}).`}` : 'Begin met een willekeurige interpretatie.'} ${op ? '<b>Alles is waar.</b>' : `Nog ${s.F.length} onwaar.${laatst ? ` We stoppen na ${st.length - 1} stappen. Nu weten we nog altijd niet of er een oplossing is.` : ''}`}`, fig: `<h2>Clauses</h2>${inBlokken(S, c => s.F.includes(c) ? 'mis' : 'ok')}`, rest: `<p class="kopje">Interpretatie</p>${tabel(V, [V.map(x => [String(s.m[x]), x === s.x ? 'ok' : ''])])}` }; }), { min: 110, tempo: 1800 });
    });
    keuze(rij, 'Formule', Object.entries(WALK).map(([k, v]) => [k, v[0]]), 'model', v => { o.f = v; her(); });
    keuze(rij, 'Kans op een gok p', [['0', 'p = 0'], ['0.5', 'p = 0,5'], ['1', 'p = 1']], '0.5', v => { o.p = v; her(); });
    add(rij, '<button type="button">Nieuwe start</button>').addEventListener('click', () => { o.zaad++; her(); }); klaar = true; her();
    tekst(root, `<h2>Wat kan het niet?</h2>
      <p>Vindt WalkSAT een oplossing, dan is de formule vervulbaar. Vindt het er geen, dan weet je <b>niets</b>. Misschien bestaat er geen, misschien moest je langer zoeken. WalkSAT is dus <b>onvolledig</b>.</p>
      <p>Is p groter dan 0 en mag het eeuwig doorgaan, dan vindt het een oplossing als er een is. Is er geen, dan stopt het nooit.</p>
      <p>Je mag ook stappen toelaten die niets verbeteren. Dat is nodig: meestal zijn er al snel nog maar een paar clauses onwaar, en daarna loop je lang rond op een vlak stuk, een <b>plateau</b>.</p>`);
    add(root, `<section class="vak">${tabel(['', 'DPLL', 'WalkSAT'], [['<b>Werkt met</b>', 'een gedeeltelijke interpretatie', 'een volledige interpretatie'], ['<b>Kan bewijzen dat er geen oplossing is</b>', ['Ja', 'ja'], ['Nee', 'nee']], ['<b>Bruikbaar voor KB ⊨ φ</b>', ['Ja', 'ja'], ['Nee', 'nee']], ['<b>Sterk in</b>', 'echte problemen met structuur', 'grote willekeurige formules die vervulbaar zijn']])}</section>`);
    check(root, 'Je wil bewijzen dat vakje (2,2) veilig is. Kan dat met WalkSAT?', [
      ['Ja, als je lang genoeg zoekt', 'Niets vinden is nooit een bewijs.'], ['Nee', 'Je moet tonen dat KB ∪ {P₂₂} onvervulbaar is. Dat kan WalkSAT niet.'], ['Ja, met p = 0', 'Dan kan je zelfs vast komen te zitten.'],
    ], 1);
    return w.stop;
  },
});

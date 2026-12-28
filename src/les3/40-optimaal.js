/* Les 3 · deel 6 tot 8: bewijs, herhaalde toestanden en consistentie */
deel(3, 6, 'optimaal', 'Waarom A* het beste pad vindt', {
  lead: 'Met een admissible heuristic is A* optimal. Het bewijs is kort en gebruikt enkel wat je al kent.',
  bron: 'Russell &amp; Norvig §3.5.2 · Slides 03',
  bouw(root) {
    tekst(root, `<h2>De opzet</h2>
      <p>Er zijn twee doelknopen in de search tree: <b>A</b> is de beste oplossing en <b>B</b> een duurdere. We tonen dat A altijd voor B uit de frontier komt.</p>
      <p>We nemen aan: h is admissible, elke stap kost minstens ε &gt; 0, en b is eindig.</p>`);
    const fig = s => `<svg class="beeld bewijs" style="max-width:360px" viewBox="0 0 360 250" role="img" aria-label="Zoekboom met n op de weg naar A, en B in de frontier"><path class="driehoek" d="M180 26L30 224H330Z"/><path class="boog ${s >= 1 ? 'dik' : ''}" d="M180 26C150 70 130 90 122 120"/><path class="boog" style="stroke-dasharray:5 4" d="M122 120C100 160 84 176 74 196"/><path class="boog" d="M180 26C210 90 262 140 284 196"/>${[[180, 26, 'S', ''], [122, 120, 'n', s >= 1 ? 'nu' : ''], [74, 200, 'A', s >= 4 ? 'doel' : s >= 1 ? 'ok' : 'ok'], [284, 200, 'B', s === 4 ? 'fout' : s >= 0 ? 'op' : '']].map(([x, y, t, c]) => `<g class="punt ${c}" transform="translate(${x},${y})"><circle r="16"/><text>${t}</text></g>`).join('')}</svg>`;
    const stop = stapblad(root, [
      { t: 'Stel dat <b>B</b> al in de frontier staat. Kan het dan als eerste vooraan staan?' },
      { t: 'De weg naar A begint ook in S. Er staat dus altijd een knoop <b>n</b> van die weg in de frontier. Misschien is dat A zelf.' },
      { t: '<b>Stap 1.</b> f(n) ≤ f(A).', rest: tabel(null, [['f(n) = g(n) + h(n)', 'definitie'], ['≤ g(n) + h*(n)', 'h is admissible'], ['= g(A)', 'n ligt op de beste weg naar A'], ['= f(A)', 'h(A) = 0 in een doel']]) },
      { t: '<b>Stap 2.</b> f(A) &lt; f(B).', rest: tabel(null, [['g(A) &lt; g(B)', 'B is duurder'], ['f(A) &lt; f(B)', 'in een doel is h = 0, dus f = g']]) },
      { t: '<b>Samen:</b> f(n) ≤ f(A) &lt; f(B). Dus n gaat voor B. Dat geldt voor elke knoop op de weg naar A, en ook voor A zelf. <b>A komt eerst.</b>', soort: 'goed' },
    ].map((s, i) => ({ ...s, fig: fig(i) })), { min: 90 });
    tekst(root, `<h2>Waar gebruikten we wat?</h2>
      <ul><li><b>Admissible</b>: in stap 1. Schat h te hoog, dan kan f(n) groter zijn dan f(B).</li><li><b>Late stopping</b>: het bewijs zegt dat A eerst uit de frontier <b>komt</b>, niet dat het er eerst in <b>gaat</b>.</li></ul>`);
    oordeel(root, [['Complete?', 'Ja', 'Als b eindig is en elke stap minstens ε &gt; 0 kost.'], ['Optimal?', 'Ja', 'Als h ook admissible is.'], ['Tijd', 'hangt af van h', 'In het slechtste geval (h = 0) zoals uniform cost. h berekenen kost ook tijd.'], ['Geheugen', 'hangt af van h', 'In het slechtste geval zoals uniform cost. Meestal is dit het echte probleem.']]);
    check(root, 'Welke stap van het bewijs mislukt als h te hoog schat?', [
      ['f(n) ≤ f(A)', 'Daar gebruikten we dat h(n) hoogstens h*(n) is.'], ['f(A) < f(B)', 'In een doel is h altijd 0, dus die stap blijft gelden.'], ['Dat er een n in de frontier staat', 'Dat volgt uit hoe de frontier werkt, niet uit h.'],
    ], 0);
    return stop;
  },
});

/* Toelaatbaar maar niet consistent (voorbeeld uit de slides) */
const MIS = { punten: { S: [40, 110], A: [160, 48], B: [160, 180], C: [290, 110], G: [410, 110] }, bogen: { S: 'A1 B1', A: 'C1', B: 'C2', C: 'G3', G: '' }, h: { S: 2, A: 4, B: 1, C: 1, G: 0 } };
const LADDER = n => `<svg class="beeld ladder" style="max-width:${n * 90 + 60}px" viewBox="0 0 ${n * 90 + 60} 100" role="img" aria-label="${n + 1} toestanden op een rij, met telkens twee wegen naar de volgende">${Array.from({ length: n }, (_, i) => `<path class="boog" d="M${44 + i * 90} 38Q${75 + i * 90} 8 ${106 + i * 90} 38M${44 + i * 90} 62Q${75 + i * 90} 92 ${106 + i * 90} 62"/>`).join('')}${Array.from({ length: n + 1 }, (_, i) => `<g class="punt" transform="translate(${30 + i * 90},50)"><circle r="16"/><text>${'ABCDEFGH'[i]}</text></g>`).join('')}</svg>`;
deel(3, 7, 'herhaling', 'Geen dubbel werk', {
  lead: 'A* kan dezelfde toestand langs verschillende wegen bereiken. Die dubbele paden weglaten spaart veel werk, maar je moet opletten wat je weggooit.',
  bron: 'Russell &amp; Norvig §3.3.3 en §3.5.2 · Slides 03',
  bouw(root) {
    tekst(root, '<h2>Hoe erg is het?</h2><p>Tussen elke twee toestanden hieronder liggen twee wegen. In de search tree verdubbelt het aantal paden dus bij elke stap.</p>');
    const z = demo(root, 'Paden tegenover toestanden'), u = add(z, '<div style="margin-top:12px"></div>');
    const r = regelaars(z, [['n', 'Aantal stappen', 1, 7, 1, 3]], ({ n }) => { u.innerHTML = `${LADDER(n)}<p style="margin-top:10px">Er zijn <b>${n + 1}</b> toestanden, maar <b>${2 ** n}</b> verschillende paden naar de laatste.</p>`; }, 0); r.zet({}); z.append(u);
    tekst(root, `<h2>Manier 1: een closed-lijst</h2>
      <p>Hou bij welke toestanden je al <b>uitgewerkt</b> hebt. Die verzameling heet <b>closed</b>. Haal je een pad uit de frontier dat eindigt in zo’n toestand, sla het dan over.</p>
      <p>De slides noemen het algoritme pas <b>A*</b> als dubbele paden wegvallen. Zonder die controle spreken ze van UCS + Greedy.</p>
      <h2>Het kan misgaan</h2>
      <p>De heuristic hieronder is admissible. Het beste pad is <code>SACG</code>, met kost 5. Bekijk wat er gebeurt met closed.</p>`);
    const kop = demo(root, 'Drie manieren'), w = wissel(add(root, '<div class="blad"></div>'));
    keuze(kop, 'Manier', [['niets', 'Geen controle'], ['closed', 'Met closed'], ['weg', 'Paden verwijderen']], 'closed', m => w.zet(v => zoekVenster(v, MIS, { waarde: 'f', closed: m === 'closed', verwijder: m === 'weg' })));
    tekst(root, `<p>Met closed komt C eerst aan de beurt via B, met g = 3. Later komt C via A, met g = 2. Dat is beter, maar C staat al in closed. Het goede pad valt weg en A* vindt kost 6.</p>
      <h2>Manier 2: paden verwijderen</h2>
      <p>Kijk naar de frontier in plaats van naar closed. Zijn er twee wegen naar dezelfde toestand, <b>hou dan de goedkoopste</b>. Verwijder elk pad dat via de duurdere weg loopt, ook als het al verder is.</p>
      <p>In het voorbeeld gaat <code>SBCG</code> weg zodra <code>SAC</code> verschijnt: C kost via A maar 2, en via B 3. Dit heet <b>path deletion</b>.</p>`);
    add(root, `<section class="vak">${tabel(['', 'Closed', 'Paden verwijderen'], [['<b>Wat onthoud je extra?</b>', 'Alle uitgewerkte toestanden', 'Niets, de frontier volstaat'], ['<b>Werk per stap</b>', 'Weinig: één keer opzoeken', 'Meer: paden vergelijken'], ['<b>A* is optimal als …</b>', 'h <b>consistent</b> is', 'h <b>admissible</b> is']])}</section>`);
    tekst(root, '<p>Consistent is een strengere eis dan admissible. Dat is het volgende deel.</p>');
    check(root, 'Uniform cost met een closed-lijst. Is dat optimal?', [
      ['Ja', 'De eerste keer dat je een toestand uitwerkt, is dat langs de goedkoopste weg. Het is ook A* met h = 0, en die is consistent.'], ['Nee', 'Er staan nooit goedkopere paden achter in de frontier, dus er gaat niets goeds verloren.'], ['Enkel als alle stappen evenveel kosten', 'Dat geldt voor breadth-first.'],
    ], 0);
    return w.stop;
  },
});

/* Hier gaat A* met closed mis bij elke gekozen h(A) die niet consistent is, en nooit bij de andere */
const STAP = { punten: { S: [40, 110], A: [160, 48], B: [160, 180], C: [290, 110], G: [410, 110] }, bogen: { S: 'A10 B10', A: 'C10', B: 'C15', C: 'G30', G: '' }, h: { S: 10, A: 40, B: 10, C: 10, G: 0 } };
deel(3, 8, 'consistent', 'Consistent heuristics', {
  lead: 'Admissible kijkt naar de hele weg tot het doel. Consistent kijkt naar elke stap apart: de schatting mag niet sneller dalen dan je echt vooruitgaat.',
  bron: 'Russell &amp; Norvig §3.5.2 · Slides 03',
  bouw(root) {
    tekst(root, `<h2>Een schatting die klopt</h2>
      <p>Je rijdt van Arad naar Sibiu, ${kost(ROEMENIE, 'AS')} mijl. De straight-line distance tot Boekarest daalt van ${ROEMENIE.h.A} naar ${ROEMENIE.h.S}, dus met ${ROEMENIE.h.A - ROEMENIE.h.S}. Dat kan: met ${kost(ROEMENIE, 'AS')} mijl rijden kom je hoogstens ${kost(ROEMENIE, 'AS')} mijl dichter bij het doel.</p>
      <h2>Een schatting die niet klopt</h2>
      <p>Neem een stap van A naar C die 10 kost, met h(A) = 40 en h(C) = 10. De schatting daalt met 30. Volgens h kom je dus 30 dichter bij het doel met een stap van 10. Dat kan niet.</p>
      ${kader('Consistent', '<p>Neem een stap van knoop n naar zijn successor n′, met kost c. De schatting h mag <b>hoogstens c dalen</b>:</p><p class="formule">h(n) − h(n′) ≤ c</p><p>h is consistent als dat voor <b>elke</b> stap geldt. In het boek staat dezelfde regel als h(n) ≤ c + h(n′).</p>')}
      <p>Die regel heet ook de <b>triangle inequality</b>: een omweg langs n′ is nooit korter dan rechtstreeks gaan.</p>
      <h2>Zoek de grenzen</h2>
      <p>Dezelfde A en C staan hieronder in een graaf. Het beste pad is <code>SACG</code>, met kost 50. Kies een waarde voor h(A), voer A* met closed stap voor stap uit en kijk of het dat pad vindt. Dit soort vraag komt ook op examens.</p>`);
    const kop = demo(root, 'Voer A* uit voor elke h(A)'), uitleg = add(kop, '<p style="margin-top:10px" aria-live="polite"></p>'), w = wissel(add(root, '<div class="blad"></div>')), over = add(root, '<section class="vak"><h2>Welk pad vindt A* met closed?</h2><div></div></section>').lastElementChild;
    const echt = echteKost(STAP, 'G'), met = h => ({ ...STAP, h: { ...STAP.h, A: h } }), consistent = g => Object.keys(g.punten).every(x => uitgaand(g, x).every(([y, k]) => g.h[x] - g.h[y] <= k)), ja = (t, v) => [t, v ? 'ja' : 'nee'];
    const W = [0, 10, 20, 30, 40, 50], uitkomst = W.map(h => { const g = met(h), p = gevonden(g, { closed: true }), k = kostVan(g, p); return [`<b>${h}</b>`, ja(h <= echt.A ? 'ja' : 'nee', h <= echt.A), ja(consistent(g) ? 'ja' : 'nee', consistent(g)), `<code>${p}</code>`, ja(k === echt.S ? `${k}, het kortste` : `${k}, maar ${echt.S} kan`, k === echt.S)]; });
    const [[, stap]] = uitgaand(STAP, 'A');
    keuze(kop, 'Waarde van h(A)', W.map(h => [h, `h(A) = ${h}`]), 40, v => {
      const h = +v, dh = h - STAP.h.C;
      uitleg.innerHTML = `De stap A → C kost ${stap}. ${dh > 0 ? `h daalt van ${h} naar ${STAP.h.C}, dus met ${dh}` : dh ? `h stijgt van ${h} naar ${STAP.h.C}` : `h blijft ${h}`}: <b class="${dh <= stap ? 'ja' : 'nee'}">${dh <= stap ? 'consistent' : 'niet consistent'}</b>.`;
      over.innerHTML = tabel(['h(A)', 'Admissible?', 'Consistent?', 'Gevonden pad', 'Kost'], uitkomst, { cls: 'smal', rij: i => W[i] === h ? 'hier' : '' });
      w.zet(x => zoekVenster(x, met(h), { waarde: 'f', closed: true }));
    });
    kop.append(uitleg);
    tekst(root, `<p>De grens ligt bij h(A) = 20. De stap van A naar C kost 10, dus h(A) mag hoogstens 10 meer zijn dan h(C) = 10. Bij 30 en 40 is h nog altijd admissible, maar A* met closed vindt het beste pad niet meer.</p>
      <h2>Wat levert het op?</h2>
      <h3>1. f daalt nooit langs een pad</h3>
      <p>Bij elke stap stijgt g met c, en daalt h met hoogstens c. Samen kan f = g + h dus niet dalen. Van Arad naar Sibiu gaat f van ${ROEMENIE.h.A} naar ${kost(ROEMENIE, 'AS')} + ${ROEMENIE.h.S} = ${kost(ROEMENIE, 'AS') + ROEMENIE.h.S}.</p>
      <h3>2. Closed is veilig</h3>
      <p>Met h(A) = 40 gaat het mis. <code>SA</code> heeft f = 10 + 40 = 50 en lijkt duur. <code>SBC</code> heeft f = 25 + 10 = 35 en gaat voor. Zo komt C in closed langs de duurste weg. Pas daarna blijkt dat <code>SAC</code> maar f = 20 + 10 = 30 heeft: f daalt. In het vorige deel ging het om dezelfde reden mis.</p>
      <p>Met een consistente heuristic kan dat niet. Op de goedkoopste weg naar C heeft geen enkele knoop een hogere f dan het einde van die weg. Een duurdere weg naar C heeft wel een hogere f, dus de goedkoopste gaat altijd voor. Haal je C voor het eerst uit de frontier, dan is dat <b>langs de goedkoopste weg</b>. Latere paden naar C mag je overslaan.</p>
      <h3>3. Consistent is ook admissible</h3>
      <p>Daalt h bij elke stap hoogstens met de kost van die stap, dan daalt h over de hele weg hoogstens met de kost van die weg. In het doel is h = 0. Dus h(n) is nooit groter dan de echte kost h*(n).</p>
      <p>Omgekeerd geldt het niet. h(A) = 40 is admissible, want van A naar G kost het echt 40. Maar consistent is het niet.</p>
      ${kader('In de praktijk', '<p>De meeste admissible heuristics die je zelf bedenkt, zijn ook consistent. Straight-line distance bijvoorbeeld.</p>')}`);
    check(root, 'h(n) = 8, en de stap naar n′ kost 3. Hoe groot moet h(n′) minstens zijn om consistent te blijven?', [
      ['3', 'Dan daalt h met 5, terwijl de stap maar 3 kost.'], ['5', 'De stap kost 3, dus h mag hoogstens 3 dalen: van 8 naar 5.'], ['11', 'Dat mag, want h mag stijgen. Maar lager kan ook nog.'],
    ], 1);
    return w.stop;
  },
});

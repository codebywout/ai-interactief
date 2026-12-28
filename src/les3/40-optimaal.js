/* Les 3 · deel 7 tot 9: bewijs, herhaalde toestanden en consistentie */
deel(3, 7, 'optimaal', 'Waarom A* het beste pad vindt', {
  lead: 'Met een admissible heuristic vindt A* altijd het goedkoopste pad: het is optimal. Je ziet eerst waarom met getallen, en daarna in het algemeen.',
  bron: 'Russell &amp; Norvig §3.5.2 · Slides 03',
  bouw(root) {
    tekst(root, `<h2>Eerst met getallen</h2>
      <p>Neem de graaf uit deel 5. Er zijn twee paden naar G: <code>SMG</code> kost <b>40</b> en <code>SG</code> kost <b>45</b>. A* moet dus <code>SMG</code> vinden.</p>
      <p>Stel dat h(M) = 20. Dat is admissible, want in werkelijkheid kost het vanaf M nog 30. Na de eerste stap staan deze twee paden in de frontier:</p>`);
    const om = { ...OMWEG, h: { ...OMWEG.h, M: 20 } };
    add(root, `<section class="vak"><div class="twee"><div>${gerichteGraaf(om, { h: om.h, punt: x => x === 'M' ? 'op' : x === 'G' ? 'doel' : '' })}</div><div>${tabel(['Pad', 'g + h = f'], [['<code>SM</code>', knoopTekst(om, 'SM', 'f').replace('=', ' = ').replace('+', ' + ')], ['<code>SG</code>', '45 + 0 = 45']])}</div></div></section>`);
    tekst(root, `<p>A* neemt telkens de laagste f:</p>
      <ol><li>Eerst <code>SM</code>, met f = 30. Dat geeft het nieuwe pad <code>SMG</code>, met f = 40 + 0 = 40.</li><li>Dan <code>SMG</code>, want 40 is lager dan 45. Dat pad eindigt in G, dus A* stopt. Het heeft het goedkoopste pad gevonden.</li></ol>
      <h2>Lukt dat voor elke admissible h?</h2>
      <p>Ja. Vergelijk de f van beide paden in de frontier:</p>
      <ul><li><b><code>SG</code> heeft altijd f = 45.</b> Dat pad is al in G, dus er valt niets meer te schatten.</li><li><b><code>SM</code> heeft f = 10 + h(M).</b> Een admissible h(M) is hoogstens 30, dus f is hoogstens 10 + 30 = 40.</li></ul>
      <p>40 is lager dan 45. <code>SM</code> komt dus altijd voor <code>SG</code> aan de beurt, en daarna <code>SMG</code> ook.</p>
      <p>Schat h te hoog, dan klopt dat niet meer. Met h(M) = 40 krijgt <code>SM</code> f = 50, en dan neemt A* eerst het dure pad <code>SG</code>.</p>
      <h2>Nu in het algemeen</h2>
      <p>In de search tree zijn er twee knopen met een doel: <b>A</b> is de beste oplossing en <b>B</b> een duurdere. We tonen dat A altijd voor B aan de beurt komt.</p>
      <p>De voorwaarden: h is admissible, elke stap kost minstens een klein bedrag ε &gt; 0, en elke knoop heeft eindig veel successors.</p>`);
    const fig = s => `<svg class="beeld bewijs" style="max-width:360px" viewBox="0 0 360 250" role="img" aria-label="Zoekboom met n op de weg naar A, en B in de frontier"><path class="driehoek" d="M180 26L30 224H330Z"/><path class="boog ${s >= 1 ? 'dik' : ''}" d="M180 26C150 70 130 90 122 120"/><path class="boog" style="stroke-dasharray:5 4" d="M122 120C100 160 84 176 74 196"/><path class="boog" d="M180 26C210 90 262 140 284 196"/>${[[180, 26, 'S', ''], [122, 120, 'n', s >= 1 ? 'nu' : ''], [74, 200, 'A', s >= 4 ? 'doel' : s >= 1 ? 'ok' : 'ok'], [284, 200, 'B', s === 4 ? 'fout' : s >= 0 ? 'op' : '']].map(([x, y, t, c]) => `<g class="punt ${c}" transform="translate(${x},${y})"><circle r="16"/><text>${t}</text></g>`).join('')}</svg>`;
    const stop = stapblad(root, [
      { t: 'Stel dat <b>B</b> al in de frontier staat, zoals <code>SG</code> daarnet. Kan B eerder aan de beurt komen dan A?' },
      { t: 'De weg naar A begint ook in S. Er staat dus altijd een knoop <b>n</b> van die weg in de frontier, zoals <code>SM</code> daarnet. Misschien is dat A zelf.' },
      { t: '<b>Stap 1.</b> f(n) ≤ f(A).', rest: tabel(['Redenering', 'Waarom', 'Daarnet'], [['f(n) = g(n) + h(n)', 'definitie', '10 + 20 = 30'], ['≤ g(n) + h*(n)', 'h is admissible', '10 + 30 = 40'], ['= g(A)', 'n ligt op de beste weg naar A', '40'], ['= f(A)', 'h(A) = 0 in een doel', '40']]) },
      { t: '<b>Stap 2.</b> f(A) &lt; f(B).', rest: tabel(['Redenering', 'Waarom', 'Daarnet'], [['g(A) &lt; g(B)', 'B is duurder', '40 &lt; 45'], ['f(A) &lt; f(B)', 'in een doel is h = 0, dus f = g', '40 &lt; 45']]) },
      { t: '<b>Samen:</b> f(n) ≤ f(A) &lt; f(B). Dus n gaat voor B. Dat geldt voor elke knoop op de weg naar A, en ook voor A zelf. <b>A komt eerst.</b>', soort: 'goed' },
    ].map((s, i) => ({ ...s, fig: fig(i) })), { min: 90 });
    tekst(root, `<h2>Waar gebruikten we wat?</h2>
      <ul><li><b>Admissible</b>: in stap 1. Schat h te hoog, dan kan f(n) groter zijn dan f(B).</li><li><b>Late stopping</b>: het bewijs zegt dat A eerst uit de frontier <b>komt</b>, niet dat het er eerst in <b>gaat</b>.</li></ul>`);
    oordeel(root, [['Complete?', 'Ja', 'Als elke knoop eindig veel successors heeft en elke stap minstens ε &gt; 0 kost.'], ['Optimal?', 'Ja', 'Als h ook admissible is.'], ['Tijd', 'hangt af van h', 'In het slechtste geval (h = 0) zoals uniform cost. h berekenen kost ook tijd.'], ['Geheugen', 'hangt af van h', 'In het slechtste geval zoals uniform cost. Meestal is dit het echte probleem.']]);
    check(root, 'Welke stap van het bewijs mislukt als h te hoog schat?', [
      ['f(n) ≤ f(A)', 'Daar gebruikten we dat h(n) hoogstens h*(n) is.'], ['f(A) < f(B)', 'In een doel is h altijd 0, dus die stap blijft gelden.'], ['Dat er een n in de frontier staat', 'Dat volgt uit hoe de frontier werkt, niet uit h.'],
    ], 0);
    return stop;
  },
});

const LADDER = n => `<svg class="beeld ladder" style="max-width:${n * 90 + 60}px" viewBox="0 0 ${n * 90 + 60} 100" role="img" aria-label="${n + 1} toestanden op een rij, met telkens twee wegen naar de volgende">${Array.from({ length: n }, (_, i) => `<path class="boog" d="M${44 + i * 90} 38Q${75 + i * 90} 8 ${106 + i * 90} 38M${44 + i * 90} 62Q${75 + i * 90} 92 ${106 + i * 90} 62"/>`).join('')}${Array.from({ length: n + 1 }, (_, i) => `<g class="punt" transform="translate(${30 + i * 90},50)"><circle r="16"/><text>${'ABCDEFGH'[i]}</text></g>`).join('')}</svg>`;
deel(3, 8, 'herhaling', 'Geen dubbel werk', {
  lead: 'Vaak kan je dezelfde toestand langs meerdere wegen bereiken. Elke weg apart uitwerken is dubbel werk. Welke paden mag je weglaten?',
  bron: 'Russell &amp; Norvig §3.3.3 en §3.5.2 · Slides 03',
  bouw(root) {
    tekst(root, '<h2>Hoe erg is het?</h2><p>Tussen elke twee toestanden hieronder liggen twee wegen. In de search tree verdubbelt het aantal paden dus bij elke stap.</p>');
    const z = demo(root, 'Paden tegenover toestanden'), u = add(z, '<div style="margin-top:12px"></div>');
    const r = regelaars(z, [['n', 'Aantal stappen', 1, 7, 1, 3]], ({ n }) => { u.innerHTML = `${LADDER(n)}<p style="margin-top:10px">Er zijn <b>${n + 1}</b> toestanden, maar <b>${2 ** n}</b> verschillende paden naar de laatste.</p>`; }, 0); r.zet({}); z.append(u);
    tekst(root, `<h2>Manier 1: een closed-lijst</h2>
      <p>Hou een lijst bij van toestanden die je al <b>uitgewerkt</b> hebt. Die lijst heet <b>closed</b>. Neem je een pad uit de frontier, kijk dan eerst naar zijn laatste toestand:</p>
      <ul><li>Staat ze nog niet in closed? Werk het pad uit en zet de toestand in closed.</li><li>Staat ze er al in? Sla het pad over.</li></ul>
      <p>Elke toestand werk je zo hoogstens één keer uit.</p>
      <p>De slides noemen het algoritme pas <b>A*</b> als dubbele paden wegvallen. Zonder die controle spreken ze van UCS + Greedy.</p>
      <h2>Het kan misgaan</h2>
      <p>Closed gaat ervan uit dat de <b>eerste</b> weg naar een toestand ook de goedkoopste is. Dat is niet altijd zo.</p>
      <p>Hieronder kan je C bereiken via A (kost 20) en via B (kost 25). Het beste pad is <code>SACG</code>, met kost 50. De heuristic is admissible. Bekijk wat er gebeurt met closed.</p>`);
    const kop = demo(root, 'Drie manieren'), w = wissel(add(root, '<div class="blad"></div>'));
    keuze(kop, 'Manier', [['niets', 'Geen controle'], ['closed', 'Met closed'], ['weg', 'Paden verwijderen']], 'closed', m => w.zet(v => zoekVenster(v, STAP, { waarde: 'f', closed: m === 'closed', verwijder: m === 'weg' })));
    tekst(root, `<p>Wat ging er mis?</p>
      <ol><li>h(A) = 40 is hoog, dus <code>SA</code> moet wachten met f = 50.</li><li>Intussen wordt C uitgewerkt via B, met g = 25. C staat nu in closed.</li><li>Dan pas komt <code>SAC</code>, met g = 20. Dat is goedkoper, maar C staat al in closed. Het goede pad wordt overgeslagen.</li></ol>
      <p>A* vindt daardoor kost 55 in plaats van 50, ook al is h admissible.</p>
      <h2>Manier 2: paden verwijderen</h2>
      <p>Kijk naar de frontier in plaats van naar closed. Zijn er twee wegen naar dezelfde toestand, <b>hou dan de goedkoopste</b>. Verwijder elk pad dat via de duurdere weg loopt, ook als het al verder is.</p>
      <p>In het voorbeeld gaat <code>SBCG</code> weg zodra <code>SAC</code> verschijnt: C kost via A maar 20, en via B 25. Dit heet <b>path deletion</b>. Kies hierboven “Paden verwijderen” en kijk.</p>`);
    add(root, `<section class="vak">${tabel(['', 'Closed', 'Paden verwijderen'], [['<b>Wat onthoud je extra?</b>', 'Alle uitgewerkte toestanden', 'Niets, de frontier volstaat'], ['<b>Werk per stap</b>', 'Weinig: één keer opzoeken', 'Meer: paden vergelijken'], ['<b>A* is optimal als …</b>', 'h <b>consistent</b> is', 'h <b>admissible</b> is']])}</section>`);
    tekst(root, '<p>Consistent is een strengere eis dan admissible. Wat dat betekent, zie je in het volgende deel.</p>');
    check(root, 'Uniform cost met een closed-lijst. Is dat optimal?', [
      ['Ja', 'Uniform cost sorteert op g. De eerste keer dat je een toestand uitwerkt, is dat dus altijd langs de goedkoopste weg.'], ['Nee', 'Er staan nooit goedkopere paden achter in de frontier, dus er gaat niets goeds verloren.'], ['Enkel als alle stappen evenveel kosten', 'Dat geldt voor breadth-first.'],
    ], 0);
    return w.stop;
  },
});

/* Hier gaat A* met closed mis bij elke gekozen h(A) die niet consistent is, en nooit bij de andere */
const STAP = { punten: { S: [40, 110], A: [160, 48], B: [160, 180], C: [290, 110], G: [410, 110] }, bogen: { S: 'A10 B10', A: 'C10', B: 'C15', C: 'G30', G: '' }, h: { S: 10, A: 40, B: 10, C: 10, G: 0 } };
deel(3, 9, 'consistent', 'Consistent heuristics', {
  lead: 'In het vorige deel liep closed fout, ook al was h admissible. Wat is er mis met die heuristic, en welke eis is wel streng genoeg?',
  bron: 'Russell &amp; Norvig §3.5.2 · Slides 03',
  bouw(root) {
    tekst(root, `<h2>Een schatting die klopt</h2>
      <p>Je rijdt van Arad naar Sibiu, ${kost(ROEMENIE, 'AS')} mijl. De straight-line distance tot Boekarest daalt van ${ROEMENIE.h.A} naar ${ROEMENIE.h.S}, dus met ${ROEMENIE.h.A - ROEMENIE.h.S}. Dat kan: met ${kost(ROEMENIE, 'AS')} mijl rijden kom je hoogstens ${kost(ROEMENIE, 'AS')} mijl dichter bij het doel.</p>
      <h2>Een schatting die niet klopt</h2>
      <p>In het vorige deel kostte de stap van A naar C 10, met h(A) = 40 en h(C) = 10. De schatting daalt met 30. Volgens h kom je dus 30 dichter bij het doel met een stap van 10. Dat kan niet.</p>
      ${kader('Consistent', '<p>Neem een stap van knoop n naar zijn successor n′, met kost c. De schatting h mag <b>hoogstens c dalen</b>:</p><p class="formule">h(n) − h(n′) ≤ c</p><p>h is consistent als dat voor <b>elke</b> stap geldt. In het boek staat dezelfde regel als h(n) ≤ c + h(n′).</p>')}
      <p>Stijgen mag altijd. Het verschil met admissible: admissible vergelijkt h met de hele weg tot het doel, consistent met elke stap apart.</p>
      <p>Die regel heet ook de <b>triangle inequality</b>: een omweg langs n′ is nooit korter dan rechtstreeks gaan.</p>
      <h2>Zoek de grenzen</h2>
      <p>Dit is de graaf uit het vorige deel. Het beste pad is <code>SACG</code>, met kost 50. Kies een waarde voor h(A), voer A* met closed uit en kijk of het dat pad vindt. Dit soort vraag komt ook op examens.</p>`);
    const stap = kostVan(STAP, 'SAC') - kostVan(STAP, 'SA'), hC = STAP.h.C;
    const stop = perH(root, { g: STAP, x: 'A', waarden: [0, 10, 20, 30, 40, 50], begin: 40, opties: { closed: true }, titel: 'Voer A* uit voor elke h(A)', kop: 'Welk pad vindt A* met closed?',
      kolommen: [['Admissible?', (h, g, echt) => h <= echt.A], ['Consistent?', (h, g) => Object.keys(g.punten).every(x => uitgaand(g, x).every(([y, k]) => g.h[x] - g.h[y] <= k))]],
      uitleg: h => `De stap A → C kost ${stap}. ${h > hC ? `h daalt van ${h} naar ${hC}, dus met ${h - hC}` : h < hC ? `h stijgt van ${h} naar ${hC}` : `h blijft ${h}`}: <b class="${h - hC <= stap ? 'ja' : 'nee'}">${h - hC <= stap ? 'consistent' : 'niet consistent'}</b>.` });
    tekst(root, `<p>De grens ligt bij h(A) = 20. De stap van A naar C kost 10, dus h(A) mag hoogstens 10 meer zijn dan h(C) = 10. Bij 30 en 40 is h nog altijd admissible, maar A* met closed vindt het beste pad niet meer.</p>
      <h2>Wat levert het op?</h2>
      <h3>1. f daalt nooit langs een pad</h3>
      <p>Bij elke stap stijgt g met c, en daalt h met hoogstens c. Samen kan f = g + h dus niet dalen. Van Arad naar Sibiu gaat f van ${ROEMENIE.h.A} naar ${kost(ROEMENIE, 'AS')} + ${ROEMENIE.h.S} = ${kost(ROEMENIE, 'AS') + ROEMENIE.h.S}.</p>
      <h3>2. Closed is veilig</h3>
      <p>Met h(A) = 40 gaat het mis. <code>SA</code> heeft f = 10 + 40 = 50 en lijkt duur. <code>SBC</code> heeft f = 25 + 10 = 35 en gaat voor. Zo komt C in closed langs de duurste weg. Pas daarna blijkt dat <code>SAC</code> maar f = 20 + 10 = 30 heeft: f daalt.</p>
      <p>Met een consistente heuristic kan dat niet. Op de goedkoopste weg naar C heeft geen enkele knoop een hogere f dan het einde van die weg. Een duurdere weg naar C heeft wel een hogere f, dus de goedkoopste gaat altijd voor. Haal je C voor het eerst uit de frontier, dan is dat <b>langs de goedkoopste weg</b>. Latere paden naar C mag je overslaan.</p>
      <h3>3. Consistent is ook admissible</h3>
      <p>Daalt h bij elke stap hoogstens met de kost van die stap, dan daalt h over de hele weg hoogstens met de kost van die weg. In het doel is h = 0. Dus h(n) is nooit groter dan de echte kost h*(n).</p>
      <p>Omgekeerd geldt het niet. h(A) = 40 is admissible, want van A naar G kost het echt 40. Maar consistent is het niet.</p>
      ${kader('In de praktijk', '<p>De meeste admissible heuristics die je zelf bedenkt, zijn ook consistent. Straight-line distance bijvoorbeeld.</p>')}`);
    check(root, 'h(n) = 8, en de stap naar n′ kost 3. Hoe groot moet h(n′) minstens zijn om consistent te blijven?', [
      ['3', 'Dan daalt h met 5, terwijl de stap maar 3 kost.'], ['5', 'De stap kost 3, dus h mag hoogstens 3 dalen: van 8 naar 5.'], ['11', 'Dat mag, want h mag stijgen. Maar lager kan ook nog.'],
    ], 1);
    return stop;
  },
});

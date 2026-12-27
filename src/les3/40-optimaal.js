/* Les 3 · deel 6 tot 8: bewijs, herhaalde toestanden en consistentie */
deel(3, 6, 'optimaal', 'Waarom A* het beste pad vindt', {
  lead: 'Met een toelaatbare heuristiek is A* optimaal. Het bewijs is kort en gebruikt enkel wat je al kent.',
  bron: 'Russell &amp; Norvig §3.5.2 · Slides 03',
  bouw(root) {
    tekst(root, `<h2>De opzet</h2>
      <p>Er zijn twee doelknopen in de zoekboom: <b>A</b> is de beste oplossing en <b>B</b> een duurdere. We tonen dat A altijd voor B uit de frontier komt.</p>
      <p>We nemen aan: h is toelaatbaar, elke stap kost minstens ε &gt; 0, en b is eindig.</p>`);
    const fig = s => `<svg class="beeld bewijs" style="max-width:360px" viewBox="0 0 360 250" role="img" aria-label="Zoekboom met n op de weg naar A, en B in de frontier"><path class="driehoek" d="M180 26L30 224H330Z"/><path class="boog ${s >= 1 ? 'dik' : ''}" d="M180 26C150 70 130 90 122 120"/><path class="boog" style="stroke-dasharray:5 4" d="M122 120C100 160 84 176 74 196"/><path class="boog" d="M180 26C210 90 262 140 284 196"/>${[[180, 26, 'S', ''], [122, 120, 'n', s >= 1 ? 'nu' : ''], [74, 200, 'A', s >= 4 ? 'doel' : s >= 1 ? 'ok' : 'ok'], [284, 200, 'B', s === 4 ? 'fout' : s >= 0 ? 'op' : '']].map(([x, y, t, c]) => `<g class="punt ${c}" transform="translate(${x},${y})"><circle r="16"/><text>${t}</text></g>`).join('')}</svg>`;
    const stop = stapblad(root, [
      { t: 'Stel dat <b>B</b> al in de frontier staat. Kan het dan als eerste vooraan staan?' },
      { t: 'De weg naar A begint ook in S. Er staat dus altijd een knoop <b>n</b> van die weg in de frontier. Misschien is dat A zelf.' },
      { t: '<b>Stap 1.</b> f(n) ≤ f(A).', rest: tabel(null, [['f(n) = g(n) + h(n)', 'definitie'], ['≤ g(n) + h*(n)', 'h is toelaatbaar'], ['= g(A)', 'n ligt op de beste weg naar A'], ['= f(A)', 'h(A) = 0 in een doel']]) },
      { t: '<b>Stap 2.</b> f(A) &lt; f(B).', rest: tabel(null, [['g(A) &lt; g(B)', 'B is duurder'], ['f(A) &lt; f(B)', 'in een doel is h = 0, dus f = g']]) },
      { t: '<b>Samen:</b> f(n) ≤ f(A) &lt; f(B). Dus n gaat voor B. Dat geldt voor elke knoop op de weg naar A, en ook voor A zelf. <b>A komt eerst.</b>', soort: 'goed' },
    ].map((s, i) => ({ ...s, fig: fig(i) })), { min: 90 });
    tekst(root, `<h2>Waar gebruikten we wat?</h2>
      <ul><li><b>Toelaatbaar</b>: in stap 1. Schat h te hoog, dan kan f(n) groter zijn dan f(B).</li><li><b>Late stopping</b>: het bewijs zegt dat A eerst uit de frontier <b>komt</b>, niet dat het er eerst in <b>gaat</b>.</li></ul>`);
    oordeel(root, [['Volledig?', 'Ja', 'Als b eindig is en elke stap minstens ε &gt; 0 kost.'], ['Optimaal?', 'Ja', 'Als h ook toelaatbaar is.'], ['Tijd', 'hangt af van h', 'In het slechtste geval (h = 0) zoals uniform cost. h berekenen kost ook tijd.'], ['Geheugen', 'hangt af van h', 'In het slechtste geval zoals uniform cost. Meestal is dit het echte probleem.']]);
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
    tekst(root, '<h2>Hoe erg is het?</h2><p>Tussen elke twee toestanden hieronder liggen twee wegen. In de zoekboom verdubbelt het aantal paden dus bij elke stap.</p>');
    const z = demo(root, 'Paden tegenover toestanden'), u = add(z, '<div style="margin-top:12px"></div>');
    const r = regelaars(z, [['n', 'Aantal stappen', 1, 7, 1, 3]], ({ n }) => { u.innerHTML = `${LADDER(n)}<p style="margin-top:10px">Er zijn <b>${n + 1}</b> toestanden, maar <b>${2 ** n}</b> verschillende paden naar de laatste.</p>`; }, 0); r.zet({}); z.append(u);
    tekst(root, `<h2>Manier 1: een closed-lijst</h2>
      <p>Hou bij welke toestanden je al <b>uitgewerkt</b> hebt. Die verzameling heet <b>closed</b>. Haal je een pad uit de frontier dat eindigt in zo’n toestand, sla het dan over.</p>
      <p>De slides noemen het algoritme pas <b>A*</b> als dubbele paden wegvallen. Zonder die controle spreken ze van UCS + Greedy.</p>
      <h2>Het kan misgaan</h2>
      <p>De heuristiek hieronder is toelaatbaar. Het beste pad is <code>SACG</code>, met kost 5. Bekijk wat er gebeurt met closed.</p>`);
    const kop = demo(root, 'Drie manieren'), w = wissel(add(root, '<div class="blad"></div>'));
    keuze(kop, 'Manier', [['niets', 'Geen controle'], ['closed', 'Met closed'], ['weg', 'Paden verwijderen']], 'closed', m => w.zet(v => zoekVenster(v, MIS, { waarde: 'f', closed: m === 'closed', verwijder: m === 'weg' })));
    tekst(root, `<p>Met closed komt C eerst aan de beurt via B, met g = 3. Later komt C via A, met g = 2. Dat is beter, maar C staat al in closed. Het goede pad valt weg en A* vindt kost 6.</p>
      <h2>Manier 2: paden verwijderen</h2>
      <p>Kijk naar de frontier in plaats van naar closed. Zijn er twee wegen naar dezelfde toestand, <b>hou dan de goedkoopste</b>. Verwijder elk pad dat via de duurdere weg loopt, ook als het al verder is.</p>
      <p>In het voorbeeld gaat <code>SBCG</code> weg zodra <code>SAC</code> verschijnt: C kost via A maar 2, en via B 3. Dit heet <b>path deletion</b>.</p>`);
    add(root, `<section class="vak">${tabel(['', 'Closed', 'Paden verwijderen'], [['<b>Wat onthoud je extra?</b>', 'Alle uitgewerkte toestanden', 'Niets, de frontier volstaat'], ['<b>Werk per stap</b>', 'Weinig: één keer opzoeken', 'Meer: paden vergelijken'], ['<b>A* is optimaal als …</b>', 'h <b>consistent</b> is', 'h <b>toelaatbaar</b> is']])}</section>`);
    tekst(root, '<p>Consistent is een strengere eis dan toelaatbaar. Dat is het volgende deel.</p>');
    check(root, 'Uniform cost met een closed-lijst. Is dat optimaal?', [
      ['Ja', 'De eerste keer dat je een toestand uitwerkt, is dat langs de goedkoopste weg. Het is ook A* met h = 0, en die is consistent.'], ['Nee', 'Er staan nooit goedkopere paden achter in de frontier, dus er gaat niets goeds verloren.'], ['Enkel als alle stappen evenveel kosten', 'Dat geldt voor breadth-first.'],
    ], 0);
    return w.stop;
  },
});

deel(3, 8, 'consistent', 'Consistente heuristieken', {
  lead: 'Toelaatbaar gaat over de hele weg tot het doel. Consistent gaat over elke stap apart. Met een consistente heuristiek is closed veilig.',
  bron: 'Russell &amp; Norvig §3.5.2 · Slides 03',
  bouw(root) {
    tekst(root, `<h2>Eén stap tegelijk</h2>
      <p>In het vorige deel was h(A) = 4 en h(C) = 1, terwijl de stap van A naar C maar 1 kost. Je zet dus één stap van kost 1, en de schatting daalt met 3. Dat klopt niet met elkaar.</p>
      ${kader('Consistent', '<p>Voor elke stap van n naar een opvolger n′, met kost c:</p><p class="formule">h(n) ≤ c + h(n′)</p><p>Anders gezegd: h daalt nooit meer dan de stap kost.</p>')}
      <p>Dit is de <b>driehoeksongelijkheid</b>: rechtstreeks van n naar het doel is nooit langer dan via n′.</p>
      <h2>Zoek de grenzen</h2>
      <p>Schuif h(A). Per stap zie je of de regel klopt. Dit soort vraag komt ook op examens.</p>`);
    const z = demo(root, 'Welke waarden van h(A) zijn goed?'), u = add(z, '<div class="twee" style="margin-top:12px"><div data-g></div><div data-t></div></div>'), b = add(z, '<div class="bericht" role="status" style="margin-top:12px"></div>'), echt = echteKost(MIS, 'G');
    const toon = ({ h }) => {
      const g = { ...MIS, h: { ...MIS.h, A: h } }, stappen = Object.keys(g.punten).flatMap(x => uitgaand(g, x).map(([y, c]) => [x, y, c, g.h[x] <= c + g.h[y]])), cons = stappen.every(s => s[3]), toel = h <= echt.A, p = gevonden(g, { closed: true }), k = kostVan(g, p);
      $('[data-g]', u).innerHTML = gerichteGraaf(g, { h: g.h, punt: x => x === 'A' ? 'nu' : x === 'G' ? 'doel' : '' });
      $('[data-t]', u).innerHTML = tabel(['Stap', 'h(n) ≤ c + h(n′)', ''], stappen.map(([x, y, c, ok]) => [`${x} → ${y}`, `${g.h[x]} ≤ ${c} + ${g.h[y]}`, [ok ? 'klopt' : 'klopt niet', ok ? 'ja' : 'nee']]));
      b.className = `bericht ${cons ? 'goed' : toel ? '' : 'laat'}`;
      b.innerHTML = `<div>h* is de echte kost: h*(A) = ${echt.A}. Dus h is ${toel ? '<b>toelaatbaar</b>' : '<b>niet toelaatbaar</b>'} en ${cons ? '<b>consistent</b>' : '<b>niet consistent</b>'}. A* met closed vindt kost ${k}${k > echt.S ? `, terwijl ${echt.S} kan` : ', het beste pad'}.${!cons && k === echt.S ? ' Dat is hier geluk: er is geen garantie.' : ''}</div>`;
    };
    const r = regelaars(z, [['h', 'h(A)', 0, 6, 1, 4]], toon, 0); toon(r.v); z.append(u, b);
    tekst(root, `<h2>Wat levert het op?</h2>
      <p><b>1. f daalt nooit langs een pad.</b> Ga van n naar n′. Dan is</p>
      <p class="formule">f(n′) = g(n) + c + h(n′) ≥ g(n) + h(n) = f(n)</p>
      <p>A* werkt de knopen dus uit in volgorde van stijgende f.</p>
      <p><b>2. De eerste keer is de beste keer.</b> Haal je een toestand voor het eerst uit de frontier, dan is dat langs de goedkoopste weg. Daarom mag je alle latere paden naar die toestand overslaan. Dat is precies wat closed doet.</p>
      <p><b>3. Consistent is ook toelaatbaar.</b> Tel de regel op langs de hele weg tot het doel, waar h = 0. Dan krijg je h(n) ≤ h*(n). Omgekeerd geldt het niet: h(A) = 4 is toelaatbaar maar niet consistent.</p>
      ${kader('In de praktijk', '<p>De meeste toelaatbare heuristieken die je zelf bedenkt, zijn ook consistent. Vogelvlucht bijvoorbeeld.</p>')}`);
    check(root, 'h(n) = 8, en de stap naar n′ kost 3. Hoe groot moet h(n′) minstens zijn om consistent te blijven?', [
      ['3', 'Dan daalt h met 5, en de stap kost maar 3.'], ['5', '8 ≤ 3 + h(n′), dus h(n′) ≥ 5.'], ['11', 'h mag stijgen, maar dat hoeft niet.'],
    ], 1);
  },
});

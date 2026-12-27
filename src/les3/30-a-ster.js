/* Les 3 · deel 4 en 5: A* en toelaatbare heuristieken */
/* Drie strategieën, drie verschillende gedragingen (naar een voorbeeld uit de slides) */
const DRIE = { punten: { S: [40, 60], a: [150, 60], b: [150, 170], c: [40, 170], d: [300, 60], e: [225, 170], G: [410, 60] }, bogen: { S: 'a1', a: 'b1 d3 e8', b: 'c1', c: '', d: 'G2', e: 'G4', G: '' }, h: { S: 6, a: 5, b: 6, c: 7, d: 2, e: 1, G: 0 } };
const LAAT = { punten: { S: [40, 110], A: [170, 48], B: [170, 172], G: [300, 110] }, bogen: { S: 'A2 B2', A: 'G2', B: 'G3', G: '' }, h: { S: 3, A: 2, B: 1, G: 0 } };
deel(3, 4, 'a-ster', 'A* search', {
  lead: 'Uniform cost kijkt enkel achteruit, greedy enkel vooruit. A* (zeg: A-ster) telt beide op. Het is het bekendste zoekalgoritme in AI.',
  bron: 'Russell &amp; Norvig §3.5.2 · Slides 03',
  bouw(root) {
    tekst(root, `<h2>Het idee</h2>
      <p>Sorteer de frontier op</p>
      <p class="formule">f(n) = g(n) + h(n)</p>
      <p>g(n) is wat je al betaald hebt, h(n) wat je nog verwacht te betalen. Samen is f(n) de geschatte kost van de <b>hele reis</b> langs n.</p>
      <h2>Eén graaf, drie strategieën</h2>
      <p>Speel elke strategie af. Let op knoop e: die ligt volgens h heel dicht bij het doel, maar de weg ernaartoe kost 8.</p>`);
    const kop = demo(root, 'Waarop sorteer je?'), w = wissel(add(root, '<div class="blad"></div>'));
    keuze(kop, 'Strategie', [['g', 'Uniform cost: g'], ['h', 'Greedy: h'], ['f', 'A*: g + h']], 'h', s => w.zet(v => zoekVenster(v, DRIE, { waarde: s })));
    const n = s => zoekPaden(DRIE, { waarde: s }).length - 1;
    add(root, `<section class="vak">${tabel(['Strategie', 'Pad', 'Kost', 'Uitgewerkte paden'], ['g', 'h', 'f'].map((s, i) => { const p = gevonden(DRIE, { waarde: s }), k = kostVan(DRIE, p); return [['Uniform cost', 'Greedy', 'A*'][i], `<code>${p}</code>`, [k, k === 6 ? 'ok' : ''], n(s)]; }))}</section>`);
    tekst(root, `<p>Uniform cost vindt het beste pad, maar werkt ook b en c uit. Greedy loopt in de val van e. A* vindt het beste pad zonder omwegen.</p>
      <h2>A* van Arad naar Boekarest</h2>
      <p>In elke knoop staat g + h = f. Terugkeren mag hier ook, zoals in het boek. Je ziet dat zulke paden een hoge f krijgen en vanzelf achteraan belanden.</p>`);
    const stop = zoekVenster(root, ROEMENIE, { waarde: 'f', start: 'A', doel: 'B' });
    tekst(root, `<p>Boekarest komt een eerste keer in de frontier via Fagaras, met f = 450. Maar Pitesti staat dan op 417. Er zou dus nog een weg van 417 mijl kunnen zijn. A* werkt eerst Pitesti uit en vindt de weg van 418.</p>
      <p>Timisoara (447) en Zerind (449) werkt A* nooit uit. Uniform cost doet dat wel, en zelfs heel vroeg.</p>
      <h2>Wanneer stop je?</h2>
      <p>Net zoals bij uniform cost: pas als het doel <b>vooraan</b> staat. Dat is late stopping. Hieronder kost het pad via B 5, en via A maar 4. In de frontier staat telkens g + h = f.</p>`);
    const stop2 = vergelijkStop(root, LAAT);
    check(root, 'Een knoop heeft g = 30 en h = 12. Een andere heeft g = 5 en h = 40. Welke werkt A* eerst uit?', [
      ['De eerste', '30 + 12 = 42, en 5 + 40 = 45.'], ['De tweede', 'Die heeft de laagste g. Zo kiest uniform cost.'], ['Allebei even goed', 'De sommen zijn 42 en 45.'],
    ], 0);
    return [w.stop, stop, stop2];
  },
});

const FOUTH = { punten: { S: [40, 130], A: [180, 48], G: [320, 130] }, bogen: { S: 'A1 G5', A: 'G3', G: '' }, h: { S: 7, A: 6, G: 0 } };
deel(3, 5, 'toelaatbaar', 'Admissible heuristics', {
  lead: 'A* vindt niet altijd het beste pad. Alles hangt af van de heuristic. Ze mag te laag schatten, maar nooit te hoog.',
  bron: 'Russell &amp; Norvig §3.5.2 · Slides 03',
  bouw(root) {
    tekst(root, `<h2>Waar het misgaat</h2>
      <p>Het beste pad hieronder is S → A → G, met kost 1 + 3 = 4. De rechtstreekse weg kost 5. Vanaf A is het in werkelijkheid nog 3. Kies zelf wat de heuristic over A beweert.</p>`);
    const z = demo(root, 'Kies h(A)'), u = add(z, '<div class="twee" style="margin-top:12px"><div data-g></div><div data-t></div></div>'), b = add(z, '<div class="bericht" role="status" style="margin-top:12px"></div>');
    const toon = ({ h }) => {
      const g = { ...FOUTH, h: { S: 0, A: h, G: 0 } }, p = gevonden(g), goed = p === 'SAG';
      $('[data-g]', u).innerHTML = gerichteGraaf(g, { pad: p, h: { S: '…', A: h, G: 0 }, punt: x => x === 'G' ? 'doel' : p.includes(x) ? 'op' : '' });
      $('[data-t]', u).innerHTML = tabel(['In de frontier', 'g + h = f'], [['<code>SA</code>', `1 + ${h} = <b>${1 + h}</b>`], ['<code>SG</code>', '5 + 0 = <b>5</b>']]);
      b.className = `bericht ${h > 3 ? (goed ? '' : 'laat') : 'goed'}`;
      b.innerHTML = `<div>${h > 3 ? (goed ? 'h(A) schat te hoog. De f-waarden zijn gelijk, dus het hangt van het toeval af. Hier gaat <code>SA</code> net voor, en loopt het goed af.' : `h(A) schat te hoog. <code>SG</code> staat vooraan met 5, dus A* stopt met kost 5. De goede weg krijgt geen kans.`) : `h(A) is hoogstens 3. <code>SA</code> gaat eerst en A* vindt <code>SAG</code>, met kost 4.`}</div>`;
    };
    const r = regelaars(z, [['h', 'h(A)', 0, 6, 1, 6]], toon, 0); toon(r.v); z.append(u, b);
    tekst(root, `<p>Bij een te hoge schatting lijkt de goede weg slechter dan ze is. Ze blijft achteraan in de frontier staan tot het te laat is.</p>
      ${kader('Admissible', '<p>Een heuristic h is admissible als ze nooit te hoog schat. Voor elke knoop n:</p><p class="formule">0 ≤ h(n) ≤ h*(n)</p><p>h*(n) is de <b>echte</b> laagste kost van n tot het dichtste doel.</p>')}
      <p>Zo’n heuristic is <b>optimistisch</b>: ze denkt dat het doel dichterbij is dan het is, of precies juist.</p>
      <h2>Voorbeelden</h2>
      <ul><li><b>Straight-line distance</b> is admissible: geen weg is korter dan een rechte lijn.</li><li><b>h = 0</b> overal is admissible, maar zegt niets. A* wordt dan gewoon uniform cost.</li><li><b>Straight-line distance maal 1,3</b>, omdat wegen bochten hebben, is misschien een betere gok. Maar ze kan te hoog zijn, dus ze is niet admissible.</li></ul>
      ${kader('Resultaat', '<p>Is h admissible en stop je laat, dan vindt A* het goedkoopste pad. In het volgende deel zie je waarom.</p>')}`);
    quiz(root, 'Admissible of niet?', [
      { v: 'Elke stap kost minstens 2, en h(n) = 2 maal het kleinste aantal stappen tot het doel.', juist: 0, uitleg: 'Duurder dan geschat kan, goedkoper niet.', opties: [['Admissible'], ['Niet admissible']] },
      { v: 'De echte kosten zijn h*(A) = 4 en h*(B) = 7. De heuristic geeft h(A) = 1 en h(B) = 8.', juist: 1, uitleg: 'Eén te hoge waarde volstaat: 8 is meer dan 7.', opties: [['Admissible'], ['Niet admissible']] },
      { v: 'h(n) = h*(n) voor elke knoop.', juist: 0, uitleg: 'Gelijk mag. Dit is de perfecte heuristic.', opties: [['Admissible'], ['Niet admissible']] },
    ]);
  },
});

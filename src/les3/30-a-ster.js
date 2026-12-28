/* Les 3 · deel 4 en 5: A* en toelaatbare heuristieken */
const LAAT = { punten: { S: [40, 110], A: [170, 48], B: [170, 172], G: [300, 110] }, bogen: { S: 'A2 B2', A: 'G2', B: 'G3', G: '' }, h: { S: 3, A: 2, B: 1, G: 0 } };
deel(3, 4, 'a-ster', 'A* search', {
  lead: 'Uniform cost kijkt enkel achteruit, greedy enkel vooruit. A* (zeg: A-ster) telt beide op.',
  bron: 'Russell &amp; Norvig §3.5.2 · Slides 03',
  bouw(root) {
    const w3 = ['Sab', 'Sad', 'Sae'], f = p => WAARDE.f(DRIE, p), g = p => kostVan(DRIE, p), h = p => DRIE.h[p.at(-1)];
    tekst(root, `<h2>Eén keuze, drie antwoorden</h2>
      <p>Neem weer de graaf uit deel 1. S en a zijn uitgewerkt. Nu wachten er drie paden:</p>`);
    add(root, `<section class="vak">${tabel(['Pad', 'g: al betaald', 'h: nog te gaan', 'g + h: samen'], w3.map(p => [`<code>${p}</code>`, [g(p), p === 'Sab' ? 'ok' : ''], [h(p), p === 'Sae' ? 'ok' : ''], [f(p), p === 'Sad' ? 'ok' : '']]))}<p style="margin-top:10px">Groen is het laagste getal in elke kolom.</p></section>`);
    tekst(root, `<ul><li><b>Uniform cost</b> kiest <code>Sab</code>: dat is het goedkoopst tot nu toe. Maar b ligt de verkeerde kant op.</li><li><b>Greedy</b> kiest <code>Sae</code>: dat lijkt het dichtst bij G. Maar de weg naar e kostte al 8.</li><li><b>A*</b> kiest <code>Sad</code>: de hele reis lijkt daar maar ${f('Sad')} te kosten.</li></ul>
      ${kader('A*', '<p>Sorteer de frontier op</p><p class="formule">f(n) = g(n) + h(n)</p><p>f(n) is de geschatte kost van de <b>hele reis</b>, van de start via n tot het doel.</p>')}
      <h2>Voer het zelf uit</h2>
      <p>Speel eerst A* af. In elke knoop staat g + h = f. Kies daarna de andere twee en vergelijk.</p>`);
    const kop = demo(root, 'Waarop sorteer je?'), w = wissel(add(root, '<div class="blad"></div>'));
    keuze(kop, 'Strategie', [['g', 'Uniform cost: g'], ['h', 'Greedy: h'], ['f', 'A*: g + h']], 'f', s => w.zet(v => zoekVenster(v, DRIE, { waarde: s })));
    const n = s => zoekPaden(DRIE, { waarde: s }).length - 1;
    add(root, `<section class="vak">${tabel(['Strategie', 'Gevonden pad', 'Kost', 'Uitgewerkte paden'], ['g', 'h', 'f'].map((s, i) => { const p = gevonden(DRIE, { waarde: s }), k = kostVan(DRIE, p); return [['Uniform cost', 'Greedy', 'A*'][i], `<code>${p}</code>`, [k, k === 6 ? 'ok' : ''], n(s)]; }))}</section>`);
    tekst(root, `<p>A* vindt het goedkoopste pad, net zoals uniform cost. En het verspilt geen werk aan b en c.</p>
      <h2>In een park</h2>
      <p>Dit park ken je uit les 2: leeg kost 1, gras 4 en water 10. h is de Manhattan distance tot G. Dat is nooit te hoog, want elke stap kost minstens 1. Vergelijk hoeveel vakjes elke strategie uitwerkt.</p>`);
    const stop0 = doolhof(root, { kaart: PARK, soorten: ['ster', 'ucs', 'gretig'], terrein: true });
    tekst(root, `<p>Greedy kijkt niet naar de kost en loopt door het water. A* vindt dezelfde kost als uniform cost, met minder werk.</p>
      <h2>Van Arad naar Boekarest</h2>
      <p>Nu op de grote kaart. Terugkeren mag hier ook, zoals in het boek. Zulke paden krijgen een hoge f en belanden vanzelf achteraan.</p>
      <p>De gekleurde steden op de kaart staan in de frontier, met hun f. Groen is net toegevoegd. Leiden er meer paden naar dezelfde stad, dan zie je de laagste f.</p>`);
    const stop = zoekVenster(root, ROEMENIE, { waarde: 'f', start: 'A', doel: 'B' });
    tekst(root, `<p>Let op stap 4. Boekarest komt in de frontier via Fagaras, met f = 450. Toch stopt A* niet. Pitesti staat op 417, dus er kan nog een weg van 417 mijl zijn. A* werkt eerst Pitesti uit en vindt de weg van 418.</p>
      <p>Timisoara (447) en Zerind (449) werkt A* nooit uit. Uniform cost doet dat wel.</p>
      <h2>Wanneer stop je?</h2>
      <p>Net zoals bij uniform cost: pas als het doel <b>vooraan</b> staat (late stopping). Hieronder zie je wat er anders gebeurt. Het pad via B kost 5, dat via A maar 4.</p>`);
    const stop2 = vergelijkStop(root, LAAT);
    check(root, 'Een pad heeft g = 30 en h = 12. Een ander heeft g = 5 en h = 40. Welk werkt A* eerst uit?', [
      ['Het eerste', '30 + 12 = 42, en 5 + 40 = 45. De laagste f gaat voor.'], ['Het tweede', 'Dat heeft de laagste g. Zo kiest uniform cost.'], ['Allebei tegelijk', 'Je werkt altijd één pad uit. De sommen zijn 42 en 45.'],
    ], 0);
    return [w.stop, stop0, stop, stop2];
  },
});

/* Vast voorbeeld in deel 5 en 7. Elke te hoge h(M) uit de demo geeft het verkeerde pad. */
const OMWEG = { punten: { S: [40, 130], M: [180, 48], G: [320, 130] }, bogen: { S: 'M10 G45', M: 'G30', G: '' }, h: { S: 40, M: 40, G: 0 } };
deel(3, 5, 'toelaatbaar', 'Admissible heuristics', {
  lead: 'A* vindt enkel zeker het goedkoopste pad als je de heuristic kan vertrouwen. Ze mag te laag schatten, maar nooit te hoog.',
  bron: 'Russell &amp; Norvig §3.5.2 · Slides 03',
  bouw(root) {
    const e = echteKost(OMWEG, 'G');
    tekst(root, `<h2>Een schatting die te hoog is</h2>
      <p>Van S naar G zijn er twee wegen. Via M kost het 10 + 30 = <b>${kostVan(OMWEG, 'SMG')}</b>. Rechtstreeks kost het <b>${kostVan(OMWEG, 'SG')}</b>. Via M is dus het best.</p>
      <p>Van M naar G kost het in werkelijkheid nog ${e.M}. Maar stel dat de heuristic 40 zegt. Dan krijgt <code>SM</code> f = 10 + 40 = 50. <code>SG</code> heeft f = 45 + 0 = 45 en gaat voor. A* stopt met het <b>dure</b> pad.</p>
      <h2>Probeer elke waarde</h2>
      <p>Kies wat de heuristic over M beweert, en voer A* uit.</p>`);
    const stop = perH(root, { g: OMWEG, x: 'M', waarden: [0, 10, 20, 30, 40, 50], begin: 40, titel: 'Voer A* uit voor elke h(M)', kop: 'Welk pad vindt A*?', kolommen: [['Te hoog?', h => h > e.M, true]],
      uitleg: h => `<code>SM</code> krijgt f = 10 + ${h} = <b>${10 + h}</b>. <code>SG</code> heeft f = <b>45</b>. Dus gaat <code>${10 + h < 45 ? 'SM' : 'SG'}</code> voor.` });
    tekst(root, `<p>De grens ligt bij de <b>echte</b> kost, ${e.M}. Te laag schatten is geen probleem: M lijkt dan aantrekkelijk en komt op tijd aan de beurt. Bij een te hoge schatting lijkt de goede weg slechter dan ze is, en blijft ze te lang achteraan staan.</p>
      ${kader('Admissible', '<p>Een heuristic is admissible als ze nooit te hoog schat. Voor elke knoop n:</p><p class="formule">0 ≤ h(n) ≤ h*(n)</p><p>h*(n) is de <b>echte</b> laagste kost van n tot het dichtste doel.</p>')}
      <p>Zo’n heuristic is <b>optimistisch</b>: ze denkt dat het doel even ver of dichterbij is dan in werkelijkheid.</p>
      <p>Eén te hoge waarde volstaat om niet admissible te zijn. A* <b>kan</b> dan nog het beste pad vinden, maar je bent er niet zeker van.</p>
      <h2>Drie heuristics voor de kaart</h2>`);
    add(root, `<section class="vak">${tabel(['Heuristic', 'Admissible?', 'Waarom'], [['Straight-line distance', ['ja', 'ja'], 'Geen weg is korter dan een rechte lijn.'], ['h = 0 voor elke stad', ['ja', 'ja'], 'Nooit te hoog, maar ook geen tip. f = g, dus A* wordt gewoon uniform cost.'], ['Straight-line distance maal 1,3', ['nee', 'nee'], 'Misschien een betere gok, want wegen hebben bochten. Maar op een bijna rechte weg is ze te hoog.']])}</section>`);
    tekst(root, kader('Onthoud', '<p>Is h admissible en stop je laat, dan vindt A* altijd het goedkoopste pad. In deel 7 zie je waarom.</p>'));
    quiz(root, 'Admissible of niet?', [
      { v: 'De echte kosten zijn h*(A) = 4 en h*(B) = 7. De heuristic geeft h(A) = 1 en h(B) = 8.', juist: 1, uitleg: 'Eén te hoge waarde volstaat: 8 is meer dan 7.', opties: [['Admissible'], ['Niet admissible']] },
      { v: 'h(n) = h*(n) voor elke knoop.', juist: 0, uitleg: 'Gelijk mag. Dit is de perfecte heuristic.', opties: [['Admissible'], ['Niet admissible']] },
      { v: 'Elke stap kost minstens 2. h(n) is 2 maal het kleinste aantal stappen tot het doel.', juist: 0, uitleg: 'Zijn er minstens 3 stappen nodig, dan kost het minstens 3 · 2 = 6. h is dus nooit te hoog.', opties: [['Admissible'], ['Niet admissible']] },
    ]);
    return stop;
  },
});

/* Les 3 · deel 1: wat is een heuristiek? */
deel(3, 1, 'heuristiek', 'Wat is een heuristic?', {
  lead: 'Blind zoeken kijkt in alle richtingen, want het weet niet waar het doel ligt. Een heuristic geeft een tip: ongeveer hoe ver is het nog?',
  bron: 'Russell &amp; Norvig §3.5 · Slides 03',
  bouw(root) {
    tekst(root, `<h2>Een tip: straight-line distance</h2>
      <p>Je rijdt weer van Arad naar Boekarest. Vanuit Arad kan je naar Zerind, Timisoara en Sibiu. Uniform cost begint met Zerind, want dat is het dichtst bij: 75 mijl. Maar Zerind ligt de verkeerde kant op.</p>
      <p>Met een meetlat op de kaart zie je dat meteen. In <b>straight-line distance</b> is Sibiu 253 mijl van Boekarest, en Zerind 374. Sibiu lijkt dus een beter idee.</p>
      ${kader('Heuristic h(n)', '<p>Een schatting van de laagste kost van de toestand in knoop n tot aan een doel. In het doel zelf is h = 0.</p>')}
      <h2>Schatting tegenover werkelijkheid</h2>
      <p>Het getal naast elke stad is de straight-line distance naar Boekarest. Klik op een stad en vergelijk met de kortste weg.</p>`);
    const z = add(root, '<section class="vak spel"><div data-g></div><div class="bericht" role="status"></div></section>'), echt = echteKost(ROEMENIE, 'B'); let nu = 'A';
    const teken = () => {
      let p = nu; while (p.at(-1) !== 'B') p += buren(ROEMENIE, p.at(-1)).find(([y, c]) => c + echt[y] === echt[p.at(-1)])[0];
      toonBoom($('[data-g]', z), kaartSvg(ROEMENIE, { klik: 1, pad: p, bij: x => ROEMENIE.h[x], punt: x => x === nu ? 'nu' : x === 'B' ? 'doel' : p.includes(x) ? 'op' : '' }));
      const m = Math.max(...Object.values(echt));
      $('.bericht', z).innerHTML = nu === 'B' ? '<div>Je bent er al: h = 0.</div>' : `<div><b>${STAD[nu]}</b>${kansbalken([['Straight-line distance (h)', ROEMENIE.h[nu] / m, ROEMENIE.h[nu]], ['Over de weg', echt[nu] / m, echt[nu], 'ok']])}</div>`;
    };
    opKnoop($('[data-g]', z), x => { nu = x; teken(); }); teken();
    const steden = Object.keys(ROEMENIE.punten); Vast.plan({ anker: z, n: steden.length, doe: k => { nu = steden[k]; teken(); }, herstel: () => { nu = 'A'; teken(); } });
    tekst(root, `<p>De weg is nooit korter dan de straight-line distance. Die eigenschap wordt straks heel belangrijk.</p>
      <h2>Waar komt h vandaan?</h2>
      <p>Niet uit het zoekprobleem zelf. De vijf ingrediënten uit les 2 zeggen niets over straight-line distance. Je voegt <b>eigen kennis</b> over het probleem toe, en voor elk soort probleem is dat iets anders.</p>
      <ul><li>Een route op de kaart: de <b>straight-line distance</b> (Euclidische afstand).</li><li>Een rooster waarin je enkel horizontaal en verticaal stapt: het aantal kolommen plus het aantal rijen verschil. Dat heet de <b>Manhattan distance</b>, naar de rechte straten daar.</li></ul>
      ${kader('Informed search', '<p>Blind (uninformed) zoeken gebruikt enkel het pad dat je al hebt afgelegd. Informed search gebruikt ook een heuristic.</p>')}
      <h2>Drie letters</h2>
      <p>Deze les gebruikt telkens dezelfde drie getallen voor een knoop n:</p>`);
    add(root, `<section class="vak">${tabel(['', 'Betekenis', 'Voor het pad Arad → Sibiu'], [['<b>g(n)</b>', 'Kost van de start tot n. Die ken je precies.', '140'], ['<b>h(n)</b>', 'Geschatte kost van n tot het doel.', '253'], ['<b>f(n)</b>', 'Het getal waarop je de frontier sorteert. De laagste gaat eerst.', 'hangt af van het algoritme']])}</section>`);
    check(root, 'Een robot rijdt in een rooster van (2, 1) naar (5, 3). Hij stapt enkel horizontaal of verticaal, en elke stap kost 1. Wat is de Manhattan distance?', [
      ['5', '3 kolommen en 2 rijen verschil.'], ['6', 'Je moet optellen, niet vermenigvuldigen.'], ['3,6', 'Dat is de straight-line distance: √(3² + 2²).'],
    ], 0);
  },
});

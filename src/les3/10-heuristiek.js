/* Les 3 · deel 2: wat is een heuristiek? */
deel(3, 2, 'heuristiek', 'Wat is een heuristic?', {
  lead: 'Een heuristic is een schatting: ongeveer hoeveel kost het nog van hier tot het doel?',
  bron: 'Russell &amp; Norvig §3.5 · Slides 03',
  bouw(root) {
    tekst(root, `<h2>Een voorbeeld op de kaart</h2>
      <p>Je rijdt van Arad naar Boekarest. Vanuit Arad kan je naar Zerind, Timisoara en Sibiu. Uniform cost begint met Zerind, want dat is het dichtst bij: ${kost(ROEMENIE, 'AZ')} mijl. Maar Zerind ligt de verkeerde kant op.</p>
      <p>Met een meetlat op de kaart zie je dat meteen. In een rechte lijn is Sibiu nog ${ROEMENIE.h.S} mijl van Boekarest, en Zerind ${ROEMENIE.h.Z}. Sibiu lijkt dus een beter idee. Die afstand in rechte lijn heet de <b>straight-line distance</b>.</p>
      ${kader('Heuristic h(n)', '<p>Een schatting van de laagste kost van n tot aan een doel. In het doel zelf is h = 0.</p>')}
      <p>Het is maar een <b>schatting</b>. De echte weg heeft bochten en kan dus langer zijn.</p>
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
    tekst(root, `<p>De weg is nooit korter dan de rechte lijn. Onthoud dat: in deel 5 wordt het belangrijk.</p>
      <h2>g en h zijn niet hetzelfde</h2>
      <p>Je rijdt van Arad naar Sibiu. Dan ken je twee getallen:</p>`);
    add(root, `<section class="vak">${tabel(['', 'g', 'h'], [['<b>Kijkt</b>', 'achteruit: wat heb je al betaald?', 'vooruit: hoeveel denk je nog te betalen?'], ['<b>In Sibiu</b>', `${kost(ROEMENIE, 'AS')} mijl gereden`, `ongeveer ${ROEMENIE.h.S} mijl te gaan`], ['<b>Zeker?</b>', 'Ja, je hebt het al gereden', 'Nee, het is een schatting'], ['<b>Hangt af van</b>', 'het <b>pad</b>: via Zerind en Oradea is g hoger', 'enkel de <b>toestand</b>: in Sibiu altijd hetzelfde']])}</section>`);
    tekst(root, `<h2>Waar haal je h vandaan?</h2>
      <p>Niet uit het zoekprobleem zelf. Je voegt <b>eigen kennis</b> toe, en voor elk soort probleem is dat iets anders.</p>
      <ul><li><b>Een kaart</b>: de straight-line distance (Euclidische afstand).</li><li><b>Een rooster</b> waarin je enkel horizontaal of verticaal stapt: het verschil in kolommen plus het verschil in rijen. Dat is de <b>Manhattan distance</b>. Van (1, 1) naar (4, 3) is dat 3 + 2 = 5.</li></ul>
      ${kader('Informed search', '<p>Zoeken met een heuristic heet <b>informed search</b>. Zoeken zonder, zoals in les 2, heet uninformed search.</p>')}`);
    check(root, 'Een robot rijdt in een rooster van (2, 1) naar (5, 3). Hij stapt enkel horizontaal of verticaal, en elke stap kost 1. Wat is de Manhattan distance?', [
      ['5', '3 kolommen en 2 rijen verschil: 3 + 2.'], ['6', 'Je moet optellen, niet vermenigvuldigen.'], ['3,6', 'Dat is de straight-line distance: √(3² + 2²).'],
    ], 0);
  },
});

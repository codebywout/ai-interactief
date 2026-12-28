/* Zelfstudie · deel 11: begrip toetsen */
deel('games', 11, 'begrip', 'Begrip toetsen', {
  lead: 'Je kiest een zet door vooruit te kijken: met minimax en alpha-beta pruning, of met de playouts van Monte Carlo tree search.',
  bron: 'De zelfstudie herhaald',
  bouw(root) {
    add(root, `<section class="vak"><h2>Samenvatting</h2>${tabel(['Begrip', 'Wat is het?'], [['<b>Minimax</b>', 'MAX neemt het grootste kind, MIN het kleinste. Reken van onder naar boven.'], ['<b>Evaluation function</b>', 'Schat een stelling als je niet tot het einde kan zoeken'], ['<b>Alpha-beta pruning</b>', 'Snoei zodra α ≥ β. De uitkomst blijft dezelfde.'], ['<b>Volgorde</b>', 'Beste zet eerst: ongeveer b<sup>d/2</sup> bladeren in plaats van b<sup>d</sup>'], ['<b>Expectiminimax</b>', 'Een chance node neemt het gewogen gemiddelde'], ['<b>MCTS</b>', 'Selection, expansion, simulation, back-propagation. Speel de zet met de meeste playouts.'], ['<b>UCB1</b>', 'Percentage gewonnen + bonus voor weinig playouts']])}</section>`);
    quiz(root, 'Meerkeuze', [
      { v: 'Verandert alpha-beta pruning de zet die minimax kiest?', juist: 1, uitleg: 'Je slaat enkel takken over die de keuze niet meer kunnen veranderen.', opties: [['Ja, soms'], ['Nee, nooit']] },
      { v: 'Kan het dat je met alpha-beta pruning toch alle bladeren moet bekijken?', juist: 0, uitleg: 'Dat gebeurt als de slechtste zetten telkens eerst komen.', opties: [['Ja'], ['Nee']] },
      { v: 'Een MAX-knoop is al minstens 8 waard. MIN heeft op dit pad al β = 7. Wat doe je?', juist: 0, uitleg: 'α = 8 ≥ β = 7. MIN laat deze knoop nooit toe.', opties: [['Snoeien'], ['Verder zoeken']] },
      { v: 'Je vervangt elk blad door zijn dubbele plus 10. Welke zet kan veranderen?', juist: 2, uitleg: 'Bij minimax telt enkel de volgorde. Bij expectiminimax blijven ook de gemiddelden in dezelfde volgorde als je alles met hetzelfde positieve getal vermenigvuldigt en er iets bij telt.', opties: [['Die van minimax'], ['Die van expectiminimax'], ['Geen van beide']] },
      { v: 'Je mag een kind van een chance node overslaan als …', juist: 2, uitleg: 'Zonder grenzen kan elk kind het gemiddelde nog veel veranderen.', opties: [['het een kleine kans heeft'], ['het eerste kind al laag is'], ['de scores begrensd zijn en het resultaat al vastligt']] },
      { v: 'In welke stap van MCTS wordt de boom groter?', juist: 1, uitleg: 'De zetten van de playout zelf bewaar je niet in de boom.', opties: [['Selection'], ['Expansion'], ['Simulation']] },
      { v: 'Een knoop heeft 14/20 en ligt op het pad. De speler van die knoop wint de playout. Wat wordt het?', juist: 1, uitleg: 'Er komt één gewonnen playout bij, en dus ook één playout in totaal.', opties: [['15/20'], ['15/21'], ['14/21']] },
      { v: 'Welke zet speelt MCTS op het einde?', juist: 0, uitleg: 'Een hoog percentage met weinig playouts kan geluk zijn.', opties: [['Die met de meeste playouts'], ['Die met het hoogste percentage'], ['Die met de hoogste UCB1']] },
    ]);
    vragen(root, 'Leg uit in eigen woorden', [
      ['Waarom mag je bij α ≥ β stoppen?', 'α is wat MAX op dit pad al zeker heeft, en β wat MIN al zeker heeft. Bij α ≥ β heeft een van beide spelers hogerop al een zet die minstens even goed is. Die speler laat het spel dus niet tot in deze knoop komen.'],
      ['Waarom moet een evaluation function bij expectiminimax meer kunnen dan bij minimax?', 'Minimax vergelijkt de waarden enkel, dus de volgorde volstaat. Expectiminimax maakt gemiddelden, dus ook de verhouding tussen de getallen telt. Een blad van −5 of −40 kan een andere zet geven, ook als het in beide gevallen het laagste blad is.'],
      ['Wat doen de twee termen van UCB1?', 'De eerste is het percentage gewonnen playouts en kiest zetten die goed lijken (exploitation). De tweede is groot bij weinig playouts en kiest zetten waar je nog weinig over weet (exploration). C bepaalt hoe zwaar de tweede term telt.'],
      ['Waarom gebruikt men bij Go MCTS en geen alpha-beta?', 'Go heeft tot 361 zetten per stelling, dus alpha-beta geraakt maar enkele ply diep. Bovendien is er geen eenvoudige goede evaluation function. MCTS schat een stelling met playouts en bekijkt vooral de beste zetten.'],
    ]);
    add(root, '<section class="vak"><h2>Verder oefenen</h2><p>In oefenzitting 3: <a href="#oz3-minimax">minimax en pruning</a>, <a href="#oz3-drie-spelers">drie spelers</a>, <a href="#oz3-expectiminimax">expectiminimax</a> en <a href="#oz3-mcts">Monte Carlo tree search</a>.</p></section>');
  },
});

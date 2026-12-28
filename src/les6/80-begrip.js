/* Les 6 · deel 15: begrip toetsen */
deel(6, 15, 'begrip', 'Begrip toetsen', {
  lead: 'Van een zin naar een bewijs: vertaal, voeg de negation toe, maak clauses, en zoek de empty clause.',
  bron: 'Les 6 herhaald',
  bouw(root) {
    add(root, `<section class="vak"><h2>Samenvatting</h2>${tabel(['Begrip', 'Wat is het?'], [['<b>Term</b>', 'staat voor een object'], ['<b>Atom</b>', 'een predicate met terms, waar of onwaar'], ['<b>Interpretation</b>', 'een domain en een betekenis voor elk symbool'], ['<b>Skolemization</b>', 'werkt ∃ weg met een nieuwe constant of function'], ['<b>mgu</b>', 'maakt twee uitdrukkingen gelijk en vult niet meer in dan nodig'], ['<b>Resolution</b>', 'schrapt twee atoms die je kan unificeren, uit twee clauses'], ['<b>Factoring</b>', 'maakt twee atoms in één clause gelijk en schrapt het dubbele']])}</section>`);
    quiz(root, 'Meerkeuze', [
      { v: `Is ${C6('vader(An)')} waar of onwaar?`, juist: 2, uitleg: 'vader is hier een function. vader(An) is een term en staat voor een persoon.', opties: [['Waar'], ['Onwaar'], ['Geen van beide']] },
      { v: 'Hoe schrijf je “sommige blokken zijn rood”?', juist: 0, uitleg: 'Bij ∃ hoort ∧.', opties: [[C6('∃x (Blok(x) ∧ Rood(x))')], [C6('∃x (Blok(x) ⇒ Rood(x))'), 'Dit is al waar zodra er iets bestaat dat geen blok is.']] },
      { v: `Wat is equivalent met ${C6('¬∀x∃y Kent(x,y)')}?`, juist: 1, uitleg: 'Elke quantifier waar ¬ voorbijgaat, verandert in de andere.', opties: [[C6('∀x∃y ¬Kent(x,y)')], [C6('∃x∀y ¬Kent(x,y)')], [C6('∃x∃y ¬Kent(x,y)')]] },
      { v: `Skolemize ${C6('∃x∀y∃z R(x,y,z)')}.`, juist: 1, uitleg: 'Voor ∃x staat geen ∀. Voor ∃z staat enkel ∀y.', opties: [[C6('∀y R(A,y,B)'), 'z hangt af van y.'], [C6('∀y R(A,y,f(y))')], [C6('∀y R(f(y),y,g(y))'), '∃x staat voor ∀y en hangt er dus niet van af.']] },
      { v: 'Is een formule equivalent met haar clausal form?', juist: 1, uitleg: 'Skolemization bewaart enkel of de formule satisfiable is.', opties: [['Ja, altijd'], ['Niet altijd, door Skolemization'], ['Nee, nooit', 'Zonder ∃ verandert de betekenis niet.']] },
      { v: `Wat is de mgu van ${C6('P(x,f(x))')} en ${C6('P(A,y)')}?`, juist: 2, uitleg: 'Na x/A is het volgende verschil {f(A), y}.', opties: [[C6('{x/A, y/f(x)}'), 'Ook in f(x) moet x vervangen worden.'], ['Die is er niet'], [C6('{x/A, y/f(A)}')]] },
      { v: 'Wat betekent semi-decidable?', juist: 0, uitleg: 'Volgt de formule niet, dan stopt het zoeken misschien nooit.', opties: [['Volgt de formule, dan kom je dat altijd te weten'], ['De helft van de formules kan je bewijzen'], ['Volgt de formule niet, dan kom je dat altijd te weten']] },
    ]);
    vragen(root, 'Leg uit in eigen woorden', [
      ['Waarom is ∀x (Blok(x) ∧ Rood(x)) geen goede vertaling van “alle blokken zijn rood”?', 'De formule zegt dat elk object een blok is en rood is. De zin gaat enkel over blokken, en zegt niets over andere objecten. Daarvoor heb je ⇒ nodig.'],
      ['Waarom krijgt een Skolem function de variabelen van de ∀’s ervoor als argumenten?', 'Voor elke waarde van die variabelen mag een ander object bestaan. Met een constant zou je beweren dat het altijd hetzelfde object is.'],
      ['Waarom mag je x niet unificeren met f(x)?', 'Wat je ook invult voor x, de andere term heeft altijd één f meer. De twee worden dus nooit gelijk. De occurs check controleert dat.'],
      ['Waarom is factoring nodig?', 'Resolution schrapt één atom uit elke clause. Hebben alle clauses twee atoms, dan heeft elke resolvent er weer twee, en bereik je de empty clause niet. Factoring maakt een clause korter.'],
    ]);
    add(root, '<section class="vak"><h2>Verder oefenen</h2><p>In oefenzitting 5: <a href="#oz5-interpretaties">interpretations</a>, <a href="#oz5-mgu">mgu’s zoeken</a>, <a href="#oz5-resolutie">resolution</a>, <a href="#oz5-treinen">treinen</a> en <a href="#oz5-zebra">de zebrapuzzel</a>.</p></section>');
  },
});

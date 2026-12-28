/* Les 3 · deel 14 en 15: overzicht en begrip toetsen */
deel(3, 14, 'overzicht', 'Alles naast elkaar', {
  lead: 'Alle algoritmes uit les 2 en 3 bestaan uit dezelfde onderdelen. Ken je die, dan kan je de eigenschappen van elke combinatie zelf afleiden.',
  bron: 'Slides 03',
  bouw(root) {
    tekst(root, '<h2>Vijf keuzes</h2><p>Elk algoritme is een antwoord op deze vijf vragen. A* met closed sorteert bijvoorbeeld op g + h, stopt laat en slaat uitgewerkte toestanden over. Het gooit niets weg en heeft geen grens.</p>');
    add(root, `<section class="vak">${tabel(['Keuze', 'Mogelijkheden'], [['<b>Welk pad eerst?</b>', 'Nieuwste, oudste, of gesorteerd op g, h of g + h'], ['<b>Wanneer stoppen?</b>', 'Early of late'], ['<b>Dubbele paden?</b>', 'Niets, loop detection, closed, of paden verwijderen'], ['<b>Paden weggooien?</b>', 'Nee, of enkel de k beste houden'], ['<b>Een grens?</b>', 'Geen, op de diepte, of op f. En telkens verhogen?']])}</section>`);
    tekst(root, '<h2>De algoritmes</h2>');
    add(root, `<section class="vak">${tabel(['', 'Sorteert op', 'Complete?', 'Optimal?', 'Geheugen'], [
      ['<b>Uniform cost</b>', 'g', 'Ja <sup>1</sup>', 'Ja <sup>1</sup>', 'Veel'],
      ['<b>Greedy</b>', 'h', 'Nee', 'Nee', 'Veel'],
      ['<b>Beam</b>', 'h, enkel de k beste', 'Nee', 'Nee', 'O(k · b)'],
      ['<b>A* zonder controle</b>', 'g + h', 'Ja <sup>1</sup>', 'Ja <sup>1, 2</sup>', 'Veel'],
      ['<b>A* met closed</b>', 'g + h', 'Ja <sup>1</sup>', 'Ja <sup>1, 3</sup>', 'Veel'],
      ['<b>A* met paden verwijderen</b>', 'g + h', 'Ja <sup>1</sup>', 'Ja <sup>1, 2</sup>', 'Veel'],
      ['<b>Weighted A*</b>', 'g + W · h', 'Ja <sup>1</sup>', 'Nee: tot W keer duurder', 'Veel, maar minder'],
      ['<b>IDA*</b>', 'depth-first, met een grens op g + h', 'Ja <sup>1</sup>', 'Ja <sup>1, 2</sup>', 'O(b · C*/ε)'],
      ['<b>RBFS</b>', 'g + h, met een limiet', 'Ja <sup>1</sup>', 'Ja <sup>1, 2</sup>', 'Groeit met de diepte']], { cls: 'dicht' })}
      <p class="zacht" style="margin-top:12px"><sup>1</sup> als b eindig is, elke stap minstens ε &gt; 0 kost en er een oplossing is · <sup>2</sup> als h admissible is · <sup>3</sup> als h consistent is</p></section>`);
    const O = ['Uniform cost', 'Greedy', 'A*', 'IDA*'], v = (vraag, juist, uitleg) => ({ v: vraag, juist, opties: O.map(t => [t]), uitleg });
    quiz(root, 'Welk algoritme kies je?', [
      v('Je wil de kortste route en hebt de straight-line distance. Geheugen genoeg.', 2, 'Straight-line distance is admissible en consistent.'),
      v('De 15-puzzel met de Manhattan distance. Je wil de kortste oplossing, maar A* loopt vol.', 3, 'IDA* onthoudt enkel het huidige pad, en f heeft hier weinig verschillende waarden.'),
      v('Je hebt geen enkele bruikbare schatting, en de kosten verschillen.', 0, 'Zonder heuristic is A* hetzelfde als uniform cost.'),
      v('Je wil snel een pad, eender hoe duur, en je heuristic is goed.', 1, 'Greedy gaat meestal recht naar een doel.'),
    ]);
    tekst(root, `<h2>Welk pad kan eruit komen?</h2>
      <p>Zo’n vraag stond al op een examen. Je hoeft de algoritmes niet uit te voeren: de eigenschappen volstaan.</p>
      <p>Alle algoritmes stoppen laat. De successors van een knoop mogen in <b>eender welke volgorde</b> in de frontier komen. De heuristic van A* is admissible.</p>`);
    welkPad(root);
    add(root, `<section class="vak"><details><summary>Toon de redenering</summary><ul><li><b>Uniform cost en A*</b> zijn optimal. Zoek dus het goedkoopste pad: enkel dat kan.</li><li><b>Breadth-first</b> vindt een pad met zo weinig mogelijk stappen. Zijn er meerdere, dan beslist de volgorde.</li><li><b>Depth-first</b> kan hier elk pad geven, want de volgorde ligt niet vast.</li></ul></details></section>`);
    tekst(root, `<h2>Ook voor language models</h2>
      <p>Een language model kan voorstellen wat een robot nu moet doen, maar kijkt niet ver genoeg vooruit. <b>SayCanPay</b>, onderzoek van de KU Leuven, combineert daarom drie schattingen:</p>
      <ul><li><b>Say</b>: welke acties stelt het language model voor?</li><li><b>Can</b>: kan die actie nu echt?</li><li><b>Pay</b>: brengt ze ons dichter bij het doel? Dat is de rol van de heuristic.</li></ul>
      <p>Daarna zoekt het naar het beste plan, zoals A*. Een garantie is er niet, want alle drie zijn geleerde schattingen.</p>`);
  },
});

deel(3, 15, 'begrip', 'Begrip toetsen', {
  lead: 'De les verwacht drie dingen: algoritmes met de hand uitvoeren, hun eigenschappen beredeneren, en zelf een heuristic bedenken.',
  bron: 'Les 3 herhaald',
  bouw(root) {
    quiz(root, 'Meerkeuze', [
      { v: 'A* met h(n) = 0 voor elke knoop is hetzelfde als …', juist: 1, uitleg: 'f = g + 0 = g.', opties: [['Greedy'], ['Uniform cost'], ['Depth-first']] },
      { v: 'De frontier is [SA: g = 4, h = 3], [SB: g = 2, h = 6], [SC: g = 6, h = 0]. Wat neemt A*?', juist: 2, uitleg: 'De f-waarden zijn 7, 8 en 6.', opties: [['SA'], ['SB'], ['SC']] },
      { v: 'Dezelfde frontier. Wat neemt uniform cost?', juist: 1, uitleg: 'De laagste g is 2.', opties: [['SA'], ['SB'], ['SC']] },
      { v: 'Een heuristic is admissible maar niet consistent. Welke versie van A* is dan zeker optimal?', juist: 1, uitleg: 'Closed kan een goedkopere weg overslaan. Paden verwijderen doet dat niet.', opties: [['A* met closed'], ['A* met paden verwijderen'], ['Allebei']] },
      { v: 'h₁ en h₂ zijn admissible. Welke combinatie is dat zeker ook?', juist: 0, uitleg: 'Het maximum van twee getallen die niet te hoog zijn, is ook niet te hoog.', opties: [['max(h₁, h₂)'], ['h₁ + h₂'], ['2 · h₁']] },
      { v: 'Bij de 8-puzzel mag een tegel enkel naar het lege vakje schuiven. Je laat die regel weg: tegels mogen nu ook over elkaar schuiven. Zonder die regel heb je minstens 12 zetten nodig. Wat weet je over de echte puzzel?', juist: 0, uitleg: 'Alles wat in de echte puzzel mag, mag ook zonder de regel. Kon de echte puzzel in 10 zetten, dan kon het zonder de regel ook in 10, en niet pas in 12.', opties: [['Je hebt minstens 12 zetten nodig'], ['Je hebt hoogstens 12 zetten nodig'], ['Je hebt precies 12 zetten nodig']] },
      { v: 'Waarom gebruikt IDA* zo weinig geheugen?', juist: 2, uitleg: 'Tussen de rondes onthoudt het enkel de nieuwe grens.', opties: [['Het werkt minder knopen uit dan A*'], ['Het gooit de slechtste paden weg'], ['Het zoekt depth-first en begint telkens opnieuw']] },
      { v: 'Wat kan er misgaan met beam search?', juist: 1, uitleg: 'Een weggegooid pad komt nooit terug.', opties: [['Het geheugen loopt vol'], ['Het mist een oplossing die er wel is'], ['Het zoekt eeuwig in een oneindige tak']] },
    ]);
    vragen(root, 'Leg uit in eigen woorden', [
      ['Waarom moet A* laat stoppen?', 'Het doel kan in de frontier komen via een duur pad, terwijl een knoop met een lagere f nog tot een goedkoper pad leidt. In het voorbeeld: Boekarest op 450, terwijl Pitesti op 417 staat.'],
      ['Wat is het verschil tussen admissible en consistent?', 'Admissible vergelijkt h met de echte kost tot het doel. Consistent vergelijkt h van twee opeenvolgende knopen met de kost van die ene stap. Uit consistent volgt admissible.'],
      ['Bedenk een heuristic voor een robot die 5 pakjes moet ophalen in een gebouw.', 'Laat een regel weg. Laat hem bijvoorbeeld door muren lopen en enkel het verste pakje halen: de straight-line distance naar het verste pakje is admissible. Het aantal pakjes werkt ook, als elk pakje oppakken minstens 1 kost.'],
      ['Waarom is h = h* niet handig, ook al is ze perfect?', 'Om h* te kennen, moet je het probleem al opgelost hebben.'],
    ]);
    add(root, '<section class="vak"><h2>Verder oefenen</h2><p>In oefenzitting 1: <a href="#oz1-toelaatbaar">admissible heuristics</a> en <a href="#oz1-pannenkoeken">pannenkoeken</a>. In oefenzitting 2: <a href="#oz2-a-ster">A*</a> en <a href="#oz2-ida-ster">IDA*</a>.</p></section>');
  },
});

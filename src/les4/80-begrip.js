/* Les 4 · deel 14: begrip toetsen */
deel(4, 14, 'begrip', 'Begrip toetsen', {
  lead: 'Een CSP oplossen is zoeken, met drie versnellingen: filteren, volgorde en structuur.',
  bron: 'Les 4 herhaald',
  bouw(root) {
    add(root, `<section class="vak"><h2>Samenvatting</h2>${tabel(['Techniek', 'Wat doet ze?'], [['<b>Backtracking</b>', 'Depth-first, één variabele per laag, stop bij een botsing'], ['<b>Forward checking</b>', 'Schrap bij de buren van de variabele die je net invulde'], ['<b>Arc consistency (AC-3, MAC)</b>', 'Laat het schrappen doorlopen tot niets meer verandert'], ['<b>MRV, dan degree</b>', 'De moeilijkste variabele eerst'], ['<b>LCV</b>', 'De waarde die het meeste openlaat eerst'], ['<b>Backjumping</b>', 'Spring naar de oorzaak van het probleem'], ['<b>Boomalgoritme</b>', 'Achteruit filteren, vooruit invullen: O(n · d<sup>2</sup>)'], ['<b>Cutset, tree decomposition</b>', 'Maak van de graaf een boom']])}</section>`);
    quiz(root, 'Meerkeuze', [
      { v: 'Wat is een oplossing van een CSP?', juist: 2, uitleg: 'Beide zijn nodig.', opties: [['Een consistente assignment'], ['Een complete assignment'], ['Een assignment die complete en consistent is']] },
      { v: 'Waarom is breadth-first een slechte keuze voor een CSP?', juist: 0, uitleg: 'Alle lagen erboven moet je eerst helemaal maken.', opties: [['Alle oplossingen liggen op de onderste laag'], ['Het vindt een verkeerde oplossing'], ['Er zijn altijd lussen']] },
      { v: 'Boog X → Y is niet consistent. Waar schrap je?', juist: 0, uitleg: 'Altijd in de tail.', opties: [['In X'], ['In Y'], ['In allebei']] },
      { v: 'AC-3 schrapt een waarde uit X, via de boog X → Y. Welke bogen moeten opnieuw in de queue?', juist: 1, uitleg: 'Een andere buur kan zijn steun in X kwijt zijn.', opties: [['X → Z, voor elke buur Z'], ['Z → X, voor elke andere buur Z'], ['Alle bogen']] },
      { v: 'Na AC-3 heeft elk domain nog minstens één waarde. Wat weet je?', juist: 2, uitleg: 'Denk aan de driehoek met twee kleuren.', opties: [['Er is precies één oplossing'], ['Er is minstens één oplossing'], ['Nog niet of er een oplossing is']] },
      { v: 'Welke regel kiest een waarde, en geen variabele?', juist: 2, uitleg: 'MRV en de degree kiezen een variabele.', opties: [['MRV'], ['De degree heuristic'], ['LCV']] },
      { v: 'De constraint graph is een boom met 50 variabelen en 4 waarden. Hoeveel stappen ongeveer?', juist: 1, uitleg: 'n · d² = 50 · 16.', opties: [['4⁵⁰'], ['800'], ['200']] },
      { v: 'Waarom is de no-good {NT = rood, V = rood} nuttig?', juist: 1, uitleg: 'Je leert uit een fout.', opties: [['Hij is een deel van de oplossing'], ['Je hoeft die combinatie nooit meer te proberen'], ['Hij maakt de graaf tot een boom']] },
    ]);
    vragen(root, 'Leg uit in eigen woorden', [
      ['Waarom kies je de moeilijkste variabele eerst, maar de makkelijkste waarde eerst?', 'Elke variabele moet je toch invullen, dus een mislukking zie je liever vroeg. Van de waarden heb je er maar één nodig, dus begin je met de meest belovende.'],
      ['Geef een voorbeeld waarin arc consistency meer ziet dan forward checking.', 'WA = rood en Q = groen. NT en SA hebben dan allebei enkel blauw over, maar ze zijn buren. Forward checking controleert die twee niet onderling, arc consistency wel.'],
      ['Waarom werkt het boomalgoritme niet als er een lus is?', 'In een lus heeft een variabele twee buren voor haar in de rij. Een waarde kan bij elk van beide apart passen, maar niet bij beide samen.'],
      ['Wanneer kies je een cutset, en wanneer een tree decomposition?', 'Een cutset als hij klein is of als je weinig geheugen hebt. Een tree decomposition als de tree width veel kleiner is dan de cutset en je genoeg geheugen hebt.'],
    ]);
    add(root, '<section class="vak"><h2>Verder oefenen</h2><p>In oefenzitting 2: <a href="#oz2-huizen">vier huizen</a> en <a href="#oz2-leraren">vier leraren</a>. In oefenzitting 3: <a href="#oz3-teambuilding">teambuilding</a>, een CSP in de vorm van een boom.</p></section>');
  },
});

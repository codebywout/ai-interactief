/* Les 2 · deel 4: het algemene algoritme, early en late stopping */
deel(2, 4, 'algoritme', 'Eén algoritme voor alles', {
  lead: 'Alle strategieën van deze les zijn hetzelfde algoritme. Enkel de volgorde van de frontier verschilt.',
  bron: 'Russell &amp; Norvig §3.3.1–3.3.2 · Slides 02',
  bouw(root) {
    tekst(root, `<h2>Het algoritme</h2>
      <pre class="codeblok">frontier = [ het pad met enkel de start ]
zolang de frontier niet leeg is:
    haal het eerste pad uit de frontier
    eindigt het in een doel?  → stop, gevonden
    maak alle successors van dat pad
    voeg ze toe aan de frontier
geen oplossing</pre>
      <p>De plaats waar je de nieuwe paden toevoegt, bepaalt de strategie:</p>`);
    add(root, `<section class="vak">${tabel(['Nieuwe paden …', 'Soort rij', 'Strategie'], [['achteraan', 'queue (FIFO: first in, first out)', '<a href="#les2-bfs">Breadth-first</a>'], ['vooraan', 'stack (LIFO: last in, first out)', '<a href="#les2-dfs">Depth-first</a>'], ['gesorteerd op kost', 'prioriteitsrij', '<a href="#les2-ucs">Uniform cost</a>']])}</section>`);
    tekst(root, `<p>Het boek beschrijft dit nog algemener. Geef elke knoop n een getal <b>f(n)</b>, en neem altijd de knoop met de laagste f. Dat heet <b>best-first search</b>. Neem je voor f de diepte, dan krijg je breadth-first. Neem je de path cost, dan krijg je uniform cost.</p>
      <h2>Wanneer stop je?</h2>
      <p>Je kan op twee momenten controleren of een pad in het doel eindigt:</p>
      <ul><li><b>Early stopping</b>: zodra je het pad <b>maakt</b>.</li><li><b>Late stopping</b>: pas als je het pad <b>uit de frontier haalt</b>.</li></ul>
      <p>Early stopping spaart werk. Maar het eerste pad naar het doel is niet altijd het goedkoopste.</p>
      <h2>Het verschil, stap voor stap</h2>
      <p>In deze kleine graaf kost S → G rechtstreeks 5. Via A kost het 1 + 3 = 4. De frontier is gesorteerd op kost, en het getal na elk pad is die kost.</p>`);
    const stop = vergelijkStop(root, KLEIN);
    tekst(root, `${kader('Onthoud', '<p>Wil je het <b>goedkoopste</b> pad en hebben acties verschillende kosten? Gebruik late stopping. Zoek je enkel de minste stappen met breadth-first? Dan mag early stopping.</p>', 'let')}`);
    check(root, 'Je voegt nieuwe paden vooraan toe. Welk pad werk je als volgende uit?', [
      ['Het oudste pad in de frontier', 'Dat gebeurt als je achteraan toevoegt.'],
      ['Een van de paden die je net maakte', 'Je gaat dus telkens dieper. Dat is depth-first.'],
      ['Het goedkoopste pad', 'Daarvoor moet je op kost sorteren.'],
    ], 1);
    return stop;
  },
});

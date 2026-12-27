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
    maak alle opvolgers van dat pad
    voeg ze toe aan de frontier
geen oplossing</pre>
      <p>De plaats waar je de nieuwe paden toevoegt, bepaalt de strategie:</p>`);
    add(root, `<section class="vak">${tabel(['Nieuwe paden …', 'Soort rij', 'Strategie'], [['achteraan', 'wachtrij (FIFO: first in, first out)', '<a href="#les2-bfs">Breadth-first</a>'], ['vooraan', 'stapel (LIFO: last in, first out)', '<a href="#les2-dfs">Depth-first</a>'], ['gesorteerd op kost', 'prioriteitsrij', '<a href="#les2-ucs">Uniform cost</a>']])}</section>`);
    tekst(root, `<p>Het boek beschrijft dit nog algemener. Geef elke knoop n een getal <b>f(n)</b>, en neem altijd de knoop met de laagste f. Dat heet <b>best-first search</b>. Neem je voor f de diepte, dan krijg je breadth-first. Neem je de padkost, dan krijg je uniform cost.</p>
      <h2>Wanneer stop je?</h2>
      <p>Je kan op twee momenten controleren of een pad in het doel eindigt:</p>
      <ul><li><b>Early stopping</b>: zodra je het pad <b>maakt</b>.</li><li><b>Late stopping</b>: pas als je het pad <b>uit de frontier haalt</b>.</li></ul>
      <p>Early stopping spaart werk. Maar het eerste pad naar het doel is niet altijd het goedkoopste. Kijk naar deze kleine graaf. Rechtstreeks van S naar G kost 5. Via A kost 1 + 3 = 4.</p>`);
    const z = demo(root, 'Vergelijk early en late', '<p>De frontier is hier gesorteerd op kost.</p>'), balk = add(z, '<div></div>'), uit = add(z, '<div class="twee" style="margin-top:12px"><div data-g></div><div><h3 class="kopje">Frontier</h3><div class="bogen" data-f></div></div></div>'), b = add(z, '<div class="bericht" role="status" style="margin-top:12px"></div>');
    let st;
    const stop = stopSpeler($('p', z), balk, 'vroeg', l => (st = zoek(KLEIN, 'ucs', l)).length, i => {
      const s = st[i], p = s.klaar || s.pad;
      $('[data-g]', uit).innerHTML = gerichteGraaf(KLEIN, { pad: p, punt: x => x === p.at(-1) ? (s.klaar ? 'doel' : 'nu') : p.includes(x) ? 'op' : '' });
      $('[data-f]', uit).innerHTML = s.frontier.map((q, k) => `<span class="${k ? '' : 'nu'}">${q} ${padKost(KLEIN, q)}</span>`).join('');
      b.className = `bericht ${s.klaar ? (padKost(KLEIN, s.klaar) > 4 ? 'laat' : 'goed') : ''}`;
      b.innerHTML = `<div>${s.klaar ? `Gevonden: <code>${s.klaar}</code>, met kost ${padKost(KLEIN, s.klaar)}. ${padKost(KLEIN, s.klaar) > 4 ? 'Te vroeg gestopt: het pad via A is goedkoper.' : 'Dat is het goedkoopste pad.'}` : `Haal <code>${s.pad}</code> uit de frontier. Nieuw: ${lijst(s.kids.map(q => `<code>${q}</code>`))}.`}</div>`;
    }, 2000, '');
    tekst(root, `${kader('Onthoud', '<p>Wil je het <b>goedkoopste</b> pad en hebben acties verschillende kosten? Gebruik late stopping. Zoek je enkel de minste stappen met breadth-first? Dan mag early stopping.</p>', 'let')}`);
    check(root, 'Je voegt nieuwe paden vooraan toe. Welk pad werk je als volgende uit?', [
      ['Het oudste pad in de frontier', 'Dat gebeurt als je achteraan toevoegt.'],
      ['Een van de paden die je net maakte', 'Je gaat dus telkens dieper. Dat is depth-first.'],
      ['Het goedkoopste pad', 'Daarvoor moet je op kost sorteren.'],
    ], 1);
    return stop;
  },
});

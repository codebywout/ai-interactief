/* Les 2 · deel 12 en 13: vergelijking en begrip toetsen */
const STRATEGIE = ['Depth-first', 'Breadth-first', 'Iterative deepening', 'Uniform cost'];
deel(2, 12, 'vergelijking', 'Alles naast elkaar', {
  lead: 'Geen enkele strategie wint altijd. Deze tabel helpt je kiezen.',
  bron: 'Russell &amp; Norvig §3.4.6 · Slides 02',
  bouw(root) {
    add(root, `<section class="vak">${tabel(['', 'Complete?', 'Optimal?', 'Tijd', 'Geheugen'], [
      ['<b>Breadth-first</b>', 'Ja <sup>1</sup>', 'Ja <sup>3</sup>', 'O(b<sup>s</sup>)', 'O(b<sup>s</sup>)'],
      ['<b>Uniform cost</b>', 'Ja <sup>1, 2</sup>', 'Ja <sup>2</sup>', 'O(b<sup>1 + ⌊C*/ε⌋</sup>)', 'O(b<sup>1 + ⌊C*/ε⌋</sup>)'],
      ['<b>Depth-first</b>', 'Nee', 'Nee', 'O(b<sup>m</sup>)', 'O(b · m)'],
      ['<b>Depth-limited</b>', 'Nee', 'Nee', 'O(b<sup>l</sup>)', 'O(b · l)'],
      ['<b>Iterative deepening</b>', 'Ja <sup>1</sup>', 'Ja <sup>3</sup>', 'O(b<sup>s</sup>)', 'O(b · s)'],
      ['<b>Bidirectional</b>', 'Ja <sup>1, 4</sup>', 'Ja <sup>3, 4</sup>', 'O(b<sup>s/2</sup>)', 'O(b<sup>s/2</sup>)']], { cls: 'dicht' })}
      <p class="zacht" style="margin-top:12px"><sup>1</sup> als b eindig is · <sup>2</sup> als elke stap minstens ε &gt; 0 kost · <sup>3</sup> als alle stappen evenveel kosten · <sup>4</sup> met breadth-first langs beide kanten</p></section>`);
    tekst(root, `<p>b is de branching factor, s de diepte van de ondiepste oplossing, m de grootste diepte, l de dieptegrens, C* de kost van de beste oplossing en ε de kleinste kost van een stap.</p>
      <p>De tabel geldt <b>zonder</b> controle op herhaalde toestanden. Met graph search is depth-first wel complete als er eindig veel toestanden zijn. Tijd en geheugen zijn dan hoogstens zo groot als de state space.</p>`);
    const z = demo(root, 'Vul zelf getallen in'), u = add(z, '<div style="margin-top:12px"></div>');
    const toon = v => {
      if (v.m < v.s) return r.zet({ m: v.s });
      const { b, s, m } = v, id = Array.from({ length: s }, (_, i) => som(b, i + 1)).reduce((x, y) => x + y);
      const rijen = [['Breadth-first', som(b, s), b ** s], ['Depth-first', som(b, m), (b - 1) * m + 1], ['Iterative deepening', id, (b - 1) * s + 1]], min = [1, 2].map(k => Math.min(...rijen.map(x => x[k])));
      u.innerHTML = tabel(['Strategie', 'Bezochte knopen (slechtste geval)', 'Langste frontier'], rijen.map(x => [`<b>${x[0]}</b>`, [groot(x[1]), x[1] === min[0] ? 'ok' : ''], [groot(x[2]), x[2] === min[1] ? 'ok' : '']]));
    };
    const r = regelaars(z, [['b', 'b (branching factor)', 2, 10, 1, 10], ['s', 's (diepte oplossing)', 1, 6, 1, 5], ['m', 'm (diepte boom)', 1, 10, 1, 7]], toon, 0); toon(r.v); z.append(u);
    const v = (vraag, juist, uitleg) => ({ v: vraag, juist, opties: STRATEGIE.map(t => [t]), uitleg });
    quiz(root, 'Welke strategie kies je?', [
      v('De wegen hebben een verschillende lengte. Je zoekt de kortste route in mijl.', 3, 'Uniform cost kijkt naar de kost, niet naar het aantal stappen.'),
      v('Alle stappen kosten evenveel. Je weet niet hoe diep de oplossing ligt en je hebt weinig geheugen.', 2, 'Iterative deepening vindt de ondiepste oplossing en onthoudt weinig.'),
      v('Er zijn veel oplossingen, allemaal diep. Eender welke is goed en je hebt weinig geheugen.', 0, 'Depth-first gaat meteen de diepte in en onthoudt weinig.'),
      v('Je zoekt de oplossing met de minste stappen. Geheugen is geen probleem en je wil geen werk herhalen.', 1, 'Breadth-first vindt de ondiepste oplossing in één keer.'),
    ]);
  },
});

deel(2, 13, 'begrip', 'Begrip toetsen', {
  lead: 'Acht vragen over de hele les. Oefen daarna verder met oefenzitting 1.',
  bron: 'Les 2 herhaald',
  bouw(root) {
    quiz(root, 'Meerkeuze', [
      { v: 'Wat is een oplossing van een zoekprobleem?', juist: 1, uitleg: 'Het gaat om de weg ernaartoe, niet enkel om het eindpunt.', opties: [['Een goal state'], ['Een pad van de initial state naar een doel'], ['De hele search tree']] },
      { v: 'Wat zit er in de frontier?', juist: 2, uitleg: 'Daar kan het zoeken nog verder.', opties: [['Alle toestanden'], ['Alle uitgewerkte knopen'], ['Knopen die gemaakt zijn, maar nog niet uitgewerkt']] },
      { v: 'Welke strategie gebruikt een stack?', juist: 0, uitleg: 'Wat er laatst bij kwam, gaat er eerst uit.', opties: STRATEGIE.map(t => [t]) },
      { v: 'De frontier is [Sp 1, Sd 3, Se 9]. Uniform cost werkt Sp uit en vindt Spq, met kost 16. Wat staat er nu vooraan?', juist: 1, uitleg: 'De frontier wordt [Sd 3, Se 9, Spq 16].', opties: [['Spq'], ['Sd'], ['Se']] },
      { v: 'De frontier is [Sd, Se, Sp]. Depth-first werkt Sd uit en vindt Sdb, Sdc en Sde. Wat is de nieuwe frontier?', juist: 0, uitleg: 'De nieuwe paden komen vooraan, van links naar rechts.', opties: [['[Sdb, Sdc, Sde, Se, Sp]'], ['[Se, Sp, Sdb, Sdc, Sde]'], ['[Sde, Sdc, Sdb, Se, Sp]']] },
      { v: 'Alle stappen kosten 2. Welke strategie is niet optimal?', juist: 0, uitleg: 'Bij gelijke kosten is de ondiepste oplossing ook de goedkoopste. De andere drie vinden die.', opties: STRATEGIE.map(t => [t]) },
      { v: 'Waarom kost breadth-first zoveel geheugen?', juist: 2, uitleg: 'Dat zijn tot bˢ paden.', opties: [['Het herhaalt werk'], ['Het onthoudt de kosten'], ['De hele onderste laag staat in de frontier']] },
      { v: 'Wat doet loop detection?', juist: 0, uitleg: 'Andere redundant paths blijven wel bestaan.', opties: [['Het verwijdert paden die een toestand op hun eigen pad herhalen'], ['Het verwijdert elk tweede pad naar een bekende toestand'], ['Het zoekt de kortste lus']] },
    ]);
    vragen(root, 'Leg uit in eigen woorden', [
      ['Wat is het verschil tussen een toestand en een knoop?', 'Een toestand is een situatie, zoals “in Sibiu”. Een knoop is een pad ernaartoe. Eén toestand kan in veel knopen voorkomen.'],
      ['Waarom heeft uniform cost late stopping nodig?', 'Een duur pad naar het doel kan al in de frontier zitten terwijl er nog een goedkoper komt. In het voorbeeld: 310 mijl via Fagaras, later 278 mijl via Pitesti.'],
      ['Waarom is iterative deepening bijna even snel als breadth-first?', 'Het meeste werk zit in de onderste laag, en die wordt maar één keer gemaakt.'],
      ['Wanneer is uniform cost hetzelfde als breadth-first?', 'Als alle stappen evenveel kosten, is de volgorde op kost dezelfde als die op diepte. Uniform cost werkt wel wat meer uit, omdat het laat stopt.'],
    ]);
    add(root, '<section class="vak"><h2>Verder oefenen</h2><p>In <a href="#oz1-boer">oefenzitting 1</a> zoek je zelf, onder andere bij de rivierpuzzel.</p><p>Examens vragen vaak om een algoritme met de hand uit te voeren op een rooster: welke vakjes bezoekt het, en in welke volgorde? Oefen dat met <a href="#oz1-pad">een pad zoeken</a>.</p></section>');
  },
});

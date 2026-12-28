/* Les 2 · deel 7 tot 9: breadth-first, depth-first en iterative deepening */
const opslag = kb => { const E = ['KB', 'MB', 'GB', 'TB', 'PB', 'EB']; let i = 0; while (kb >= 1000 && i < 5) { kb /= 1000; i++; } return `${komma(kb, 0)} ${E[i]}`; };

deel(2, 7, 'bfs', 'Breadth-first search', {
  lead: 'Werk de search tree laag per laag af: eerst alles op diepte 1, dan alles op diepte 2, enzovoort.',
  bron: 'Russell &amp; Norvig §3.4.1 · Slides 02',
  bouw(root) {
    tekst(root, `<h2>Het idee</h2>
      <p>De frontier is een <b>queue</b>: nieuwe paden sluiten achteraan aan. Oude, ondiepe paden komen dus altijd eerst aan de beurt.</p>
      <p>Vind je het doel, dan heb je alle ondiepere lagen al bekeken. Korter in aantal stappen kan niet. Daarom mag je hier early stopping gebruiken.</p>`);
    const stop = zoekDemo(root, 'bfs');
    tekst(root, '<p>Het gevonden pad heeft de minste stappen, maar niet de laagste kost. Breadth-first kijkt niet naar de getallen op de pijlen.</p>');
    oordeel(root, [['Complete?', 'Ja', 'Als b eindig is: elke laag raakt ooit af.'], ['Optimal?', 'Soms', 'Enkel als alle stappen evenveel kosten.'], ['Tijd', 'O(b<sup>s</sup>)', 'Alle lagen tot de oplossing.'], ['Geheugen', 'O(b<sup>s</sup>)', 'De hele onderste laag staat in de frontier.']]);
    tekst(root, `<h2>Het geheugen raakt eerst op</h2>
      <p>Neem b = 10, een computer die 1 miljoen knopen per seconde maakt, en 1 KB per knoop.</p>`);
    const z = demo(root, 'Hoe diep geraak je?'), u = add(z, '<div style="margin-top:12px"></div>');
    const toon = ({ s }) => { const n = som(10, s); u.innerHTML = tabel(['Knopen', 'Tijd', 'Geheugen'], [[`<b>${groot(n)}</b>`, `<b>${duur(n / 1e6)}</b>`, `<b>${opslag(n)}</b>`]]); };
    const r = regelaars(z, [['s', 's (diepte oplossing)', 2, 16, 2, 10]], toon, 0); toon(r.v); z.append(u);
    tekst(root, `<p>Bij diepte 10 wacht je ongeveer 3 uur. Dat gaat nog. Maar 11 TB geheugen heeft bijna niemand. Bij diepte 14 is ook de tijd een probleem.</p>`);
    check(root, 'Wat vindt breadth-first altijd (met b eindig)?', [
      ['De oplossing met de laagste kost', 'Enkel als alle stappen evenveel kosten.'],
      ['De oplossing met de minste stappen', 'Het werkt laag per laag, dus de ondiepste oplossing komt eerst.'],
      ['De oplossing die het meest links staat', 'Dat geldt enkel binnen dezelfde laag.'],
    ], 1);
    return stop;
  },
});

deel(2, 8, 'dfs', 'Depth-first search', {
  lead: 'Volg één pad zo diep mogelijk. Loopt het dood, keer dan terug naar de laatste splitsing.',
  bron: 'Russell &amp; Norvig §3.4.3 · Slides 02',
  bouw(root) {
    tekst(root, `<h2>Het idee</h2>
      <p>De frontier is een <b>stack</b>: nieuwe paden komen vooraan. Je werkt dus altijd verder met wat je net gemaakt hebt. Bij meerdere successors neem je eerst de meest linkse.</p>`);
    const stop = zoekDemo(root, 'dfs');
    tekst(root, '<p>Depth-first neemt de <b>eerste</b> oplossing die het tegenkomt. Hier is dat toevallig ook de goedkoopste. Daar mag je nooit op rekenen.</p>');
    tekst(root, `<h2>Allebei in hetzelfde doolhof</h2>
      <p>Zoek de weg van S naar G. Speel eerst depth-first af, en kies dan breadth-first. Een vakje met een kader zit in de <b>frontier</b>. Een vakje met een stip is al uitgewerkt en wordt niet opnieuw bekeken.</p>
      <p>Zet daarna zelf muren, of kies <b>Voorspel</b> en klik telkens op het vakje dat nu aan de beurt is.</p>`);
    const stop1 = doolhof(root, { kaart: ['S# #       # ', ' # # ### # # ', ' #     #     ', ' ##### # ### ', '   #     #   ', '## # # # # ##', ' #   # # #   ', ' ### # # ### ', '         #  G'], soorten: ['dfs', 'bfs'] });
    tekst(root, '<p>Breadth-first vindt hier altijd het kortste pad, want elke stap kost evenveel. Depth-first heeft soms geluk met minder werk, maar het pad kan veel langer zijn.</p>');
    oordeel(root, [['Complete?', 'Nee', 'Het kan eeuwig dieper gaan in een oneindige tak of een lus.'], ['Optimal?', 'Nee', 'Een diepe oplossing links gaat voor op een ondiepe rechts.'], ['Tijd', 'O(b<sup>m</sup>)', 'In het slechtste geval de hele boom. Dat is erg als m veel groter is dan s.'], ['Geheugen', 'O(b · m)', 'Enkel het huidige pad, met de broers van elke knoop erop.']]);
    tekst(root, `<h2>Waarom toch gebruiken?</h2>
      <p>Om het geheugen. Is een tak helemaal bekeken, dan mag je hem vergeten. Neem b = 10 en een boom van diepte 10. Op elk van de 10 lagen wachten hoogstens 9 broers, en daarbij komt het pad dat je volgt. Dat zijn 9 · 10 + 1 = 91 paden, in plaats van miljarden.</p>
      <p>Het kan nog zuiniger. Maak telkens maar <b>één</b> successor, en onthoud welke daarna komt. Dan bewaar je enkel het huidige pad: O(m). Dat heet <b>backtracking</b>. Je ziet het terug bij constraints.</p>
      <h2>Oefen de volgorde</h2>
      <p>Je kent nu twee strategieën. In deze boom zijn er zes doelen. Welk doel vindt elke strategie eerst?</p>`);
    const stop2 = volgordeSpel(root);
    check(root, 'Een search tree is oneindig diep langs links. Rechts ligt een doel op diepte 1. Wat doet depth-first?', [
      ['Het vindt het doel meteen', 'Het begint links en komt daar nooit van terug.'],
      ['Het blijft eeuwig links zoeken', 'Daarom is depth-first niet complete.'],
      ['Het meldt dat er geen oplossing is', 'Daarvoor moet de frontier leeg zijn, en dat gebeurt nooit.'],
    ], 1);
    return [stop, stop1, stop2];
  },
});

deel(2, 9, 'id', 'Iterative deepening', {
  lead: 'Breadth-first vindt altijd iets, maar vraagt te veel geheugen. Depth-first is zuinig, maar kan verdwalen. Iterative deepening neemt het beste van beide.',
  bron: 'Russell &amp; Norvig §3.4.4 · Slides 02',
  bouw(root) {
    tekst(root, `<h2>Eerst: een dieptegrens</h2>
      <p>Depth-first verdwaalt in diepe takken. Geef het dus een grens <b>l</b>: ga nooit dieper dan l stappen. Dat heet <b>depth-limited search</b>. De tijd is O(b<sup>l</sup>) en het geheugen O(b · l).</p>
      <p>Soms ken je een goede grens. Op de kaart van Roemenië staan 20 steden, dus een pad zonder lus heeft hoogstens 19 stappen. Wie goed kijkt, ziet dat je van elke stad naar elke andere stad kan in hoogstens 9 stappen. Dan volstaat l = 9.</p>
      <p>Meestal ken je die grens niet. Is l te klein, dan mis je de oplossing. Is l te groot, dan doe je te veel werk.</p>
      <h2>Dan: probeer elke grens</h2>
      <p>Begin met een kleine grens. Vind je niets, verhoog ze dan met 1 en begin helemaal opnieuw. De eerste grens die iets oplevert, is de diepte van de ondiepste oplossing.</p>`);
    const stop = zoekDemo(root, 'id');
    tekst(root, `<h2>Is dat geen verspilling?</h2>
      <p>De bovenste lagen maak je telkens opnieuw. Maar die zijn klein. De onderste laag is veruit de grootste, en die maak je maar <b>één keer</b>. Diepte 1 maak je s keer, diepte 2 maak je s − 1 keer, enzovoort.</p>`);
    const z = demo(root, 'Reken het na'), u = add(z, '<div style="margin-top:12px"></div>');
    const toon = ({ b, s }) => {
      const L = Array.from({ length: s }, (_, i) => [i + 1, b ** (i + 1), s - i]), bfs = L.reduce((t, x) => t + x[1], 0), id = L.reduce((t, x) => t + x[1] * x[2], 0);
      u.innerHTML = tabel(['Diepte', 'Breadth-first', 'Iterative deepening'], [...L.map(([d, n, k]) => [d, groep(n), `${k} · ${groep(n)} = ${groep(k * n)}`]), ['<b>Samen</b>', `<b>${groep(bfs)}</b>`, `<b>${groep(id)}</b>`]]) + `<p style="margin-top:10px">Dat is <b>${Math.round((id / bfs - 1) * 100)} %</b> meer werk. ${b < 4 ? 'Bij een kleine b weegt het herhalen zwaarder.' : 'Weinig, in ruil voor veel minder geheugen.'}</p>`;
    };
    const r = regelaars(z, [['b', 'b (branching factor)', 2, 10, 1, 10], ['s', 's (diepte oplossing)', 1, 6, 1, 5]], toon, 0); toon(r.v); z.append(u);
    oordeel(root, [['Complete?', 'Ja', 'Als b eindig is, net zoals breadth-first.'], ['Optimal?', 'Soms', 'Enkel als alle stappen evenveel kosten.'], ['Tijd', 'O(b<sup>s</sup>)', 'Zoals breadth-first.'], ['Geheugen', 'O(b · s)', 'Zoals depth-first, en s is de kleinst mogelijke diepte.']]);
    tekst(root, kader('Vuistregel', '<p>Is de zoekruimte te groot voor het geheugen en ken je de diepte van de oplossing niet? Dan is iterative deepening de beste blinde strategie.</p>'));
    check(root, 'De ondiepste oplossing ligt op diepte 4. Hoe vaak maakt iterative deepening de knopen op diepte 1?', [
      ['1 keer', 'Dat geldt voor de onderste laag, diepte 4.'],
      ['4 keer', 'Bij grens 1, 2, 3 en 4.'],
      ['b keer', 'Het hangt niet af van de branching factor, wel van het aantal grenzen.'],
    ], 1);
    return stop;
  },
});

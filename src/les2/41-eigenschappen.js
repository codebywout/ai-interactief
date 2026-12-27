/* Les 2 · Eigenschappen: tijd en geheugen narekenen, en de samenvattende tabel. */
(() => {
  const groep = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');
  const som = (b, d) => Array.from({ length: d + 1 }, (_, i) => b ** i).reduce((x, y) => x + y);
  function rekenen(root) {
    const kop = vak(root, 'Hoeveel knopen in het slechtste geval?', '<p>Elke knoop heeft <b>b</b> kinderen. De ondiepste oplossing ligt op diepte <b>s</b>. De boom is <b>m</b> diep.</p>');
    const uit = add(root, '<section class="vak"></section>');
    const toon = v => {
      if (v.m < v.s) return r.zet({ m: v.s });
      const { b, s, m } = v, bfs = som(b, s), id = Array.from({ length: s }, (_, i) => som(b, i + 1)).reduce((x, y) => x + y);
      const rijen = [['Breadth-first', bfs, b ** s, 'b<sup>s</sup>', 'b<sup>s</sup>'], ['Depth-first', som(b, m), (b - 1) * m + 1, 'b<sup>m</sup>', 'b · m'], ['Iterative deepening', id, (b - 1) * s + 1, 'b<sup>s</sup>', 'b · s']];
      const min = [1, 2].map(k => Math.min(...rijen.map(x => x[k])));
      uit.innerHTML = tabel(['Strategie', 'Tijd: bezochte knopen', 'Geheugen: langste frontier'], rijen.map(x => [`<b>${x[0]}</b>`, [`${groep(x[1])}<br><span class="zacht">O(${x[3]})</span>`, x[1] === min[0] ? 'ok' : ''], [`${groep(x[2])}<br><span class="zacht">O(${x[4]})</span>`, x[2] === min[1] ? 'ok' : '']]))
        + `<p style="margin-top:10px">Iterative deepening bezoekt hier <b>${Math.round((id / bfs - 1) * 100)} %</b> meer knopen dan breadth-first, maar heeft veel minder geheugen nodig. ${b > 2 ? 'Het meeste werk zit in de onderste laag, en die doe je maar één keer.' : 'Bij b = 2 weegt het herhalen het zwaarst.'}</p>`;
    };
    const r = regelaars(kop, [['b', 'b (vertakking)', 2, 10, 1, 10], ['s', 's (diepte oplossing)', 1, 6, 1, 5], ['m', 'm (diepte boom)', 1, 10, 1, 7]], toon, 0);
    toon(r.v);
  }
  function samenvatting(root) {
    vak(root, 'Samenvatting', `${tabel(['', 'Volledig?', 'Optimaal?', 'Tijd', 'Geheugen'], [
      ['<b>Breadth-first</b>', 'Ja <sup>1</sup>', 'Ja <sup>3</sup>', 'O(b<sup>s</sup>)', 'O(b<sup>s</sup>)'],
      ['<b>Uniform cost</b>', 'Ja <sup>1, 2</sup>', 'Ja <sup>2</sup>', 'O(b<sup>1 + ⌊C*/ε⌋</sup>)', 'O(b<sup>1 + ⌊C*/ε⌋</sup>)'],
      ['<b>Depth-first</b>', 'Nee', 'Nee', 'O(b<sup>m</sup>)', 'O(b · m)'],
      ['<b>Depth-limited</b>', 'Nee', 'Nee', 'O(b<sup>l</sup>)', 'O(b · l)'],
      ['<b>Iterative deepening</b>', 'Ja <sup>1</sup>', 'Ja <sup>3</sup>', 'O(b<sup>s</sup>)', 'O(b · s)'],
      ['<b>Bidirectioneel</b>', 'Ja <sup>1, 4</sup>', 'Ja <sup>3, 4</sup>', 'O(b<sup>s/2</sup>)', 'O(b<sup>s/2</sup>)']], { cls: 'dicht' })}
      <p style="margin-top:12px"><b>Volledig</b>: vindt altijd een oplossing als er een is. <b>Optimaal</b>: vindt de goedkoopste.</p>
      <p class="zacht"><sup>1</sup> als b eindig is · <sup>2</sup> als elke stap minstens ε &gt; 0 kost · <sup>3</sup> als alle stappen evenveel kosten · <sup>4</sup> met breadth-first langs beide kanten<br>l is de dieptegrens, C* de kost van de beste oplossing, ε de kleinste kost van een stap. Dit geldt zonder controle op herhaalde toestanden.</p>`);
    const O = ['Depth-first', 'Breadth-first', 'Iterative deepening', 'Uniform cost'];
    const v = (vraag, juist, uitleg) => ({ v: vraag, juist, opties: O.map(t => [t]), uitleg });
    quiz(root, 'Welke strategie kies je?', [
      v('De wegen hebben een verschillende lengte. Je zoekt de kortste route in kilometer.', 3, 'Uniform cost kijkt naar de kost, niet naar het aantal stappen.'),
      v('Alle stappen kosten evenveel. Je weet niet hoe diep de oplossing ligt en je hebt weinig geheugen.', 2, 'Iterative deepening vindt de ondiepste oplossing en onthoudt weinig.'),
      v('Er zijn veel oplossingen, allemaal diep. Eender welke is goed en je hebt weinig geheugen.', 0, 'Depth-first gaat meteen de diepte in en onthoudt weinig.'),
      v('Je zoekt de oplossing met de minste stappen. Geheugen is geen probleem en je wil geen werk herhalen.', 1, 'Breadth-first vindt de ondiepste oplossing in één keer.'),
    ]);
    vragen(root, 'Waarom?', [
      ['Waarom is depth-first niet volledig?', 'De boom kan oneindig diep zijn, bijvoorbeeld door een lus. Dan komt het zoeken nooit terug.'],
      ['Waarom heeft uniform cost late stopping nodig?', 'Een duur pad naar het doel kan al in de frontier zitten terwijl er nog een goedkoper komt. Bekijk het <a href="#les2-zoeken/ucs">kleine voorbeeld</a>.'],
      ['Wat is het nadeel van uniform cost?', 'Het zoekt in alle richtingen, want het weet niet waar het doel ligt. Heuristieken lossen dat op in de volgende les.'],
    ]);
  }
  registerOpgave({ id: 'les2-eigenschappen', zitting: -18, nr: '4', titel: 'Eigenschappen', tabs: [{ id: 'rekenen', titel: 'Tijd en geheugen', bouw: rekenen }, { id: 'samenvatting', titel: 'Samenvatting', bouw: samenvatting }] });
})();

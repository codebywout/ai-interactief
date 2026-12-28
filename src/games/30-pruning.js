/* Zelfstudie · deel 4 en 5: alpha-beta pruning en de volgorde van de zetten */
deel('games', 4, 'pruning', 'Alpha-beta pruning', {
  lead: 'Minimax bekijkt elk blad, ook als het antwoord al vastligt. Met alpha-beta pruning sla je takken over en vind je toch dezelfde waarde.',
  bron: `${AVI} · Russell &amp; Norvig §5.2.3 · Formularium 3`,
  bouw(root) {
    tekst(root, `<h2>Het idee</h2>
      <p>MAX heeft twee zetten. Je werkt depth-first, van links naar rechts. Let op wat er gebeurt na het eerste blad van de rechtse tak.</p>`);
    const a = pruningDemo(root, [[7, 5, 8], [4, 9, 6]], 'De twee laatste bladeren heb je nooit bekeken.');
    tekst(root, `<p>Na de linkse tak weet MAX dat hij minstens 5 kan krijgen. In de rechtse tak ziet MIN meteen een 4. MIN zal daar dus <b>hoogstens 4</b> geven. De andere bladeren kunnen dat enkel nog lager maken. MAX kiest de rechtse tak dus nooit, wat er ook onder staat.</p>
      <p>Takken overslaan die het resultaat niet meer kunnen veranderen, heet <b>pruning</b> of snoeien.</p>
      <h2>De twee grenzen α en β</h2>
      <p>Om dat bij elke boom te kunnen doen, onthoud je twee getallen op het pad van de wortel naar de knoop waar je nu bent.</p>
      ${kader('α en β', '<p><b>α (alpha)</b> is de beste waarde die MAX op dit pad al zeker heeft. Ze begint op −∞ en kan enkel stijgen.</p><p><b>β (beta)</b> is de beste waarde die MIN op dit pad al zeker heeft. Ze begint op +∞ en kan enkel dalen.</p>')}
      ${kader('Wanneer snoei je?', '<p>Zodra <b>α ≥ β</b>. Sla dan de rest van de kinderen van deze knoop over.</p>', 'let')}
      <p>Er zijn twee gevallen:</p>
      <ul><li><b>In een MIN-knoop:</b> zijn waarde is gezakt tot α of lager. MAX heeft hogerop al iets dat minstens even goed is.</li><li><b>In een MAX-knoop:</b> zijn waarde is gestegen tot β of hoger. MIN heeft hogerop al iets dat minstens even goed is.</li></ul>
      <h2>Beide gevallen in één boom</h2>
      <p>≥ betekent dat een MAX-knoop minstens dat getal waard is, en ≤ dat een MIN-knoop hoogstens dat getal waard is. Zonder teken is de waarde zeker.</p>`);
    const b = pruningDemo(root, [[[3, 5], [6, 9]], [[4, 2], [8, 1]]], 'Je hebt 3 van de 8 bladeren gesnoeid. Minimax zonder pruning geeft ook 5.');
    tekst(root, `<p>Eerst snoei je in een MAX-knoop: die is minstens 6 waard, maar MIN heeft al een tak van 5. Daarna snoei je in een MIN-knoop: die is hoogstens 4 waard, maar MAX heeft al 5. Daar valt een hele tak weg.</p>
      <h2>Wat blijft juist, en wat niet?</h2>
      <ul><li>De waarde van de <b>wortel</b> en de gekozen zet zijn dezelfde als bij minimax.</li><li>Van een knoop waarin je snoeide, ken je enkel een <b>grens</b>. De echte waarde kan anders zijn.</li></ul>
      <p>α en β gaan ook over meerdere lagen. De grens kan dus van een knoop veel hoger in de boom komen, en niet enkel van de ouder. Dat heet een <b>deep cut-off</b>. Je ziet er een in <a href="#oz3-minimax/pruning">oefenzitting 3</a>.</p>`);
    check(root, 'Een MIN-knoop heeft al een kind van 6. Op het pad erboven is α = 6. Mag je de rest van zijn kinderen snoeien?', [
      ['Ja', 'α ≥ β geldt ook als ze gelijk zijn. MIN geeft hier hoogstens 6, en MAX heeft al 6.'], ['Nee, want 6 is niet kleiner dan 6', 'Bij gelijke waarden mag je ook snoeien: de tak kan niet beter worden dan wat MAX al heeft.'], ['Dat hangt af van de andere kinderen', 'Andere kinderen kunnen de waarde van een MIN-knoop enkel nog verlagen.'],
    ], 0);
    return [a, b];
  },
});

deel('games', 5, 'volgorde', 'De volgorde van de zetten', {
  lead: 'Hoeveel je kan snoeien, hangt af van de volgorde waarin je de zetten bekijkt. Met een goede volgorde zoek je tot dubbel zo diep.',
  bron: `${AVI} · Russell &amp; Norvig §5.2.4`,
  bouw(root) {
    tekst(root, `<h2>Dezelfde boom, drie volgordes</h2>
      <p>Dit is de boom uit deel 2. Je ziet hem telkens na alpha-beta pruning. Rode bladeren zijn gesnoeid.</p>`);
    const z = demo(root, 'Welke zet eerst?', '<div data-k></div><div data-b style="margin:12px 0"></div><div class="bericht" role="status"></div>');
    const keer = t => Array.isArray(t) ? t.map(keer).reverse() : t, best = Spel.orden(BASIS), soort = { b: [BASIS, 'De volgorde uit deel 2.'], g: [best, 'Elke speler bekijkt zijn beste zet eerst: MAX de hoogste, MIN de laagste.'], s: [keer(best), 'Elke speler bekijkt zijn slechtste zet eerst.'] };
    keuze($('[data-k]', z), 'Volgorde', [['b', 'Gewone'], ['g', 'Beste'], ['s', 'Slechtste']], 'b', k => {
      const { N, pl } = Spel.vlak(soort[k][0], 34, 8), s = Spel.alfabeta(N).st.at(-1), n = Spel.bladeren(N).filter(q => !s.weg.has(q)).length;
      $('[data-b]', z).innerHTML = spelFig(pl, Spel.abKnopen(N, s, true), 2); $('.bericht', z).innerHTML = `<div>${soort[k][1]} Je bekijkt <b>${n} van de 9</b> bladeren.</div>`;
    });
    tekst(root, `<p>Met de beste volgorde staat α meteen op 5. In elke volgende tak volstaat dan één blad om te snoeien. Met de slechtste volgorde snoei je niets.</p>
      <h2>Hoeveel wint dat?</h2>
      <p>Zonder pruning heeft een boom met b zetten per knoop en diepte d ongeveer b<sup>d</sup> bladeren. In de slechtste volgorde blijft dat zo. In de <b>beste</b> volgorde bekijk je er nog ongeveer <b>b<sup>d/2</sup></b>.</p>`);
    const y = demo(root, 'Bladeren die je bekijkt'), u = add(y, '<div style="margin-top:12px"></div>');
    const g = regelaars(y, [['b', 'b', 2, 40, 1, 7], ['d', 'd', 2, 12, 2, 8]], ({ b, d }) => { u.innerHTML = tabel(['Zonder pruning: b<sup>d</sup>', 'Beste volgorde: b<sup>d/2</sup>'], [[`<b>${groot(b ** d)}</b>`, `<b>${groot(b ** (d / 2))}</b>`]]); }, 0); g.zet({}); y.append(u);
    tekst(root, `<p>Diepte 8 met pruning kost dus ongeveer evenveel als diepte 4 zonder. Met hetzelfde werk kijk je <b>dubbel zo ver</b> vooruit.</p>
      <h2>Een goede volgorde schatten</h2>
      <p>De beste volgorde ken je niet, want dan wist je het antwoord al. Je kan ze wel schatten. Bij schaken probeer je eerst zetten die een stuk slaan. Bij Vier op een rij probeer je eerst de middelste kolommen, omdat daar de meeste lijnen van vier door lopen. Zo veel stellingen schat de computer uit deel 3 op een leeg bord:</p>`);
    const tel = (d, volgorde) => { const teller = { n: 0 }; denk(Array(42).fill(0), 1, d, { volgorde, teller }); return groep(teller.n); };
    add(root, `<section class="vak">${tabel(['Diepte', 'Zonder pruning', 'Van links naar rechts', 'Midden eerst'], [2, 3, 4, 5].map(d => [`${d} ply`, groep(7 ** d), tel(d, [0, 1, 2, 3, 4, 5, 6]), `<b>${tel(d, MIDDEN)}</b>`]), { cls: 'smal meet' })}</section>`);
    tekst(root, '<p>In de wortel snoeit deze computer niet, want hij toont de echte waarde van elke kolom. Daarom is er bij 2 ply nog geen verschil.</p>');
    check(root, 'De kinderen van elke MAX-knoop staan van klein naar groot, en die van elke MIN-knoop van groot naar klein. Hoeveel snoei je?', [
      ['Zo veel mogelijk', 'Je bekijkt telkens de slechtste zet eerst. α en β worden dan pas op het einde scherp.'], ['Niets of bijna niets', 'Dit is de slechtste volgorde: elke speler ziet zijn beste zet pas als laatste.'], ['Dat hangt enkel af van de diepte', 'De diepte bepaalt hoe groot de boom is. Hoeveel je snoeit, hangt af van de volgorde.'],
    ], 1);
  },
});

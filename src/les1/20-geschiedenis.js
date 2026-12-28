/* Les 1 · deel 2: geschiedenis */
(() => {
  const LIJN = [
    ['1943', 'McCulloch en Pitts: een model van kunstmatige neuronen'], ['1950', 'Turing: “Computing Machinery and Intelligence”'], ['1956', 'Dartmouth: het vak krijgt de naam AI'],
    ['1965', 'Shakey: een robot die zelf plannen maakt'], ['1980–88', 'Expert systems worden een industrie'], ['1988–93', 'AI-winter: die industrie stort in'],
    ['2001', 'Big data: veel grotere datasets'], ['2011', 'Deep learning breekt door'], ['2022', 'ChatGPT'],
  ];
  const DOOREEN = [5, 1, 7, 3, 0, 8, 2, 6, 4];
  function volgorde(root) {
    const el = add(root, `<section class="vak spel">${spelkop('Zet in volgorde, van vroeg naar laat')}<div class="keuzes lijn">${DOOREEN.map(i => `<button type="button" class="gewoon" data-i="${i}">${LIJN[i][1]}</button>`).join('')}</div><div class="bericht" role="status"></div>${tabel(['Jaar', 'Gebeurtenis'], LIJN.map((_, i) => [`<b data-j="${i}"></b>`, `<span data-t="${i}"></span>`]), { cls: 'smal tijdlijn' })}${spelvoet()}</section>`);
    let n = 0;
    const teken = (t, soort = '') => {
      const klaar = n === LIJN.length;
      el.querySelectorAll('[data-i]').forEach(b => { b.disabled = +b.dataset.i < n; });
      LIJN.forEach(([j, x], i) => { $(`[data-j="${i}"]`, el).textContent = i < n ? j : '?'; const t = $(`[data-t="${i}"]`, el); t.textContent = x; t.className = i < n ? '' : 'onzicht'; });
      $('[data-terug]', el).disabled = $('[data-opnieuw]', el).disabled = !n; $('[data-los]', el).disabled = klaar; losKnop(el);
      meld(el, klaar ? 'goed' : soort, klaar ? 'De tijdlijn is volledig.' : t || (n ? 'Wat komt daarna?' : 'Klik op de vroegste gebeurtenis.'), '', `${n} van ${LIJN.length}`);
    };
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-terug')) n--;
      else if (b.hasAttribute('data-opnieuw')) n = 0;
      else if (b.hasAttribute('data-los')) n = LIJN.length;
      else if (+b.dataset.i !== n) return teken('Er komt nog iets voor.', 'laat');
      else n++;
      teken();
    });
    teken();
  }
  deel(1, 2, 'geschiedenis', 'Een korte geschiedenis', {
    lead: 'AI kende golven van enthousiasme en teleurstelling. Telkens hetzelfde patroon: een idee werkt op kleine voorbeelden, en loopt vast op grote.',
    bron: 'Russell &amp; Norvig §1.3 · Slides 01',
    bouw(root) {
      tekst(root, `<h2>Het begin (1943–1956)</h2>
        <p>McCulloch en Pitts beschrijven in 1943 een <b>artificial neuron</b>: het staat aan of uit, en gaat aan als genoeg buren aan staan. Met een netwerk van zulke neuronen kan je elke berekenbare functie uitrekenen.</p>
        <p>Turing schrijft in 1950 over de Turing test en over machines die leren. In 1956 brengt John McCarthy onderzoekers samen in <b>Dartmouth</b>. Daar krijgt het vak zijn naam: <i>artificial intelligence</i>.</p>
        <h2>Groot enthousiasme (1952–1969)</h2>
        <p>Computers bewijzen stellingen, lossen puzzels op en leren dammen. Het damprogramma van Arthur Samuel speelt al snel beter dan zijn maker. Een computer kan dus meer dan enkel wat je hem voorzegt.</p>
        <p>Veel programma’s werken in een <b>microworld</b>: een klein, afgebakend probleem, zoals blokken stapelen op een tafel. De robot <b>Shakey</b> combineert als eerste logisch redeneren met echt bewegen.</p>
        <h2>Een koude douche (1966–1973)</h2>
        <p>Op grotere problemen falen die programma’s. Ze proberen combinaties van stappen tot er één werkt. In een microworld zijn er weinig combinaties, maar hun aantal groeit <b>exponentieel</b> met de grootte van het probleem. Dat heet de <b>combinatorial explosion</b>. In les 2 reken je na hoe erg dat is.</p>
        <p>Ook neural networks krijgen een klap. Minsky en Papert tonen in 1969 dat een perceptron, een netwerk met één laag, heel weinig kan voorstellen. Het kan niet eens leren of twee ingangen verschillen.</p>
        <h2>Expert systems (1969–1986) en de AI-winter</h2>
        <p>De oplossing lijkt: stop veel vakkennis in het programma. Zo’n <b>expert system</b> bestaat uit regels van specialisten. MYCIN zoekt met ongeveer 450 regels naar bloedinfecties, en doet dat beter dan beginnende artsen.</p>
        <p>In de jaren 80 wordt het een industrie van miljarden. Rond 1988 stort die in. De systemen zijn moeilijk te onderhouden, kunnen niet om met onzekerheid en leren niet uit ervaring. Die periode heet de <b>AI-winter</b>.</p>
        <h2>Kansen en data (1987–nu)</h2>
        <p>AI wordt wetenschappelijker: kansrekening in plaats van enkel logica, leren in plaats van regels intikken, meten in plaats van beweren. In 1988 maakt Judea Pearl <b>Bayesian networks</b> bekend. In hetzelfde jaar koppelt Rich Sutton reinforcement learning aan de theorie van beslissingsproblemen.</p>
        <p>Vanaf 2001 zijn er enorme datasets: <b>big data</b>. Meer data blijkt vaak meer te helpen dan een slimmer algoritme.</p>
        <h2>Deep learning (2011–nu)</h2>
        <p>Neural networks met veel lagen breken door, eerst bij spraak en dan bij beeld. In 2012 winnen ze met grote voorsprong de ImageNet-wedstrijd. Drie dingen komen samen: snelle hardware, veel data en enkele algoritmische trucs.</p>
        <p>Vanaf 2020 volgt <b>generative AI</b>, met grote language models. ChatGPT verschijnt in 2022.</p>`);
      volgorde(root);
      check(root, 'Waarom faalden de vroege programma’s op grote problemen?', [
        ['De computers hadden te weinig geheugen', 'Snellere computers alleen hadden niet geholpen: het aantal combinaties groeit veel sneller.'],
        ['Het aantal mogelijke stappenreeksen groeit exponentieel', 'Dat is de combinatorial explosion.'],
        ['Ze konden niet omgaan met onzekerheid', 'Dat was vooral het probleem van de expert systems later.'],
      ], 1);
      tekst(root, kader('Te kennen', '<p>De les vraagt ook het hoofdstuk “Geschiedenis” van <a href="https://ai.kuleuven.be/aivooriedereen" target="_blank" rel="noopener">AI voor Iedereen</a>.</p>', 'let'));
    },
  });
})();

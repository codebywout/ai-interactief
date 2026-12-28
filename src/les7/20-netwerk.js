/* Les 7 · deel 4 tot 7: het netwerk, de joint distribution, vragen stellen en modelleren */
const cptIn = () => `<div class="twee">${tabel(['P(s)', 'P(k)'], [[komma(IK.S()), komma(IK.K())]], { cls: 'smal' })}${tabel(['S', 'K', 'P(g | S,K)'], [[1, 1], [1, 0], [0, 1], [0, 0]].map(([S, K]) => [S ? 'waar' : 'onwaar', K ? 'waar' : 'onwaar', komma(IK.G({ S, K }))]), { cls: 'smal' })}${tabel(['S', 'P(m | S)'], [['waar', komma(IK.M({ S: 1 }))], ['onwaar', komma(IK.M({}))]], { cls: 'smal' })}${tabel(['G', 'P(l | G)'], [['waar', komma(IK.L({ G: 1 }))], ['onwaar', komma(IK.L({}))]], { cls: 'smal' })}</div>`;
deel(7, 4, 'netwerk', 'Bayesian networks', {
  lead: 'Een Bayesian network toont welke variabelen elkaar rechtstreeks beïnvloeden, met een kleine tabel per variabele.',
  bron: 'Russell &amp; Norvig §13.1 · Slides 07',
  bouw(root) {
    tekst(root, `<h2>Het voorbeeld van deze les</h2>
      <p>Op je kot valt het internet uit. Dat kan door een storing bij de provider komen, of doordat er een kabel los zit. Bij een storing plaatst de provider meestal een melding op zijn website, die je op je gsm kan lezen. Je kotgenoot Lou belt je vaak als er geen internet is.</p>`);
    add(root, `<section class="vak">${netSvg(IN)}${cptIn()}</section>`);
    tekst(root, `<p>S staat voor Storing, K voor Kabel los, G voor Geen internet, M voor Melding en L voor Lou belt. Een pijl van S naar G betekent dat een storing rechtstreeks invloed heeft op het internet. S en K heten de <b>ouders</b> van G. Lou merkt een storing enkel via het internet, dus er loopt geen pijl van S naar L.</p>
      ${kader('Bayesian network', '<ul><li>Elke knoop is een random variable.</li><li>Een pijl X → Y betekent dat X een rechtstreekse invloed heeft op Y.</li><li>Je mag niet in een kring kunnen lopen langs de pijlen. Zo’n graaf heet een <b>DAG</b>: een directed acyclic graph.</li><li>Elke knoop heeft een <b>conditional probability table</b> (CPT): de kans op elke waarde, voor elke combinatie van waarden van de ouders.</li></ul>')}
      <p>In de tabellen staat enkel de kans op “waar”. De kans op “onwaar” is 1 min dat getal. Zo is P(¬g | s,k) = 1 − 0,99 = 0,01.</p>
      <h2>Hoeveel getallen heb je nodig?</h2>
      <p>Een boolean knoop met k ouders heeft een tabel met 2<sup>k</sup> rijen, en één getal per rij. Die getallen heten de <b>parameters</b> van het netwerk.</p>`);
    add(root, `<section class="vak">${tabel(['Knoop', 'Ouders', 'Parameters'], [...INK.map(x => { const o = ouders(IN, x); return [IN.namen[x], o.map(y => IN.namen[y]).join(', ') || 'geen', `2<sup>${o.length}</sup> = ${2 ** o.length}`]; }), ['<b>Samen</b>', '', `<b>${INK.reduce((s, x) => s + 2 ** ouders(IN, x).length, 0)}</b>`]])}<p class="zacht" style="margin-top:10px">De volledige joint distribution over vijf variabelen heeft 2⁵ − 1 = 31 getallen nodig.</p></section>`);
    const d = demo(root, 'Bij grotere netwerken'), u = add(d, '<div style="margin-top:12px"></div>');
    toonP(regelaars(d, [['n', 'Aantal knopen n', 6, 30, 1, 20], ['k', 'Hoogstens k ouders', 1, 5, 1, 5]], v => toonP(v), 0).v); d.append(u);
    function toonP({ n, k }) { u.innerHTML = tabel(['', 'Aantal getallen'], [['Joint distribution: 2<sup>n</sup> − 1', `<b>${(2 ** n - 1).toLocaleString('nl-BE').replace(/\./g, ' ')}</b>`], ['Bayesian network: hoogstens n · 2<sup>k</sup>', `<b>${duizend(String(n * 2 ** k))}</b>`]], { cls: 'smal' }); }
    tekst(root, `<p>Minder getallen betekent dat je ze makkelijker aan een expert vraagt of uit data leert. Rekenen gaat ook sneller.</p>
      <p>Heeft een variabele meer dan twee waarden, dan heb je per rij één getal minder nodig dan er waarden zijn. Een knoop met 3 waarden en één ouder met 4 waarden heeft 4 rijen met elk 2 getallen, dus 8 parameters.</p>`);
    quiz(root, 'Hoeveel parameters? Alle variabelen zijn boolean.', [['A → B → C', ['A>B', 'B>C']], ['A → B ← C', ['A>B', 'C>B']], ['A → B, A → C, B → C', ['A>B', 'A>C', 'B>C']]].map(([v, p]) => { const o = 'ABC'.split('').map(x => 2 ** ouders({ pijlen: p }, x).length), n = o.reduce((a, b) => a + b), K = [5, 6, 7]; return { v, juist: K.indexOf(n), uitleg: `A, B en C hebben ${o.join(' + ')} = ${n} parameters.${n === 7 ? ' Dat is evenveel als de joint distribution: elke mogelijke pijl staat er.' : ''}`, opties: K.map(q => [String(q)]) }; }));
  },
});

deel(7, 5, 'factorisatie', 'De joint distribution', {
  lead: 'De tabellen van het netwerk leggen samen de kans van elke wereld vast: vermenigvuldig één getal per knoop.',
  bron: 'Russell &amp; Norvig §13.2 · Slides 07',
  bouw(root) {
    tekst(root, `<h2>Van chain rule naar netwerk</h2><p>Met de chain rule kan je elke joint distribution als een product schrijven. Neem de volgorde L, M, G, K, S:</p>`);
    add(root, `<section class="vak">${afleiding7([['P(L,M,G,K,S)', 'de joint distribution'], ['P(L | M,G,K,S) P(M | G,K,S) P(G | K,S) P(K | S) P(S)', 'chain rule'], ['P(L | G) P(M | S) P(G | K,S) P(K) P(S)', 'schrap wat je door independence niet nodig hebt']])}</section>`);
    tekst(root, `<p>In de laatste stap schrap je variabelen. Weet je of er internet is, dan voegt de rest niets toe over Lou. Een melding hangt enkel af van de storing. En een storing zegt niets over de kabel. Wat overblijft achter de streep, zijn precies de <b>ouders</b> in het netwerk.</p>
      ${kader('Factorization', '<p>Een Bayesian network met knopen X₁, …, Xₙ staat voor deze joint distribution:</p><p class="formule">P(x₁,…,xₙ) = ∏ᵢ P(xᵢ | parents(Xᵢ))</p><p>∏ (pi) betekent: vermenigvuldig alles. Je hebt dus één factor per knoop.</p>')}
      <h2>De kans van één wereld</h2><p>Klik op de knopen om ze waar of onwaar te maken. Groen is waar, en rood is onwaar.</p>`);
    const el = add(root, '<section class="vak"><h2>Kies een wereld</h2><div data-g></div><div data-t></div></section>'); let w = { S: false, K: true, G: true, M: false, L: true };
    const teken = () => { const p = INK.map(x => cel(x, w)); $('[data-g]', el).innerHTML = netSvg(IN, { klik: 1, punt: x => w[x] ? 'ok' : 'fout' }); $('[data-t]', el).innerHTML = `${tabel(['Knoop', 'Getal uit de tabel', ''], INK.map((x, i) => { const o = ouders(IN, x); return [IN.namen[x], L7(`P(${kl(x, w[x])}${o.length ? ` | ${o.map(y => kl(y, w[y])).join(',')}` : ''})`), komma(p[i])]; }), { cls: 'smal vast3' })}<div class="bericht" style="margin-top:12px"><div>${p.map(v => komma(v)).join(' · ')} = <b>${komma(p.reduce((a, b) => a * b, 1), 6)}</b></div></div>`; };
    opKnoop($('[data-g]', el), x => { w[x] = !w[x]; teken(); }); teken();
    let was; Vast.plan({ anker: el, n: 32, doe: k => { was ??= w; w = Object.fromEntries(INK.map((x, i) => [x, !!(k >> i & 1)])); teken(); }, herstel: () => { w = was; was = null; teken(); } });
    tekst(root, `<p>De kansen van alle 32 werelden zijn samen 1. Dat klopt vanzelf, omdat elke rij van elke tabel samen met haar “onwaar” 1 is.</p>`);
    check(root, 'Een netwerk heeft de pijlen A → C, B → C en C → D. Wat is P(A,B,C,D)?', [
      ['P(A) P(B) P(C | A,B) P(D | C)', 'Je hebt één factor per knoop, telkens met de ouders achter de streep.'], ['P(A) P(B) P(C | A,B) P(D | A,B,C)', 'A en B zijn geen ouders van D.'], ['P(A | C) P(B | C) P(C | D) P(D)', 'De pijlen lopen andersom. Achter de streep staan de ouders, niet de kinderen.'],
    ], 0);
  },
});

deel(7, 6, 'vragen', 'Vragen stellen', {
  lead: 'Je weet iets over sommige knopen, en je wil de kans van een andere knoop kennen. Dat heet <b>inference</b>.',
  bron: 'Russell &amp; Norvig §12.3, 13.3 · Slides 07',
  bouw(root) {
    const pq = (v, b) => kans(IN, v, b);
    tekst(root, `<h2>Query en evidence</h2>
      <p>Er is geen internet. Hoe groot is de kans dat er een kabel los zit? Je vraagt P(k | g). Hier is K de <b>query</b>: de variabele die je wil kennen. G is de <b>evidence</b>: wat je weet. De andere variabelen, S, M en L, heten <b>hidden variables</b>.</p>
      <p>Klik op een knoop: één keer maakt ze waar, twee keer onwaar, en drie keer weer onbekend. De balken tonen telkens de kans dat elke knoop waar is.</p>`);
    const el = add(root, '<section class="vak"><h2>Wat weet je?</h2><div data-g></div><div class="bericht" role="status" style="margin:12px 0"></div><div data-b></div></section>'); let e = { G: true };
    const teken = () => { $('[data-g]', el).innerHTML = netSvg(IN, { klik: 1, punt: x => x in e ? e[x] ? 'ok' : 'fout' : '' }); const k = Object.keys(e); $('.bericht', el).innerHTML = `<div>${k.length ? `Evidence: ${k.map(x => `<b>${IN.namen[x]}</b> is ${e[x] ? 'waar' : 'onwaar'}`).join(', ')}.` : 'Je weet nog niets.'}</div>`; $('[data-b]', el).innerHTML = kansbalken(INK.map(x => [IN.namen[x], pq({ [x]: true }, e), x in e ? 'bekend' : pc(pq({ [x]: true }, e), 1), x in e ? 'dof' : ''])); };
    opKnoop($('[data-g]', el), x => { if (!(x in e)) e = { ...e, [x]: true }; else if (e[x]) e = { ...e, [x]: false }; else { e = { ...e }; delete e[x]; } teken(); }); teken();
    let was; Vast.plan({ anker: el, n: 3, doe: k => { was ??= e; e = [{}, { S: true, K: true, G: true, M: true, L: true }, { S: false, K: false, G: false, M: false, L: false }][k]; teken(); }, herstel: () => { e = was; was = null; teken(); } });
    tekst(root, `<h2>Explaining away</h2>
      <p>Laat Geen internet waar staan en klik op Melding. Kijk dan naar Kabel los:</p>`);
    add(root, `<section class="vak">${tabel(['Wat weet je?', 'P(kabel los)', 'P(storing)'], [['niets', {}], ['geen internet', { G: true }], ['geen internet en een melding', { G: true, M: true }]].map(([t, b]) => [t, `<b>${pc(pq({ K: true }, b), 1)}</b>`, pc(pq({ S: true }, b), 1)]))}</section>`);
    tekst(root, `<p>Zonder internet wordt een losse kabel waarschijnlijk. Lees je daarna een melding, dan is er bijna zeker een storing. Die verklaart al waarom er geen internet is. De losse kabel heb je niet meer nodig als verklaring, en haar kans daalt weer. Dat heet <b>explaining away</b>.</p>
      <h2>Zo bereken je het</h2>
      <p>Elke query gaat op dezelfde manier. Sommeer de hidden variables uit, en normaliseer op het einde:</p>
      <p class="formule">${L7(`P(K | g) = α P(K,g) = α ${SOM('s')}${SOM('m')}${SOM('l')}P(s,K,g,m,l)`)}</p>
      <p>De joint distribution vul je in met de factorization uit het vorige deel. Doe dat voor k en voor ¬k:</p>`);
    const a = gezamenlijk(IN, { K: true, G: true }), b = gezamenlijk(IN, { K: false, G: true });
    add(root, `<section class="vak">${tabel(['', 'Som over s, m en l', 'Na normaliseren'], [['kabel los', komma(a, 5), `<b>${komma(a / (a + b))}</b>`], ['kabel vast', komma(b, 5), komma(b / (a + b))], ['<b>som</b>', komma(a + b, 5), '1']])}</section>`);
    check(root, 'Er is geen internet, en er is géén melding. Wat gebeurt er met de kans op een losse kabel?', [
      ['Ze stijgt', `Een storing wordt minder waarschijnlijk, dus de kabel wordt een betere verklaring: van ${pc(pq({ K: true }, { G: true }))} naar ${pc(pq({ K: true }, { G: true, M: false }))}.`], ['Ze daalt', 'Ze daalt net als er wél een melding is.'], ['Ze blijft gelijk', 'Zonder iets over het internet te weten, klopt dat. Nu wel weten dat er geen internet is, koppelt de twee oorzaken aan elkaar.'],
    ], 0);
  },
});

deel(7, 7, 'modelleren', 'Zelf een netwerk maken', {
  lead: 'Teken pijlen van <b>oorzaak naar gevolg</b>. Dan heb je het kleinste aantal pijlen nodig.',
  bron: 'Russell &amp; Norvig §13.2.1 · Slides 07',
  bouw(root) {
    tekst(root, `<h2>Van tekst naar netwerk</h2>
      <ol><li>Zoek de variabelen in de tekst.</li><li>Zet ze in een volgorde waarin oorzaken voor hun gevolgen komen.</li><li>Voeg ze één voor één toe. Kies als ouders enkel de knopen die er al staan en een <b>rechtstreekse</b> invloed hebben.</li></ol>
      ${kader('Welke ouders heb je nodig?', '<p>Kies zo weinig mogelijk ouders, zodat Xᵢ conditionally independent is van alle vorige knopen, gegeven die ouders:</p><p class="formule">P(xᵢ | parents(Xᵢ)) = P(xᵢ | x₁,…,xᵢ₋₁)</p>')}
      <h2>Welke independence heb je aangenomen?</h2>
      <p>Voeg je een knoop toe, dan trek je naar sommige vorige knopen geen pijl. Daarmee zeg je dat de knoop independent is van die knopen, gegeven de ouders. Zo lees je de aannames af:</p>`);
    add(root, `<section class="vak">${tabel(['Voeg toe', 'Ouders', 'Aanname'], INK.map((x, i) => { const o = ouders(IN, x), r = INK.slice(0, i).filter(y => !o.includes(y)); return [`${x}: ${IN.namen[x]}`, o.join(', ') || 'geen', r.length ? L7(`${x} ⊥ ${r.join(',')}${o.length ? ` | ${o.join(',')}` : ''}`) : 'geen']; }))}</section>`);
    tekst(root, `<h2>De verkeerde volgorde</h2>
      <p>Je mag elke volgorde kiezen, en je krijgt altijd een juist netwerk. Maar begin je bij de gevolgen, dan heb je meer pijlen nodig. Weet je bijvoorbeeld dat Lou belt, dan wordt een melding waarschijnlijker. Voeg je M na L toe, dan moet er dus een pijl tussen.</p>
      <p>Klik op de knopen in de volgorde waarin je ze wil toevoegen.</p>`);
    const PN = { ...IN, punten: { S: [90, 30], K: [280, 30], L: [330, 140], G: [185, 215], M: [40, 140] } };
    const minOuders = (x, voor) => { const V = voor.length, S = Array.from({ length: 1 << V }, (_, i) => voor.filter((_, j) => i >> j & 1)).sort((a, b) => a.length - b.length); return S.find(s => voor.every(y => s.includes(y) || gescheiden(IN, x, y, s))); };
    const el = add(root, `<section class="vak spel">${spelkop('Kies een volgorde')}<div data-g></div><div class="bericht" role="status"></div>${spelvoet({ los: false, extra: '<button type="button" data-v="SKGML">Oorzaken eerst</button><button type="button" data-v="LMGSK">Gevolgen eerst</button>' })}</section>`); let o = [];
    const teken = () => {
      const p = o.flatMap((x, i) => minOuders(x, o.slice(0, i)).map(y => `${y}>${x}`)), n = o.reduce((s, x) => s + 2 ** p.filter(q => q[2] === x).length, 0), x = o.at(-1), P = p.filter(q => q[2] === x).map(q => IN.namen[q[0]]), klaar = o.length === 5;
      $('[data-g]', el).innerHTML = netSvg({ ...PN, pijlen: p }, { klik: 1, punt: q => q === x && !klaar ? 'nu' : o.includes(q) ? 'ok' : '' });
      $('[data-terug]', el).disabled = $('[data-opnieuw]', el).disabled = !o.length;
      meld(el, klaar ? n === 10 ? 'goed' : 'laat' : '', !o.length ? 'Klik op de eerste knoop.' : klaar ? `Je netwerk heeft <b>${p.length} pijlen</b> en <b>${n} parameters</b>. ${n === 10 ? 'Minder kan niet.' : 'Met oorzaken eerst volstaan 4 pijlen en 10 parameters.'}` : `${IN.namen[x]} heeft ${P.length ? `als ouders: ${lijst(P.map(q => `<b>${q}</b>`))}` : 'geen ouders nodig'}.`, `Volgorde: ${o.join(', ') || '–'}`, aantal(n, 'parameter', 'parameters'));
    };
    opKnoop($('[data-g]', el), x => { if (!o.includes(x)) { o.push(x); teken(); } });
    $('.spelvoet', el).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; o = b.dataset.v ? [...b.dataset.v] : b.hasAttribute('data-terug') ? o.slice(0, -1) : []; teken(); }); teken();
    let was; const R = ['', 'S', 'LM', 'LMG', 'LMGS', 'LMGSK', 'SKGML', 'LMKSG']; Vast.plan({ anker: el, n: R.length, doe: k => { was ??= o; o = [...R[k]]; teken(); }, herstel: () => { o = was; was = null; teken(); } });
    tekst(root, `<h2>Welke verdelingen kan een netwerk voorstellen?</h2>
      <p>Een pijl die er staat, <b>mag</b> invloed hebben, maar het hoeft niet: de rijen van de tabel mogen gelijk zijn. Een pijl die ontbreekt, zegt dat er zeker een independence is. Een netwerk kan een verdeling dus voorstellen als elke independence in het netwerk ook in de verdeling geldt. Extra pijlen mogen altijd.</p>`);
    quiz(root, 'In het echt geldt P(A,B,C) = P(A) P(C) P(B | A,C). Kan dit netwerk die verdeling voorstellen?', [
      { v: 'A → B ← C', juist: 0, uitleg: 'De factorization is precies dezelfde.', opties: [['Ja'], ['Nee']] },
      { v: 'A → B → C', juist: 1, uitleg: 'Dit netwerk zegt dat A ⊥ C | B. In de echte verdeling geldt dat meestal niet.', opties: [['Ja'], ['Nee']] },
      { v: 'A → B, A → C en C → B', juist: 0, uitleg: 'Tussen elke twee knopen staat een pijl, dus dit netwerk neemt niets aan. De pijl A → C is overbodig, maar niet fout.', opties: [['Ja'], ['Nee']] },
    ]);
  },
});

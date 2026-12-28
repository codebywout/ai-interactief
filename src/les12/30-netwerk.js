/* Les 12 · deel 5 tot 8: forward pass, activation functions, softmax, loss */
deel(12, 5, 'netwerk', 'Een multilayer perceptron', {
  lead: 'Je berekent de output laag per laag, van links naar rechts. Dat is de <b>forward pass</b>.',
  bron: 'Russell &amp; Norvig §21.1.1 · Slides 12 · Formularium 18',
  bouw(root) {
    const { W, x } = SPAM12, f = vooruit12(W, x), [z1, z2] = f.z[1], [a1, a2] = f.a[1], a = f.a[2][0], y = f.uit[0];
    tekst(root, `${kader('Multilayer perceptron', '<p>De units staan in lagen. De outputs van een laag zijn de inputs van de volgende laag.</p><ul><li>De <b>input layer</b> bevat de getallen x van het voorbeeld.</li><li>Een <b>hidden layer</b> berekent tussenresultaten z.</li><li>De <b>output layer</b> geeft de voorspelling ŷ.</li></ul>')}
      <h2>Is deze mail spam?</h2>
      <p>Een mail heeft x₁ = 1 uitroepteken en x₂ = 2 links. Het netwerk hieronder schat de kans dat het spam is. Alle units zijn logistic. Het gewicht staat op de pijl. De grijze knopen zijn altijd 1, en hun pijlen dragen de bias.</p>`);
    const t0 = { x1: 1, x2: 2 }, i1 = ['x0z1', 'x1z1', 'x2z1'], i2 = ['x0z2', 'x1z2', 'x2z2'], i3 = ['z0y', 'z1y', 'z2y'];
    const stop = stapblad(root, [
      { t: 'Zet de inputs in de eerste laag.', fig: net12({ t: t0, nu: ['x1', 'x2'] }), rest: '<div class="som9"><p>x₁ = 1</p><p>x₂ = 2</p></div>' },
      { t: '<b>Hidden unit z₁.</b> Neem de gewogen som en pas σ toe.', fig: net12({ t: { ...t0, z1: g12(z1) }, nu: ['z1'], lijn: i1 }), rest: `<div class="som9"><p>a₁ = −1 · 1 + 1 · 1 + 1 · 2 = <b>${g12(a1)}</b></p><p>z₁ = σ(${g12(a1)}) = <b>${g12(z1)}</b></p></div>` },
      { t: '<b>Hidden unit z₂.</b> Doe hetzelfde met de andere gewichten.', fig: net12({ t: { ...t0, z1: g12(z1), z2: g12(z2) }, nu: ['z2'], lijn: i2 }), rest: `<div class="som9"><p>a₂ = 0,5 · 1 − 2 · 1 + 0,5 · 2 = <b>${g12(a2)}</b></p><p>z₂ = σ(${g12(a2)}) = <b>${g12(z2)}</b></p></div>` },
      { t: `<b>Output unit.</b> Haar inputs zijn nu z₁ en z₂. Het netwerk geeft ${pct12(y)} kans op spam.`, soort: 'goed', fig: net12({ t: { ...t0, z1: g12(z1), z2: g12(z2), y: g12(y) }, nu: ['y'], lijn: i3 }), rest: `<div class="som9"><p>a = 0,5 · 1 + 1 · ${g12(z1)} − 2 · ${g12(z2)} = <b>${g12(a)}</b></p><p>ŷ = σ(${g12(a)}) = <b>${g12(y)}</b></p></div>` }], { min: 80 });
    tekst(root, `<h2>Compact met matrices</h2>
      <p>Zet alle gewichten van laag l in een matrix W<sup>(l)</sup>, met één rij per unit. Dan bereken je een hele laag in één keer:</p>
      <p class="formule">a<sup>(l)</sup> = W<sup>(l)</sup> z<sup>(l−1)</sup> &nbsp;&nbsp; z<sup>(l)</sup> = h(a<sup>(l)</sup>) &nbsp;&nbsp; z<sup>(0)</sup> = x</p>
      <p>Je past h toe op elk getal apart. De vector z<sup>(l−1)</sup> begint telkens met een 1 voor de bias. In het voorbeeld:</p>`);
    const rij = r => `<tr>${r.map(v => `<td>${v}</td>`).join('')}</tr>`, mat = m => `<table class="mat12">${m.map(rij).join('')}</table>`;
    add(root, `<section class="vak"><div class="schuif"><div class="matrij12">${mat(W[0].map(r => r.map(v => g12(v, 1))))}<span>·</span>${mat([[1], [1], [2]])}<span>=</span>${mat(f.a[1].map(v => [g12(v, 1)]))}<span class="zacht">W<sup>(1)</sup> · (1, x₁, x₂) = a<sup>(1)</sup></span></div></div></section>`);
    tekst(root, `<h2>Hoeveel gewichten zijn er?</h2>
      <p>Elke unit heeft één gewicht per input, plus een bias. Hier zijn dat 2 · 3 + 1 · 3 = <b>${W.flat(2).length}</b> gewichten. Een netwerk voor foto’s van 784 pixels, met 256 hidden units en 10 outputs, heeft er al 256 · 785 + 10 · 257 = <b>${duizend(String(256 * 785 + 10 * 257))}</b>.</p>
      ${kader('Andere letters in het boek', '<p>Het boek noemt de gewogen som in<sub>j</sub> en de output a<sub>j</sub>. In de slides en het formularium is a<sub>j</sub> de gewogen <b>som</b>, en z<sub>j</sub> de output. Wij volgen de slides.</p>', 'let')}`);
    check(root, 'Een netwerk heeft 3 inputs, 4 hidden units en 2 output units. Hoeveel gewichten heeft het, met de biases erbij?', [['20', 'Je vergat de biases.'], ['26', '4 · (3 + 1) + 2 · (4 + 1) = 16 + 10.'], ['24', 'Dat is 3 · 4 · 2.']], 1);
    return stop;
  },
});

deel(12, 6, 'activaties', 'Activation functions', {
  lead: 'De activation function maakt een unit niet-lineair. Haar <b>helling</b> bepaalt hoe goed de unit kan leren.',
  bron: 'Russell &amp; Norvig §21.1.1 · Slides 12 · Formularium 18',
  bouw(root) {
    tekst(root, '<h2>Vier functies</h2><p>a is de gewogen som van de unit, en h(a) is haar output. De afgeleide h′(a) is de helling van h op die plaats. Die heb je nodig om te leren.</p>');
    add(root, `<section class="vak">${tabel(['Naam', 'h(a)', 'Output'], [['<b>Logistic</b> (sigmoid)', 'σ(a) = 1 / (1 + e<sup>−a</sup>)', 'tussen 0 en 1'], ['<b>tanh</b>', '(e<sup>a</sup> − e<sup>−a</sup>) / (e<sup>a</sup> + e<sup>−a</sup>)', 'tussen −1 en 1'], ['<b>ReLU</b>', 'max(0, a)', '0 of groter'], ['<b>Linear</b>', 'a', 'elk getal']])}</section>`);
    const d = demo(root, 'Vergelijk h en haar helling', '<ul class="sleutel"><li><i class="nu"></i>h(a)</li><li><i class="lijn8 rood8"></i>h′(a), de helling</li></ul><div class="keuzes11" data-k></div><div data-u></div>');
    let s = 'logistic', r; const A = Array.from({ length: 121 }, (_, i) => -6 + i / 10);
    const zin = (h, a) => h === 'relu' ? a > 0 ? 'Voor a > 0 is de helling altijd 1.' : 'Voor a ≤ 0 is de output 0 en nemen we helling 0.' : h === 'lineair' ? 'De helling is overal 1, maar de functie is niet nuttig in een hidden layer.' : Math.abs(a) >= 3 ? 'De unit is <b>saturated</b>: de curve is hier bijna vlak.' : 'Rond a = 0 is de curve het steilst.';
    const teken = ({ aa }) => { const [n, h, dh] = ACT12[s]; $('[data-u]', d).innerHTML = `${lijnSvg([['', A.map(v => [v, h(v)]).filter(p => p[1] >= -1.2 && p[1] <= 2.2)], ['twee-', s === 'relu' ? [[-6, 0], [0, 0], [0, 1], [6, 1]] : A.map(v => [v, dh(v)])]], { x: [-6, 6], y: [-1.2, 2.2], xt: [-6, -4, -2, 0, 2, 4, 6], yt: [-1, 0, 1, 2], xl: 'a', aria: `${n} en haar afgeleide`, extra: (X, Y) => `<path class="nu8" d="M${X(aa)} ${Y(-1.2)}V${Y(2.2)}"/>` })}${tabel(['a', 'h(a)', 'h′(a)'], [[g12(aa, 1), `<b>${g12(h(aa))}</b>`, `<b>${g12(dh(aa))}</b>`]], { cls: 'smal gelijk10' })}<p style="margin-top:8px">${zin(s, aa)}</p>`; };
    r = regelaars(d, [['aa', 'a', -6, 6, .5, 1]], teken, 1);
    keuze($('[data-k]', d), 'Activation function', Object.entries(ACT12).map(([k, v]) => [k, v[0]]), 'logistic', v => { s = v; teken(r.v); });
    tekst(root, `<h2>Wat gebruik je waar?</h2>
      <ul><li><b>Hidden layers: ReLU.</b> Ze is goedkoop om te berekenen, en haar helling blijft 1 voor elke positieve a.</li>
      <li><b>Logistic en tanh</b> worden vlak voor grote |a|. De helling is er bijna 0. Het leeralgoritme krijgt dan bijna geen signaal om de gewichten aan te passen. Daarom gebruik je ze nog zelden in hidden layers.</li>
      <li><b>Output: logistic</b> als je een kans wil, want die moet tussen 0 en 1 liggen.</li></ul>
      <p>ReLU heeft een knik in a = 0 en is daar niet differentieerbaar. In de praktijk kies je er gewoon helling 0 of 1.</p>
      ${kader('Afgeleide van de logistic function', `<p class="formule">σ′(a) = σ(a) · (1 − σ(a))</p><p>Ken je de output z = σ(a) al, dan is de helling dus gewoon z(1 − z). Voor z = 0,8 is dat 0,8 · 0,2 = 0,16. De grootste waarde is ¼, bij a = 0.</p>`)}`);
    check(root, 'Een logistic unit heeft output 0,99. Hoe groot is de helling σ′(a)?', [['0,99'], ['0,0099', '0,99 · 0,01. De unit is saturated.'], ['0,25', 'Dat is de grootste waarde, bij output 0,5.']], 1);
  },
});

deel(12, 7, 'softmax', 'Softmax: kiezen uit meer klassen', {
  lead: 'Softmax maakt van een rij scores een <b>kansverdeling</b> over de klassen.',
  bron: 'Russell &amp; Norvig §21.2.2 · Slides 12 · Formularium 18',
  bouw(root) {
    const K = ['appel', 'peer', 'banaan'];
    tekst(root, `<h2>Appel, peer of banaan?</h2>
      <p>Met K klassen geef je het netwerk K output units, één per klasse. Elke unit k berekent een gewogen som a<sub>k</sub>. Dat is een score: hoe hoger, hoe beter de klasse past. Scores zijn nog geen kansen. Ze kunnen negatief zijn en hun som is niet 1.</p>
      ${kader('Softmax', '<p class="formule">ŷ<sub>k</sub> = e<sup>a<sub>k</sub></sup> / (e<sup>a₁</sup> + e<sup>a₂</sup> + … + e<sup>a<sub>K</sub></sup>)</p><p>e tot een macht is altijd positief. Door te delen door de som, tellen alle outputs op tot 1. Je leest ŷ<sub>k</sub> als P(y = k | x), de kans op klasse k voor dit voorbeeld.</p>')}`);
    const d = demo(root, 'Verander de scores'), u = add(d, '<div></div>');
    const toon = v => { const a = [v.s1, v.s2, v.s3], e = a.map(Math.exp), p = softmax12(a); u.innerHTML = `${tabel(['Klasse', 'Score a', 'e<sup>a</sup>', 'Kans ŷ'], K.map((k, i) => [k, g12(a[i], 1), g12(e[i], 2), `<b>${g12(p[i])}</b>`]), { cls: 'gelijk10' })}<p style="margin:8px 0 12px">Som van e<sup>a</sup>: ${g12(som12(e), 2)}</p>${kansbalken(K.map((k, i) => [k, p[i], g12(p[i], 2), p[i] === Math.max(...p) ? '' : 'dof']))}`; };
    toon(regelaars(d, [['s1', 'a₁ (appel)', -3, 3, .5, 2], ['s2', 'a₂ (peer)', -3, 3, .5, 1], ['s3', 'a₃ (banaan)', -3, 3, .5, -1]], toon, 1).v);
    const p = softmax12([1, 3]);
    tekst(root, `<ul><li>De hoogste score krijgt de hoogste kans. De andere klassen krijgen ook nog iets. Daarom heet het een <b>zacht</b> maximum.</li><li>Enkel de <b>verschillen</b> tussen de scores tellen. Tel je bij alle scores 1 op, dan blijven de kansen gelijk.</li></ul>
      <h2>Twee klassen</h2>
      <p>Bij K = 2 volstaat één logistic unit. Deel teller en noemer van de softmax door e<sup>a₁</sup>:</p>
      <p class="formule">ŷ₁ = e<sup>a₁</sup> / (e<sup>a₁</sup> + e<sup>a₂</sup>) = 1 / (1 + e<sup>−(a₁ − a₂)</sup>) = σ(a₁ − a₂)</p>
      <p>Een voorbeeld: a₁ = 1 en a₂ = 3 geeft ŷ₁ = σ(−2) = ${g12(p[0])} en ŷ₂ = ${g12(p[1])}.</p>`);
    check(root, 'Drie klassen krijgen de scores 5, 5 en 5. Wat zijn de kansen?', [['1, 1 en 1', 'De som moet 1 zijn.'], ['⅓, ⅓ en ⅓', 'Gelijke scores geven gelijke kansen.'], ['0, 0 en 0']], 1);
  },
});

deel(12, 8, 'loss', 'Hoe fout is het netwerk?', {
  lead: 'De <b>loss</b> is één getal dat zegt hoe slecht de voorspellingen zijn. Leren betekent: dat getal kleiner maken.',
  bron: 'Russell &amp; Norvig §21.2.2 · Slides 12 · Formularium 18',
  bouw(root) {
    tekst(root, `<h2>Een getal voorspellen</h2>
      <p>Een kot kost 450 euro, en het netwerk voorspelt 470. De fout is 20. Bij regression neem je de helft van het kwadraat. Zo telt te hoog even zwaar als te laag, en wegen grote fouten extra zwaar.</p>
      <p class="formule">L = ½ (ŷ − y)²</p>
      <p>ŷ is de voorspelling en y het juiste antwoord. Dit heet <b>squared error</b>. De ½ maakt enkel de afgeleide eenvoudiger: die is gewoon ŷ − y.</p>
      <h2>Een klasse voorspellen</h2>
      <p>Bij classification geeft het netwerk kansen. Je kijkt welke kans het gaf aan de <b>juiste</b> klasse, en neemt min de natuurlijke logaritme daarvan. Dit heet <b>cross-entropy</b>.</p>
      <p class="formule">L = −ln(ŷ van de juiste klasse)</p>`);
    const d = demo(root, 'De juiste klasse krijgt kans ŷ'), u = add(d, '<div></div>'), C = Array.from({ length: 100 }, (_, i) => (i + .7) / 100.7).map(p => [p, -Math.log(p)]);
    const toon = ({ kp }) => { const l = -Math.log(kp); u.innerHTML = `${lijnSvg([['', C]], { x: [0, 1], y: [0, 5], xt: [0, .25, .5, .75, 1], yt: [0, 1, 2, 3, 4, 5], xl: 'kans ŷ voor de juiste klasse', yl: 'loss', aria: 'Cross-entropy', extra: (X, Y) => `<path class="nu8" d="M${X(kp)} ${Y(0)}V${Y(l)}"/><circle class="pt8" cx="${X(kp)}" cy="${Y(l)}" r="6"/>` })}<p>L = −ln ${g12(kp, 2)} = <b>${g12(l, 2)}</b>. ${kp >= .9 ? 'Het netwerk is zeker en juist. De loss is klein.' : kp <= .1 ? 'Het netwerk is bijna zeker van een <b>foute</b> klasse. De loss is groot.' : 'Het netwerk twijfelt.'}</p>`; };
    toon(regelaars(d, [['kp', 'ŷ', .01, .99, .01, .5]], toon, 2).v);
    tekst(root, `<h2>De formule voor alle voorbeelden</h2>
      <p>Tel de loss van alle N voorbeelden op. Voor K klassen schrijf je y<sub>nk</sub> = 1 als voorbeeld n bij klasse k hoort, en anders 0:</p>
      <p class="formule">L(w) = −Σ<sub>n</sub> Σ<sub>k</sub> y<sub>nk</sub> ln ŷ<sub>k</sub>(x<sub>n</sub>; w)</p>
      <p>De binnenste som lijkt lang, maar enkel de term van de juiste klasse blijft over. De andere termen zijn maal 0. We schrijven L(w), omdat de data vastligt en je enkel de gewichten w kan veranderen.</p>
      <p>Bij twee klassen met één logistic unit is ŷ de kans op klasse 1. De kans op klasse 0 is dan 1 − ŷ. Dat geeft <b>binary cross-entropy</b>:</p>
      <p class="formule">L = −[y ln ŷ + (1 − y) ln(1 − ŷ)]</p>
      <p>Voor de mail uit deel 5 was ŷ = ${g12(vooruit12(SPAM12.W, SPAM12.x).uit[0])}. Het is geen spam, dus y = 0. De loss is −ln(1 − ${g12(vooruit12(SPAM12.W, SPAM12.x).uit[0])}) = <b>${g12(ce12(vooruit12(SPAM12.W, SPAM12.x).uit[0], 0))}</b>.</p>
      <h2>Welke output bij welke loss?</h2>`);
    add(root, `<section class="vak">${tabel(['Taak', 'Output layer', 'Loss'], [['<b>Regression</b>', '1 linear unit', 'squared error'], ['<b>Twee klassen</b>', '1 logistic unit', 'binary cross-entropy'], ['<b>K klassen</b>', 'K units met softmax', 'cross-entropy']])}</section>`);
    tekst(root, `<p>Deze combinaties zijn geen toeval. De loss minimaliseren is hier hetzelfde als de <b>likelihood</b> van de data maximaliseren, zoals in <a href="#les8-leren">les 8</a>. Bij squared error neem je aan dat de noise normaal verdeeld is.</p>
      <p>Gebruik tanh niet als output bij cross-entropy. Haar output kan negatief zijn, en is dus geen kans.</p>
      ${kader('Twee eisen', '<p>Een loss moet de fout meten, en ze moet <b>differentieerbaar</b> zijn. Zonder afgeleide weet je niet in welke richting je de gewichten moet aanpassen.</p>')}`);
    quiz(root, 'Even controleren', [
      { v: 'De klassen zijn kat, hond en vogel. Het netwerk geeft 0,2, 0,7 en 0,1. Het is een kat. Wat is de cross-entropy?', juist: 0, uitleg: 'Enkel de kans van de juiste klasse telt: −ln 0,2 ≈ 1,61.', opties: [['−ln 0,2'], ['−ln 0,7', 'Dat is de klasse met de hoogste kans, maar niet de juiste.'], ['−ln 0,2 − ln 0,7 − ln 0,1', 'y is 0 voor de foute klassen.']] },
      { v: 'Je voorspelt de temperatuur van morgen. Wat kies je?', juist: 1, uitleg: 'Dit is regression.', opties: [['Softmax met cross-entropy'], ['Linear met squared error'], ['Logistic met squared error', 'Een logistic unit geeft enkel getallen tussen 0 en 1.']] },
    ]);
  },
});

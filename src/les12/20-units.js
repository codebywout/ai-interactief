/* Les 12 · deel 3 en 4: één unit en de grens ervan */
const HOEK12 = [[0, 0], [0, 1], [1, 0], [1, 1]], DOEL12 = { AND: (a, b) => a && b, OR: (a, b) => a || b, XOR: (a, b) => +(a !== b) };
const as12 = S => ({ X: v => 34 + (v + .4) * S, Y: v => 1.4 * S - v * S + 12 });
/* Vier punten op een vlak dat f in twee kleuren verdeelt */
const poort12 = (f, y, { S = 130, xl = 'x₁', yl = 'x₂', P = HOEK12, aria = 'Vlak met vier punten' } = {}) => { const { X, Y } = as12(S); return `<svg class="beeld knn poort12" style="max-width:340px" viewBox="0 0 ${X(1.4) + 8} ${Y(-.4) + 34}" role="img" aria-label="${aria}">${f ? vlak12(f, [-.4, 1.4], [-.4, 1.4], .02, X, Y) : ''}<path class="aslijn12" d="M${X(-.4)} ${Y(1.4)}V${Y(-.4)}H${X(1.4)}"/>${[0, 1].map(v => `<text class="as" x="${X(v)}" y="${Y(-.4) + 12}">${v}</text><text class="as" x="24" y="${Y(v)}">${v}</text>`).join('')}<text class="as" x="${X(.5)}" y="${Y(-.4) + 14}">${xl}</text><text class="as" x="16" y="${Y(.5)}">${yl}</text>${P.map(([a, b, n], i) => `<g class="punt12 ${y[i] ? 'een' : 'nul'}" transform="translate(${X(a)},${Y(b)})"><circle r="13"/><text>${y[i]}</text></g>${n ? `<text class="as" x="${X(a) + 20}" y="${Y(b) - 18}">${n}</text>` : ''}`).join('')}</svg>`; };

deel(12, 3, 'unit', 'Eén unit', {
  lead: 'Een unit telt haar inputs op met <b>gewichten</b>, en stuurt de som door een functie.',
  bron: 'Russell &amp; Norvig §21.1.1 en §19.6.4–19.6.5 · Slides 12',
  bouw(root) {
    tekst(root, `<h2>Ga je naar het feest?</h2>
      <p>Je let op twee dingen. x₁ is 1 als je vrienden gaan, en x₂ is 1 als je de volgende dag vrij bent. Anders zijn ze 0. Je vrienden zijn belangrijker, dus krijgt x₁ gewicht 2 en x₂ gewicht 1. Je hebt ook een drempel: je blijft thuis, tenzij de som groter is dan 1,5.</p>
      <p class="formule">2 · x₁ + 1 · x₂ − 1,5</p>
      <p>Gaan je vrienden en ben je niet vrij, dan is dat 2 + 0 − 1,5 = 0,5. Dat is positief, dus je gaat.</p>
      ${kader('Unit', '<p>Een unit j berekent haar output in twee stappen:</p><ol><li>de gewogen som van de inputs: a<sub>j</sub> = w<sub>j0</sub> + w<sub>j1</sub>x₁ + w<sub>j2</sub>x₂ + …</li><li>de output: z<sub>j</sub> = h(a<sub>j</sub>)</li></ol><p>w<sub>ji</sub> is het <b>gewicht</b> van input i naar unit j. h is de <b>activation function</b>. w<sub>j0</sub> heet de <b>bias</b>. Hij bepaalt hoe makkelijk de unit “aan” gaat.</p>')}
      <p>Vaak doet men alsof de bias ook bij een input hoort: x₀, die altijd 1 is. Dan schrijf je de som korter als a<sub>j</sub> = Σ<sub>i</sub> w<sub>ji</sub> x<sub>i</sub>, met i vanaf 0.</p>
      <h2>Een zachte drempel</h2>
      <p>Een harde drempel geeft enkel 0 of 1. Vaak neemt men de <b>logistic</b> function. Ze maakt van elke som een getal tussen 0 en 1:</p>
      <p class="formule">σ(a) = 1 / (1 + e<sup>−a</sup>)</p>
      <p>Bij a = 0 is σ(a) = 0,5. Is a heel groot, dan is σ(a) bijna 1. Is a heel negatief, dan is σ(a) bijna 0. Voor het feest is σ(0,5) = ${komma(sig12(.5), 2)}.</p>
      <h2>Een unit trekt een rechte grens</h2>
      <p>Bij twee inputs is elk voorbeeld een punt in een vlak. In het blauwe deel is de output groter dan 0,5, dus zegt de unit 1. In het oranje deel zegt ze 0. De grens ligt waar de som 0 is, en dat is altijd een <b>rechte</b>.</p>`);
    const d = demo(root, 'Zoek zelf de gewichten', '<p>In elk punt staat de gewenste output. AND wil enkel 1 als beide inputs 1 zijn. OR wil 1 als er minstens één 1 is. Zorg dat alle blauwe punten in het blauwe deel liggen, en alle oranje punten in het oranje deel.</p><div class="keuzes11" data-k></div><div data-u></div>');
    let doel = 'AND', r; const teken = v => { const y = HOEK12.map(p => +DOEL12[doel](...p)), f = (a, b) => v.w0 + v.w1 * a + v.w2 * b > 0, n = HOEK12.filter((p, i) => +f(...p) === y[i]).length; $('[data-u]', d).innerHTML = `${poort12(f, y)}<p style="margin-top:10px"><b>${n} van 4 juist.</b> ${n === 4 ? `Deze unit berekent ${doel}.` : 'Verschuif de grens met w₀ en draai ze met w₁ en w₂.'}</p>`; };
    r = regelaars(d, [['w0', 'w₀ (bias)', -2, 2, .25, .5], ['w1', 'w₁', -2, 2, .25, 1], ['w2', 'w₂', -2, 2, .25, -.5]], teken, 2);
    keuze($('[data-k]', d), 'Functie', [['AND', 'AND'], ['OR', 'OR']], 'AND', v => { doel = v; teken(r.v); });
    quiz(root, 'Even controleren', [
      { v: 'Een unit heeft w₀ = −1, w₁ = 2 en w₂ = −3. Wat is a voor x₁ = 2 en x₂ = 1?', juist: 0, uitleg: '−1 + 2 · 2 − 3 · 1 = 0. De logistic output is dan 0,5.', opties: [['0'], ['1', 'Je vergat de bias.'], ['7', 'Het gewicht van x₂ is negatief.']] },
      { v: 'Je verhoogt enkel de bias van een logistic unit. Wat gebeurt er met de output?', juist: 0, uitleg: 'De som a stijgt voor elk voorbeeld, en σ stijgt mee.', opties: [['Ze stijgt voor elke input'], ['Ze stijgt enkel als x₁ positief is', 'De bias hangt niet af van de inputs.'], ['Er verandert niets']] },
    ]);
  },
});

deel(12, 4, 'xor', 'Waarom één unit niet genoeg is', {
  lead: 'Een rechte kan niet alles scheiden. Een <b>hidden layer</b> lost dat op door de punten te verplaatsen.',
  bron: 'Russell &amp; Norvig §19.6.4 en §21.1.1 · Slides 12',
  bouw(root) {
    const stp = a => +(a > 0), Z = HOEK12.map(([a, b]) => [stp(a + b - .5), stp(a + b - 1.5)]), yX = HOEK12.map(p => +DOEL12.XOR(...p));
    tekst(root, `<h2>Precies één van de twee</h2>
      <p>De functie <b>XOR</b> geeft 1 als precies één van de twee inputs 1 is. De punten met 1 liggen dan schuin tegenover elkaar:</p>`);
    add(root, `<section class="vak">${poort12(null, yX, { aria: 'De vier punten van XOR' })}</section>`);
    tekst(root, `<p>Probeer één rechte te trekken met de twee blauwe punten aan één kant en de twee oranje punten aan de andere kant. Dat gaat niet. Men zegt dat de punten niet <b>linearly separable</b> zijn. Eén unit kan XOR dus niet berekenen. Dat was een van de grenzen die Minsky en Papert in 1969 aantoonden.</p>
      <h2>Los het op in twee stappen</h2>
      <p>XOR betekent: er is <b>minstens één</b> 1, maar <b>niet twee</b>. Beide delen kan een unit wel berekenen. We gebruiken hier een harde drempel: de output is 1 als de som groter is dan 0.</p>`);
    const tb = (n, i) => tabel(['x₁', 'x₂', 'z₁', 'z₂', 'ŷ'], HOEK12.map(([a, b], q) => [a, b, n > 0 ? Z[q][0] : '·', n > 1 ? Z[q][1] : '·', n > 3 ? `<b>${stp(Z[q][0] - Z[q][1] - .5)}</b>` : '·']), { cls: 'smal gelijk10' });
    const Pz = [[0, 0, '(0, 0)'], [1, 0, '(0, 1) en (1, 0)'], [1, 1, '(1, 1)']], yz = [0, 1, 0], op = { xl: 'z₁', yl: 'z₂', P: [[0, 0], [1, 0], [1, 1]], aria: 'De punten na de hidden layer' };
    const stop = stapblad(root, [
      { t: '<b>Hidden unit z₁ is OR.</b> Ze berekent x₁ + x₂ − 0,5. Enkel (0, 0) krijgt 0.', fig: poort12((a, b) => a + b > .5, Z.map(z => z[0])), rest: tb(1) },
      { t: '<b>Hidden unit z₂ is AND.</b> Ze berekent x₁ + x₂ − 1,5. Enkel (1, 1) krijgt 1.', fig: poort12((a, b) => a + b > 1.5, Z.map(z => z[1])), rest: tb(2) },
      { t: '<b>Teken de punten opnieuw</b>, met z₁ en z₂ op de assen. (0, 1) en (1, 0) vallen nu samen in het punt (1, 0).', fig: poort12(null, yz, op), rest: tb(3) },
      { t: '<b>De output unit</b> berekent z₁ − z₂ − 0,5. In het nieuwe vlak volstaat één rechte. ŷ (y met een hoedje) is de voorspelling.', soort: 'goed', fig: poort12((a, b) => a - b > .5, yz, op), rest: tb(4) }], { min: 96 });
    tekst(root, `<p>De hidden layer geeft de output unit een nieuwe voorstelling van de data. Daarin is het probleem wel eenvoudig. Dat is representation learning in het klein. Hier kozen we de gewichten zelf. Verder in de les leert het netwerk ze.</p>
      <h2>Waarom moet h niet-lineair zijn?</h2>
      <p>Stel dat je de activation function weglaat. Neem een eerste laag z = 3x + 1, gevolgd door een tweede laag ŷ = 2z + 4. Vul in:</p>
      <p class="formule">ŷ = 2(3x + 1) + 4 = 6x + 6</p>
      <p>Dat is opnieuw één lineaire functie. Je had de hidden layer dus kunnen weglaten. Dat geldt voor elk aantal lagen. Pas met een niet-lineaire h voegt een extra laag iets toe.</p>
      ${kader('Universal approximation', '<p>Een netwerk met één hidden layer met niet-lineaire units en een lineaire output kan elke continue functie zo goed benaderen als je wil. Het kan wel enorm veel units nodig hebben. En de stelling zegt niet dat je de juiste gewichten ook vindt.</p>')}`);
    check(root, 'Een netwerk heeft vijf hidden layers met lineaire units. Kan het XOR berekenen?', [['Ja, want het is diep', 'Lineaire lagen na elkaar vormen samen één lineaire functie.'], ['Nee', 'Alles samen is het één lineaire functie, dus de grens blijft een rechte.']], 1);
    return stop;
  },
});

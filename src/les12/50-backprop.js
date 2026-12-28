/* Les 12 · deel 12 tot 15: de gradient van één unit, backpropagation, matrices, computation graphs */
deel(12, 12, 'eenunit', 'De gradient van één unit', {
  lead: 'Elk gewicht verandert volgens de <b>fout</b> van de unit maal de <b>input</b> bij dat gewicht.',
  bron: 'Russell &amp; Norvig §19.6 · Slides 12 · Formularium 18',
  bouw(root) {
    const w = [1, 2], x = [1, 3], y = 5, yh = 7, e = .1, n = w.map((v, i) => v - e * (yh - y) * x[i]), nh = n[0] + n[1] * 3;
    tekst(root, `<h2>Een voorbeeld met getallen</h2>
      <p>Een linear unit heeft w₀ = 1 en w₁ = 2. De input is x₁ = 3, dus ŷ = 1 + 2 · 3 = <b>7</b>. Het juiste antwoord is y = 5. De unit zit er ŷ − y = 2 boven.</p>
      <p>Beide gewichten moeten kleiner worden. Maar w₁ werd vermenigvuldigd met 3, en w₀ met x₀ = 1. w₁ droeg dus drie keer meer bij aan de fout, en krijgt een drie keer grotere aanpassing. Met ε = 0,1:</p>
      <p class="formule">w₀ = 1 − 0,1 · 2 · 1 = ${g12(n[0])}<br>w₁ = 2 − 0,1 · 2 · 3 = ${g12(n[1])}</p>
      <p>De nieuwe voorspelling is ${g12(n[0])} + ${g12(n[1])} · 3 = <b>${g12(nh)}</b>. In dit voorbeeld is dat precies juist. Meestal zijn er meer stappen nodig.</p>
      ${kader('Delta rule', '<p class="formule">w<sub>i</sub> ← w<sub>i</sub> − ε · (ŷ − y) · x<sub>i</sub></p><p>Zo leert een linear unit met squared error uit één voorbeeld. Bij meer voorbeelden tel je (ŷ − y) · x<sub>i</sub> over die voorbeelden op.</p>')}
      <h2>Waar komt dat vandaan?</h2>
      <p>We zoeken ∂L/∂w<sub>i</sub>. Daarvoor gebruik je de <b>kettingregel</b>: hangt L af van ŷ, en ŷ van w, dan vermenigvuldig je de afgeleiden. We doen het voor een <b>logistic</b> unit met squared error. Daar zijn er drie schakels: het gewicht bepaalt a, a bepaalt ŷ, en ŷ bepaalt L.</p>`);
    const R = ['∂L/∂w<sub>i</sub> = ∂L/∂ŷ · ∂ŷ/∂a · ∂a/∂w<sub>i</sub>', '∂L/∂ŷ = ŷ − y', '∂ŷ/∂a = ŷ(1 − ŷ)', '∂a/∂w<sub>i</sub> = x<sub>i</sub>', '∂L/∂w<sub>i</sub> = (ŷ − y) · ŷ(1 − ŷ) · x<sub>i</sub>'], K = ['w<sub>i</sub>', 'a', 'ŷ', 'L'], nu = [[0, 1, 2, 3], [2, 3], [1, 2], [0, 1], [0, 1, 2, 3]];
    const stop = stapblad(root, [
      ['Schrijf de keten op. Bereken daarna elke schakel apart.'], ['<b>Van ŷ naar L.</b> L = ½(ŷ − y)². De 2 van het kwadraat valt weg tegen de ½.'], ['<b>Van a naar ŷ.</b> ŷ = σ(a), en de afgeleide van σ is σ(a)(1 − σ(a)).'], ['<b>Van w<sub>i</sub> naar a.</b> a = w₀x₀ + w₁x₁ + … Enkel de term met w<sub>i</sub> verandert.'], ['<b>Vermenigvuldig</b> de drie schakels.', 'goed'],
    ].map(([t, soort], i) => ({ t, soort, fig: `<div class="keten12">${K.map((k, j) => `${j ? '<i>→</i>' : ''}<span class="${nu[i].includes(j) ? 'nu' : ''}">${k}</span>`).join('')}</div>`, rest: `<div class="afleid">${R.slice(0, i + 1).map((r, j) => `<p class="som ${j === i ? 'nu' : ''}">${r}</p>`).join('')}</div>` })), { min: 80 });
    tekst(root, `<h2>Drie units vergeleken</h2>
      <p>De afgeleide van L naar de gewogen som a krijgt een eigen naam: δ (delta), het <b>error signal</b> van de unit. De gradient is dan altijd δ · x<sub>i</sub>. Enkel δ hangt af van de activation function en de loss:</p>`);
    add(root, `<section class="vak">${tabel(['Output unit', 'Loss', 'δ = ∂L/∂a'], [['linear', 'squared error', '<b>ŷ − y</b>'], ['logistic', 'squared error', '<b>(ŷ − y) · ŷ(1 − ŷ)</b>'], ['logistic', 'binary cross-entropy', '<b>ŷ − y</b>'], ['softmax', 'cross-entropy', '<b>ŷ<sub>k</sub> − y<sub>k</sub></b> voor elke output k']])}</section>`);
    tekst(root, `<h2>Waarom valt ŷ(1 − ŷ) weg bij cross-entropy?</h2>
      <p>Leid L = −[y ln ŷ + (1 − y) ln(1 − ŷ)] af naar ŷ, en zet alles op één noemer:</p>
      <p class="formule">∂L/∂ŷ = −y/ŷ + (1 − y)/(1 − ŷ) = (ŷ − y) / (ŷ(1 − ŷ))</p>
      <p>Vermenigvuldig dat met ∂ŷ/∂a = ŷ(1 − ŷ). De twee factoren vallen weg, en enkel ŷ − y blijft over. Dat maakt cross-entropy handig bij een logistic output.</p>`);
    quiz(root, 'Reken zelf', [
      { v: 'Een linear unit voorspelt ŷ = 2, maar y = 6. De input x₁ is −1 en ε = 0,5. Hoe verandert w₁?', juist: 1, uitleg: '−ε · (ŷ − y) · x₁ = −0,5 · (−4) · (−1) = −2. De input is negatief, dus een kleiner gewicht maakt de output groter.', opties: [['+2', 'Let op het teken van de input.'], ['−2'], ['−4', 'Je vergat de learning rate.']] },
      { v: 'Een logistic unit met squared error heeft ŷ = 0,5 en y = 1. Wat is δ?', juist: 0, uitleg: '(0,5 − 1) · 0,5 · 0,5 = −0,125.', opties: [['−0,125'], ['−0,5', 'Dat is δ bij cross-entropy.'], ['0,125', 'ŷ − y is negatief.']] },
      { v: 'Een input x₂ is 0. Wat gebeurt er met w₂ bij dit voorbeeld?', juist: 2, uitleg: 'De gradient is δ · 0 = 0. Het gewicht speelde geen rol in de voorspelling.', opties: [['Het wordt 0'], ['Het verandert het meest'], ['Het verandert niet']] },
    ]);
    return stop;
  },
});

deel(12, 13, 'backprop', 'Backpropagation met getallen', {
  lead: 'Stuur de fout <b>terug</b> door het netwerk. Zo weet elk gewicht hoeveel het moet veranderen.',
  bron: 'Russell &amp; Norvig §21.1.2 · Slides 12 · Formularium 18',
  bouw(root) {
    const { W, x, y } = SPAM12, r = terug12(W, x, [y]), [z1, z2] = r.z[1], yh = r.uit[0], [d1, d2] = r.d[1], dk = r.d[2][0], W2 = stap12(W, r.g, 1), n = vooruit12(W2, x).uit[0];
    tekst(root, `<h2>Wie is schuldig?</h2>
      <p>De mail uit deel 5 kreeg ${pct12(yh)} kans op spam, maar het is geen spam: y = 0. Voor de gewichten naar de output unit ken je de regel al uit deel 12. Maar wat moet een <b>hidden unit</b> doen? Niemand zegt welke waarde z₁ had moeten hebben.</p>
      <p>De oplossing: een hidden unit beïnvloedt de loss enkel via de units die haar output gebruiken. Haar schuld hangt dus af van de schuld van die units, en van het gewicht ertussen.</p>
      ${kader('Backpropagation voor één voorbeeld', '<ol><li><b>Forward pass.</b> Bereken alle a en z, van links naar rechts.</li><li><b>Output unit k.</b> Bij cross-entropy is δ<sub>k</sub> = ŷ<sub>k</sub> − y<sub>k</sub>.</li><li><b>Hidden unit j.</b> δ<sub>j</sub> = z<sub>j</sub>(1 − z<sub>j</sub>) · Σ<sub>k</sub> w<sub>kj</sub> δ<sub>k</sub>, met de som over de units k die z<sub>j</sub> als input krijgen.</li><li><b>Pas elk gewicht aan.</b> w<sub>ji</sub> ← w<sub>ji</sub> − ε · δ<sub>j</sub> · z<sub>i</sub>.</li></ol>')}
      <p>z<sub>j</sub>(1 − z<sub>j</sub>) is de helling van een logistic unit. Bij een andere activation function gebruik je h′(a<sub>j</sub>). z<sub>i</sub> is wat er het gewicht binnenkomt: een input x<sub>i</sub>, of de output van een vorige unit.</p>`);
    const t = { x1: 1, x2: 2, z1: g12(z1), z2: g12(z2), y: g12(yh) }, D = { y: `δ = ${g12(dk)}` }, E = { ...D, z1: `δ₁ = ${g12(d1)}` }, F = { ...E, z2: `δ₂ = ${g12(d2)}` }, s = (...l) => `<div class="som9">${l.map(q => `<p>${q}</p>`).join('')}</div>`, gt = (kop, l, g) => tabel(['Gewicht', 'δ · input', 'Gradient'], l.map(([a, b], i) => [a, b, `<b>${g12(g[i])}</b>`]), { cls: 'smal' });
    const stop = stapblad(root, [
      { t: '<b>Forward pass.</b> Dit zijn de waarden uit deel 5.', fig: net12({ t }), rest: s('y = 0', `ŷ = ${g12(yh)}`, `Loss = −ln(1 − ${g12(yh)}) = <b>${g12(ce12(yh, y))}</b>`) },
      { t: '<b>Output unit.</b> δ is positief, dus de gewogen som a was te groot.', fig: net12({ t, d: D, nu: ['y'] }), rest: s(`δ = ŷ − y = ${g12(yh)} − 0 = <b>${g12(dk)}</b>`) },
      { t: '<b>Gewichten naar de output.</b> Vermenigvuldig δ met wat er langs elk gewicht binnenkomt.', fig: net12({ t, d: D, lijn: ['z0y', 'z1y', 'z2y'] }), rest: gt('', [['z₀ → ŷ', `${g12(dk)} · 1`], ['z₁ → ŷ', `${g12(dk)} · ${g12(z1)}`], ['z₂ → ŷ', `${g12(dk)} · ${g12(z2)}`]], r.g[1][0]) },
      { t: '<b>Stuur δ terug naar z₁</b>, langs het gewicht 1. Vermenigvuldig met de helling van z₁.', fig: net12({ t, d: E, nu: ['z1'], lijn: ['z1y'] }), rest: s(`Helling: ${g12(z1)} · (1 − ${g12(z1)}) = ${g12(z1 * (1 - z1))}`, `δ₁ = ${g12(z1 * (1 - z1))} · 1 · ${g12(dk)} = <b>${g12(d1)}</b>`) },
      { t: '<b>Stuur δ terug naar z₂</b>, langs het gewicht −2. δ₂ is negatief: een grotere z₂ zou de fout verkleinen.', fig: net12({ t, d: F, nu: ['z2'], lijn: ['z2y'] }), rest: s(`Helling: ${g12(z2)} · (1 − ${g12(z2)}) = ${g12(z2 * (1 - z2))}`, `δ₂ = ${g12(z2 * (1 - z2))} · (−2) · ${g12(dk)} = <b>${g12(d2)}</b>`) },
      { t: '<b>Gewichten naar de hidden units.</b> Vermenigvuldig weer δ met de input.', fig: net12({ t, d: F, lijn: ['x0z1', 'x1z1', 'x2z1', 'x0z2', 'x1z2', 'x2z2'] }), rest: gt('', [1, 2].flatMap(j => [0, 1, 2].map(i => [`x${'₀₁₂'[i]} → z${'₀₁₂'[j]}`, `${g12(r.d[1][j - 1])} · ${[1, ...x][i]}`])), r.g[0].flat()) },
      { t: `<b>Pas alle gewichten tegelijk aan</b>, hier met ε = 1. De loss daalt van ${g12(ce12(yh, y))} naar ${g12(ce12(n, y))}.`, soort: 'goed', fig: net12({ W: W2, t: { x1: 1, x2: 2, ...Object.fromEntries(vooruit12(W2, x).z[1].map((v, i) => [`z${i + 1}`, g12(v)])), y: g12(n) } }), rest: s(`Bijvoorbeeld x₂ → z₂: 0,5 − 1 · (${g12(r.g[0][1][2])}) = <b>${g12(W2[0][1][2])}</b>`, `Nieuwe voorspelling: ŷ = <b>${g12(n)}</b>`, `De kans op spam zakt van ${pct12(yh)} naar ${pct12(n)}.`) }], { min: 96 });
    tekst(root, `<ul><li>Bereken eerst <b>alle</b> δ’s met de oude gewichten. Pas daarna de gewichten aan.</li><li>De gradient van een gewicht is altijd: δ van de unit waar het <b>toekomt</b>, maal de output van de unit waar het <b>vertrekt</b>.</li><li>Met één voorbeeld per keer is dit SGD met B = 1. Bij een mini-batch neem je het gemiddelde van de gradients.</li></ul>
      <p>Start met kleine, <b>willekeurige</b> gewichten. Zijn alle gewichten gelijk, dan berekenen alle hidden units hetzelfde en krijgen ze dezelfde δ. Ze blijven dan voor altijd gelijk.</p>`);
    quiz(root, 'Reken zelf', [
      { v: 'Een logistic hidden unit heeft output z = 0,5. Ze is verbonden met twee output units, met gewichten 2 en −1. Hun δ’s zijn 0,4 en 0,2. Wat is δ van de hidden unit?', juist: 1, uitleg: '0,5 · 0,5 · (2 · 0,4 − 1 · 0,2) = 0,25 · 0,6 = 0,15.', opties: [['0,6', 'Je vergat de helling z(1 − z).'], ['0,15'], ['0,25', 'Tel elk gewicht maal δ op: 0,8 − 0,2 = 0,6.']] },
      { v: 'Een gewicht gaat van unit i met output 0,8 naar unit j met δ = −0,5. ε = 0,1. Hoe verandert het gewicht?', juist: 0, uitleg: '−0,1 · (−0,5) · 0,8 = +0,04.', opties: [['+0,04'], ['−0,04', 'Min maal min is plus.'], ['−0,4']] },
    ]);
    return stop;
  },
});

deel(12, 14, 'waarom', 'Waarom backpropagation klopt', {
  lead: 'Backpropagation is de <b>kettingregel</b>, waarbij je niets twee keer berekent.',
  bron: 'Russell &amp; Norvig §21.1.2 · Slides 12',
  bouw(root) {
    const { W, x, y } = SPAM12, r = terug12(W, x, [y]), h = .001, V = structuredClone(W); V[0][1][2] += h; const l0 = ce12(r.uit[0], y), l1 = ce12(vooruit12(V, x).uit[0], y);
    tekst(root, `<h2>Eén gewicht</h2>
      <p>Neem het gewicht w<sub>ji</sub> van unit i naar unit j. Het verandert de loss enkel via de gewogen som a<sub>j</sub>. Dus:</p>
      <p class="formule">∂L/∂w<sub>ji</sub> = ∂L/∂a<sub>j</sub> · ∂a<sub>j</sub>/∂w<sub>ji</sub> = δ<sub>j</sub> · z<sub>i</sub></p>
      <p>De eerste factor noemen we δ<sub>j</sub>. De tweede is z<sub>i</sub>, omdat a<sub>j</sub> een som is waarin w<sub>ji</sub> enkel bij z<sub>i</sub> staat. We moeten dus alleen nog δ<sub>j</sub> kennen.</p>
      <h2>De δ van een hidden unit</h2>
      <p>Verander a<sub>j</sub> een beetje. Dan verandert z<sub>j</sub>, en daardoor de a<sub>k</sub> van <b>elke</b> unit k die z<sub>j</sub> gebruikt. Tel de invloed langs al die wegen op:</p>
      <p class="formule">δ<sub>j</sub> = Σ<sub>k</sub> ∂L/∂a<sub>k</sub> · ∂a<sub>k</sub>/∂z<sub>j</sub> · ∂z<sub>j</sub>/∂a<sub>j</sub></p>`);
    add(root, `<section class="vak">${tabel(['Schakel', 'Is gelijk aan', 'Waarom?'], [['∂L/∂a<sub>k</sub>', '<b>δ<sub>k</sub></b>', 'zo is δ gedefinieerd'], ['∂a<sub>k</sub>/∂z<sub>j</sub>', '<b>w<sub>kj</sub></b>', 'z<sub>j</sub> wordt in a<sub>k</sub> met w<sub>kj</sub> vermenigvuldigd'], ['∂z<sub>j</sub>/∂a<sub>j</sub>', '<b>h′(a<sub>j</sub>)</b>', 'z<sub>j</sub> = h(a<sub>j</sub>)']])}</section>`);
    tekst(root, `<p>De laatste schakel is voor elke k dezelfde, en mag dus voor de som:</p>
      <p class="formule">δ<sub>j</sub> = h′(a<sub>j</sub>) · Σ<sub>k</sub> w<sub>kj</sub> δ<sub>k</sub></p>
      <p>Voor δ<sub>j</sub> heb je de δ’s van de volgende laag nodig. Daarom begin je bij de output en werk je terug. De naam zegt het: <i>back-propagation</i>.</p>
      <h2>Controleer het met een kleine duw</h2>
      <p>Je kan een gradient ook meten. Verhoog één gewicht met 0,001 en kijk hoeveel de loss verandert. Voor het gewicht x₂ → z₂ uit deel 13:</p>`);
    add(root, `<section class="vak">${tabel(null, [['Loss vooraf', g12(l0, 6)], ['Loss met het gewicht 0,001 hoger', g12(l1, 6)], ['Verschil gedeeld door 0,001', `<b>${g12((l1 - l0) / h)}</b>`], ['Backpropagation', `<b>${g12(r.g[0][1][2])}</b>`]])}</section>`);
    tekst(root, `<p>De twee komen overeen. Waarom meet je dan niet gewoon alles zo? Je hebt voor elk gewicht een aparte forward pass nodig. Bij een miljoen gewichten zijn dat er een miljoen, voor één stap. Backpropagation geeft alle gradients met <b>één</b> forward en <b>één</b> backward pass, omdat het de δ’s hergebruikt.</p>
      <h2>Met matrices</h2>
      <p>Net als de forward pass kan je een hele laag tegelijk berekenen. De biases van laag l staan hier apart in een vector b<sup>(l)</sup>.</p>`);
    add(root, `<section class="vak">${tabel(['Stap', 'Formule'], [['Forward', 'a<sup>(l)</sup> = W<sup>(l)</sup> z<sup>(l−1)</sup> + b<sup>(l)</sup><br>z<sup>(l)</sup> = h(a<sup>(l)</sup>)'], ['δ van de output', 'δ<sup>(out)</sup> = ŷ − y'], ['δ van een hidden layer', 'δ<sup>(l)</sup> = (W<sup>(l+1)</sup>)<sup>T</sup> δ<sup>(l+1)</sup> ⊙ h′(a<sup>(l)</sup>)'], ['Gradients', '∂L/∂W<sup>(l)</sup> = δ<sup>(l)</sup> (z<sup>(l−1)</sup>)<sup>T</sup><br>∂L/∂b<sup>(l)</sup> = δ<sup>(l)</sup>']])}<p class="zacht" style="margin-top:10px">T betekent: verwissel rijen en kolommen. ⊙ betekent: vermenigvuldig getal per getal, zoals (1, 2) ⊙ (3, 4) = (3, 8). De δ van de output geldt voor cross-entropy met logistic of softmax.</p></section>`);
    check(root, 'Waarom werkt backpropagation van de output naar de input, en niet omgekeerd?', [['Omdat de inputs onbekend zijn', 'De inputs ken je wel.'], ['Omdat δ van een unit afhangt van de δ’s in de volgende laag', 'Enkel bij de output ken je de fout rechtstreeks.'], ['Omdat de laatste laag de meeste gewichten heeft']], 1);
  },
});

/* Computation graph van L = (w·x + b − y)²: knopen [x, y, tekst], pijlen tussen knopen */
const GR12 = { w: 2, x: 3, b: -1, y: 4 }; { const G = GR12; G.u = G.w * G.x; G.a = G.u + G.b; G.e = G.a - G.y; G.L = G.e ** 2; G.dL = 1; G.de = 2 * G.e; G.da = G.de; G.dy = -G.de; G.du = G.da; G.db = G.da; G.dw = G.du * G.x; G.dx = G.du * G.w; }
const GP12 = { w: [24, 44, 'w'], x: [24, 144, 'x'], maal: [96, 94, '×'], b: [178, 184, 'b'], plus: [178, 94, '+'], y: [260, 184, 'y'], min: [260, 94, '−'], kw: [342, 94, '( )²'], L: [410, 94, 'L'] };
/* [van, naar, waarde, afgeleide, x en y van de tekst, plaats van de afgeleide] */
const GL12 = [['w', 'maal', 'w'], ['x', 'maal', 'x'], ['maal', 'plus', 'u'], ['b', 'plus', 'b'], ['plus', 'min', 'a'], ['y', 'min', 'y'], ['min', 'kw', 'e'], ['kw', 'L', 'L']];
function graaf12(v, dv, nu = []) {
  const plek = { w: [24, 13, 76], x: [24, 176, 195], u: [137, 76, 114], b: [178, 216, 235], a: [219, 76, 114], y: [260, 216, 235], e: [301, 76, 114], L: [410, 62, 126] };
  return `<div class="schuif"><svg class="beeld graaf12" style="max-width:600px;--min:290px" viewBox="0 0 434 248" role="img" aria-label="Computation graph van de loss">${GL12.map(([a, b, k]) => `<path class="tak11 ${nu.includes(k) ? 'nu' : ''}" d="M${GP12[a].slice(0, 2)}L${GP12[b].slice(0, 2)}"/>`).join('')}${Object.entries(GP12).map(([k, [x, y, t]]) => `<g class="punt ${k.length > 1 ? 'vast12' : ''}" transform="translate(${x},${y})">${k.length > 1 ? '<rect x="-17" y="-17" width="34" height="34" rx="4"/>' : '<circle r="18"/>'}<text>${t}</text></g>`).join('')}${GL12.map(([, , k]) => { const [x, y1, y2] = plek[k]; return `${v.includes(k) ? `<text class="waarde12" x="${x}" y="${y1}">${'ua e'.includes(k) ? `${k} = ` : ''}${g12(GR12[k])}</text>` : ''}${dv.includes(k) ? `<text class="delta12" x="${x}" y="${y2}">${g12(GR12['d' + k])}</text>` : ''}`; }).join('')}</svg></div>`;
}
deel(12, 15, 'graaf', 'Computation graphs', {
  lead: 'Software zoals PyTorch leidt <b>zelf</b> af. Ze schrijft de berekening als een graaf en loopt die achteruit.',
  bron: 'Russell &amp; Norvig §21.2 en §21.4.1 · Slides 12',
  bouw(root) {
    const G = GR12, alles = ['w', 'x', 'b', 'y'], som = (...l) => `<div class="som9">${l.map(q => `<p>${q}</p>`).join('')}</div>`;
    tekst(root, `<h2>Splits de berekening in kleine stukken</h2>
      <p>Neem één linear unit met loss L = (w · x + b − y)². We laten de ½ hier weg. De waarden zijn w = ${G.w}, x = ${G.x}, b = ${g12(G.b)} en y = ${G.y}. Een <b>computation graph</b> heeft een knoop voor elke eenvoudige bewerking. We noemen de tussenresultaten u, a en e.</p>
      <p>De rode getallen zijn afgeleiden: hoe verandert L als die waarde een beetje verandert? De andere getallen zijn de waarden zelf.</p>`);
    const stop = stapblad(root, [
      { t: '<b>Forward pass.</b> Bereken van links naar rechts en bewaar elk tussenresultaat.', fig: graaf12([...alles, 'u', 'a', 'e', 'L'], [], ['u', 'a', 'e', 'L']), rest: som(`u = w · x = ${G.w} · ${G.x} = <b>${G.u}</b>`, `a = u + b = ${G.u} − 1 = <b>${G.a}</b>`, `e = a − y = ${G.a} − ${G.y} = <b>${G.e}</b>`, `L = e² = <b>${G.L}</b>`) },
      { t: '<b>Begin rechts.</b> De afgeleide van L naar zichzelf is 1.', fig: graaf12([...alles, 'u', 'a', 'e', 'L'], ['L'], ['L']), rest: som('∂L/∂L = <b>1</b>') },
      { t: '<b>Kwadraat.</b> De afgeleide van e² is 2e.', fig: graaf12([...alles, 'u', 'a', 'e', 'L'], ['L', 'e'], ['e']), rest: som(`∂L/∂e = 1 · 2e = 1 · 2 · ${G.e} = <b>${G.de}</b>`) },
      { t: '<b>Aftrekking.</b> Naar a is de afgeleide 1, naar y is ze −1.', fig: graaf12([...alles, 'u', 'a', 'e', 'L'], ['L', 'e', 'a', 'y'], ['a', 'y']), rest: som(`∂L/∂a = ${G.de} · 1 = <b>${G.da}</b>`, `∂L/∂y = ${G.de} · (−1) = <b>${g12(G.dy)}</b>`) },
      { t: '<b>Optelling.</b> Een som geeft de afgeleide onveranderd door aan beide kanten.', fig: graaf12([...alles, 'u', 'a', 'e', 'L'], ['L', 'e', 'a', 'y', 'u', 'b'], ['u', 'b']), rest: som(`∂L/∂u = ${G.da} · 1 = <b>${G.du}</b>`, `∂L/∂b = ${G.da} · 1 = <b>${G.db}</b>`) },
      { t: '<b>Vermenigvuldiging.</b> De afgeleide naar de ene factor is de andere factor.', soort: 'goed', fig: graaf12([...alles, 'u', 'a', 'e', 'L'], ['L', 'e', 'a', 'y', 'u', 'b', 'w', 'x'], ['w', 'x']), rest: som(`∂L/∂w = ${G.du} · x = ${G.du} · ${G.x} = <b>${G.dw}</b>`, `∂L/∂x = ${G.du} · w = ${G.du} · ${G.w} = <b>${G.dx}</b>`) }], { min: 80, breed: 'breed' });
    tekst(root, `<p>Elke knoop doet hetzelfde: neem de afgeleide die van rechts komt, en vermenigvuldig met je eigen <b>lokale</b> afgeleide. De knoop hoeft niets te weten over de rest van het netwerk.</p>
      ${kader('Reverse-mode automatic differentiation', '<p>Zo heet deze methode. Na één forward en één backward pass ken je de afgeleide naar <b>elke</b> parameter. Backpropagation is deze methode, toegepast op een neural network.</p>')}
      <p>Vertrekken er uit een knoop meerdere pijlen, dan tel je de afgeleiden op die langs die pijlen terugkomen. Dat is de som over k in de formule voor δ<sub>j</sub>.</p>
      <p>In de praktijk schrijf je dus enkel het netwerk en de loss op. De software maakt de graaf en berekent de gradients.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Een knoop berekent p = q · r, met q = 4 en r = −2. Van rechts komt ∂L/∂p = 3. Wat is ∂L/∂q?', juist: 0, uitleg: '3 · r = 3 · (−2) = −6.', opties: [['−6'], ['12', 'Dat is ∂L/∂r = 3 · q.'], ['3', 'Dat klopt enkel bij een optelling.']] },
      { v: 'Welke van deze afgeleiden gebruik je om te leren?', juist: 1, uitleg: 'w en b zijn de parameters. x en y zijn de data, en die liggen vast.', opties: [['∂L/∂x en ∂L/∂y'], ['∂L/∂w en ∂L/∂b'], ['Alle vier']] },
    ]);
    return stop;
  },
});

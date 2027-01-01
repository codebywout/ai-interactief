/* Examenvragen over machine learning, neural networks, language models en ethiek */
thema(10, 'ml', 'Machine learning', 'Je kiest een attribute voor een decision tree en je legt uit wat overfitting is. Herhaal eerst <a href="#les11-begrip">les 11</a>.', () => {
  const H = (p, n) => [p, n].reduce((s, x) => x ? s - x / (p + n) * Math.log2(x / (p + n)) : s, 0), R = l => l.reduce((s, [p, n]) => s + (p + n) / 8 * H(p, n), 0), X = [[2, 0], [2, 2], [0, 2]], Y = [[3, 1], [1, 3]], gx = 1 - R(X), gy = 1 - R(Y);
  return [
    { id: 'ml1', titel: 'Information gain', html: `<p>Je hebt acht voorbeelden: vier positieve en vier negatieve. De attributes X en Y verdelen ze zo:</p>${tabel(['Attribute', 'Waarde', 'Positief', 'Negatief'], [['X', 'a', 2, 0], ['X', 'b', 2, 2], ['X', 'c', 0, 2], ['Y', 'ja', 3, 1], ['Y', 'nee', 1, 3]], { cls: 'smal' })}<p>Neem log<sub>2</sub> 3 ≈ 1,585.</p>`, delen: [
      vul('Wat is de entropy van alle voorbeelden samen?', [['Bits', 1, '1']], 1, 'De helft is positief, dus I(½, ½) = 1.'),
      vul('Wat is de information gain van X en van Y?', [['Gain(X)', gx, komma(gx)], ['Gain(Y)', gy, komma(gy)]], 3, `X: enkel de groep b is niet zuiver, dus R = 4/8 · 1 = 0,5 en de gain is 0,5. Y: beide groepen hebben entropy I(¾, ¼) = 2 − ¾ log<sub>2</sub> 3 ≈ ${komma(H(3, 1))}, dus de gain is ${komma(gy)}.`),
      { t: 'kies', v: 'Welk attribute komt bovenaan in de boom?', opties: ['X', 'Y'], juist: 0, p: 1, uitleg: 'Je kiest het attribute met de grootste gain.' }] },
    { id: 'ml2', titel: 'Grootte van een decision tree', html: '<p>Een decision tree gebruikt drie boolean attributes. Elke inwendige knoop test één attribute, en op een pad test je elk attribute hoogstens één keer.</p>', delen: [
      vul('Hoeveel knopen heeft zo’n boom hoogstens, met de bladeren erbij?', [['Aantal', 15, '15']], 1, 'De boom heeft vier lagen: 1 + 2 + 4 + 8 = 15 = 2<sup>4</sup> − 1.'),
      vul('Je leert de boom uit vijf voorbeelden, en elk blad bevat minstens één voorbeeld. Hoeveel knopen zijn er nu hoogstens?', [['Aantal', 9, '9']], 2, 'Er zijn hoogstens vijf bladeren. Een boom waarin elke inwendige knoop twee kinderen heeft, heeft één inwendige knoop minder dan bladeren. Dat geeft 5 + 4 = 9.')] },
    { id: 'ml3', titel: 'Overfitting', delen: [
      open('Leg in hoogstens vijf zinnen uit wat overfitting is en hoe je het herkent. Teken er een grafiek bij.', 2, () => overfitOpl()),
      wa('Elke extra splitsing in een decision tree verlaagt de fout op de training set.', false, 'Ze kan ook gelijk blijven, bijvoorbeeld als beide nieuwe bladeren dezelfde klasse voorspellen. Stijgen doet ze niet.'),
      wa('Je mag de test set gebruiken om te kiezen hoe diep je boom wordt.', false, 'Dan past je keuze zich aan de test set aan, en meet je de fout op nieuwe data niet meer eerlijk. Gebruik daarvoor een validation set of cross-validation.'),
      wa('k-nearest neighbors met k = 1 heeft op de training set geen fouten, als er geen twee gelijke voorbeelden met een andere klasse zijn.', true, 'Elk voorbeeld is zijn eigen dichtste buur. Dat zegt niets over nieuwe voorbeelden.')] },
  ];
});
function overfitOpl() {
  const x = Array.from({ length: 41 }, (_, i) => i / 4);
  return `<p>Bij overfitting leert een model ook het toeval en de ruis in de training set. Het doet het dan goed op die voorbeelden, maar slecht op nieuwe. Je herkent het aan een fout die op de training set blijft dalen, terwijl ze op de validation set weer stijgt. Het risico is groter bij een ingewikkeld model en weinig data. Je gaat het tegen met een eenvoudiger model, pruning, regularization of meer data.</p>${lijnSvg([['', x.map(v => [v, .75 * Math.exp(-v / 3) + .03])], ['twee-', x.map(v => [v, .75 * Math.exp(-v / 2.4) + .15 + .006 * v * v])]], { x: [0, 10], y: [0, 1], xl: 'complexiteit van het model', yl: 'fout', h: 200, aria: 'De fout op de training set daalt, de fout op de validation set daalt eerst en stijgt dan', extra: (X, Y) => `<text class="as" x="${X(9)}" y="${Y(.14)}">training</text><text class="as" x="${X(8.6)}" y="${Y(.75)}">validation</text>` })}`;
}
thema(11, 'neural', 'Neural networks', 'Je rekent een klein netwerk door, vooruit en achteruit. Herhaal eerst <a href="#les12-begrip">les 12</a>.', () => [
  { id: 'nn1', titel: 'Vooruit en achteruit', html: `<p>Een netwerk heeft twee inputs, twee hidden units met ReLU en één lineaire output unit:</p><ul><li>z<sub>1</sub> = ReLU(1 · x<sub>1</sub> − 1 · x<sub>2</sub>)</li><li>z<sub>2</sub> = ReLU(−1 · x<sub>1</sub> + 1 · x<sub>2</sub>)</li><li>ŷ = 3 · z<sub>1</sub> + 2 · z<sub>2</sub> + 1</li></ul><p>De input is x<sub>1</sub> = 2 en x<sub>2</sub> = 1, en de juiste output is y = 2. De loss is L = ½ (ŷ − y)².</p>`, delen: [
    vul('Bereken z<sub>1</sub>, z<sub>2</sub> en ŷ.', [['z<sub>1</sub>', 1], ['z<sub>2</sub>', 0, '0'], ['ŷ', 4]], 2, 'z<sub>1</sub> = ReLU(1) = 1, z<sub>2</sub> = ReLU(−1) = 0 en ŷ = 3 · 1 + 2 · 0 + 1 = 4.'),
    vul('Wat is de afgeleide van L naar het gewicht 3 van z<sub>1</sub> naar ŷ?', [['Afgeleide', 2]], 1, '(ŷ − y) · z<sub>1</sub> = 2 · 1 = 2.'),
    vul('Wat is de afgeleide van L naar het gewicht 1 van x<sub>1</sub> naar z<sub>1</sub>?', [['Afgeleide', 12]], 2, '(ŷ − y) · 3 · ReLU′(1) · x<sub>1</sub> = 2 · 3 · 1 · 2 = 12.'),
    vul('Je doet één stap gradient descent met learning rate 0,1. Wat wordt het gewicht 3?', [['Gewicht', 2.8, '2,8']], 1, '3 − 0,1 · 2 = 2,8.'),
    wa('Bij deze input veranderen de gewichten van x<sub>1</sub> en x<sub>2</sub> naar z<sub>2</sub> niet.', true, 'De input van die ReLU is negatief, dus haar afgeleide is 0.')] },
  { id: 'nn2', titel: 'Eén logistic unit', html: '<p>Een unit berekent a = Σ<sub>i</sub> w<sub>i</sub> x<sub>i</sub> en ŷ = σ(a). De loss is L = −(y ln ŷ + (1 − y) ln(1 − ŷ)).</p>', delen: [
    open('Toon aan dat ∂L/∂w<sub>i</sub> = (ŷ − y) x<sub>i</sub>. Gebruik dat σ′(a) = σ(a)(1 − σ(a)).', 3, `Gebruik de kettingregel: ∂L/∂w<sub>i</sub> = ∂L/∂ŷ · ∂ŷ/∂a · ∂a/∂w<sub>i</sub>.<br>∂L/∂ŷ = −y/ŷ + (1 − y)/(1 − ŷ) = (ŷ − y) / (ŷ(1 − ŷ)).<br>∂ŷ/∂a = ŷ(1 − ŷ) en ∂a/∂w<sub>i</sub> = x<sub>i</sub>.<br>In het product valt ŷ(1 − ŷ) weg, en (ŷ − y) x<sub>i</sub> blijft over.`)] },
  { id: 'nn3', titel: 'Uitspraken over neural networks', delen: [
    vul('Een fully connected netwerk heeft 4 inputs, één hidden layer met 5 units en 3 output units. Elke unit heeft ook een bias. Hoeveel parameters zijn er?', [['Aantal', 43, '43']], 2, '(4 + 1) · 5 + (5 + 1) · 3 = 25 + 18 = 43.'),
    wa('Een netwerk met tien lagen en enkel lineaire activation functions kan meer functies voorstellen dan één lineaire laag met even veel inputs en outputs.', false, 'Een lineaire functie van een lineaire functie is opnieuw lineair. Alle lagen samen zijn dus één lineaire laag.'),
    wa('De outputs van een softmax-laag tellen altijd op tot 1.', true, 'De softmax deelt elke e-macht door de som van alle e-machten.'),
    wa('Vanishing gradients ontstaan vooral bij ReLU, en minder bij de logistic function.', false, 'Net omgekeerd. De afgeleide van de logistic function is hoogstens ¼, dus een product over veel lagen wordt heel klein. Bij ReLU is de afgeleide 1 als de input positief is.')] },
]);
thema(12, 'taal', 'Language models', 'Je rekent met een bigram model en met perplexity. Herhaal eerst <a href="#les13-begrip">les 13</a>.', () => [
  lmvraag('lm1', ['wij gaan naar huis', 'wij gaan naar school', 'wij lopen naar school', 'zij gaan naar school'], ['wij', 'lopen']),
  { id: 'lm2', titel: 'Uitspraken over language models', delen: [
    wa('Een lagere perplexity betekent dat het model de tekst beter voorspelt.', true, 'Perplexity is 1 gedeeld door het meetkundig gemiddelde van de kansen per token. Een hoge kans geeft dus een lage perplexity.'),
    wa('Een model dat elk van 50 tokens altijd kans 1/50 geeft, heeft perplexity 50.', true, 'P(X) = (1/50)<sup>N</sup>, en P(X)<sup>−1/N</sup> = 50.'),
    wa('Met een hoge temperature kiest het model vaker het waarschijnlijkste token.', false, 'Een hoge temperature maakt de kansen gelijkmatiger. Bij een temperature dicht bij 0 kies je bijna altijd het waarschijnlijkste token.'),
    wa('Laplace smoothing verandert enkel de kansen van bigrams die niet in de data voorkomen.', false, 'De kansen moeten samen 1 blijven. De bigrams die je vaak zag, krijgen dus een kleinere kans.'),
    vul('Wat is de cosine similarity van de vectoren (3, 4) en (4, 3)?', [['Waarde', 24 / 25]], 1, 'Het inproduct is 12 + 12 = 24. Beide vectoren hebben lengte 5. Dat geeft 24/25 = 0,96.')] },
]);
thema(13, 'ethiek', 'Ethiek en maatschappij', 'Je legt begrippen kort uit in je eigen woorden. Herhaal eerst <a href="#les14-begrip">les 14</a>.', () => [
  { id: 'eth1', titel: 'De hype cycle', delen: [
    open('Teken de hype cycle van Gartner, benoem de vijf fasen en leg ze uit in hoogstens vijf zinnen.', 2, () => `<p>Zet de tijd op de horizontale as en de verwachtingen op de verticale as.</p>${hypeSvg()}<ol><li><b>Technology trigger</b>: een doorbraak trekt aandacht.</li><li><b>Peak of inflated expectations</b>: men verwacht meer dan de techniek kan.</li><li><b>Trough of disillusionment</b>: de resultaten vallen tegen en de interesse zakt weg.</li><li><b>Slope of enlightenment</b>: men begrijpt beter waar de techniek wel nuttig is.</li><li><b>Plateau of productivity</b>: de techniek wordt gewoon gebruikt, op een lager niveau dan de piek.</li></ol>`)] },
  { id: 'eth2', titel: 'Fairness', html: '<p>Een model kiest wie een gesprek krijgt. Van de bekwame kandidaten in groep A nodigt het 30 van de 40 uit, en in groep B 15 van de 20. Niemand anders krijgt een gesprek. Elke groep telt 100 kandidaten.</p>', delen: [
    wa('Het model haalt equal opportunity.', true, '30/40 = 15/20 = 75%. Van de bekwame kandidaten krijgt in elke groep een even groot deel een gesprek.'),
    wa('Het model haalt demographic parity.', false, 'In groep A krijgt 30% van alle kandidaten een gesprek, in groep B 15%.'),
    open('Je verwijdert de groep uit de data en traint het model opnieuw. Is het dan zeker eerlijk? Leg uit in hoogstens drie zinnen.', 2, 'Nee. Andere kenmerken, zoals de postcode, kunnen sterk samenhangen met de groep, en het model kan de groep daar onrechtstreeks uit afleiden. Zonder het kenmerk kan je bovendien moeilijker nagaan of het model een groep benadeelt.')] },
]);
function hypeSvg() {
  const p = Array.from({ length: 61 }, (_, i) => { const x = i / 6; return [x, .9 * Math.exp(-((x - 2.4) ** 2) / .9) + .52 / (1 + Math.exp(-(x - 6.3) * 1.5)) + .03]; });
  return lijnSvg([['', p]], { x: [0, 10], y: [0, 1.1], h: 220, xl: 'tijd', yl: 'verwachtingen', aria: 'Hype cycle: doorbraak, piek, dal, helling en plateau', extra: (X, Y) => [[.55, .2, '1'], [2.4, 1.02, '2'], [4.5, .2, '3'], [6, .44, '4'], [8.8, .66, '5']].map(([x, y, t]) => `<text class="as" x="${X(x)}" y="${Y(y)}" style="font-weight:600">${t}</text>`).join('') });
}

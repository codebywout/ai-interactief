/* Les 12 · deel 18: begrip toetsen */
deel(12, 18, 'begrip', 'Begrip toetsen', {
  lead: 'Een neural network is een functie met veel gewichten. Leren is die gewichten <b>stap voor stap</b> verbeteren.',
  bron: 'Les 12 herhaald',
  bouw(root) {
    add(root, `<section class="vak"><h2>De formules</h2>${tabel(['Begrip', 'Formule'], [['<b>Unit</b>', 'a<sub>j</sub> = Σ<sub>i</sub> w<sub>ji</sub> z<sub>i</sub> en z<sub>j</sub> = h(a<sub>j</sub>)'], ['<b>Logistic</b>', 'σ(a) = 1 / (1 + e<sup>−a</sup>)<br>σ′(a) = σ(a)(1 − σ(a))'], ['<b>Softmax</b>', 'ŷ<sub>k</sub> = e<sup>a<sub>k</sub></sup> / Σ<sub>k′</sub> e<sup>a<sub>k′</sub></sup>'], ['<b>Squared error</b>', '½ (ŷ − y)²'], ['<b>Cross-entropy</b>', '−Σ<sub>k</sub> y<sub>k</sub> ln ŷ<sub>k</sub>'], ['<b>Hidden unit</b>', 'δ<sub>j</sub> = h′(a<sub>j</sub>) Σ<sub>k</sub> w<sub>kj</sub> δ<sub>k</sub>'], ['<b>Gradient descent</b> *', 'w ← w − ε ∇L(w)'], ['<b>Output unit</b> *', 'δ<sub>k</sub> = ŷ<sub>k</sub> − y<sub>k</sub> (cross-entropy)<br>δ<sub>k</sub> = (ŷ<sub>k</sub> − y<sub>k</sub>) ŷ<sub>k</sub>(1 − ŷ<sub>k</sub>) (squared error, logistic)'], ['<b>Aanpassing</b> *', 'w<sub>ji</sub> ← w<sub>ji</sub> − ε δ<sub>j</sub> z<sub>i</sub>']])}<p class="zacht" style="margin-top:10px">De formules met een * staan <b>niet</b> in het formularium.</p></section>`);
    const wo = [['Waar'], ['Onwaar']];
    quiz(root, 'Waar of onwaar?', [
      { v: 'Eén logistic unit kan XOR berekenen als je de juiste gewichten vindt.', juist: 1, uitleg: 'De grens van één unit is altijd een rechte.', opties: wo },
      { v: 'Meer lineaire lagen maken een netwerk krachtiger.', juist: 1, uitleg: 'Samen vormen ze één lineaire functie.', opties: wo },
      { v: 'De outputs van een softmax zijn altijd positief en tellen op tot 1.', juist: 0, uitleg: 'Daarom kan je ze lezen als kansen.', opties: wo },
      { v: 'Gradient descent vindt altijd het globale minimum van de loss.', juist: 1, uitleg: 'Het kan eindigen in een lokaal minimum. Dat hangt af van de startgewichten.', opties: wo },
      { v: 'Bij SGD bereken je voor elke stap de gradient over de hele training set.', juist: 1, uitleg: 'Je gebruikt een mini-batch.', opties: wo },
      { v: 'Backpropagation berekent de gradient. Gradient descent gebruikt die gradient om de gewichten aan te passen.', juist: 0, uitleg: 'Het zijn twee verschillende stappen.', opties: wo },
    ]);
   
    quiz(root, 'Reken zelf', [
      { v: 'Een ReLU unit heeft bias −1 en gewichten 2 en 1. De inputs zijn 1 en −3. Wat is haar output?', juist: 0, uitleg: 'a = −1 + 2 · 1 + 1 · (−3) = −2, en max(0, −2) = 0.', opties: [['0'], ['−2', 'Dat is de gewogen som a.'], ['2']] },
      { v: 'Een logistic output unit met binary cross-entropy geeft ŷ = 0,9 en y = 1. Haar input z₁ is 0,5 en ε = 1. Hoe verandert het gewicht van z₁?', juist: 1, uitleg: 'δ = 0,9 − 1 = −0,1. De verandering is −1 · (−0,1) · 0,5 = +0,05.', opties: [['−0,05', 'δ is negatief, dus het gewicht stijgt.'], ['+0,05'], ['+0,0045', 'Dat is het antwoord bij squared error.']] },
      { v: 'Een hidden unit met ReLU heeft a = −0,7. De δ’s in de volgende laag zijn 3 en −1. Wat is haar δ?', juist: 2, uitleg: 'h′(a) = 0 voor a < 0. Bij dit voorbeeld veranderen haar gewichten dus niet.', opties: [['2', 'Vermenigvuldig ook met de gewichten en met h′(a).'], ['−1,4'], ['0']] },
    ]);
    vragen(root, 'Leg uit in eigen woorden', [
      ['Wat is het verschil met de decision trees uit les 11?', 'Bij een decision tree kiest een mens de attributes, en kan je de regels lezen. Een neural network leert zijn eigen features uit ruwe data, maar je kan moeilijk uitleggen waarom het iets beslist.'],
      ['Waarom gebruik je een niet-lineaire activation function?', 'Lineaire lagen na elkaar vormen samen opnieuw één lineaire functie. Dan voegen hidden layers niets toe, en blijft de grens tussen twee klassen een rechte.'],
      ['Waarom gebruik je mini-batches?', 'De gradient over alle voorbeelden is precies, maar duur. Een klein willekeurig groepje geeft al een goede schatting. Je kan dan veel meer stappen zetten met hetzelfde rekenwerk.'],
      ['Wat gebeurt er in de backward pass?', 'Je berekent eerst δ voor de output units, uit het verschil tussen voorspelling en juist antwoord. Daarna bereken je laag per laag de δ van de vorige units: de δ’s van de volgende laag, gewogen met de gewichten ertussen, maal de helling van de activation function.'],
      ['Leid de gradient af voor een logistic unit met squared error.', 'Gebruik de kettingregel: ∂L/∂w<sub>i</sub> = ∂L/∂ŷ · ∂ŷ/∂a · ∂a/∂w<sub>i</sub>. Dat is (ŷ − y) · ŷ(1 − ŷ) · x<sub>i</sub>. De stappen staan in <a href="#les12-eenunit">deel 12</a>.'],
      ['Waarom start je met willekeurige gewichten?', 'Als alle hidden units dezelfde gewichten hebben, berekenen ze hetzelfde en krijgen ze dezelfde aanpassing. Ze blijven dan gelijk, en je hebt eigenlijk maar één hidden unit.'],
    ]);
    add(root, '<section class="vak"><h2>Verder oefenen</h2><p>In oefenzitting 10 en 12 experimenteer je met een echt netwerk: <a href="#oz10-netwerk">neural network</a> en <a href="#oz12-speeltuin">speeltuin</a>.</p></section>');
  },
});

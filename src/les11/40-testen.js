/* Les 11 · deel 10 en 11: testen en overfitting */
const CURVE11 = laat11(() => curve11([1, 2, 5, 10, 15, 20, 30, 40, 60, 80, 100]));
deel(11, 10, 'testen', 'Hoe goed is wat je leerde?', {
  lead: 'Test een hypothesis altijd op voorbeelden die ze nog <b>nooit</b> gezien heeft.',
  bron: 'Russell &amp; Norvig §19.3.2 en §19.4 · Slides 11',
  bouw(root) {
    const C = CURVE11(), j = n => pct11(C.find(c => c[0] === n)[1]);
    tekst(root, `<h2>Een examen met bekende vragen</h2>
      <p>Als het examen enkel vragen bevat die je vooraf kreeg, meet het of je kan onthouden. Het meet niet of je de leerstof begrijpt. Voor een leeralgoritme geldt hetzelfde.</p>
      ${kader('Training set en test set', '<ol><li>Verzamel veel voorbeelden.</li><li>Verdeel ze in twee groepen zonder overlap: de <b>training set</b> en de <b>test set</b>.</li><li>Leer h met enkel de training set.</li><li>Meet welk deel van de test set h juist heeft. Dat is de <b>accuracy</b>.</li></ol>')}
      <h2>De learning curve</h2>
      <p>Herhaal dit met steeds grotere training sets, en je krijgt een <b>learning curve</b>. Hieronder leert het algoritme de keuze tussen fiets en bus. Er zijn twee attributes bijgekomen die geen rol spelen: de dag en het gewicht van de tas. Elk punt is een gemiddelde van 40 herhalingen.</p>`);
    add(root, `<section class="vak">${lijnSvg([['', C]], { x: [0, 100], y: [.4, 1], xt: [0, 20, 40, 60, 80, 100], yt: [.4, .6, .8, 1], xl: 'grootte van de training set', yl: 'accuracy op de test set', aria: 'Learning curve', extra: (X, Y) => C.map(([x, y]) => `<circle class="pt8" cx="${X(x)}" cy="${Y(y)}" r="4"/>`).join('') })}</section>`);
    tekst(root, `<p>Met 10 voorbeelden is de accuracy ${j(10)}, met 40 is ze ${j(40)}. Het algoritme leert dus ook dat de extra attributes onbelangrijk zijn. Er zit hier geen noise in de data. Met noise blijft de curve lager steken.</p>
      <h2>Een veelgemaakte fout</h2>
      <p>Je test je algoritme, het resultaat valt tegen, je past het algoritme aan en je test opnieuw op dezelfde test set. Na een paar rondes heb je het algoritme gekozen dat toevallig goed past bij <b>die</b> test set. Er is dan informatie over de test set in je keuze gelekt, en het resultaat is te rooskleurig.</p>
      ${kader('Regel', '<p>Hou de test set apart tot je volledig klaar bent. Gebruik ze daarna één keer.</p>', 'let')}`);
    check(root, 'Een boom heeft 100 % juist op de training set en 71 % op de test set. Welk getal zeg je aan de gebruiker?', [['100 %', 'Dat meet enkel wat de boom onthouden heeft.'], ['71 %', 'Dat schat hoe goed de boom is op nieuwe gevallen.'], ['Het gemiddelde']], 1);
  },
});

const OVER11 = laat11(() => over11(Array.from({ length: 17 }, (_, i) => i), { n: 100, ruis: .1, keer: 60 }));
deel(11, 11, 'overfitting', 'Noise en overfitting', {
  lead: 'Een boom die te groot wordt, leert ook de <b>fouten</b> in de data. Op nieuwe voorbeelden doet hij het dan slechter.',
  bron: 'Russell &amp; Norvig §19.3.4 en §19.4 · Slides 11',
  bouw(root) {
    const O = OVER11(), best = O.reduce((a, b) => b.V < a.V ? b : a).m;
    tekst(root, `<h2>Fouten in de voorbeelden</h2>
      <p>Echte data bevat <b>noise</b>: toevallige fouten. Iemand noteerde bijvoorbeeld bus in plaats van fiets. Een boom kan zo’n fout toch juist krijgen door extra tests toe te voegen: “bij zon, op dinsdag, met een zware tas is het de bus”. Dat patroon bestaat niet. De boom doet aan <b>overfitting</b>.</p>
      <p>In dit experiment is 10 % van de labels verkeerd. We laten de boom groeien, één test per keer, en meten telkens de fout.</p>`);
    const d = demo(root, 'Laat de boom groeien', '<ul class="sleutel"><li><i class="nu"></i>Training set</li><li><i class="lijn8 rood8"></i>Nieuwe voorbeelden</li></ul>'), u = add(d, '<div></div>');
    const toon = ({ bt }) => { const o = O[bt]; u.innerHTML = `${lijnSvg([['', O.map(x => [x.m, x.T])], ['twee-', O.map(x => [x.m, x.V])]], { x: [0, 16], y: [0, .4], xt: [0, 4, 8, 12, 16], yt: [0, .1, .2, .3, .4], xl: 'aantal tests in de boom', yl: 'deel fout', aria: 'Fout per grootte van de boom', extra: (X, Y) => `<path class="nu8" d="M${X(bt)} ${Y(0)}V${Y(.4)}"/>` })}${tabel(['Tests', 'Training set', 'Nieuwe voorbeelden'], [[bt, `<b>${komma(o.T * 100, 1)} %</b> fout`, `<b>${komma(o.V * 100, 1)} %</b> fout`]], { cls: 'smal gelijk10' })}`; };
    toon(regelaars(d, [['bt', 'Aantal tests', 0, 16, 1, 0]], toon, 0).v);
    tekst(root, `<p class="zacht">Gemiddelden van 60 herhalingen met 100 voorbeelden.</p>
      <ul><li>De fout op de training set blijft dalen. Ze zegt niet wanneer je moet stoppen.</li><li>De fout op nieuwe voorbeelden daalt eerst en stijgt daarna weer. Ze is het laagst bij <b>${best} tests</b>. De echte boom heeft er ook 4.</li><li>Lager dan 10 % kan bijna niet, want zoveel labels zijn toevallig fout.</li></ul>
      <h2>De juiste grootte kiezen</h2>
      <p>Je mag de test set niet gebruiken om de grootte te kiezen, want dan lekt er informatie. Daarom hou je een derde groep apart.</p>`);
    add(root, `<section class="vak">${tabel(['Groep', 'Waarvoor?'], [['<b>Training set</b>', 'de boom leren'], ['<b>Validation set</b>', 'kiezen hoe groot de boom mag worden'], ['<b>Test set</b>', 'op het einde één keer meten hoe goed de gekozen boom is']])}</section>`);
    tekst(root, `<p>In de slides splits je de training set zelf op: 70 % om de boom te leren en 30 % als validation set.</p>
      ${kader('Pruning', '<p>Laat de boom eerst volledig groeien. <b>Pruning</b> (snoeien) vervangt daarna een test onderaan door een blad als de test niet helpt.</p>')}
      <p>Je kan ook stoppen met groeien zodra geen enkel attribute nog helpt. Dat heet <b>early stopping</b> en heeft een nadeel. Neem de functie “A en B zijn verschillend”. A alleen heeft gain 0, en B alleen ook. Je zou meteen stoppen, terwijl de twee tests samen alles verklaren. Met pruning gebeurt dat niet, want je bouwt eerst de volledige boom.</p>
      <h2>Bomen in de praktijk</h2>
      <p>Decision trees zijn snel, werken met veel soorten data, en je kan lezen waarom ze iets beslissen. Een nadeel is dat ze gevoelig zijn: één extra voorbeeld kan de wortel veranderen, en dan ook de hele boom. Daarom leert men vaak honderden bomen en laat men die stemmen.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'De training error daalt en de validation error stijgt. Wat is er aan de hand?', juist: 1, uitleg: 'De boom past zich aan toevalligheden aan van de training set.', opties: [['Underfitting', 'Dan zijn beide fouten hoog.'], ['Overfitting'], ['De data heeft geen noise']] },
      { v: 'Waarvoor dient de validation set?', juist: 0, uitleg: 'De uiteindelijke meting doe je op de test set.', opties: [['Om de grootte van de boom te kiezen'], ['Om de gains te berekenen', 'Dat doe je met de training set.'], ['Om de uiteindelijke accuracy te melden']] },
    ]);
  },
});

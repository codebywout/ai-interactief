/* Les 11 · deel 1 en 2: machine learning, hypothesis space */
deel(11, 1, 'leren', 'Wat is machine learning?', {
  lead: 'Je schrijft de regels niet zelf. Je geeft <b>voorbeelden</b>, en het programma zoekt een functie die erbij past.',
  bron: 'Russell &amp; Norvig §19.1–19.2 · Slides 11',
  bouw(root) {
    tekst(root, `<h2>Regels schrijven of leren</h2>
      <p>Je wil een spamfilter maken. Je kan zelf regels bedenken, zoals “wie over gratis geld schrijft, is een spammer”. Maar spammers passen zich aan, en er zijn te veel uitzonderingen. Het is eenvoudiger om duizenden mails te verzamelen waarvan je al weet of ze spam zijn, en een programma het verband te laten zoeken.</p>
      ${kader('Leren', '<p>Een agent <b>leert</b> als hij door ervaring beter wordt in een taak.</p>')}
      <h2>Drie soorten leren</h2><p>Het verschil zit in de feedback die je krijgt.</p>`);
    add(root, `<section class="vak">${tabel(['', 'Wat krijg je?', 'Voorbeeld'], [['<b>Supervised learning</b>', 'inputs met het juiste antwoord', 'mails met het label spam of geen spam'], ['<b>Unsupervised learning</b>', 'enkel inputs', 'klanten verdelen in groepen, zoals bij <a href="#les8-clusteren">clusteren</a>'], ['<b>Reinforcement learning</b>', 'rewards na je acties', 'een spel leren spelen, zoals in <a href="#les10-rl">les 10</a>']])}</section>`);
    tekst(root, `<p>Deze les gaat over supervised learning.</p>
      <h2>Vijf ingrediënten</h2><p>Bij het spamfilter heb je:</p>`);
    add(root, `<section class="vak">${tabel(['Ingrediënt', 'Notatie', 'Bij spam'], [['<b>Target function</b>, die je niet kent', 'f : X → Y', 'van een mail x naar het juiste label f(x)'], ['<b>Dataset</b> met voorbeelden', 'D, met paren (x, f(x))', 'mails met hun label'], ['<b>Hypothesis space</b>', 'H', 'alle functies die je programma mag kiezen'], ['<b>Hypothesis</b>', 'h uit H', 'één mogelijk filter'], ['<b>Loss function</b>', 'loss(h, D)', 'het aantal mails dat h fout heeft']])}</section>`);
    tekst(root, `${kader('Supervised learning', '<p>Zoek in H de hypothesis met de kleinste loss op de dataset:</p><p class="formule">h* = argmin<sub>h ∈ H</sub> loss(h, D)</p>')}
      <p>De Bayesian learning van <a href="#les8-leren">les 8</a> past in hetzelfde schema. Daar koos je de hypothesis met de hoogste likelihood. Een hoge likelihood komt overeen met een lage loss.</p>
      <h2>Classification en regression</h2>
      <ul><li><b>Classification</b>: de output is één van een vast aantal klassen, zoals spam of geen spam.</li><li><b>Regression</b>: de output is een getal, zoals de temperatuur van morgen.</li></ul>
      <h2>Vijf scholen</h2><p>Pedro Domingos verdeelt machine learning in vijf stromingen. Elke stroming komt uit een ander vakgebied en heeft een eigen idee over wat leren is.</p>`);
    add(root, `<section class="vak">${tabel(['School', 'Belangrijkste techniek', 'In deze cursus'], [['<b>Symbolists</b><br>logica, filosofie', 'inverse deduction', 'decision trees, deze les'], ['<b>Connectionists</b><br>neurowetenschap', 'backpropagation', 'neural networks'], ['<b>Evolutionaries</b><br>evolutieleer', 'genetic programming', '–'], ['<b>Bayesians</b><br>statistiek', 'probabilistic inference', 'les 7 en 8'], ['<b>Analogizers</b><br>psychologie', 'kernel machines', 'nearest neighbors, deze les']])}</section>`);
    quiz(root, 'Even controleren', [
      { v: 'Je voorspelt de prijs van een huis uit zijn oppervlakte. Wat is dat?', juist: 1, uitleg: 'De output is een getal.', opties: [['Classification'], ['Regression'], ['Unsupervised learning', 'Je kent de prijs van de huizen in je dataset.']] },
      { v: 'Wat is een hypothesis?', juist: 2, uitleg: 'Het leeralgoritme kiest er één uit de hypothesis space.', opties: [['De juiste functie f', 'Die ken je niet.'], ['Een voorbeeld uit de dataset'], ['Een kandidaat-functie h']] },
    ]);
  },
});

deel(11, 2, 'hypothese', 'Welke hypothesis kies je?', {
  lead: 'Een hypothesis die alle voorbeelden juist heeft, is niet altijd de beste. Ze moet ook werken op nieuwe gevallen.',
  bron: 'Russell &amp; Norvig §19.2 · Slides 11',
  bouw(root) {
    tekst(root, `<h2>Een kromme door acht punten</h2>
      <p>Je hebt acht metingen (x, y) en zoekt een functie die y voorspelt. De hypothesis space bestaat uit <b>veeltermen</b>. Een veelterm van graad 1 is een rechte. Hoe hoger de graad, hoe meer bochten de kromme kan maken.</p>`);
    const d = demo(root, 'Verhoog de graad', '<ul class="sleutel"><li><i class="nu"></i>Dataset</li><li><i class="ring11"></i>Nieuwe punten</li></ul>'), u = add(d, '<div></div>'), F = Array.from({ length: 8 }, (_, g) => past11(VT11.D, g)), xs = Array.from({ length: 161 }, (_, i) => -1.85 + i * 3.7 / 160);
    const T = ['Een horizontale lijn mist het patroon.', 'Een rechte mist de bocht.', 'Deze kromme mist nog een deel van het patroon.', 'Deze kromme volgt het patroon en doet het best op de nieuwe punten.', 'De kromme begint zich naar losse punten te plooien.', 'De kromme begint zich naar losse punten te plooien.', 'De fout op de dataset daalt, maar op de nieuwe punten stijgt ze.', 'De kromme gaat door elk punt van de dataset. Op de nieuwe punten doet ze het slecht.'];
    const toon = ({ gr }) => { const f = F[gr], delen = []; let s = []; for (const x of xs) { const y = f(x); if (y >= 0 && y <= 7) s.push([x, y]); else if (s.length) { delen.push(s); s = []; } } if (s.length) delen.push(s);
      u.innerHTML = `${lijnSvg(delen.map(p => ['', p]), { x: [-1.9, 1.9], y: [0, 7], yt: [0, 2, 4, 6], xt: [-1, 0, 1], xl: 'x', yl: 'y', aria: `Veelterm van graad ${gr}`, extra: (X, Y) => VT11.N.map(p => `<circle class="nieuw11" cx="${X(p[0])}" cy="${Y(p[1])}" r="4.5"/>`).join('') + VT11.D.map(p => `<circle class="pt8" cx="${X(p[0])}" cy="${Y(p[1])}" r="5.5"/>`).join('') })}${tabel(['Gemiddelde kwadratische fout', 'Dataset', 'Nieuwe punten'], [[`Graad ${gr}`, `<b>${k9(mse11(f, VT11.D))}</b>`, `<b>${k9(mse11(f, VT11.N))}</b>`]], { cls: 'smal gelijk10' })}<p>${T[gr]}</p>`; };
    toon(regelaars(d, [['gr', 'Graad', 0, 7, 1, 1]], toon, 0).v);
    tekst(root, `${kader('Consistent, underfitting en overfitting', '<ul><li>Een hypothesis is <b>consistent</b> als ze alle voorbeelden van de dataset juist heeft.</li><li>Ze <b>generaliseert</b> goed als ze ook nieuwe gevallen goed voorspelt.</li><li><b>Underfitting</b>: ze is te eenvoudig en mist het patroon.</li><li><b>Overfitting</b>: ze volgt ook de toevallige fouten in de dataset, en voorspelt daardoor nieuwe gevallen slecht.</li></ul>')}
      <p>De veelterm van graad 7 is consistent, en toch niet de beste. Een veelterm van graad 7 kan altijd door acht punten met verschillende x gaan. Dat hij past, zegt dus niets over het echte verband.</p>
      <h2>Ockham’s razor</h2>
      <p>Vaak passen er meerdere hypotheses bij de voorbeelden. <b>Ockham’s razor</b> zegt: kies de <b>eenvoudigste</b> die goed past. Een eenvoudige functie past zelden toevallig bij veel voorbeelden. Als ze past, heeft ze waarschijnlijk een echt patroon te pakken.</p>
      <h2>Hoe groot maak je H?</h2>
      <p>Een grote hypothesis space bevat sneller een functie die dicht bij f ligt. Maar het is moeilijker om daarin de goede te vinden, en de kans op overfitting is groter. Je zoekt dus een evenwicht.</p>`);
    check(root, 'Een hypothesis heeft 0 fouten op de dataset. Wat weet je?', [['Ze is gelijk aan f', 'Er kunnen veel verschillende functies bij dezelfde voorbeelden passen.'], ['Ze is consistent', 'Over nieuwe gevallen weet je nog niets.'], ['Ze generaliseert goed', 'Dat moet je apart testen, met nieuwe voorbeelden.']], 1);
  },
});

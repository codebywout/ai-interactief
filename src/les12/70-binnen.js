/* Les 12 · deel 16 en 17: wat hidden units leren, en Extra */
deel(12, 16, 'hidden', 'Wat leren de hidden units?', {
  lead: 'Een netwerk vindt zelf een <b>handige code</b> voor zijn inputs, ook al vroeg niemand erom.',
  bron: 'Slides 12',
  bouw(root) {
    const R = L838(), F = R.foto, naam = X => X.join('');
    tekst(root, `<h2>Door een smalle doorgang</h2>
      <p>Dit netwerk heeft 8 inputs, 3 hidden units en 8 outputs. Er zijn acht voorbeelden. In elk voorbeeld is precies één input 1, en de andere zijn 0. Zo’n rij heet <b>one-hot</b>. De gewenste output is <b>gelijk</b> aan de input.</p>
      <p>Dat lijkt een zinloze taak. Maar alle informatie moet door drie getallen passeren. Het netwerk moet dus een korte code vinden waaruit het de input kan terugvinden. Een netwerk dat zijn eigen input leert teruggeven, heet een <b>autoencoder</b>.</p>
      <p>We trainen het met backpropagation, squared error en één voorbeeld per keer. Schuif door het leerproces.</p>`);
    const d = demo(root, 'Kijk in de hidden layer', '<p>Hoe blauwer het vakje, hoe dichter de waarde bij 1 ligt.</p>'), u = add(d, '<div></div>'), cel = v => `<span class="cel12" style="--v:${Math.round(v * 100)}%">${g12(v, 2)}</span>`;
    const toon = ({ ep }) => { const q = F[ep / 100], E = R.E[ep / 100][1], C = q.h.map(h => h.map(v => Math.round(v)).join('')), n = new Set(C).size; u.innerHTML = `${lijnSvg([['', R.E]], { x: [0, 2000], y: [0, 2.2], h: 150, xt: [0, 500, 1000, 1500, 2000], yt: [0, 1, 2], xl: 'epoch', yl: 'squared error per voorbeeld', aria: 'Fout tijdens het leren', extra: (X, Y) => `<path class="nu8" d="M${X(ep)} ${Y(0)}V${Y(2.2)}"/>` })}${tabel(['Input', 'z₁', 'z₂', 'z₃', 'Afgerond'], q.h.map((h, i) => [`<code>${naam(R.X[i])}</code>`, ...h.map(cel), `<code>${C[i]}</code>`]), { cls: 'smal t838' })}<p style="margin-top:10px">Na ${ep} epochs zijn er <b>${n}</b> van de 8 codes verschillend.</p>`; };
    toon(regelaars(d, [['ep', 'Epoch', 0, 2000, 100, 0]], toon, 0).v);
    tekst(root, `<p>In het begin geven alle inputs bijna dezelfde waarden. Op het einde kan je de hidden waarden afronden tot 0 of 1. Elke input krijgt dan een <b>andere code van drie bits</b>. Met drie bits zijn er precies 2³ = 8 codes. Het netwerk vond dus zelf een soort binaire nummering. Met andere startgewichten vindt het vaak een andere nummering.</p>
      <h2>Bij beelden</h2>
      <p>Hetzelfde gebeurt in grote netwerken. Onderzoekers keken op welke beelden de units van een getraind netwerk sterk reageren. In de eerste lagen waren dat randen en kleuren. In latere lagen waren het patronen, en daarna onderdelen van voorwerpen, zoals een wiel.</p>
      ${kader('Moeilijk uit te leggen', '<p>In een klein netwerk zie je wat de hidden units doen. In een netwerk met miljoenen gewichten lukt dat meestal niet. Je weet dan niet goed <b>waarom</b> het iets beslist. Bij een decision tree kan je dat wel lezen.</p>', 'let')}`);
    quiz(root, 'Even controleren', [
      { v: 'Je wil 16 one-hot inputs door een smalle hidden layer sturen. Hoeveel hidden units heb je nodig als elke unit ongeveer 0 of 1 is?', juist: 1, uitleg: '2⁴ = 16.', opties: [['3', 'Dat geeft maar 8 codes.'], ['4'], ['16']] },
      { v: 'Wie koos de betekenis van z₁?', juist: 2, uitleg: 'De betekenis ontstaat vanzelf, omdat ze helpt om de loss te verkleinen.', opties: [['De programmeur'], ['De labels in de data', 'De labels zeggen enkel wat de output moet zijn.'], ['Het leeralgoritme']] },
    ]);
    add(root, '<section class="vak"><h2>Oefen verder</h2><p>In de <a href="#oz12-speeltuin">speeltuin van oefenzitting 12</a> train je zelf een netwerk en zie je wat elke hidden unit leert.</p></section>');
  },
});

deel(12, 17, 'extra', 'Extra: diepe netwerken trainen', {
  lead: 'Diepe netwerken zijn moeilijk te trainen. Hier zie je waarom, en wat men eraan doet. Volgens de slides is dit <b>geen examenstof</b>.',
  bron: 'Extra · Russell &amp; Norvig §21.3–21.6 · Slides 12',
  bouw(root) {
    tekst(root, `<h2>Cross-entropy of squared error?</h2>
      <p>Een logistic unit geeft ŷ = 0,007, maar het juiste antwoord is 1. Ze is dus zeker én fout. Dan wil je een grote aanpassing.</p>`);
    const q = sig12(-5); add(root, `<section class="vak">${tabel(['Loss', 'δ', 'Waarde'], [['Squared error', '(ŷ − y) · ŷ(1 − ŷ)', `<b>${g12((q - 1) * q * (1 - q), 4)}</b>`], ['Cross-entropy', 'ŷ − y', `<b>${g12(q - 1, 4)}</b>`]])}</section>`);
    tekst(root, `<p>Bij squared error is het signaal ongeveer ${Math.round(1 / (q * (1 - q)) / 10) * 10} keer kleiner, omdat de unit saturated is. Het netwerk leert dan bijna niets uit zijn grootste fouten. Met cross-entropy heb je dat probleem niet.</p>
      <h2>Vanishing gradients</h2>
      <p>Telkens als δ een laag terugkeert, wordt het vermenigvuldigd met h′(a). Bij een logistic unit is dat hoogstens ¼. Hieronder zie je wat er in het <b>beste</b> geval overblijft, als de gewichten 1 zijn.</p>`);
    const d = demo(root, 'Hoeveel signaal blijft over?'), u = add(d, '<div></div>');
    const toon = ({ ln }) => { const v = .25 ** ln; u.innerHTML = `${tabel(['Activation function', 'Per laag', `Na ${ln} ${ln === 1 ? 'laag' : 'lagen'}`], [['Logistic', 'hoogstens ¼', `<b>${v >= 1e-3 ? g12(v, 4) : `1 / ${duizend12(4 ** ln)}`}</b>`], ['ReLU, met a &gt; 0', '1', '<b>1</b>']], { cls: 'gelijk10' })}`; };
    toon(regelaars(d, [['ln', 'Lagen', 1, 12, 1, 5]], toon, 0).v);
    tekst(root, `<p>De eerste lagen krijgen zo bijna geen signaal, en leren niet. Dat heet het <b>vanishing gradient</b>-probleem. Zijn de gewichten groot, dan kan het signaal ook ontploffen.</p>
      <h2>Wat helpt?</h2>
      <ul><li><b>ReLU</b>: de helling is 1 voor elke positieve a.</li>
      <li><b>Residual connections</b>: tel de input van enkele lagen op bij hun output, z<sup>(l+1)</sup> = z<sup>(l)</sup> + F(z<sup>(l)</sup>). Bij een som gaat de gradient onveranderd door. Zo is er altijd een kortere weg naar de eerste lagen.</li>
      <li><b>Normalization</b>: zet de waarden in een laag telkens op dezelfde schaal, met gemiddelde 0 en standaardafwijking 1. Het netwerk leert zelf hoe het ze daarna nog schaalt en verschuift.</li></ul>
      <h2>Betere stappen</h2>
      <p>In deel 10 zigzagde gradient descent door een langgerekt dal. <b>Momentum</b> telt ook de vorige gradients mee, met een steeds kleiner gewicht. Stappen heen en weer heffen elkaar op, en stappen in dezelfde richting versterken elkaar. In dat dal, met ε = 0,05 en 25 stappen:</p>`);
    add(root, `<section class="vak">${tabel(['Methode', 'Loss na 25 stappen'], [['Gradient descent', `<b>${g12(DAL2.f(pad12(.05).at(-1)), 2)}</b>`], ['Met momentum (β = 0,7)', `<b>${g12(DAL2.f(pad12(.05, 25, .7).at(-1)), 2)}</b>`]], { cls: 'gelijk10' })}</section>`);
    tekst(root, `<p>De formules zijn m ← β m + g en w ← w − ε m, met g de gradient en β een getal tussen 0 en 1. <b>Adam</b> doet nog iets extra: het kiest voor elk gewicht een eigen stapgrootte. Het is vandaag een van de meest gebruikte methodes.</p>
      <h2>Andere soorten netwerken</h2>`);
    add(root, `<section class="vak">${tabel(['Netwerk', 'Idee', 'Voor'], [['<b>Convolutional</b> (CNN)', 'Elke unit ziet een klein stukje. Overal gelden dezelfde gewichten.', 'beelden'], ['<b>Residual</b> (ResNet)', 'Elk blok telt zijn input bij zijn output op.', 'heel diepe netwerken'], ['<b>Recurrent</b> (RNN, LSTM)', 'Leest een rij stap voor stap en onthoudt een toestand.', 'tekst, geluid'], ['<b>Transformer</b>', 'Elk woord kijkt rechtstreeks naar alle andere woorden.', 'tekst, beelden']])}</section>`);
    tekst(root, '<p>Ze leren allemaal zoals in deze les: met een loss, gradient descent en backpropagation.</p>');
  },
});

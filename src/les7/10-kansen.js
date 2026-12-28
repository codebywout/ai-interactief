/* Les 7 · deel 1 tot 3: kansrekening */
deel(7, 1, 'kansen', 'Rekenen met onzekerheid', {
  lead: 'In logica is iets waar of onwaar. In het echt weet je vaak niet zeker wat klopt. Dan geef je elke mogelijke wereld een <b>kans</b>.',
  bron: 'Russell &amp; Norvig §12.2–12.3 · Slides 07 · Formularium 10',
  bouw(root) {
    tekst(root, `<h2>Een kans per wereld</h2>
      <p>Twee dingen kunnen waar of onwaar zijn: het regent, en je trein is te laat. Dat geeft vier mogelijke werelden, net als de rijen van een truth table. We geven elke wereld een kans tussen 0 en 1. Precies één wereld is de echte, dus de kansen zijn samen 1.</p>
      <p>Klik op werelden om hun kansen op te tellen.</p>`);
    const W = [[1, 1, .15], [1, 0, .15], [0, 1, .07], [0, 0, .63]], NM = ['geen enkele wereld', 'regen en te laat', 'regen en op tijd', 'regen', 'droog en te laat', 'te laat', 'precies één van de twee: regen of te laat', 'regen of te laat (of allebei)', 'droog en op tijd', 'beide of geen van beide', 'op tijd', 'regen of op tijd (of allebei)', 'droog', 'droog of te laat (of allebei)', 'droog of op tijd (of allebei)', 'alle werelden'];
    const el = demo(root, 'Tel werelden op', `<table class="rooster werelden"><tr><th></th><th scope="col">Trein te laat</th><th scope="col">Trein op tijd</th></tr>${['Regen', 'Droog'].map((n, r) => `<tr><th scope="row">${n}</th>${[0, 1].map(k => `<td><button type="button" data-i="${2 * r + k}">${komma(W[2 * r + k][2])}</button></td>`).join('')}</tr>`).join('')}</table><div class="bericht" role="status" style="margin-top:12px"></div>`); let kies = new Set([0, 1]);
    const teken = () => { const L = [...kies].sort(), m = L.reduce((s, i) => s | 1 << i, 0), p = L.reduce((s, i) => s + W[i][2], 0); el.querySelectorAll('[data-i]').forEach(b => b.setAttribute('aria-pressed', kies.has(+b.dataset.i))); $('.bericht', el).innerHTML = `<div><b>${NM[m][0].toUpperCase()}${NM[m].slice(1)}</b><br>${L.length ? `${L.map(i => komma(W[i][2])).join(' + ')} = <b>${komma(p)}</b>` : 'De kans is <b>0</b>.'}</div>`; };
    el.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; const i = +b.dataset.i; if (kies.has(i)) kies.delete(i); else kies.add(i); teken(); }); teken();
    let was; Vast.plan({ anker: el, n: 16, doe: k => { was ??= kies; kies = new Set([0, 1, 2, 3].filter(i => k >> i & 1)); teken(); }, herstel: () => { kies = was; was = null; teken(); } });
    tekst(root, `<h2>De namen</h2>
      <p>Regen (R) en Te laat (T) zijn <b>random variables</b>. Een hoofdletter staat voor de variabele, een kleine letter voor een waarde. Wij schrijven r voor “R is waar” en ¬r voor “R is onwaar”. Een komma betekent “en”.</p>
      <ul><li>De <b>joint distribution</b> P(R,T) is de hele tabel: een kans voor elke wereld.</li>
      <li>Een <b>marginal</b> gaat over één variabele. Je telt op over de andere: P(r) = P(r,t) + P(r,¬t) = 0,15 + 0,15 = 0,3.</li></ul>
      <p>Zo’n som over alle waarden van een variabele schrijf je met Σ (sigma): ${L7(`P(r) = ${SOM('t')}P(r,t)`)}. Je noemt dat <b>uitsommeren</b>: de variabele T verdwijnt. In het formularium staat een vette <b>P</b> voor een hele tabel. Eén vergelijking met een vette P staat dus voor meerdere vergelijkingen, één per combinatie van waarden.</p>
      <h2>Een kans als je al iets weet</h2>
      <p>Je trein is te laat. Hoe groot is dan de kans dat het regent? Enkel de werelden waarin de trein te laat is, blijven over: 0,15 en 0,07. Samen is dat 0,22. In 0,15 daarvan regent het. De kans is dus 0,15 / 0,22 = ${komma(.15 / .22, 2)}. Zonder iets te weten was ze 0,3.</p>
      ${kader('Conditional probability', `<p>P(x | y) is de kans op x als je weet dat y waar is. Lees de streep als “gegeven”.</p><p class="formule">P(x | y) = ${frac('P(x,y)', 'P(y)')}</p><p>Wat je al weet, heet de <b>evidence</b>.</p>`)}
      <p>Uit de joint distribution kan je dus <b>elke</b> kans over haar variabelen berekenen. Het probleem is haar grootte: met n variabelen zijn er 2<sup>n</sup> werelden.</p>`);
    check(root, 'Hoe groot is P(t | r), de kans dat de trein te laat is als het regent?', [
      ['0,15', 'Dat is P(r,t), de kans dat het regent én de trein te laat is.'], ['0,68', 'Dat is P(r | t). Je hebt gedeeld door P(t).'], ['0,5', 'P(r,t) / P(r) = 0,15 / 0,3.'],
    ], 2);
  },
});

deel(7, 2, 'bayes', 'Regels voor kansen', {
  lead: 'Uit de definitie van conditional probability volgen drie regels die je in de hele les gebruikt.',
  bron: 'Russell &amp; Norvig §12.2, 12.5 · Slides 07 · Formularium 10',
  bouw(root) {
    tekst(root, `<h2>Product rule en chain rule</h2>
      <p>Vermenigvuldig beide kanten van de definitie met P(y). Dan krijg je de <b>product rule</b>:</p>
      <p class="formule">${L7('P(x,y) = P(x | y) P(y)')}</p>
      <p>De kans op regen én een late trein is dus de kans op een late trein, maal de kans op regen als de trein te laat is. Met meer variabelen pas je die regel telkens opnieuw toe. Dat is de <b>chain rule</b>:</p>
      <p class="formule">${L7('P(x,y,z) = P(x | y,z) P(y | z) P(z)')}</p>
      <p>Elke variabele krijgt achter de streep alle variabelen die na haar komen. De volgorde kies je zelf.</p>
      <h2>Bayes’ rule</h2>
      <p>P(x,y) kan je op twee manieren schrijven: P(x | y) P(y) en P(y | x) P(x). Stel die gelijk, en je kan een conditional probability omdraaien:</p>
      ${kader('Bayes’ rule', `<p class="formule">P(y | x) = ${frac('P(x | y) P(y)', 'P(x)')}</p>`)}
      <p>Dat is handig, want vaak ken je de kans van oorzaak naar gevolg, en wil je de omgekeerde. Van een test weet je bijvoorbeeld hoe vaak hij positief is bij zieke mensen. Jij wil weten hoe groot de kans is dat je ziek bent als hij positief is.</p>`);
    const d = demo(root, 'Je test is positief. Ben je ziek?', '<p>We volgen 10 000 mensen.</p>'), u = add(d, '<div style="margin-top:12px"></div>');
    const toon = v => { const a = v.z * v.p, b = (1 - v.z) * v.f, n = x => duizend(komma(x * 1e4, 0)); u.innerHTML = `${tabel(['', 'Aantal mensen', 'Daarvan positief'], [['Ziek', n(v.z), `<b>${n(a)}</b>`], ['Niet ziek', n(1 - v.z), `<b>${n(b)}</b>`]], { cls: 'smal vast3' })}<div class="bericht" style="margin-top:12px"><div>Van de ${n(a + b)} positieve tests zijn er ${n(a)} van zieke mensen.<br>P(ziek | positief) = <b>${a + b ? pc(a / (a + b), 1) : 'niet bepaald'}</b></div></div>`; };
    toon(regelaars(d, [['z', 'P(ziek)', .01, .5, .01, .01], ['p', 'P(positief | ziek)', .5, 1, .01, .95], ['f', 'P(positief | niet ziek)', .01, .5, .01, .05]], toon).v); d.append(u);
    tekst(root, `<p>In het begin is de test goed, en toch is de kans dat je ziek bent maar ${pc(.0095 / .059, 0)}. Er zijn veel meer gezonde mensen dan zieke, dus de fouten bij gezonde mensen wegen zwaarder. De kans vooraf, P(ziek), mag je dus nooit vergeten.</p>
      <h2>Normaliseren</h2>
      <p>Vaak hoef je P(x) in de noemer niet apart te berekenen. Bereken de teller voor elke waarde van Y en deel door de som. Bij de test:</p>`);
    add(root, `<section class="vak">${tabel(['Y', 'P(positief | y) P(y)', 'Na delen door de som'], [['ziek', '0,95 · 0,01 = 0,0095', komma(.0095 / .059)], ['niet ziek', '0,05 · 0,99 = 0,0495', komma(.0495 / .059)], ['<b>som</b>', '0,059', '1']])}</section>`);
    tekst(root, `<p>Je schrijft dat met α (alfa), het getal waarmee je vermenigvuldigt om op 1 uit te komen: ${L7('P(y | x) = α P(x | y) P(y)')}. Hier is α = 1 / 0,059.</p>`);
    check(root, 'Je berekent voor y de waarde 0,06 en voor ¬y de waarde 0,02. Wat is P(y | x)?', [['0,06', 'De twee waarden zijn samen 0,08 en nog geen 1.'], ['0,75', '0,06 / (0,06 + 0,02).'], ['0,33', 'Je hebt de twee waarden door elkaar gedeeld. Deel door hun som.']], 1);
  },
});

deel(7, 3, 'onafhankelijk', 'Independence', {
  lead: 'Zegt de ene variabele niets over de andere, dan zijn ze <b>independent</b>. Dankzij independence heb je veel minder getallen nodig.',
  bron: 'Russell &amp; Norvig §12.4, 12.5.1 · Slides 07 · Formularium 10',
  bouw(root) {
    const P3 = { punten: {}, pijlen: [], kans: { R: () => .3, A: w => w.R ? .9 : .1, B: w => w.R ? .8 : .05 } }, k = (v, b) => komma(kans(P3, v, b), 2);
    tekst(root, `<h2>Independent</h2>
      <p>Je gooit een munt en een dobbelsteen. Weet je dat de munt kop is, dan verandert dat niets aan de kans op een zes. De twee zijn independent.</p>
      ${kader('Independence', '<p>X en Y zijn <b>independent</b>, geschreven X ⊥ Y, als voor alle waarden geldt:</p><p class="formule">P(x,y) = P(x) P(y)</p><p>Dat is hetzelfde als P(x | y) = P(x): y kennen verandert de kans op x niet.</p>')}
      <h2>Conditionally independent</h2>
      <p>An en Bo wonen in dezelfde straat en beslissen elk apart of ze een paraplu meenemen. Je ziet Bo met een paraplu. Dan zal het wel regenen, en heeft An er waarschijnlijk ook een mee. De twee paraplu’s zijn dus <b>niet</b> independent.</p>
      <p>Stel nu dat je al weet dat het regent. Dan leer je van de paraplu van Bo niets nieuws meer over die van An. In getallen:</p>`);
    add(root, `<section class="vak">${tabel(['Wat weet je?', 'Kans dat An een paraplu heeft'], [['niets', k({ A: true })], ['Bo heeft een paraplu', `<b>${k({ A: true }, { B: true })}</b>`], ['het regent', k({ A: true }, { R: true })], ['het regent en Bo heeft een paraplu', `<b>${k({ A: true }, { R: true, B: true })}</b>`]])}<p class="zacht" style="margin-top:10px">Berekend met P(r) = 0,3. An heeft een paraplu met kans 0,9 bij regen en 0,1 als het droog is. Voor Bo is dat 0,8 en 0,05.</p></section>`);
    tekst(root, `${kader('Conditional independence', '<p>X en Y zijn <b>conditionally independent gegeven Z</b>, geschreven X ⊥ Y | Z, als voor alle waarden geldt:</p><p class="formule">P(x,y | z) = P(x | z) P(y | z)</p><p>Dat is hetzelfde als P(x | y,z) = P(x | z): ken je z al, dan leert y je niets meer over x.</p>')}
      <h2>Wat win je ermee?</h2>
      <p>Voor drie variabelen heeft de joint distribution 8 werelden. De laatste kans volgt uit de andere, want samen zijn ze 1. Je hebt dus 7 getallen nodig. Door de conditional independence volstaan er hier 5: één voor de regen, twee voor An en twee voor Bo. Bij meer variabelen wordt het verschil enorm. Daarop is een Bayesian network gebaseerd.</p>`);
    check(root, 'X ⊥ Y | Z geldt. Geldt dan ook altijd X ⊥ Y?', [['Ja', 'De paraplu’s zijn independent gegeven de regen, maar niet zonder die kennis.'], ['Nee', 'Het voorbeeld met de paraplu’s toont dat. Omgekeerd volgt het ook niet: dat zie je in deel 8.']], 1);
  },
});

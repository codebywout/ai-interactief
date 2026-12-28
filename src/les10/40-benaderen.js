/* Les 10 · deel 13 tot 15: features, least squares, policy search */
const W10 = [3, -1], FD10 = [.5, 1], pt10 = (w, f) => som9(w.map((x, i) => x * f[i]));
deel(10, 13, 'features', 'Q-learning met features', {
  lead: 'Bij echte problemen zijn er te veel toestanden voor een tabel. Je beschrijft ze dan met enkele <b>features</b> en leert gewichten.',
  bron: 'Slides 10 · Russell &amp; Norvig §22.4',
  bouw(root) {
    const oud = pt10(W10, FD10), r = -10, al = .1, df = r - oud, nw = W10.map((w, i) => w + al * df * FD10[i]);
    tekst(root, `<h2>Een drone en een kraai</h2>
      <p>Een drone brengt pakjes rond in een stad. Er vliegt een kraai rond die graag aanvalt. Met een gewone Q-tabel moet de drone voor <b>elke</b> positie van zichzelf en van de kraai apart leren dat dichtbij komen gevaarlijk is. Dat duurt te lang, en de tabel past niet in het geheugen.</p>
      <p>De drone moet <b>generaliseren</b>: wat hij op één plek leert, ook gebruiken op plekken die erop lijken.</p>
      ${kader('Features', '<p>Een <b>feature</b> f<sub>i</sub>(s, a) is een getal dat een eigenschap van een toestand en een actie beschrijft. De Q-waarde wordt een gewogen som:</p><p class="formule">Q(s, a) = w₁ f₁(s, a) + w₂ f₂(s, a) + … + w<sub>n</sub> f<sub>n</sub>(s, a)</p><p>Je leert enkel nog de <b>gewichten</b> w<sub>i</sub>.</p>')}
      <p>De drone gebruikt twee features:</p>
      <ul><li><b>f<sub>doel</sub></b>: hoe dicht de actie hem bij het adres brengt, tussen 0 en 1;</li><li><b>f<sub>kraai</sub></b>: 1 als hij na de actie naast de kraai is, en anders 0.</li></ul>
      <h2>De gewichten aanpassen</h2>
      ${kader('Approximate Q-learning', '<p>Doe a in s, krijg r en kom in s′. Bereken eerst hoe ver je ernaast zat:</p><p class="formule">difference = [ r + γ max<sub>a′</sub> Q(s′, a′) ] − Q(s, a)</p><p>Pas dan <b>elk</b> gewicht aan:</p><p class="formule">w<sub>i</sub> ← w<sub>i</sub> + α · difference · f<sub>i</sub>(s, a)</p>')}
      <p>De difference is dezelfde als bij gewone Q-learning. Enkel pas je nu de gewichten aan, en niet één vakje in een tabel. Een feature die 0 was, verandert haar gewicht niet: ze speelde geen rol.</p>`);
    const tab = (w, k) => tabel(['Feature', 'f', 'Gewicht'], [['doel', komma(FD10[0]), [`<b>${komma(w[0])}</b>`, k ? 'nu' : '']], ['kraai', komma(FD10[1]), [`<b>${komma(w[1])}</b>`, k ? 'nu' : '']]], { cls: 'smal' });
    const stop = stapblad(root, [
      { t: 'De drone vliegt naar het noorden. Dat brengt hem dichter bij het adres, maar ook naast de kraai.', fig: tab(W10), rest: som10([`Q(s, noord) = 3 · 0,5 − 1 · 1 = <b>${komma(oud)}</b>`]) },
      { t: 'De kraai valt aan. De reward is −10 en de episode stopt. Er komt niets meer na, dus de sample is −10.', fig: tab(W10), rest: som10([`difference = −10 − ${komma(oud)} = <b>${komma(df)}</b>`]) },
      { t: 'Pas beide gewichten aan met α = 0,1. De kraai-feature was het grootst, dus haar gewicht daalt het meest.', fig: tab(nw, 1), rest: som10([`w<sub>doel</sub> = 3 + 0,1 · (${komma(df)}) · 0,5 = <b>${komma(nw[0])}</b>`, `w<sub>kraai</sub> = −1 + 0,1 · (${komma(df)}) · 1 = <b>${komma(nw[1])}</b>`]) },
      { t: 'Dezelfde actie krijgt nu een veel lagere waarde.', soort: 'goed', fig: tab(nw, 1), rest: som10([`Q(s, noord) = ${komma(nw[0])} · 0,5 − ${komma(-nw[1])} · 1 = <b>${komma(pt10(nw, FD10))}</b>`]) }], { min: 80 });
    tekst(root, '<h2>Eén ervaring, veel toestanden</h2><p>Kijk wat er gebeurt met situaties waar de drone nooit geweest is:</p>');
    add(root, `<section class="vak">${tabel(['Situatie', 'f<sub>doel</sub>', 'f<sub>kraai</sub>', 'Q voor', 'Q na'], [['Aan het adres, kraai ernaast', 1, 1], ['Halverwege, geen kraai', .5, 0], ['Ver weg, kraai ernaast', 0, 1]].map(([t, a, b]) => [t, komma(a), komma(b), komma(pt10(W10, [a, b])), `<b>${komma(pt10(nw, [a, b]))}</b>`]), { cls: 'smal' })}</section>`);
    tekst(root, `<p>Elke plek met een kraai ernaast krijgt een lagere waarde. Ook het gewicht van het doel daalde een beetje, al was het doel niet de schuldige. De update verdeelt de schuld over alle features die meespeelden. Met meer ervaring komt dat goed, want de drone bereikt ook vaak een adres zonder kraai.</p>
      <ul><li><b>Voordeel:</b> al je ervaring zit in enkele getallen, en je leert sneller.</li><li><b>Nadeel:</b> toestanden met dezelfde features krijgen dezelfde waarde, ook als ze in werkelijkheid sterk verschillen. Goede features kiezen is dus belangrijk.</li></ul>`);
    check(root, 'Een feature had waarde 0 bij deze stap. Wat gebeurt er met haar gewicht?', [['Het blijft gelijk', 'Je vermenigvuldigt de aanpassing met f = 0.'], ['Het daalt mee'], ['Het wordt 0', 'Enkel de aanpassing is 0, niet het gewicht.']], 0);
    add(root, '<section class="vak"><h2>Oefen verder</h2><p>In <a href="#oz9-benaderen">oefenzitting 9</a> pas je drie gewichten aan.</p></section>');
    return stop;
  },
});

const LS10 = (() => { const u = toeval10(11), P = Array.from({ length: 9 }, (_, i) => [.4 + i * .42, 1.5 + .9 * (.4 + i * .42) + (u() - .5) * 1.3]), L = [[4.5, -.6]]; for (let n = 0; n < 150; n++) { const [x, y] = P[n * 4 % 9], [a, b] = L[n], e = y - a - b * x; L.push([a + .1 * e, b + .1 * e * x]); } return { P, L }; })();
deel(10, 14, 'leastsquares', 'Waarom die update werkt', {
  lead: 'De regel voor de gewichten komt niet uit de lucht. Je verkleint er bij elke stap de fout van je voorspelling mee.',
  bron: 'Slides 10',
  bouw(root) {
    tekst(root, `<h2>Een lijn door punten</h2>
      <p>Vergeet even de acties. Je hebt punten (x, y) en wil y voorspellen met een rechte: ŷ = w₀ + w₁ x. ŷ is de <b>voorspelling</b>, y is wat je echt zag. Het verschil y − ŷ heet de <b>residual</b>. Bij <b>least squares</b> zoek je de gewichten met de kleinste som van gekwadrateerde verschillen.</p>
      <p>Je kan dat stap voor stap doen: neem telkens één punt en schuif de lijn een beetje in de richting van dat punt.</p>`);
    const { P, L } = LS10, d = demo(root, 'De lijn past zich aan'), u = add(d, '<div></div>');
    const toon = ({ ls }) => { const [a, b] = L[ls], p = ls ? P[(ls - 1) * 4 % 9] : null; u.innerHTML = `${lijnSvg([['', [[0, a], [4, a + 4 * b]]]], { x: [0, 4], y: [0, 6.5], xt: [0, 1, 2, 3, 4], yt: [0, 2, 4, 6], xl: 'x', yl: 'y', aria: 'Rechte door punten', extra: (X, Y) => P.map(q => `<path class="res10" d="M${X(q[0])} ${Y(q[1])}V${Y(a + b * q[0])}"/><circle class="pt8 ${q === p ? 'open' : ''}" cx="${X(q[0])}" cy="${Y(q[1])}" r="5"/>`).join('') })}${tabel(null, [['ŷ', `<b>${k9(a)} ${b < 0 ? '−' : '+'} ${k9(Math.abs(b))} x</b>`], ['Som van de gekwadrateerde residuals', `<b>${k9(som9(P.map(([x, y]) => (y - a - b * x) ** 2)))}</b>`]], { cls: 'smal gelijk10' })}`; };
    toon(regelaars(d, [['ls', 'Aantal updates', 0, 150, 1, 0]], toon, 0).v);
    tekst(root, `<p class="zacht">Het open punt is het laatst gebruikte. De dunne lijnen zijn de residuals.</p>
      <h2>De afleiding</h2><p>Neem één punt x met features f<sub>k</sub>(x) en juiste waarde y. Je wil weten hoe de fout verandert als je één gewicht w<sub>m</sub> verandert. Dat is de afgeleide.</p>`);
    add(root, `<section class="vak">${tabel(null, [['fout(w) = ½ (y − Σ<sub>k</sub> w<sub>k</sub> f<sub>k</sub>(x))²', 'de ½ valt straks weg'], ['∂fout / ∂w<sub>m</sub> = −(y − Σ<sub>k</sub> w<sub>k</sub> f<sub>k</sub>(x)) f<sub>m</sub>(x)', 'kettingregel'], ['w<sub>m</sub> ← w<sub>m</sub> + α (y − Σ<sub>k</sub> w<sub>k</sub> f<sub>k</sub>(x)) f<sub>m</sub>(x)', 'stap tegen de afgeleide in, dus de fout daalt']].map(([a, b]) => [a, `<span class="zacht">${b}</span>`]), { cls: 'smal' })}</section>`);
    tekst(root, `<p>Bij Q-learning is de voorspelling Q(s, a). De juiste waarde y ken je niet, dus gebruik je de sample als doel:</p>
      <p class="formule">w<sub>m</sub> ← w<sub>m</sub> + α [ r + γ max<sub>a′</sub> Q(s′, a′) − Q(s, a) ] f<sub>m</sub>(s, a)</p>
      <p>Dat is precies de regel uit het vorige deel. Het <b>doel</b> (target) is de sample, en de <b>voorspelling</b> (prediction) is Q(s, a).</p>
      ${kader('Deep Q-learning', '<p>Een gewogen som is soms te eenvoudig, en goede features bedenken is moeilijk. Bij <b>deep Q-learning</b> is Q een diep neuraal netwerk. Het krijgt de ruwe invoer, zoals de pixels van een videospel, en leert zelf nuttige eigenschappen. De rest van Q-learning blijft hetzelfde.</p>')}
      <p>Zo leerde een agent Atari-spellen spelen. Neurale netwerken komen later in de cursus.</p>`);
    check(root, 'De voorspelling Q(s, a) is hoger dan de sample. Feature f<sub>m</sub> is positief. Wat gebeurt er met w<sub>m</sub>?', [['Het stijgt', 'De difference is negatief.'], ['Het daalt', 'Doel min voorspelling is negatief, en f<sub>m</sub> is positief.'], ['Het blijft gelijk']], 1);
  },
});

deel(10, 15, 'policysearch', 'Policy search', {
  lead: 'Je kan ook rechtstreeks een goede policy zoeken, zonder je zorgen te maken of de Q-waarden kloppen.',
  bron: 'Slides 10 · Russell &amp; Norvig §22.5',
  bouw(root) {
    tekst(root, `<h2>De volgorde telt, niet het getal</h2><p>In een toestand zijn er twee acties. Twee agenten schatten hun Q-waarden:</p>`);
    add(root, `<section class="vak">${tabel(['', 'Q(links)', 'Q(rechts)', 'Totale fout', 'Kiest'], [['<b>Juist</b>', '5', '6', '0', 'rechts'], ['Agent 1', '5,6', '5,5', '1,1', ['links', 'mis']], ['Agent 2', '0,5', '0,6', '9,9', ['rechts', 'ok']]], { cls: 'smal' })}</section>`);
    tekst(root, `<p>Agent 1 schat de waarden veel beter, maar kiest de verkeerde actie. Agent 2 zit er ver naast, maar zijn <b>volgorde</b> klopt. Q-learning probeert de waarden juist te krijgen. Dat is niet altijd wat je de beste policy geeft.</p>
      ${kader('Policy search', '<p>Zoek de policy die in de praktijk de meeste reward geeft. Begin met een redelijke oplossing, bijvoorbeeld uit Q-learning. Verander telkens een gewicht een beetje, en hou de verandering als de policy beter wordt.</p>')}
      <p>Dat is <b>hill climbing</b> op de gewichten. Er zijn moeilijkheden:</p>
      <ul><li>Om te weten of een policy beter is, moet je er veel episodes mee uitvoeren.</li><li>Met veel features zijn er te veel gewichten om ze één voor één te proberen.</li></ul>
      <h2>Van springen naar glijden</h2>
      <p>Een policy met argmax verandert plots. Zolang Q(links) kleiner is dan Q(rechts), gebeurt er niets, en net daarna kiest de agent ineens iets anders. Zo zie je niet in welke richting je een gewicht moet aanpassen. Daarom gebruikt men een <b>stochastic policy</b>: π<sub>θ</sub>(s, a) is de <b>kans</b> dat je a kiest in s. θ (theta) staat voor alle gewichten samen.</p>
      ${kader('Softmax', '<p class="formule">π<sub>θ</sub>(s, a) = e<sup>Q̂<sub>θ</sub>(s, a)</sup> / Σ<sub>a′</sub> e<sup>Q̂<sub>θ</sub>(s, a′)</sup></p><p>Elke actie krijgt een positieve kans, en samen zijn ze 1. Een hogere Q̂ geeft een grotere kans.</p>')}`);
    const d = demo(root, 'Argmax en softmax', '<p>Q(links) = 2. Verschuif Q(rechts).</p>'), u = add(d, '<div></div>');
    const toon = ({ qr }) => { const a = Math.exp(2), b = Math.exp(qr), z = a + b; u.innerHTML = `<h3 class="kopje">Argmax</h3>${kansbalken([['links', qr <= 2 ? 1 : 0, qr <= 2 ? '1,00' : '0,00', 'dof'], ['rechts', qr > 2 ? 1 : 0, qr > 2 ? '1,00' : '0,00', 'dof']])}<h3 class="kopje" style="margin-top:14px">Softmax</h3>${kansbalken([['links', a / z, k9(a / z)], ['rechts', b / z, k9(b / z)]])}<p class="zacht" style="margin-top:8px">Bij gelijke waarden kiest argmax hier links.</p>`; };
    toon(regelaars(d, [['qr', 'Q(rechts)', -2, 6, .1, 1]], toon, 1).v);
    tekst(root, `<p>Softmax verandert geleidelijk. De waarde van de policy is dan een <b>afleidbare</b> functie van θ. Met de afgeleide weet je in welke richting je alle gewichten tegelijk moet aanpassen. Is één actie veel beter dan de andere, dan is softmax bijna gelijk aan argmax.</p>`);
    check(root, 'Vermenigvuldig alle juiste Q-waarden met 0,01. Wat gebeurt er met de argmax-policy?', [['Ze wordt slechter'], ['Ze blijft optimaal', 'De volgorde blijft gelijk. De waarden zelf zijn wel helemaal fout.'], ['Ze kiest willekeurig']], 1);
  },
});

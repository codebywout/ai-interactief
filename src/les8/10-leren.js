/* Les 8 · deel 1 tot 4: leren, hypotheses, voorspellen, MAP en maximum likelihood */
/* Kleinste kwadraten: veelterm van graad g door de punten */
const veelterm8 = (P, g) => { const n = g + 1, M = Array.from({ length: n }, (_, i) => [...Array.from({ length: n }, (_, j) => som8(P.map(([x]) => x ** (i + j)))), som8(P.map(([x, y]) => y * x ** i))]); for (let i = 0; i < n; i++) { let p = i; for (let r = i; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r; [M[i], M[p]] = [M[p], M[i]]; for (let r = 0; r < n; r++) if (r !== i) { const f = M[r][i] / M[i][i]; M[r] = M[r].map((v, k) => v - f * M[i][k]); } } const c = M.map((r, i) => r[n] / r[i]); return x => som8(c.map((k, i) => k * x ** i)); };
deel(8, 1, 'leren', 'Wat is machine learning?', {
  lead: 'Een agent <b>leert</b> als hij door ervaring beter wordt in een taak. Je schrijft het programma dan niet zelf, maar haalt het uit data.',
  bron: 'Slides 08',
  bouw(root) {
    tekst(root, `<h2>Van data naar functie</h2>
      <p>Je wil ongewenste mails herkennen. Regels schrijven is lastig, maar je hebt wel duizenden mails waarvan je weet of ze spam zijn. Een computer kan daaruit een functie leren: er gaat een mail in, en er komt “spam” of “geen spam” uit.</p>
      ${kader('Supervised learning', '<p>Gegeven:</p><ul><li>een onbekende <b>target function</b> f, die bij elke x het juiste antwoord f(x) geeft;</li><li>een <b>dataset</b> D met voorbeelden (x, f(x));</li><li>een <b>hypothesis space</b> H: de functies die je in aanmerking neemt;</li><li>een <b>loss function</b> loss(h, D), die zegt hoe slecht een functie h bij de data past.</li></ul><p>Zoek de hypothese h in H met de kleinste loss.</p>')}
      <p>Bij de mails is de loss bijvoorbeeld het aantal mails dat fout ingedeeld wordt.</p>
      <h2>Welke functie kies je?</h2>
      <p>De zes volle punten zijn de data. De hypothesis space bestaat uit veeltermen, en jij kiest de graad. Graad 1 is een rechte. De loss is de som van de gekwadrateerde afstanden tussen de punten en de lijn.</p>`);
    const P = [[0, 1.1], [1, 1.5], [2, 2.6], [3, 2.7], [4, 3.9], [5, 4.1]], N = [5.6, 4.7], d = demo(root, 'Een functie door zes punten'), u = add(d, '<div></div>');
    const toon = ({ g }) => { const f = veelterm8(P, g), l = som8(P.map(([x, y]) => (f(x) - y) ** 2)), c = Array.from({ length: 121 }, (_, i) => [i / 20, f(i / 20)]); u.innerHTML = `${lijnSvg([['', c]], { x: [0, 6], y: [0, 6], xt: [0, 2, 4, 6], yt: [0, 2, 4, 6], xl: 'x', yl: 'y', aria: 'Veelterm door zes punten', extra: (X, Y) => P.map(([x, y]) => `<circle class="pt8" cx="${X(x)}" cy="${Y(y)}" r="5"/>`).join('') + `<circle class="pt8 open" cx="${X(N[0])}" cy="${Y(N[1])}" r="5"/>` })}${tabel(null, [['Loss op de data', `<b>${komma(Math.abs(l) < 1e-6 ? 0 : l, 3)}</b>`], ['Fout bij het nieuwe punt (open)', `<b>${komma(Math.abs(f(N[0]) - N[1]), 2)}</b>`]], { cls: 'smal' })}`; };
    toon(regelaars(d, [['g', 'Graad', 1, 5, 1, 1]], toon, 0).v);
    tekst(root, `<p>Met graad 5 gaat de lijn door alle punten. Zo’n hypothese is <b>consistent</b> met de data. Toch voorspelt ze het nieuwe punt slechter dan de rechte. Een kleine loss op de data is dus niet genoeg: je keuze van de hypothesis space telt ook mee.</p>
      <h2>Drie soorten feedback</h2>`);
    add(root, `<section class="vak">${tabel(['Soort', 'Wat krijgt de agent?', 'Voorbeeld'], [['<b>Supervised learning</b>', 'voorbeelden met het juiste antwoord erbij', 'mails met het label spam of geen spam'], ['<b>Unsupervised learning</b>', 'enkel de voorbeelden, zonder antwoord', 'mails zelf in groepen verdelen'], ['<b>Reinforcement learning</b>', 'af en toe een beloning of een straf', 'een spel leren door het vaak te spelen']])}</section>`);
    tekst(root, `<h2>Vijf scholen</h2><p>Er zijn verschillende tradities in machine learning. Ze verschillen in hoe ze kennis voorstellen en hoe ze leren. Deze les gaat over de Bayesians.</p>`);
    add(root, `<section class="vak">${tabel(['School', 'Inspiratie', 'Techniek'], [['Symbolists', 'logica en filosofie', 'inverse deduction'], ['Connectionists', 'neurowetenschap', 'backpropagation'], ['Evolutionaries', 'evolutie', 'genetic programming'], ['<b>Bayesians</b>', 'statistiek', 'probabilistic inference'], ['Analogizers', 'psychologie', 'kernel machines']])}</section>`);
    quiz(root, 'Welke soort leren?', [
      { v: 'Een webwinkel verdeelt klanten in groepen die op elkaar lijken. Niemand zei vooraf welke groepen er zijn.', juist: 1, uitleg: 'Er is geen juist antwoord bij de data.', opties: [['Supervised'], ['Unsupervised'], ['Reinforcement']] },
      { v: 'Een programma voorspelt huizenprijzen uit 5000 verkochte huizen met hun prijs.', juist: 0, uitleg: 'Bij elk voorbeeld staat het juiste antwoord: de prijs.', opties: [['Supervised'], ['Unsupervised'], ['Reinforcement']] },
      { v: 'Een robot krijgt een punt als hij de uitgang van een doolhof vindt.', juist: 2, uitleg: 'De robot hoort niet wat de juiste stap was. Hij krijgt enkel een beloning op het einde.', opties: [['Supervised'], ['Unsupervised'], ['Reinforcement']] },
    ]);
  },
});

const hNet8 = (d, nu = [], x = false) => { const n = d.length + (x ? 1 : 0), p = { H: [Math.max(80, 50 + 45 * (n - 1)), 30] }, m = { H: 'Playlist' }; for (let i = 0; i < n; i++) { p[`D${i}`] = [50 + 90 * i, 120]; m[`D${i}`] = i >= d.length ? 'volgende' : d[i] === null ? '?' : muziek8(d[i]); } return netSvg({ punten: p, namen: m, pijlen: Object.keys(p).slice(1).map(k => `H>${k}`) }, { punt: k => nu.includes(k) ? 'nu' : k !== 'H' && +k[1] < d.length && d[k[1]] !== null ? 'weet' : '', min: 240, aria: 'De playlist bepaalt elk nummer' }); };
const PLT = kop => tabel(['Hypothese', 'Rock', 'Pop', 'Prior'], PL.rock.map((r, i) => [`<b>h${idx8[i + 1]}</b>`, pr8(r), pr8(1 - r), komma(PL.prior[i])]), { cls: 'smal' });
deel(8, 2, 'hypotheses', 'Hypotheses en data', {
  lead: 'Bij <b>Bayesian learning</b> bereken je hoe waarschijnlijk elke mogelijke verklaring is, gegeven wat je gezien hebt.',
  bron: 'Russell &amp; Norvig §20.1 · Slides 08 · Formularium 13',
  bouw(root) {
    tekst(root, `<h2>Welke playlist staat er op?</h2>
      <p>Je kotgenoot zet een van vier playlists op, in willekeurige volgorde. Je hoort de nummers door de muur, maar je weet niet welke playlist het is. Elke playlist is een <b>hypothese</b> h<sub>i</sub>. De nummers die je hoort, zijn de <b>data</b> d.</p>`);
    add(root, `<section class="vak">${PLT()}<p class="zacht" style="margin-top:10px">Een nummer kan meermaals voorkomen. De kans op rock blijft dus bij elk nummer dezelfde.</p></section>`);
    tekst(root, `<p>De laatste kolom zegt hoe vaak je kotgenoot elke playlist kiest. Dat weet je nog voor je iets hoort.</p>
      ${kader('Drie kansen', `<ul><li>De <b>prior</b> P(h<sub>i</sub>) is de kans op een hypothese voor je data ziet.</li><li>De <b>likelihood</b> P(d | h<sub>i</sub>) is de kans op deze data als h<sub>i</sub> waar is.</li><li>De <b>posterior</b> P(h<sub>i</sub> | d) is de kans op de hypothese nadat je de data zag.</li></ul><p>Bayes’ rule verbindt ze:</p><p class="formule">P(h<sub>i</sub> | d) = α P(d | h<sub>i</sub>) P(h<sub>i</sub>)</p><p>α zorgt dat de posteriors samen 1 zijn.</p>`)}
      <h2>De likelihood van een hele reeks</h2>
      <p>We nemen aan dat de voorbeelden <b>i.i.d.</b> zijn, <i>independent and identically distributed</i>. Als je de playlist kent, zegt het ene nummer niets over het andere, en elk nummer volgt dezelfde kansen. Dan mag je vermenigvuldigen:</p>
      <p class="formule">${L8('P(d | h<sub>i</sub>) = ∏<sub>j</sub> P(d<sub>j</sub> | h<sub>i</sub>)')}</p>
      <p>Als Bayesian network is de playlist de ouder van elk nummer. Leren is hier dus gewone inference: je zoekt P(Playlist | nummers).</p>`);
    const st = [{ t: 'Je hoorde nog niets. De kans op elke playlist is de prior.', fig: hNet8([null, null, null], ['H']), rest: kansbalken(PL.prior.map((p, i) => [`h${idx8[i + 1]}`, p, komma(p)])) }], R = [1, 1, 0];
    R.forEach((v, n) => { const d = R.slice(0, n + 1), l = lik8(d), p = post8(d), s = som8(l.map((x, i) => x * PL.prior[i])); st.push({ soort: n === 2 ? 'goed' : '', t: `Je hoort <b>${muziek8(v)}</b>. ${['Een playlist met veel rock past daar beter bij, dus haar kans stijgt.', 'Vermenigvuldig opnieuw met de kans op rock. h₄ bestaat enkel uit rock en stijgt nu snel.', 'In h₄ staat geen pop. De likelihood van h₄ wordt 0, dus deze hypothese valt weg. h₂ en h₃ blijven over.'][n]}`, fig: hNet8([...d, null, null].slice(0, 3), ['H']), rest: tabel(['', 'Likelihood', '· prior', 'Posterior'], l.map((x, i) => [`<b>h${idx8[i + 1]}</b>`, `${d.map(q => komma(q ? PL.rock[i] : 1 - PL.rock[i])).join(' · ')}`, komma(x * PL.prior[i], 4), `<b>${komma(p[i])}</b>`]), { cls: 'smal' }) + `<p class="zacht" style="margin-top:8px">De derde kolom telt op tot ${komma(s, 4)}. Deel door die som.</p>` }); });
    const stop = stapblad(root, st, { min: 110 });
    tekst(root, `<h2>Probeer zelf</h2><p>Laat nummers spelen en kijk hoe de posterior verandert.</p>`);
    const el = demo(root, 'Door de muur', '<div data-u></div><div class="rij" style="margin-top:12px"><button type="button" data-n="1">+ rock</button><button type="button" data-n="0">+ pop</button><button type="button" data-n="x">Opnieuw</button></div>'); let d = [];
    const teken = () => { const r = d.filter(x => x).length; $('[data-u]', el).innerHTML = `<p>${d.length ? `${r} keer rock, ${d.length - r} keer pop` : 'Nog niets gehoord'}</p>${kansbalken(post8(d).map((p, i) => [`h${idx8[i + 1]}`, p, komma(p)]))}`; };
    el.addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (!b) return; if (b.dataset.n === 'x') d = []; else if (d.length < 60) d.push(+b.dataset.n); teken(); }); teken();
    tekst(root, `<p>De volgorde van de nummers maakt niet uit, enkel hoeveel je er van elke soort hoorde. Met veel data gaat de posterior van elke foute hypothese naar 0, zolang de juiste hypothese een prior boven 0 heeft.</p>`);
    check(root, 'Je geeft een hypothese prior 0. Hoeveel data heb je nodig om ze toch waarschijnlijk te vinden?', [['Veel data', 'De likelihood kan groot zijn, maar je vermenigvuldigt ze met 0.'], ['Dat lukt nooit', '0 maal eender welke likelihood blijft 0. Sluit daarom niets volledig uit wat nog kan.']], 1);
    return stop;
  },
});

deel(8, 3, 'voorspellen', 'Voorspellen met alle hypotheses', {
  lead: 'Je hoeft geen hypothese te kiezen. Een <b>Bayesian prediction</b> laat elke hypothese meetellen, volgens haar kans.',
  bron: 'Russell &amp; Norvig §20.1 · Slides 08 · Formularium 13',
  bouw(root) {
    const p = post8([1, 1]);
    tekst(root, `<h2>Wat komt er hierna?</h2>
      <p>Je hoorde twee keer rock. Hoe groot is de kans dat het volgende nummer ook rock is? Je weet niet zeker welke playlist speelt, dus neem je een gewogen gemiddelde:</p>
      ${kader('Bayesian prediction', `<p class="formule">P(X | d) = Σ<sub>i</sub> P(X | h<sub>i</sub>) P(h<sub>i</sub> | d)</p><p>X is wat je wil voorspellen. Elke hypothese voorspelt iets, en haar posterior is het gewicht.</p>`)}`);
    add(root, `<section class="vak">${hNet8([1, 1], ['D2'], true)}${tabel(['', 'P(rock | h)', 'Posterior', 'Product'], p.map((x, i) => [`<b>h${idx8[i + 1]}</b>`, komma(PL.rock[i]), komma(x), komma(x * PL.rock[i])]), { cls: 'smal' })}<p style="margin-top:10px">De som van de producten is <b>${komma(voorspel8(p))}</b>. Dat is de kans op rock.</p></section>`);
    tekst(root, `<h2>Waarom mag dat?</h2><p>Je voert de hypothese in en sommeert ze weer uit. Dat ken je uit les 7:</p>`);
    add(root, `<section class="vak">${afl8([['P(X | d)', 'gevraagd'], ['Σ<sub>i</sub> P(X, h<sub>i</sub> | d)', 'h<sub>i</sub> invoeren en uitsommeren'], ['Σ<sub>i</sub> P(X | h<sub>i</sub>, d) P(h<sub>i</sub> | d)', 'product rule'], ['Σ<sub>i</sub> P(X | h<sub>i</sub>) P(h<sub>i</sub> | d)', 'als je h<sub>i</sub> kent, voegt d niets toe: X ⊥ d | h<sub>i</sub>']])}</section>`);
    tekst(root, `${kader('Goed, maar duur', '<p>Als de prior klopt, is deze voorspelling <b>optimaal</b>: elke andere manier van voorspellen is gemiddeld minder vaak juist. Het nadeel is de som. In de praktijk zijn er vaak heel veel of zelfs oneindig veel hypotheses.</p>', 'let')}`);
    check(root, 'Alle posteriors zijn gelijk. Wat is de kans dat het volgende nummer rock is?', [['0,55', 'Het gemiddelde van 0,1, 0,4, 0,7 en 1 is 2,2 / 4.'], ['0,5', 'De playlists bevatten samen iets meer rock dan pop.'], ['1', 'Dat geldt enkel als h₄ zeker is.']], 0);
  },
});

deel(8, 4, 'map', 'MAP en maximum likelihood', {
  lead: 'Zijn er te veel hypotheses, dan kies je er één. Dat kan met de posterior (<b>MAP</b>) of enkel met de likelihood (<b>ML</b>).',
  bron: 'Russell &amp; Norvig §20.1 · Slides 08 · Formularium 13',
  bouw(root) {
    tekst(root, `${kader('Twee vereenvoudigingen', `<p>De <b>maximum a posteriori</b> hypothese (MAP) heeft de grootste posterior:</p><p class="formule">h<sub>MAP</sub> = argmax P(d | h<sub>i</sub>) P(h<sub>i</sub>)</p><p>De <b>maximum likelihood</b> hypothese (ML) heeft de grootste likelihood:</p><p class="formule">h<sub>ML</sub> = argmax P(d | h<sub>i</sub>)</p><p>argmax is de hypothese waarvoor de waarde het grootst is, en niet die waarde zelf.</p>`)}
      <p>Je voorspelt daarna alsof de gekozen hypothese zeker waar is. Je hoeft voor MAP niet te normaliseren, want α is voor elke hypothese hetzelfde.</p>
      <h2>Vergelijk de drie</h2><p>Stel dat je alleen rock hoort. De grafiek toont de kans die elke methode geeft aan nog een rocknummer.</p>`);
    const M = 10, rij = Array.from({ length: M + 1 }, (_, n) => { const d = Array(n).fill(1), p = post8(d); return { n, p, b: voorspel8(p), map: top8(p), ml: n ? top8(lik8(d)) : null }; });
    const d = demo(root, 'Alleen maar rock', '<ul class="sleutel"><li><i class="nu"></i>Bayesian</li><li><i class="lijn8 rood8"></i>MAP</li><li><i class="lijn8 groen8"></i>ML</li></ul>'), u = add(d, '<div></div>');
    const toon = ({ n }) => { const r = rij[n], h = i => i === null ? 'nog geen: elke likelihood is 1' : `h${idx8[i + 1]}`; u.innerHTML = `${lijnSvg([['drie', rij.slice(1).map(q => [q.n, PL.rock[q.ml]])], ['twee-', rij.map(q => [q.n, PL.rock[q.map]])], ['', rij.map(q => [q.n, q.b])]], { x: [0, M], y: [0, 1.05], xt: [0, 2, 4, 6, 8, 10], yt: [0, .5, 1], xl: 'aantal rocknummers', yl: 'P(volgende is rock)', aria: 'Voorspelling per methode', extra: (X, Y) => `<path class="nu8" d="M${X(n)} ${Y(1.05)}V${Y(0)}"/>` })}${tabel(['Methode', 'Hypothese', 'P(rock)'], [['Bayesian', 'alle vier', `<b>${komma(r.b)}</b>`], ['MAP', h(r.map), `<b>${komma(PL.rock[r.map])}</b>`], ['ML', h(r.ml), `<b>${r.ml === null ? '–' : komma(PL.rock[r.ml])}</b>`]], { cls: 'smal gelijk8' })}`; };
    toon(regelaars(d, [['n', 'Rocknummers', 0, M, 1, 3]], toon, 0).v);
    const e4 = rij.findIndex(r => r.map === 3);
    tekst(root, `<p>ML kiest h₄ al na één rocknummer, want niets past daar beter bij. MAP kijkt ook naar de prior en kiest h₄ pas na ${e4} nummers. Vanaf dan zegt MAP dat pop onmogelijk is, terwijl de Bayesian prediction nog voorzichtig is: ${komma(rij[e4].b, 2)}. Met meer data komen de drie dichter bij elkaar.</p>
      ${kader('Wanneer is MAP gelijk aan ML?', '<p>Als de prior <b>uniform</b> is, dus gelijk voor elke hypothese. Dan is P(h<sub>i</sub>) een constante en verandert ze niets aan de argmax. Ook met heel veel data geven ze meestal hetzelfde, omdat de likelihood dan zwaarder weegt dan de prior.</p>')}`);
    add(root, `<section class="vak"><h2>Overzicht</h2>${tabel(['', 'Gebruikt de prior?', 'Kiest één hypothese?'], [['<b>Bayesian</b>', 'ja', 'nee, een gewogen gemiddelde'], ['<b>MAP</b>', 'ja', 'ja, met de grootste posterior'], ['<b>ML</b>', 'nee', 'ja, met de grootste likelihood']])}</section>`);
    const q = [1, 1, 1, 1, 0, 0, 0], pq = post8(q), lq = lik8(q);
    quiz(root, 'Vier keer rock en drie keer pop', [
      { v: 'Wat is de ML-hypothese?', juist: top8(lq) - 1, uitleg: `De likelihoods zijn ${lq.map((x, i) => `h${idx8[i + 1]}: ${komma(x, 4)}`).join(', ')}.`, opties: [['h₂'], ['h₃'], ['h₄']] },
      { v: 'Wat is de MAP-hypothese?', juist: top8(pq) - 1, uitleg: `Vermenigvuldig met de prior: ${lq.map((x, i) => `h${idx8[i + 1]}: ${komma(x * PL.prior[i], 4)}`).join(', ')}.`, opties: [['h₂'], ['h₃'], ['h₄']] },
    ]);
  },
});

/* Les 8 · deel 5 tot 7: de parameters van een netwerk leren door te tellen */
deel(8, 5, 'netwerkleren', 'Een Bayesian network leren', {
  lead: 'De getallen in een Bayesian network verzin je niet. Je leert ze uit data.',
  bron: 'Russell &amp; Norvig §20.2 · Slides 08',
  bouw(root) {
    tekst(root, `<h2>Structuur en parameters</h2>
      <p>Een netwerk bestaat uit pijlen (de <b>structuur</b>) en uit getallen in de tabellen (de <b>parameters</b>). De pijlen teken je zelf, want je weet meestal welke variabele een invloed heeft op welke andere. De juiste getallen ken je niet. In deze cursus leer je dus enkel de parameters. Je kan ook de structuur leren, maar dat hoort niet bij de cursus.</p>
      <p>Een hypothese is nu één keuze voor alle parameters samen. We schrijven die parameters als λ (lambda) of θ (theta). Een kans kan elk getal tussen 0 en 1 zijn, dus er zijn oneindig veel hypotheses.</p>
      <h2>Twee vragen vooraf</h2><p>Hoe je leert, hangt af van je data en van wat je wil weten.</p>`);
    const A = rijen8('RL', '11 10 00'), B = rijen8('RL', '11 1? ?0');
    add(root, `<div class="twee"><section class="vak"><h2>Fully observed</h2><p>In elk voorbeeld ken je de waarde van elke variabele.</p>${data8(RL, A)}</section><section class="vak"><h2>Partially observed</h2><p>In sommige voorbeelden ontbreken er waarden.</p>${data8(RL, B, (r, x) => r[x] === null ? 'nu' : '')}</section></div>`);
    add(root, `<section class="vak">${tabel(['', 'Eén getal per parameter', 'Een verdeling over elke parameter'], [['<b>Fully observed</b>', 'tellen (deel 6 tot 9)', 'Beta distribution (deel 10 en 11)'], ['<b>Partially observed</b>', 'EM algorithm (deel 12 tot 15)', 'niet in deze les']])}</section>`);
    tekst(root, `<p>Eén getal per parameter heet een <b>point estimate</b>. ML en MAP geven allebei een point estimate.</p>`);
    check(root, 'Een ziekenhuis heeft gegevens van 1000 patiënten. Niet elke patiënt kreeg elke test. Wat heb je?', [['Fully observed data', 'Bij wie een test niet kreeg, ontbreekt de uitslag.'], ['Partially observed data', 'Dat is in de geneeskunde bijna altijd zo.']], 1);
  },
});

const DA = [1, 1, 0, 1, 1, 0, 1, 1, 0, 1], RD = rijen8('RL', '11 11 10 11 00 00 01 00 00 10');
deel(8, 6, 'tellen', 'Maximum likelihood is tellen', {
  lead: 'De maximum likelihood parameters zijn de verhoudingen in je data. Je hoeft enkel te tellen.',
  bron: 'Russell &amp; Norvig §20.2.1 · Slides 08',
  bouw(root) {
    const h = som8(DA), t = DA.length - h, L = x => x ** h * (1 - x) ** t;
    tekst(root, `<h2>Eén variabele</h2>
      <p>Je noteert tien dagen of je bus op tijd was. Dat was ${h} keer zo. Noem λ de kans dat de bus op tijd is. Voor één dag is de kans dan λ (op tijd) of 1 − λ (te laat).</p>
      <p>De dagen zijn i.i.d., dus de likelihood van alle dagen samen is een product:</p>
      <p class="formule">${L8(`P(d | λ) = λ<sup>${h}</sup> (1 − λ)<sup>${t}</sup>`)}</p>
      <p>Verschuif λ en zoek de waarde die de data het waarschijnlijkst maakt.</p>`);
    const d = demo(root, 'Zoek de top'), u = add(d, '<div></div>'), top = L(h / DA.length);
    const toon = ({ l }) => { u.innerHTML = `${lijnSvg([['', Array.from({ length: 101 }, (_, i) => [i / 100, L(i / 100) / top])]], { x: [0, 1], y: [0, 1.08], xt: [0, .25, .5, .75, 1], xl: 'λ', yl: 'P(d | λ)', aria: 'Likelihood', extra: (X, Y) => `<path class="nu8" d="M${X(l)} ${Y(0)}V${Y(L(l) / top)}"/><circle class="pt8" cx="${X(l)}" cy="${Y(L(l) / top)}" r="6"/>` })}<p class="midden8">P(d | λ) = ${komma(l)}<sup>${h}</sup> · ${komma(1 - l)}<sup>${t}</sup> = <b>${komma(L(l), 5)}</b></p>`; };
    toon(regelaars(d, [['l', 'λ', 0, 1, .05, .4]], toon).v);
    tekst(root, `<p>De top ligt bij λ = ${komma(h / DA.length)}. Dat is ${h} van de ${DA.length} dagen.</p>
      <h2>Het bewijs</h2>
      <p>Schrijf |A| voor het aantal voorbeelden waarin A waar is. Om het maximum te vinden, neem je eerst de logaritme. Die maakt van een product een som, en de top blijft op dezelfde plaats. Daarna stel je de afgeleide gelijk aan 0.</p>`);
    add(root, `<section class="vak">${tabel(null, [['P(d | λ) = λ<sup>|A|</sup> (1 − λ)<sup>|¬A|</sup>', 'likelihood van i.i.d. data'], ['log P(d | λ) = |A| log λ + |⁠¬A| log(1 − λ)', 'logaritme nemen'], ['|A| / λ − |¬A| / (1 − λ) = 0', 'afgeleide gelijkstellen aan 0'], ['|A| (1 − λ) = |¬A| λ', 'beide kanten maal λ (1 − λ)'], ['<b>λ = |A| / (|A| + |¬A|)</b>', 'λ afzonderen']].map(([a, b]) => [L8(a), b]))}</section>`);
    tekst(root, `<h2>Twee variabelen</h2>
      <p>Als het regent, komt je huisgenoot vaker te laat. Het netwerk is Regen → Te laat, met drie parameters: λ₀ = P(R), λ₁ = P(L | R) en λ₂ = P(L | ¬R). In de data staat 1 voor waar en 0 voor onwaar.</p>`);
    const P = params8(RL), th = tel8(RL, RD), fig = p => `<div class="leer">${netSvg(RL, { min: 130, punt: x => p?.x === x ? 'nu' : p && x in p.v ? 'weet' : '' })}${data8(RL, RD, klas8(p))}</div>`;
    const tl = p => { const r = RD.filter(w => past8(w, p.v)), e = r.filter(w => w[p.x]).length; return [e, r.length]; };
    const stop = stapblad(root, [{ t: 'Tien dagen, met telkens of het regende (R) en of je huisgenoot te laat was (L).', fig: fig() }, ...P.map((p, i) => { const [e, n] = tl(p); return { soort: i === 2 ? 'goed' : '', t: `${['Voor λ₀ = P(R) tellen alle rijen mee.', 'Voor λ₁ = P(L | R) tellen enkel de dagen mee waarop het regende.', 'Voor λ₂ = P(L | ¬R) tellen enkel de droge dagen mee.'][i]} In ${e} van die ${n} rijen staat een 1 bij ${p.x}.`, fig: fig(p), rest: tabel(['Parameter', 'Tellen', 'Waarde'], P.slice(0, i + 1).map(q => [`<b>${naam8[q.k]}</b>`, tl(q).join(' / '), `<b>${komma(th[q.k], 2)}</b>`]), { cls: 'smal' }) }; })], { min: 110 });
    tekst(root, `${kader('Algemene regel', '<p class="formule">P(X = x | ouders = v) = |X = x en ouders = v| / |ouders = v|</p><p>Kijk enkel naar de voorbeelden waarin de ouders de waarden v hebben. Tel in hoeveel daarvan X de waarde x heeft.</p>')}
      <h2>Waarom mag je elke parameter apart tellen?</h2>
      <p>De likelihood is het product van de factoren van alle knopen, voor alle voorbeelden:</p>
      <p class="formule">${L8('P(d | λ) = λ₀<sup>|R|</sup> (1−λ₀)<sup>|¬R|</sup> · λ₁<sup>|R∧L|</sup> (1−λ₁)<sup>|R∧¬L|</sup> · λ₂<sup>|¬R∧L|</sup> (1−λ₂)<sup>|¬R∧¬L|</sup>')}</p>
      <p>Na de logaritme staat elke parameter in een eigen deel van de som. In de afgeleide naar λ₁ vallen de andere delen weg. Zo krijg je drie keer hetzelfde probleem als bij de bus.</p>`);
    check(root, `Je voegt een droge dag toe waarop je huisgenoot op tijd was. Welke parameters veranderen?`, [['Enkel λ₂', 'De nieuwe dag telt ook mee voor λ₀: er zijn nu minder regendagen in verhouding.'], ['λ₀ en λ₂', 'λ₁ kijkt enkel naar regendagen en blijft gelijk.'], ['Alle drie', 'λ₁ kijkt enkel naar regendagen.']], 1);
    return stop;
  },
});

const RT = { punten: { R: [140, 30], A: [70, 120], B: [210, 120] }, pijlen: ['R>A', 'R>B'], volg: ['R', 'A', 'B'], namen: { R: 'Regen', A: 'Ana laat', B: 'Bo laat' } };
deel(8, 7, 'tying', 'Parameter tying', {
  lead: 'Bij <b>parameter tying</b> delen verschillende knopen dezelfde tabel. Je hebt dan minder parameters, en meer data per parameter.',
  bron: 'Slides 08',
  bouw(root) {
    const D = rijen8('RAB', '111 111 110 100 010 000 000 000'), t = tel8(RT, D), P = params8(RT), tel = (x, r) => { const l = D.filter(d => d.R === r); return [som8(l.map(d => d[x])), l.length]; };
    tekst(root, `<h2>Twee huisgenoten</h2><p>Ana en Bo komen allebei soms te laat, en vaker als het regent. Met een eigen tabel voor elk zijn er vijf parameters. Neem je aan dat regen op allebei evenveel invloed heeft, dan kunnen ze één tabel delen. Dan zijn er drie.</p>`);
    const d = demo(root, 'Acht dagen'); let u;
    const k = add(d, '<div></div>'), f = add(d, `<div class="leer" style="margin-top:12px">${netSvg(RT, { min: 220 })}${data8(RT, D)}</div>`); u = add(d, '<div style="margin-top:12px"></div>');
    keuze(k, 'Tabellen', [['apart', 'Eigen tabellen'], ['samen', 'Gedeelde tabel']], 'apart', v => { const r = (q, n) => { const a = tel('A', q), b = tel('B', q), s = [a[0] + b[0], a[1] + b[1]], g = ([e, m]) => `${e} / ${m} = <b>${komma(e / m, 2)}</b>`; return [n, ...(v === 'apart' ? [g(a), g(b)] : [g(s), g(s)])]; }; u.innerHTML = `${tabel(['', 'Ana', 'Bo'], [r(1, 'P(laat | regen)'), r(0, 'P(laat | droog)')], { cls: 'smal' })}<p style="margin-top:10px">${v === 'apart' ? 'Elke parameter steunt op 4 voorbeelden.' : 'Ana en Bo tellen samen. Elke parameter steunt nu op 8 voorbeelden.'}</p>`; });
    tekst(root, `<p>In de likelihood tel je de exponenten van de gedeelde parameters gewoon op. Leren blijft dus tellen, maar je telt over alle knopen met dezelfde tabel.</p>
      <h2>Tying in een hidden Markov model</h2>
      <p>In een HMM (les 7) is de transition matrix op elk tijdstip dezelfde. Dat is parameter tying. Zie je een reeks van 1000 toestanden, dan heb je 999 voorbeelden van een overgang, en niet één per tijdstip.</p>
      ${kader('Voorbeeld: typfouten verbeteren', '<p>De hidden state is de letter die je bedoelde. De waarneming is de letter die je typte. Uit gewone teksten leer je welke letter vaak op welke volgt: de transition matrix. Uit voorbeelden van typwerk leer je welke toetsen verwisseld worden: de emission matrix.</p><p>Typ je “jallo”, dan zoekt Viterbi het waarschijnlijkste bedoelde woord: “hallo”. De h ligt naast de j op het toetsenbord.</p>', 'vb')}`);
    quiz(root, 'Tel zelf', [
      { v: 'Je zag de toestanden g g w w g w w w. Wat is de ML-schatting van P(w | g)?', juist: 1, uitleg: 'Vanuit g vertrekken drie overgangen: g→g, g→w en g→w. Twee daarvan gaan naar w.', opties: [['1/2'], ['2/3'], ['5/8', 'Dat is het aandeel van w in de reeks, en niet een kans na g.']] },
      { v: 'En van P(g | w)?', juist: 0, uitleg: 'Vanuit w vertrekken vier overgangen: w→w, w→g, w→w en w→w. De laatste w heeft geen opvolger.', opties: [['1/4'], ['1/5', 'De laatste w telt niet mee, want daarna komt niets.'], ['1/3']] },
    ]);
  },
});

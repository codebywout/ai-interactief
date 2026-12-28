/* Les 7 · deel 15 tot 18: hidden Markov models */
const Vb = [1, 0, 1], sub = t => '₀₁₂₃₄₅'[t], hoor = v => v ? 'geluid' : 'stil', rijS = (kop, o, n = 4) => tabel(['', ...kop], HM.S.map(s => [HM.naam[s], ...o.map(f => typeof f === 'function' ? f(s) : komma(f[s], n))]), { cls: 'smal' });
deel(7, 15, 'hmm', 'Hidden Markov models', {
  lead: 'Soms verandert de wereld in de tijd, en zie je enkel een spoor van wat er echt gebeurt. Dat modelleer je met een <b>hidden Markov model</b> (HMM).',
  bron: 'Russell &amp; Norvig §14.3.1 · Slides 07 · Formularium 14',
  bouw(root) {
    tekst(root, `<h2>Markov chain</h2>
      <p>Je kotgenoot werkt of gamet, en wisselt af en toe. We bekijken dat elk uur. Wat er het volgende uur gebeurt, hangt enkel af van wat er nu gebeurt. Dat is een <b>Markov chain</b>:</p>
      <p class="formule">${L7('P(x<sub>t</sub> | x₁,…,x<sub>t−1</sub>) = P(x<sub>t</sub> | x<sub>t−1</sub>)')}</p>
      <p>Als Bayesian network is dat een rij knopen met telkens een pijl naar de volgende. Ken je het heden, dan leert het verleden je niets meer over de toekomst. Dat volgt uit d-separation: de knoop van nu blokkeert het enige pad.</p>
      <h2>Je ziet de toestand niet</h2>
      <p>De deur is dicht, dus je ziet niet wat je kotgenoot doet. Je hoort wel elk uur geluid, of het is stil. De toestand H<sub>t</sub> is <b>hidden</b>, en V<sub>t</sub> is wat je waarneemt.</p>`);
    add(root, `<section class="vak">${hNet([null, null, null, null])}<div class="twee">${tabel(['Van \\ naar', 'gamet', 'werkt'], HM.S.map(s => [`<b>${HM.naam[s]}</b>`, ...HM.S.map(r => komma(HM.T[s][r]))]), { cls: 'smal' })}${tabel(['Toestand', 'P(geluid)', 'P(stil)'], HM.S.map(s => [`<b>${HM.naam[s]}</b>`, komma(uitH(1, s)), komma(uitH(0, s))]), { cls: 'smal' })}</div><p class="zacht" style="margin-top:10px">In het eerste uur is de kans op elke toestand 0,5.</p></section>`);
    tekst(root, `${kader('Hidden Markov model', '<ul><li>De <b>transition matrix</b> bevat P(h<sub>t</sub> | h<sub>t−1</sub>): hoe de toestand verandert.</li><li>De <b>emission matrix</b> of het <b>sensor model</b> bevat P(v<sub>t</sub> | h<sub>t</sub>): wat je waarneemt in elke toestand.</li><li>P(h₁) is de kans op elke begintoestand.</li></ul>')}
      <p>De twee matrices zijn voor elk tijdstip dezelfde. Dat heet <b>parameter tying</b>. Daardoor heb je even weinig getallen nodig voor 3 uur als voor 3000 uur.</p>
      <p>Een HMM is een gewoon Bayesian network, dus de factorization is opnieuw één factor per knoop. De notatie v<sub>1:T</sub> betekent v₁ tot en met v<sub>T</sub>, en T is het laatste tijdstip:</p>
      <p class="formule">${L7('P(v<sub>1:T</sub>, h<sub>1:T</sub>) = P(h₁) P(v₁ | h₁) ∏<sub>t=2..T</sub> P(h<sub>t</sub> | h<sub>t−1</sub>) P(v<sub>t</sub> | h<sub>t</sub>)')}</p>
      <h2>Vijf vragen</h2>`);
    add(root, `<section class="vak">${tabel(['Naam', 'Vraag', 'Kans'], [['<b>Filtering</b>', 'Wat doet je kotgenoot nu?', 'P(h<sub>t</sub> | v<sub>1:t</sub>)'], ['<b>Prediction</b>', 'Wat doet je kotgenoot straks?', 'P(h<sub>t</sub> | v<sub>1:T</sub>) met t &gt; T'], ['<b>Smoothing</b>', 'Wat deed je kotgenoot toen, nu je alles gehoord hebt?', 'P(h<sub>t</sub> | v<sub>1:T</sub>) met t ≤ T'], ['<b>Likelihood</b>', 'Hoe waarschijnlijk is wat je hoorde?', 'P(v<sub>1:T</sub>)'], ['<b>Most likely path</b>', 'Wat is het waarschijnlijkste verloop?', 'argmax P(h<sub>1:T</sub> | v<sub>1:T</sub>)']].map(([a, b, c]) => [a, b, L7(c)]))}<p class="zacht" style="margin-top:10px">argmax is de keuze waarvoor de kans het grootst is, en niet die kans zelf.</p></section>`);
    check(root, 'Je kent H₃. Welke waarnemingen zeggen dan nog iets over H₄?', [['Alle waarnemingen', 'H₃ blokkeert het pad van V₁, V₂ en V₃ naar H₄.'], ['Enkel V₄ en latere', 'Die hangen af van H₄ of van wat daarna komt.'], ['Geen enkele', 'V₄ is een kind van H₄ en zegt er dus zeker iets over.']], 1);
  },
});

deel(7, 16, 'filtering', 'Filtering en prediction', {
  lead: 'Bij <b>filtering</b> schat je de toestand van nu. Bij elke nieuwe waarneming pas je je vorige schatting aan.',
  bron: 'Slides 07 · Formularium 14',
  bouw(root) {
    const a = alfa7(Vb), f = a.map(normS);
    tekst(root, `<h2>Het forward algorithm</h2>
      <p>Je hoorde geluid, dan niets, dan weer geluid. Is je kotgenoot nu aan het gamen? We houden voor elke toestand één getal bij: α(h<sub>t</sub>), de kans dat je in uur t in die toestand bent <b>en</b> dat je hoorde wat je hoorde.</p>
      ${kader('Forward recursion', `<p class="formule">α(h₁) = P(v₁ | h₁) P(h₁)</p><p class="formule">α(h<sub>t</sub>) = P(v<sub>t</sub> | h<sub>t</sub>) · ${SOM('h<sub>t−1</sub>')}P(h<sub>t</sub> | h<sub>t−1</sub>) α(h<sub>t−1</sub>)</p><p>De som <b>voorspelt</b> de toestand uit de vorige. De factor ervoor <b>verbetert</b> die voorspelling met wat je net hoorde.</p>`)}
      <p>Deze α is een functie van h<sub>t</sub>. Het is niet het getal α waarmee je normaliseert.</p>`);
    const st = [{ t: 'Je kent de drie waarnemingen. We rekenen van uur 1 naar uur 3.', fig: hNet(Vb), rest: '' }];
    Vb.forEach((v, t) => st.push({ t: t ? `<b>Uur ${t + 1}: ${hoor(v)}.</b> Tel voor elke toestand de twee manieren op om er te komen. Vermenigvuldig dan met P(${hoor(v)}).` : `<b>Uur 1: ${hoor(v)}.</b> Er is nog geen vorig uur. Vermenigvuldig P(${hoor(v)}) met de beginkans.`, fig: hNet(Vb, [`H${t + 1}`], t ? [`H${t}`] : []), rest: rijS([`α(h${sub(t + 1)})`], [s => `${komma(uitH(v, s))} · ${t ? `(${HM.S.map(r => `${komma(HM.T[r][s])} · ${komma(a[t - 1][r], 4)}`).join(' + ')})` : komma(HM.start[s])} = <b>${komma(a[t][s], 4)}</b>`]) }));
    st.push({ soort: 'goed', t: `Normaliseer α(h₃). De kans dat je kotgenoot nu gamet, is <b>${pc(f[2].g, 1)}</b>.`, fig: hNet(Vb, [], ['H3']), rest: kansbalken(HM.S.map(s => [HM.naam[s], f[2][s], pc(f[2][s], 1)])) });
    const stop = stapblad(root, st, { min: 110 });
    tekst(root, `<p>Bij een nieuwe waarneming heb je enkel de laatste α nodig. De vorige waarnemingen mag je vergeten. De som van de laatste α is de <b>likelihood</b>: P(v<sub>1:3</sub>) = ${komma(somS(s => a[2][s]), 4)}.</p>
      <h2>Waar komt de formule vandaan?</h2><p>Je leidt ze af met de regels uit deel 2 en de independence in het netwerk:</p>`);
    add(root, `<section class="vak">${afleiding7([['α(h<sub>t</sub>) = P(h<sub>t</sub>, v<sub>1:t</sub>)', 'definitie'], [`${SOM('h<sub>t−1</sub>')}P(h<sub>t−1</sub>, h<sub>t</sub>, v<sub>1:t−1</sub>, v<sub>t</sub>)`, 'h<sub>t−1</sub> invoeren en uitsommeren'], [`${SOM('h<sub>t−1</sub>')}P(v<sub>t</sub> | h<sub>t</sub>, h<sub>t−1</sub>, v<sub>1:t−1</sub>) P(h<sub>t</sub> | h<sub>t−1</sub>, v<sub>1:t−1</sub>) P(h<sub>t−1</sub>, v<sub>1:t−1</sub>)`, 'chain rule'], [`${SOM('h<sub>t−1</sub>')}P(v<sub>t</sub> | h<sub>t</sub>) P(h<sub>t</sub> | h<sub>t−1</sub>) α(h<sub>t−1</sub>)`, 'v<sub>t</sub> hangt enkel af van h<sub>t</sub>, en h<sub>t</sub> enkel van h<sub>t−1</sub>'], [`P(v<sub>t</sub> | h<sub>t</sub>) ${SOM('h<sub>t−1</sub>')}P(h<sub>t</sub> | h<sub>t−1</sub>) α(h<sub>t−1</sub>)`, 'P(v<sub>t</sub> | h<sub>t</sub>) voor de som zetten']])}</section>`);
    tekst(root, `<h2>Prediction</h2><p>Wil je weten wat je kotgenoot straks doet, dan heb je geen nieuwe waarnemingen. Je doet dan enkel de voorspelling, zonder te verbeteren.</p>`);
    const d = demo(root, 'Hoeveel uur vooruit?'), u = add(d, '<div style="margin-top:12px"></div>');
    const toon = ({ u: n }) => { let p = f[2]; for (let i = 0; i < n; i++) { const q = p; p = perS(s => somS(r => HM.T[r][s] * q[r])); } u.innerHTML = kansbalken(HM.S.map(s => [HM.naam[s], p[s], pc(p[s], 1)])); };
    toon(regelaars(d, [['u', 'Uren na uur 3', 0, 10, 1, 1]], toon, 0).v); d.append(u);
    tekst(root, `<p>Hoe verder je vooruitkijkt, hoe minder je waarnemingen nog zeggen. Hier gaat de kans op gamen naar 40 %, wat je ook gehoord hebt.</p>`);
    check(root, 'Waarom vermenigvuldig je bij filtering met P(v<sub>t</sub> | h<sub>t</sub>)?', [['Om te normaliseren', 'Dat doe je op het einde, door te delen door de som.'], ['Om de voorspelling aan te passen aan wat je net waarnam', 'Past de waarneming slecht bij een toestand, dan daalt de kans op die toestand.'], ['Om naar het volgende uur te gaan', 'Dat doe je met P(h<sub>t</sub> | h<sub>t−1</sub>).']], 1);
    return stop;
  },
});

deel(7, 17, 'smoothing', 'Smoothing', {
  lead: 'Bij <b>smoothing</b> kijk je terug. Wat je later hoorde, helpt om te weten wat er vroeger gebeurde.',
  bron: 'Slides 07 · Formularium 14',
  bouw(root) {
    const a = alfa7(Vb), b = beta7(Vb), f = normS(a[1]), g = perS(s => a[1][s] * b[1][s]), n = normS(g);
    tekst(root, `<h2>Verleden en toekomst</h2>
      <p>In uur 2 was het stil. Werkte je kotgenoot toen? In uur 1 en uur 3 hoorde je geluid. Bij filtering in uur 2 ken je uur 3 nog niet. Nu wel, en dat gebruik je ook.</p>
      <p>De kans splitst in een stuk voor het verleden en een stuk voor de toekomst:</p>
      <p class="formule">${L7('P(h<sub>t</sub>, v<sub>1:T</sub>) = P(h<sub>t</sub>, v<sub>1:t</sub>) · P(v<sub>t+1:T</sub> | h<sub>t</sub>) = α(h<sub>t</sub>) · β(h<sub>t</sub>)')}</p>
      <p>Dat mag, want h<sub>t</sub> blokkeert elk pad tussen verleden en toekomst. β (bèta) is de kans op alles wat je <b>later</b> hoorde, als je nu in toestand h<sub>t</sub> bent.</p>
      ${kader('Backward recursion', `<p class="formule">β(h<sub>T</sub>) = 1</p><p class="formule">β(h<sub>t−1</sub>) = ${SOM('h<sub>t</sub>')}P(v<sub>t</sub> | h<sub>t</sub>) P(h<sub>t</sub> | h<sub>t−1</sub>) β(h<sub>t</sub>)</p><p>Je rekent van achter naar voor. Na het laatste tijdstip hoor je niets meer, en daarom begin je met 1.</p>`)}`);
    const stop = stapblad(root, [
      { t: 'We zoeken P(h₂ | v<sub>1:3</sub>): wat gebeurde er in uur 2, nu we ook uur 3 kennen?', fig: hNet(Vb, ['H2']) },
      { t: 'Het verleden ken je al van filtering: α(h₂).', fig: hNet(Vb, ['H2'], ['H1']), rest: rijS(['α(h₂)'], [a[1]]) },
      { t: 'Begin de toekomst achteraan: na uur 3 komt er niets meer, dus β(h₃) = 1.', fig: hNet(Vb, ['H3']), rest: rijS(['β(h₃)'], [b[2]]) },
      { t: 'Ga één uur terug. Tel over de twee mogelijke toestanden in uur 3 op: P(geluid), maal de kans om er vanuit uur 2 te komen, maal β(h₃).', fig: hNet(Vb, ['H2'], ['H3']), rest: rijS(['β(h₂)'], [s => `${HM.S.map(r => `${komma(uitH(1, r))} · ${komma(HM.T[s][r])} · 1`).join(' + ')} = <b>${komma(b[1][s], 4)}</b>`]) },
      { t: `Vermenigvuldig α en β, en normaliseer. De kans dat je kotgenoot in uur 2 gamede, is <b>${pc(n.g, 1)}</b>. Met filtering was dat ${pc(f.g, 1)}. Het geluid in uur 3 maakt gamen in uur 2 waarschijnlijker.`, soort: 'goed', fig: hNet(Vb, [], ['H2']), rest: rijS(['α · β', 'Kans'], [s => `${komma(a[1][s], 4)} · ${komma(b[1][s], 4)} = ${komma(g[s], 4)}`, s => `<b>${komma(n[s])}</b>`]) },
    ], { min: 140 });
    tekst(root, `<h2>Waar komt de formule voor β vandaan?</h2>`);
    add(root, `<section class="vak">${afleiding7([['β(h<sub>t−1</sub>) = P(v<sub>t:T</sub> | h<sub>t−1</sub>)', 'definitie'], [`${SOM('h<sub>t</sub>')}P(h<sub>t</sub>, v<sub>t</sub>, v<sub>t+1:T</sub> | h<sub>t−1</sub>)`, 'h<sub>t</sub> invoeren en uitsommeren'], [`${SOM('h<sub>t</sub>')}P(h<sub>t</sub> | h<sub>t−1</sub>) P(v<sub>t</sub> | h<sub>t</sub>) P(v<sub>t+1:T</sub> | h<sub>t</sub>)`, 'chain rule, en schrappen wat h<sub>t</sub> blokkeert'], [`${SOM('h<sub>t</sub>')}P(v<sub>t</sub> | h<sub>t</sub>) P(h<sub>t</sub> | h<sub>t−1</sub>) β(h<sub>t</sub>)`, 'definitie van β']])}</section>`);
    tekst(root, `<p>In het laatste uur geven filtering en smoothing hetzelfde: β is daar 1, dus er is geen toekomst om rekening mee te houden.</p>`);
    check(root, 'Welke waarnemingen zitten in β(h₂) als er vijf tijdstippen zijn?', [['v₁ en v₂', 'Die zitten in α(h₂).'], ['v₂ tot en met v₅', 'v₂ zit al in α(h₂) en zou je dan twee keer tellen.'], ['v₃, v₄ en v₅', 'β gaat enkel over wat na tijdstip 2 komt.']], 2);
    return stop;
  },
});

deel(7, 18, 'viterbi', 'Het waarschijnlijkste pad', {
  lead: 'Het <b>Viterbi algorithm</b> zoekt de reeks toestanden die in haar geheel het waarschijnlijkst is.',
  bron: 'Slides 07 · Formularium 14',
  bouw(root) {
    const m = mu7(Vb), h = viterbi7(Vb), P = { b: s => uitH(Vb[0], s) * HM.start[s] * m[0][s] }, mx = (t, s) => HM.S.map(r => uitH(Vb[t], r) * HM.T[s][r] * m[t][r]);
    tekst(root, `<h2>Van som naar maximum</h2>
      <p>Met drie uren en twee toestanden zijn er 2³ = 8 mogelijke paden. Je zou ze allemaal kunnen berekenen, maar dat aantal groeit exponentieel met de tijd. Viterbi werkt zoals de backward recursion, met een <b>maximum</b> in plaats van een som. We noemen het resultaat μ (mu):</p>
      ${kader('Viterbi', `<p class="formule">μ(h<sub>T</sub>) = 1</p><p class="formule">μ(h<sub>t−1</sub>) = max<sub>h<sub>t</sub></sub> P(v<sub>t</sub> | h<sub>t</sub>) P(h<sub>t</sub> | h<sub>t−1</sub>) μ(h<sub>t</sub>)</p><p>μ(h<sub>t</sub>) is de kans van het <b>beste vervolg</b> vanuit h<sub>t</sub>. Daarna loop je van voor naar achter en kies je telkens de beste toestand:</p><p class="formule">h₁* = argmax P(v₁ | h₁) P(h₁) μ(h₁)</p><p class="formule">h<sub>t</sub>* = argmax P(v<sub>t</sub> | h<sub>t</sub>) P(h<sub>t</sub> | h<sub>t−1</sub>*) μ(h<sub>t</sub>)</p><p>Het sterretje duidt de gekozen toestand aan.</p>`)}`);
    const st = [{ t: 'Je hoorde geluid, niets, geluid. Begin achteraan met μ(h₃) = 1.', fig: hNet(Vb, ['H3']), rest: rijS(['μ(h₃)'], [m[2]]) }];
    for (let t = 2; t > 0; t--) st.push({ t: `Bereken μ(h${sub(t)}). Bekijk vanuit elke toestand de twee mogelijkheden voor uur ${t + 1}, en houd de grootste over.`, fig: hNet(Vb, [`H${t}`], [`H${t + 1}`]), rest: rijS(['naar gamet', 'naar werkt', `μ(h${sub(t)})`], [s => komma(mx(t, s)[0], 4), s => komma(mx(t, s)[1], 4), s => `<b>${komma(m[t - 1][s], 4)}</b>`]) });
    Vb.forEach((v, t) => st.push({ soort: t === 2 ? 'goed' : '', t: `${t ? `In uur ${t} koos je <b>${HM.naam[h[t - 1]]}</b>. Vanuit die toestand is` : 'Nu van voor naar achter. In uur 1 is'} <b>${HM.naam[h[t]]}</b> de beste keuze voor uur ${t + 1}.${t === 2 ? ` Het waarschijnlijkste pad is ${h.map(s => `<b>${HM.naam[s]}</b>`).join(', ')}.` : ''}`, fig: hNet(Vb, t === 2 ? [] : [`H${t + 1}`], Array.from({ length: t === 2 ? 3 : t }, (_, i) => `H${i + 1}`)), rest: rijS([`Waarde voor h${sub(t + 1)}`], [s => `${komma(uitH(v, s))} · ${komma(t ? HM.T[h[t - 1]][s] : HM.start[s])} · ${komma(m[t][s], 4)} = <b>${komma(uitH(v, s) * (t ? HM.T[h[t - 1]][s] : HM.start[s]) * m[t][s], 4)}</b>`]) }));
    const stop = stapblad(root, st, { min: 110 });
    tekst(root, `<h2>Alles samen</h2><p>Klik op een uur om te kiezen of je geluid hoort. De tabel toont de kans dat je kotgenoot in dat uur <b>gamet</b>.</p>`);
    const el = demo(root, 'Vijf uur luisteren', '<div data-t></div>'); let V = [1, 1, 0, 1, 0];
    const teken = () => { const a = alfa7(V).map(normS), al = alfa7(V), b = beta7(V), g = al.map((x, t) => normS(perS(s => x[s] * b[t][s]))), p = viterbi7(V), r = (n, l) => `<tr><th scope="row">${n}</th>${l.map(x => `<td>${x}</td>`).join('')}</tr>`; $('[data-t]', el).innerHTML = `<table class="rooster uren7"><tr><th>Uur</th>${V.map((_, t) => `<th scope="col">${t + 1}</th>`).join('')}</tr>${r('Geluid', V.map((v, t) => `<button type="button" data-u="${t}" aria-pressed="${!!v}" aria-label="Uur ${t + 1}: ${hoor(v)}">${v ? '✓' : ''}</button>`))}${r('Filtering', a.map(x => pc(x.g)))}${r('Smoothing', g.map(x => pc(x.g)))}${r('Viterbi', p.map(s => `<b>${s === 'g' ? 'gamet' : 'werkt'}</b>`))}</table>`; };
    el.addEventListener('click', e => { const b = e.target.closest('[data-u]'); if (!b) return; const t = b.dataset.u; V[t] = 1 - V[t]; teken(); $(`[data-u="${t}"]`, el).focus({ preventScroll: true }); }); teken();
    tekst(root, `<p>Verander uur 5 en kijk naar filtering in uur 1 tot 4: daar verandert niets, want filtering kent de toekomst niet. Smoothing past die uren wel aan.</p>
      ${kader('Pad of losse toestanden?', '<p>Viterbi kiest het beste <b>pad als geheel</b>. Smoothing geeft de kans per uur. Kies je per uur de waarschijnlijkste toestand, dan krijg je niet altijd hetzelfde. Je kan zelfs een pad krijgen dat onmogelijk is, met een overgang die kans 0 heeft.</p>', 'let')}`);
    check(root, 'Wat verander je aan de backward recursion om Viterbi te krijgen?', [['De som wordt een maximum', 'Daarna loop je van voor naar achter om het pad af te lezen.'], ['De begintoestand', 'Allebei beginnen ze achteraan met 1.'], ['De emission matrix', 'Het model blijft hetzelfde. Enkel de vraag is anders.']], 0);
    return stop;
  },
});

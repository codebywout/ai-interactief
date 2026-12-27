/* Opgave 2 · Filteren en smoothing in een verborgen Markovmodel */
(() => {
  const S = ['h', 'c', 'm'], T = { h: { h: .6, c: .3, m: .1 }, c: { h: .3, c: .7, m: 0 }, m: { h: 0, c: .5, m: .5 } }, P0 = { h: .9, c: 0, m: .5 };
  const em = (v, s) => v ? 1 - P0[s] : P0[s];
  function alfa(V) { const a = [Object.fromEntries(S.map(s => [s, em(V[0], s) * +(s === 'h')]))]; for (let t = 1; t < V.length; t++) a.push(Object.fromEntries(S.map(s => [s, em(V[t], s) * S.reduce((q, r) => q + T[r][s] * a[t - 1][r], 0)]))); return a; }
  function beta(V) { const b = [{ h: 1, c: 1, m: 1 }]; for (let t = V.length - 1; t > 0; t--) b.unshift(Object.fromEntries(S.map(s => [s, S.reduce((q, r) => q + em(V[t], r) * T[s][r] * b[0][r], 0)]))); return b; }
  const norm = o => { const n = S.reduce((q, s) => q + o[s], 0); return Object.fromEntries(S.map(s => [s, n ? o[s] / n : 0])); };
  const N = { punten: { H1: [60, 40], H2: [190, 40], H3: [320, 40], V1: [60, 125], V2: [190, 125], V3: [320, 125] }, pijlen: ['H1>H2', 'H2>H3', 'H1>V1', 'H2>V2', 'H3>V3'] };
  const net = (V, nu, ok = []) => netSvg({ ...N, namen: Object.fromEntries([1, 2, 3].flatMap(i => [[`H${i}`, `H${'₁₂₃'[i - 1]}`], [`V${i}`, V[i - 1] === undefined ? `V${'₁₂₃'[i - 1]}` : `V${'₁₂₃'[i - 1]} = ${V[i - 1]}`]])) }, { schaal: 1.25, punt: x => nu.includes(x) ? 'nu' : ok.includes(x) ? 'ok' : x[0] === 'V' && V[x[1] - 1] !== undefined ? 'weet' : '' });
  const model = root => vak(root, 'Het model', `<p>De verborgen toestand H is <b>h</b>, <b>c</b> of <b>m</b>. Je ziet enkel V: 0 of 1. We weten zeker dat H₁ = h.</p><div class="twee">${tabel(['Van \\ naar', 'h', 'c', 'm'], S.map(s => [`<b>${s}</b>`, ...S.map(r => komma(T[s][r]))]), { cls: 'smal' })}${tabel(['Toestand', 'P(V = 0)', 'P(V = 1)'], S.map(s => [`<b>${s}</b>`, komma(P0[s]), komma(1 - P0[s])]), { cls: 'smal' })}</div>`);
  const k = (v, n = 4) => komma(v, n), rij = (o, n = 4) => tabel(['h', 'c', 'm'], [S.map(s => k(o[s], n))], { cls: 'smal' });
  const A2 = alfa([0, 0]), A3 = alfa([0, 0, 1]), B = beta([0, 0, 1]);
  function filteren(root) {
    model(root); const f = norm(A2[1]);
    return stapblad(root, [
      { t: '<b>Filtering</b>: waar ben je nu, gegeven alles wat je tot nu zag? Gevraagd: P(H₂ = h | V₁ = 0, V₂ = 0). We rekenen van voor naar achter met <b>α</b> (alfa).', fig: net([0, 0], ['H2']) },
      { t: 'α op tijdstip 1 is de kans op de toestand maal de kans op wat je zag. H₁ is zeker h, dus c en m zijn 0.', fig: net([0, 0], ['H1']), rest: `<p class="kopje">α(H₁)</p>${tabel(['', 'Berekening', 'α'], S.map(s => [s, `<code>${komma(P0[s])} · ${+(s === 'h')}</code>`, k(A2[0][s])]), { cls: 'smal' })}` },
      { t: 'Voor tijdstip 2: <b>voorspel</b> eerst met de overgangen vanuit h. <b>Verbeter</b> daarna met de kans op V₂ = 0.', fig: net([0, 0], ['H2'], ['H1']), rest: `<p class="kopje">α(H₂)</p>${tabel(['', 'Berekening', 'α'], S.map(s => [s, `<code>${komma(P0[s])} · (${komma(T.h[s])} · 0,9)</code>`, k(A2[1][s])]), { cls: 'smal' })}` },
      { t: `Deel door de som, zodat alles samen 1 is:<br><b>P(H₂ = h | V₁ = 0, V₂ = 0) = 0,486 / (0,486 + 0 + 0,045) = ${k(f.h, 3)}</b><br>In c kun je niet zijn, want daar zie je nooit een 0.`, soort: 'goed', fig: net([0, 0], [], ['H2']), rest: kansbalken(S.map(s => [s, f[s]])) }], { min: 120 });
  }
  function smoothing(root) {
    model(root); const g = Object.fromEntries(S.map(s => [s, A3[1][s] * B[1][s]])), f = norm(g);
    return stapblad(root, [
      { t: '<b>Smoothing</b>: waar was je toen, als je ook weet wat er <b>daarna</b> kwam? Gevraagd: P(H₂ = h | V₁ = 0, V₂ = 0, V₃ = 1).', fig: net([0, 0, 1], ['H2']) },
      { t: 'Het verleden ken je al van de filtering: α(H₂).', fig: net([0, 0, 1], ['H2'], ['H1']), rest: `<p class="kopje">α(H₂)</p>${rij(A3[1])}` },
      { t: 'De toekomst zit in <b>β</b> (bèta): de kans op alles wat je later zag, als je nu in die toestand bent. Na tijdstip 3 komt er niets meer, dus β(H₃) = 1.', fig: net([0, 0, 1], ['H3']), rest: `<p class="kopje">β(H₃)</p>${rij(B[2])}` },
      { t: 'Reken één stap terug. Voor elke toestand op tijdstip 3: kans op V₃ = 1, maal de kans om ernaartoe te gaan.', fig: net([0, 0, 1], ['H2'], ['H3']), rest: `<p class="kopje">β(H₂)</p>${tabel(['', 'Berekening', 'β'], S.map(s => [s, `<code>${S.map(r => `${komma(1 - P0[r])}·${komma(T[s][r])}`).join(' + ')}</code>`, k(B[1][s])]), { cls: 'smal' })}` },
      { t: `Vermenigvuldig verleden en toekomst, en deel door de som:<br><b>P(H₂ = h | alles) = ${k(g.h)} / (${k(g.h)} + 0 + ${k(g.m)}) = ${k(f.h, 3)}</b><br>Dat is lager dan de 0,915 van de filtering. V₃ = 1 past immers slechter bij h.`, soort: 'goed', fig: net([0, 0, 1], [], ['H2']), rest: kansbalken(S.map(s => [s, f[s]])) }], { min: 130 });
  }
  function eigen(root) {
    const V = [0, 0, 1];
    const kk = vak(root, 'Eigen observations', '<p>Kies wat je op elk tijdstip ziet. Vergelijk filtering (enkel het verleden) met smoothing (ook de toekomst).</p>'), z = add(root, '<div class="blad"></div>');
    const teken = () => {
      const a = alfa(V), b = beta(V), som = S.reduce((q, s) => q + a[2][s], 0);
      z.innerHTML = som ? `<section class="vak">${net(V, [], [])}</section>${[0, 1, 2].map(t => { const f = norm(a[t]), g = norm(Object.fromEntries(S.map(s => [s, a[t][s] * b[t][s]]))); return `<div class="twee"><section class="vak"><h2>H${'₁₂₃'[t]} filtering</h2>${kansbalken(S.map(s => [s, f[s]]))}</section><section class="vak"><h2>H${'₁₂₃'[t]} smoothing</h2>${kansbalken(S.map(s => [s, g[s], null, 'goed']))}</section></div>`; }).join('')}<section class="vak"><p>Op het laatste tijdstip zijn beide gelijk: er is dan geen toekomst meer.</p></section>` : '<section class="vak"><p>Deze reeks is onmogelijk.</p></section>';
    };
    for (const i of [0, 1, 2]) { const r = add(kk, `<div class="rij" style="margin-bottom:8px"><span style="min-width:28px">V${'₁₂₃'[i]}</span></div>`); keuze(r, `V${i + 1}`, [[0, '0'], [1, '1']], V[i], v => { V[i] = +v; teken(); }); }
  }
  registerOpgave({ id: 'oz7-smoothing', zitting: 7, nr: '2', titel: 'Filtering en smoothing', tabs: [{ id: 'filteren', titel: 'Filtering', bouw: filteren }, { id: 'smoothing', titel: 'Smoothing', bouw: smoothing }, { id: 'eigen', titel: 'Zelf kiezen', bouw: eigen }] });
})();

/* Opgave 3 · Tekst genereren */
(() => {
  const W = ['<bos>', 'London', 'hate', 'England', 'live', 'in', 'I', '<eos>'], M = [[0, .15, 0, .15, 0, .2, .5, 0], [0, 0, 0, .35, .05, .45, .05, .1], [0, .5, 0, .5, 0, 0, 0, 0], [0, 0, 0, 0, 0, .2, .05, .75], [0, .1, 0, .1, 0, .6, 0, .2], [0, .45, 0, .4, 0, 0, 0, .15], [0, 0, .25, 0, .7, 0, 0, .05]];
  const zin = p => p.slice(1).map(i => e(W[i])).join(' ') || '&lt;bos&gt;', T = r => tabel(['', ...W.slice(1).map(e)], M.map((x, i) => [`<b>${e(W[i])}</b>`, ...x.slice(1).map((v, j) => [v ? komma(v) : '·', r.includes(i) ? v === Math.max(...x) ? 'ok' : 'nu' : v ? '' : 'dof'])]));
  function greedy(root) {
    vak(root, 'Opgave', `${ZELF}<p>De tabel geeft de kans op het volgende woord (kolom) na het vorige (rij). <b>Greedy</b> kiest altijd het woord met de hoogste kans.</p>`);
    const p = [0], st = [{ t: 'Begin bij &lt;bos&gt;. Kijk telkens in de rij van het laatste woord.', fig: T([0]) }];
    for (let i = 0; i < 7; i++) { const r = M[p.at(-1)], n = r.indexOf(Math.max(...r)); st.push({ t: `Na “${e(W[p.at(-1)])}” is <b>${W[n]}</b> het waarschijnlijkst (${komma(r[n])}).<br>Zin: <b>${zin([...p, n])}</b>${i === 6 ? ' …<br>Na “London” komt “in”, en na “in” komt “London”. Dit stopt <b>nooit</b>: &lt;eos&gt; is in geen van beide rijen de hoogste.' : ''}`, soort: i === 6 ? 'laat' : '', fig: T([p.at(-1)]) }); p.push(n); }
    const stop = stapblad(root, st, { min: 120, breed: 'breed' });
    vragen(root, '1b. Is dit een normale zin?', [['Wat loopt er mis?', '“I live in London in London in London …” is geen normale zin. Een bigrammodel ziet enkel het vorige woord. Het weet niet dat de plaats al genoemd is.'], ['Welke zinsbouw geeft nog problemen?', 'Alles waarbij woorden op afstand bij elkaar horen. In “The keys to the cabinet are” hangt “are” af van “keys”, vier woorden terug. Ook woorden die op veel plaatsen passen, zoals “in”, “and” en “the”, verbinden makkelijk stukken die niet samen horen.']]);
    return stop;
  }
  function beam(root) {
    vak(root, 'Beam search met k = 2', '<p>Beam search houdt na elke stap de <b>2 beste zinnen</b> over in plaats van één. De kans van een zin is het product van alle stappen. Een zin die af is (met &lt;eos&gt;), blijft meedingen met haar kans.</p>');
    let B = [{ p: [0], k: 1 }]; const st = [{ t: 'Begin met één zin: enkel &lt;bos&gt;, met kans 1.' }];
    for (let s = 0; s < 8; s++) {
      const C = B.flatMap(b => b.p.at(-1) === 7 ? [{ ...b, af: true }] : M[b.p.at(-1)].map((q, i) => ({ p: [...b.p, i], k: b.k * q, v: b.k, q })).filter(c => c.k)).sort((a, b) => b.k - a.k);
      B = C.slice(0, 2); const klaar = B[0].p.at(-1) === 7;
      st.push({ t: klaar ? `De beste zin is af: <b>${zin(B[0].p)}</b>, met kans ${komma(B[0].k)}. Langer maken maakt een kans enkel kleiner, dus de andere haalt haar nooit meer in. <b>Klaar.</b>` : `Breid elke zin uit met elk mogelijk woord. Hou de twee beste (groen).<br>1. <b>${zin(B[0].p)}</b><br>2. <b>${zin(B[1].p)}</b>`, soort: klaar ? 'goed' : '', fig: `<h2>Kandidaten</h2>${tabel(['Zin', 'Berekening', 'Kans'], C.map((c, i) => [zin(c.p), c.af ? 'al af' : `<code>${komma(c.v, 4)} · ${komma(c.q)}</code>`, [`<b>${komma(c.k, 4)}</b>`, i < 2 ? 'ok' : 'dof']]), { cls: 'smal' })}` });
      if (klaar) break;
    }
    st[0].fig = `<h2>Kandidaten</h2>${tabel(['Zin', 'Kans'], [['&lt;bos&gt;', ['<b>1</b>', 'ok']]], { cls: 'smal' })}`;
    const stop = stapblad(root, st, { min: 130 });
    vragen(root, 'Waarom een andere zin dan greedy?', [['Waar gaan ze uit elkaar?', 'Na “I live in”. Greedy neemt London (0,45) en gooit England (0,40) weg. Beam search houdt allebei. Daarna blijkt “England &lt;eos&gt;” veel beter: 0,75 tegenover 0,45 voor “London in”.'], ['Extra: vindt beam search de beste zin?', 'Niet altijd. “I live &lt;eos&gt;” heeft kans 0,07, dat is meer dan 0,063. Die zin viel na “I live in” uit de beste twee. Bewaar je afgewerkte zinnen apart, dan wint ze. Zo krijg je wel snel te korte zinnen. Daarom deelt men vaak door de lengte, zoals bij perplexity.']]);
    return stop;
  }
  registerOpgave({ id: 'oz11-genereren', zitting: 11, nr: '3', titel: 'Tekst genereren', tabs: [{ id: 'greedy', titel: '1. Greedy', bouw: greedy }, { id: 'beam', titel: '2. Beam search', bouw: beam }] });
})();

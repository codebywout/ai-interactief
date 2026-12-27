/* Opgave 2 en 3 · Directe evaluatie en temporal difference learning */
(() => {
  /* episode: [[toestand, beloning, volgende], …] */
  const EP = [[['A', 0, 'B'], ['B', 2, 'G']], [['A', 1, 'G']], [['A', 0, 'B'], ['B', 4, 'G']], [['A', -2, 'G']], [['C', 0, 'B'], ['B', 2, 'G']]], g = .5;
  const pad = (e, nu = -1, eerste = null) => `<span class="episode">${e.map(([s, r, t], i) => `<span class="${i === nu ? 'nu' : ''}"${naarStap(eerste === null ? null : eerste + i)}>${s}</span><i>${komma(r)}</i>${i === e.length - 1 ? `<span>${t}</span>` : ''}`).join('')}</span>`;
  const opbrengst = (e, s) => { const i = e.findIndex(x => x[0] === s); return i < 0 ? null : e.slice(i).reduce((t, x, k) => t + g ** k * x[1], 0); };
  function direct(root) {
    vak(root, 'Opgave', '<p>De agent volgt een vast beleid. Het getal op elke pijl is de beloning. γ = 0,5. Bij <b>directe evaluatie</b> kijk je per bezoek aan een toestand hoeveel er daarna binnenkwam. De schatting <b>U</b> is het gemiddelde daarvan.</p>');
    const st = [3, 4, 5].map((n, k) => {
      const S = n === 5 ? ['A', 'B', 'C'] : ['A', 'B'], E = EP.slice(0, n), U = Object.fromEntries(S.map(s => { const r = E.map(e => opbrengst(e, s)).filter(x => x !== null); return [s, [r, r.reduce((a, b) => a + b, 0) / r.length]]; }));
      return { t: ['<b>Vraag 1.</b> Reken voor elke episode de opbrengst uit. Een beloning één stap later telt maar voor de helft.', '<b>Vraag 2.</b> Episode 4 geeft −2. Eén episode trekt U(A) van 1,33 naar 0,5. U(B) verandert niet, want B kwam niet voor.', `<b>Vraag 3.</b> C gaat altijd naar B, met beloning 0. Een logische schatting is dan U(C) = 0,5 · U(B) = ${komma(.5 * U.B[1], 2)}. Directe evaluatie zegt 1. Ze leert elke toestand apart en gebruikt niet dat C naar B leidt.`][k], soort: k === 2 ? 'laat' : '',
        fig: `<h2>Episodes</h2>${tabel(['', 'Verloop', ...S.map(s => `vanaf ${s}`)], E.map((e, i) => [i + 1, pad(e), ...S.map(s => { const v = opbrengst(e, s); return v === null ? '–' : `<b>${komma(v)}</b>`; })]), { cls: 'smal', rij: i => k && i === n - 1 ? 'hier' : '' })}`,
        rest: tabel(['Schatting', 'Gemiddelde', ''], S.map(s => [`U(${s})`, `<code>(${U[s][0].map(v => komma(v)).join(' + ').replace(/\+ −/g, '− ')}) / ${U[s][0].length}</code>`, `<b>${komma(U[s][1], 2)}</b>`]), { cls: 'smal' }) };
    });
    return stapblad(root, st, { min: 130 });
  }
  function loop(volg, a) {
    const U = { A: 0, B: 0, G: 0 }, st = [{ U: { ...U } }];
    for (const n of volg) EP[n - 1].forEach(([s, r, t], i) => { const oud = U[s], doel = r + g * U[t]; U[s] = oud + a * (doel - oud); st.push({ n, i, s, r, t, oud, doel, ut: st.at(-1).U[t], U: { ...U } }); });
    return st;
  }
  function td(root) {
    const inst = { v: '123', a: .5 }; let w;
    const k = vak(root, 'TD-leren', '<p>TD wacht niet tot het einde van de episode. Na <b>elke stap</b> van s naar s′ schuift de schatting een stukje op naar een doel:</p><p class="som">U(s) ← U(s) + α · [ r + γ · U(s′) − U(s) ]</p><p>Het doel is r + γ · U(s′). <b>α</b> (alfa) zegt hoe ver je opschuift. We gebruiken de eerste drie episodes, met γ = 0,5, en alles start op 0.</p><p class="kopje">Volgorde van de episodes</p>');
    keuze(k, 'Volgorde', [['123', '1, 2, 3 (opgave)'], ['321', '3, 2, 1 (vraag 3)']], '123', v => { inst.v = v; if (w) zet(); });
    const toon = v => { inst.a = v.a; if (w) zet(); };
    regelaars(k, [['a', 'α (leersnelheid)', .1, 1, .1, .5]], toon);
    w = wissel(add(root, '<div class="blad"></div>'));
    const zet = () => w.zet(v => { const S = loop([...inst.v].map(Number), inst.a); return stapblad(v, S.map((s, i) => ({ t: i ? `Van <b>${s.s}</b> naar ${s.t}, met beloning ${s.r}. Het doel is ${s.r} + 0,5 · ${komma(s.ut)} = <b>${komma(s.doel)}</b>.<br><code style="white-space:normal">U(${s.s}) = ${komma(s.oud)} + ${komma(inst.a)} · (${komma(s.doel)} − ${komma(s.oud)}) = <b>${komma(s.U[s.s])}</b></code>${i === S.length - 1 ? `<br><b>Klaar:</b> U(A) = ${komma(s.U.A)} en U(B) = ${komma(s.U.B)}.` : ''}` : 'Alle schattingen staan op 0. Klik op een toestand om naar die stap te gaan.', soort: i === S.length - 1 ? 'goed' : '',
      fig: `<h2>Episodes</h2><div class="eps">${[...inst.v].map((n, j) => pad(EP[n - 1], +n === s.n ? s.i : -1, 1 + [...inst.v].slice(0, j).reduce((t, m) => t + EP[m - 1].length, 0))).join('')}</div>`, rest: tabel(['Na stap', 'U(A)', 'U(B)'], S.map((q, j) => [j ? `${q.s} → ${q.t}` : 'start', ...['A', 'B'].map(x => j > i ? '·' : [komma(q.U[x]), j && q.s === x ? 'nu' : ''])]), { cls: 'smal', stap: j => j }) })), { min: 130 }); });
    zet();
    vragen(root, 'Vergelijk met directe evaluatie', [
      ['Directe evaluatie gaf U(A) = 1,33 en U(B) = 3. Waarom is TD lager?', 'Met een vaste α = 0,5 is TD een voortschrijdend gemiddelde dat bij 0 begint. Na twee metingen (2 en 4) zit U(B) nog dicht bij de start.'],
      ['Waarom vooral voor A?', 'Het doel voor A gebruikt U(B) <b>op dat moment</b>. In episode 1 was dat 0, in episode 3 nog maar 1. Informatie reist per bezoek maar één stap terug.'],
      ['Maakt de volgorde uit?', 'Bij TD wel: 3, 2, 1 geeft U(A) = 0,75 en U(B) = 2. Bij directe evaluatie niet, want een gemiddelde hangt niet af van de volgorde.'],
      ['Wat is het voordeel van U(s′) in het doel?', 'Je kunt na elke stap bijleren, zonder te wachten op het einde. En je gebruikt hoe toestanden aan elkaar hangen.'],
      ['En het nadeel?', 'U(s′) is zelf maar een schatting. Is die fout, dan geef je de fout door.']]);
    return w.stop;
  }
  registerOpgave({ id: 'oz9-direct', zitting: 9, nr: '2', titel: 'Directe evaluatie', tabs: [{ id: 'episodes', titel: 'Episode per episode', bouw: direct }] });
  registerOpgave({ id: 'oz9-td', zitting: 9, nr: '3', titel: 'TD-leren', tabs: [{ id: 'stappen', titel: 'Stap voor stap', bouw: td }] });
})();

/* Opgave 7 · Het LISP-dilemma van Fred */
(() => {
  const N = { punten: { C: [70, 40], H: [290, 40], I: [150, 140], E: [330, 140] }, namen: { C: 'Bug in code', H: 'Hardware stuk', I: 'Interpreter stopt', E: 'Editor werkt' }, pijlen: ['C>I', 'H>I', 'H>E'],
    kans: { C: () => .4, H: () => .01, I: w => w.C ? (w.H ? .99 : .4) : (w.H ? .95 : .1), E: w => w.H ? .1 : .95 } };
  function model(root) {
    vak(root, 'Opgave', '<p>Freds LISP-interpreter reageert niet meer. Dat kan door een bug in zijn code (<b>C</b>) of door kapotte hardware (<b>H</b>). Tegelijk staat een teksteditor open (<b>E</b>), en die lijdt enkel onder kapotte hardware. <b>I</b> betekent: de interpreter is gestopt.</p>');
    add(root, `<div class="twee"><section class="vak"><h2>Netwerk</h2>${netSvg(N, { schaal: 1.3 })}<p style="margin-top:12px">De kans op alles samen is het product van de tabellen:</p><p class="som">P(C, H, I, E) = P(C) P(H) P(I | C, H) P(E | H)</p></section><section class="vak"><h2>Tabellen</h2>${tabel(['Bug', 'Hardware', 'P(interpreter stopt)'], [['ja', 'goed', '0,40'], ['ja', 'stuk', '0,99'], ['nee', 'goed', '0,10'], ['nee', 'stuk', '0,95']], { cls: 'smal' })}${tabel(['Hardware', 'P(editor werkt)'], [['goed', '0,95'], ['stuk', '0,10']], { cls: 'smal' })}<p style="margin-top:8px">P(bug) = 0,40 en P(hardware stuk) = 0,01.</p></section></div>`);
    vak(root, 'Hoeveel getallen moet je bewaren?', `${tabel(['', 'Berekening', 'Aantal'], [['Eén grote tabel voor alles', '4 variabelen: 2⁴ rijen, en de laatste volgt uit de rest', '<b>15</b>'], ['Volgens het netwerk', '1 (C) + 1 (H) + 4 (I, twee ouders) + 2 (E, één ouder)', '<b>8</b>']])}`);
  }
  const jn = [['', 'weet ik niet'], ['1', 'ja'], ['0', 'nee']];
  function kansTab(root) {
    const s = c => .99 * (c ? .4 : .1) + .01 * (c ? .99 : .95), a = .4 * s(1), b = .6 * s(0);
    vak(root, 'De vraag', '<p>De interpreter is gestopt. Hoe groot is de kans dat er een <b>bug</b> in de code zit? Dit is P(C | I).</p>');
    const f = (nu, ok = []) => netSvg(N, { schaal: 1.3, punt: x => x === 'I' ? 'weet' : nu.includes(x) ? 'nu' : ok.includes(x) ? 'ok' : '' });
    const stop = stapblad(root, [
      { t: 'Regel van Bayes: vergelijk “bug én gestopt” met “geen bug én gestopt”.', fig: f(['C']) },
      { t: 'De editor telt niet mee. We weten er niets over, en zijn twee kansen tellen op tot 1.', fig: netSvg(N, { schaal: 1.3, punt: x => ({ I: 'weet', E: 'dof' }[x] || '') }) },
      { t: 'De hardware kennen we niet. Tel dus op over goed (0,99) en stuk (0,01).', fig: f(['H']), rest: tabel(['', 'P(gestopt)'], [['bug', `<code>0,99 · 0,40 + 0,01 · 0,99 = ${komma(s(1), 4)}</code>`], ['geen bug', `<code>0,99 · 0,10 + 0,01 · 0,95 = ${komma(s(0), 4)}</code>`]], { cls: 'smal' }) },
      { t: `Maal de kans op een bug (0,4 en 0,6), en deel door de som.<br><b>P(bug | gestopt) = ${komma(a, 4)} / (${komma(a, 4)} + ${komma(b, 4)}) = ${komma(a / (a + b))}</b>`, soort: 'goed', fig: f(['C'], ['H']) }], { min: 110 });
    const k = vak(root, 'Wat als je meer weet?', '<p>Kies wat je ziet. Zoek de combinatie waarbij kapotte hardware ineens de beste verklaring is.</p>'), w = { I: '1', E: '', H: '' }, u = add(root, '<section class="vak"></section>');
    const toon = () => { const bew = Object.fromEntries(Object.entries(w).filter(q => q[1] !== '').map(([q, v]) => [q, v === '1'])); u.innerHTML = `<h2>Kansen</h2>${kansbalken([['Bug in de code', kans(N, { C: true }, bew)], ['Hardware stuk', 'H' in bew ? +bew.H : kans(N, { H: true }, bew), null, 'dof']])}<p style="margin-top:10px">Zonder iets te weten is dat 0,4 en 0,01.${bew.I && bew.E === false ? ' Stopt ook de editor, dan is de hardware verdachter. De kans op een bug daalt weer, want er is nu een andere verklaring.' : ''}</p>`; };
    for (const [x, t] of [['I', 'Interpreter gestopt?'], ['E', 'Editor werkt?'], ['H', 'Hardware stuk?']]) { const r = add(k, `<div class="rij" style="margin-bottom:8px"><span style="min-width:150px">${t}</span></div>`); keuze(r, t, jn, w[x], v => { w[x] = v; toon(); }); }
    return stop;
  }
  function onaf(root) {
    const K = ['C', 'H', 'I', 'E'], P = K.flatMap((a, i) => K.slice(i + 1).map(b => [a, b])), nm = x => N.namen[x].toLowerCase();
    vak(root, 'Alle paren', `<p>Voor elk paar: zijn ze onafhankelijk als je niets weet, en als je precies één andere variabele kent?</p>${tabel(['Paar', 'Niets gekend', 'Eén gekend'], P.map(([a, b]) => { const o = K.filter(x => x !== a && x !== b); return [`<b>${a}, ${b}</b>`, gescheiden(N, a, b, []) ? ['onafhankelijk', 'ok'] : 'afhankelijk', o.map(x => `gegeven ${x}: ${gescheiden(N, a, b, [x]) ? '<b class="ja">onafhankelijk</b>' : 'afhankelijk'}`).join('<br>')]; }))}`);
    vak(root, 'Waarom?', '<ul><li><b>C en H</b> zijn onafhankelijk zolang je I niet kent. In I botsen de pijlen. Ken je E, dan blijft dat pad dicht.</li><li><b>C en E</b> zijn verbonden via I en H. De botsing in I houdt het pad dicht. Ken je I, dan gaat het open. Ken je H, dan is het zeker dicht.</li><li><b>I en E</b> hangen samen door hun gemeenschappelijke ouder H. Ken je H, dan zijn ze onafhankelijk.</li></ul>');
  }
  registerOpgave({ id: 'oz6-lisp', zitting: 6, nr: '7', titel: 'Freds LISP-dilemma', tabs: [{ id: 'model', titel: 'Model', bouw: model }, { id: 'kans', titel: 'Kans op een bug', bouw: kansTab }, { id: 'onafhankelijk', titel: 'Onafhankelijkheid', bouw: onaf }] });
})();

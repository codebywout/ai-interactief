/* Extra 2, 3 en 4 · Tabellen normaliseren en aanvullen */
(() => {
  const k4 = v => komma(v, 4);
  const T = (kop, R, kl = () => '') => tabel(kop, R.map((r, i) => [`<b>${r[0]}</b>`, ...r.slice(1).map((v, j) => [typeof v === 'number' ? k4(v) : v, kl(i, j)])]), { cls: 'smal' });
  function norm(root) {
    vak(root, 'Opgave', `${ZELFX}<p>De getallen in deze tabellen zijn nog geen kansen. <b>Normaliseren</b> is delen door de som, zodat alles samen 1 wordt. De vraag is telkens: wélke getallen moeten samen 1 zijn?</p>`);
    const kop = ['P(A | B)', 'waar', 'onwaar', 'misschien'], K = [[.1, .5], [.5, .2], [.3, .3]], R = n => [0, 1].map(a => [`A = ${a + 1}`, ...K.map((c, j) => j < n ? c[a] / (c[0] + c[1]) : c[a])]);
    const C = [[.3, .5, .2, .3], [.2, .1, .2, .1]], tw = (c, s) => T(['', 'b', '¬b'], [['a', c[0] / s, c[1] / s], ['¬a', c[2] / s, c[3] / s]], () => s === 1 ? '' : 'ok'), s = C.map(c => c.reduce((a, b) => a + b, 0));
    return stapblad(root, [{ t: '<b>a) P(A | B).</b> Voor elke waarde van B is A ofwel 1 ofwel 2. Dus moet <b>elke kolom</b> apart 1 zijn.', fig: `<h2>Tabel a</h2>${T(kop, R(0))}` },
      ...K.map((c, j) => ({ t: `Kolom “${kop[j + 1]}”: de som is ${k4(c[0])} + ${k4(c[1])} = <b>${k4(c[0] + c[1])}</b>.<br>Deel beide getallen daardoor.`, soort: j === 2 ? 'goed' : '', fig: `<h2>Tabel a</h2>${T(kop, R(j + 1), (_, q) => q === j ? 'ok' : '')}` })),
      { t: '<b>b) P(A, B | C).</b> Nu staan A en B allebei vóór de streep. Voor elke waarde van C moeten <b>alle vier</b> de getallen samen 1 zijn.', fig: `<h2>C = waar</h2>${tw(C[0], 1)}<h2>C = onwaar</h2>${tw(C[1], 1)}` },
      { t: `C = waar: de som is <b>${k4(s[0])}</b>. Deel alles door 1,3.`, fig: `<h2>C = waar</h2>${tw(C[0], s[0])}<h2>C = onwaar</h2>${tw(C[1], 1)}` },
      { t: `C = onwaar: de som is <b>${k4(s[1])}</b>. Deel alles door 0,6. (De getallen zijn afgerond.)`, soort: 'goed', fig: `<h2>C = waar</h2>${tw(C[0], s[0])}<h2>C = onwaar</h2>${tw(C[1], s[1])}` }], { min: 110 });
  }
  function onaf(root) {
    vak(root, 'Opgave', `${ZELFX}<p>Vul de vraagtekens in zodat A en B <b>onafhankelijk</b> zijn. Dat betekent P(A, B) = P(A) · P(B). In de tabel zie je dat zo: elke rij heeft dezelfde <b>verhoudingen</b>.</p>`);
    const kop = ['P(A, B)', 'waar', 'onwaar', 'misschien', 'som'], t = (r1, r2, h = []) => T(kop, [['A = 1', ...r1], ['A = 2', ...r2]], (i, j) => i && h.includes(j) ? 'ok' : '');
    return stapblad(root, [
      { t: '<b>Tabel 1.</b> Van A = 2 ken je één getal: 0,133.', fig: `<h2>Tabel 1</h2>${t([.2, .1, .3, .6], ['0,133', '?', '?', '?'])}` },
      { t: 'Vergelijk de eerste kolom: 0,133 / 0,2 = <b>2/3</b>. De hele rij is dus 2/3 van de rij erboven.', fig: `<h2>Tabel 1</h2>${t([.2, .1, .3, .6], ['0,133', '?', '?', '?'], [0])}` },
      { t: '0,1 · 2/3 = <b>0,067</b> en 0,3 · 2/3 = <b>0,2</b>.<br>Controle: 0,6 + 0,4 = 1.', soort: 'goed', fig: `<h2>Tabel 1</h2>${t([.2, .1, .3, .6], ['0,133', '0,067', '0,2', '0,4'], [1, 2])}` },
      { t: '<b>Tabel 2.</b> Nu ken je van A = 2 niets. Maar alles samen moet 1 zijn. De eerste rij is 0,3, dus de tweede is <b>0,7</b>.', fig: `<h2>Tabel 2</h2>${t([.05, .1, .15, .3], ['?', '?', '?', '0,7'], [3])}` },
      { t: 'De rij is 0,7 / 0,3 = 7/3 keer de rij erboven:<br>0,05 · 7/3 = <b>0,117</b><br>0,1 · 7/3 = <b>0,233</b><br>0,15 · 7/3 = <b>0,35</b>', soort: 'goed', fig: `<h2>Tabel 2</h2>${t([.05, .1, .15, .3], ['0,117', '0,233', '0,35', '0,7'], [0, 1, 2])}` }], { min: 110 });
  }
  function vw(root) {
    vak(root, 'Opgave', `${ZELFX}<p>Vul aan zodat A en B onafhankelijk zijn <b>gegeven C</b>. Doe dus hetzelfde als bij opgave 3, maar in elke tabel apart. De twee tabellen mogen andere verhoudingen hebben.</p>`);
    const G = [['c', [.056, .008, .016], .084 / .056, '0,084 / 0,056 = <b>1,5</b>'], ['¬c', [.072, .432, .216], .008 / .072, '0,008 / 0,072 = <b>1/9</b>']], n = ['x', 'y', 'z'];
    const t = (g, m) => `<h2>P(A, B, ${g[0]})</h2>${T(['A', 'b', '¬b'], g[1].map((v, i) => [n[i], v, i <= m ? v * g[2] : '?']), (i, j) => j && i && i <= m ? 'ok' : '')}`, tot = G.map(g => g[1].reduce((a, b) => a + b, 0) * (1 + g[2]));
    return stapblad(root, [{ t: 'In rij x ken je beide getallen. Daar haal je de verhouding uit.', fig: t(G[0], 0) + t(G[1], 0) },
      { t: `<b>Gegeven c:</b> ${G[0][3]}. In elke rij is ¬b dus 1,5 keer b.<br>y: 0,008 · 1,5 = <b>0,012</b><br>z: 0,016 · 1,5 = <b>0,024</b>`, fig: t(G[0], 2) + t(G[1], 0) },
      { t: `<b>Gegeven ¬c:</b> ${G[1][3]}.<br>y: 0,432 / 9 = <b>0,048</b><br>z: 0,216 / 9 = <b>0,024</b>`, fig: t(G[0], 2) + t(G[1], 2) },
      { t: `<b>Controle.</b> De tabellen tellen op tot ${k4(tot[0])} en ${k4(tot[1])}, samen <b>${k4(tot[0] + tot[1])}</b>. Dat zijn P(c) en P(¬c).`, soort: 'goed', fig: t(G[0], 2) + t(G[1], 2) }], { min: 120 });
  }
  registerOpgave({ id: 'extra-normaliseren', zitting: 13, nr: '2', titel: 'Normaliseren', tabs: [{ id: 'stappen', titel: 'Twee tabellen', bouw: norm }] });
  registerOpgave({ id: 'extra-onafhankelijk', zitting: 13, nr: '3', titel: 'Onafhankelijkheid', tabs: [{ id: 'stappen', titel: 'Aanvullen', bouw: onaf }] });
  registerOpgave({ id: 'extra-voorwaardelijk', zitting: 13, nr: '4', titel: 'Voorwaardelijk onafhankelijk', tabs: [{ id: 'stappen', titel: 'Aanvullen', bouw: vw }] });
})();

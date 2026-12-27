/* Opgave 5 · Fraude opsporen */
(() => {
  const T = [[50, 5, 120, 'Leuven'], [37, 24, 250, 'Athene'], [51, 4.5, 10, 'Antwerpen'], [51, 3.5, 50, 'Gent']];
  function reken(R) {
    const lo = [0, 1, 2].map(i => Math.min(...R.map(r => r[i]))), hi = [0, 1, 2].map(i => Math.max(...R.map(r => r[i]))), N = R.map(r => lo.map((l, i) => (r[i] - l) / (hi[i] - l || 1)));
    const d = (a, b) => Math.hypot(...N[a].map((v, i) => v - N[b][i])), B = R.map((_, i) => R.map((_, j) => j).filter(j => j !== i).map(j => [j, d(i, j)]).sort((a, b) => a[1] - b[1])[0]);
    return { N, d, B, top: B.map((b, i) => [i, b[1]]).sort((a, b) => b[1] - a[1]).map(x => x[0]) };
  }
  function opsporen(root) {
    vak(root, 'Opgave', '<p>Tom koopt strips met zijn kredietkaart. Deze maand gebruikte ook een dief de kaart. Van elke aankoop ken je de plaats (x en y) en het bedrag. Welke aankoop is van de dief?</p>');
    const c = reken(T), k4 = v => komma(v, 2);
    const t0 = tabel(['ID', 'x', 'y', 'Bedrag (€)'], T.map((r, i) => [i, komma(r[0]), komma(r[1]), r[2]]), { cls: 'smal' }), t1 = h => tabel(['ID', 'x', 'y', 'Bedrag'], c.N.map((r, i) => [i, ...r.map(k4)]), { cls: 'smal', rij: i => i === h ? 'hier' : '', stap: i => 3 + i });
    return stapblad(root, [
      { t: '<b>1. Raden.</b> Lees x en y als breedte- en lengtegraad. Dan zijn de plaatsen Leuven, <b>Athene</b>, Antwerpen en Gent. Transactie 1 valt meteen op.', fig: `<h2>Aankopen</h2>${tabel(['ID', 'x', 'y', 'Bedrag (€)', 'Plaats'], T.map((r, i) => [i, komma(r[0]), komma(r[1]), r[2], r[3]]), { cls: 'smal', rij: i => i === 1 ? 'hier' : '' })}` },
      { t: '<b>2. Het idee.</b> Een vreemd punt ligt ver van alle andere. Zoek dus voor elk punt de afstand tot zijn <b>nearest neighbor</b>. De grootste is verdacht.', fig: `<h2>Aankopen</h2>${t0}` },
      { t: '<b>3a. Normaliseer.</b> Anders telt het bedrag veel zwaarder dan de plaats. Zet elke kolom om naar 0 tot 1. Klik op een rij voor haar afstanden.', fig: `<h2>Genormaliseerd</h2>${t1()}` },
      ...T.map((_, i) => ({ t: `<b>3b. Afstanden vanaf ${i}</b> (Euclidisch). De dichtste is ${c.B[i][0]}, op <b>${k4(c.B[i][1])}</b>.`, fig: `<h2>Genormaliseerd</h2>${t1(i)}`, rest: tabel(['Naar', 'Afstand'], [0, 1, 2, 3].filter(j => j !== i).map(j => [j, [k4(c.d(i, j)), j === c.B[i][0] ? 'ok' : '']]), { cls: 'smal' }) })),
      { t: '<b>3c. Rangschik.</b> Transactie 1 heeft veruit de grootste afstand tot haar buur. <b>Dat is de fraude.</b>', soort: 'goed', fig: `<h2>Afstand tot de nearest neighbor</h2>${kansbalken(c.top.map(i => [`ID ${i}`, c.B[i][1] / 1.5, k4(c.B[i][1]), i === 1 ? 'te' : 'dof']))}` }], { min: 110 });
  }
  function foppen(root) {
    vak(root, '4. Hoe fop je dit algoritme?', '<p>Hiervoor is er geen modeloplossing. Deze twee manieren werken.</p>');
    const kaart = add(root, '<section class="vak samen"><div></div><div></div></section>'), [k, z] = kaart.children;
    keuze(k, 'Truc', [['geen', 'Geen truc'], ['twee', 'Twee keer hetzelfde kopen'], ['lijk', 'Lijken op Tom']], 'geen', s => {
      const R = s === 'twee' ? [...T, [37, 24, 245, 'Athene']] : s === 'lijk' ? [T[0], [50.9, 4.4, 60, 'bij Antwerpen'], T[2], T[3]] : T, c = reken(R), dief = s === 'twee' ? [1, 4] : [1], vast = dief.includes(c.top[0]);
      z.innerHTML = `<h2>${vast ? 'De dief wordt gevonden' : 'De dief ontsnapt'}</h2>${tabel(['ID', 'Plaats', 'Bedrag', 'Nearest neighbor', 'Afstand'], c.top.map(i => [i, R[i][3] + (dief.includes(i) ? ' <b class="nee">(dief)</b>' : ''), `€ ${R[i][2]}`, c.B[i][0], `<b>${komma(c.B[i][1], 2)}</b>`]), { cls: 'smal', rij: i => i === 0 ? 'hier' : '' })}<p style="margin-top:10px">${{ geen: 'De bovenste rij is verdacht.', twee: 'De twee aankopen van de dief zijn nu <b>elkaars buur</b>. Hun afstand is bijna 0, dus ze zien er normaal uit. Een eerlijke aankoop krijgt de schuld. Je kunt dit moeilijker maken met meer buren, bijvoorbeeld de afstand tot de 3de buur.', lijk: 'De dief koopt dicht bij Toms winkels, voor een gewoon bedrag.' }[s]}</p>`;
    });
  }
  registerOpgave({ id: 'oz10-fraude', zitting: 10, nr: '5', titel: 'Fraude opsporen', tabs: [{ id: 'opsporen', titel: '1–3. Opsporen', bouw: opsporen }, { id: 'foppen', titel: '4. Foppen', bouw: foppen }] });
})();

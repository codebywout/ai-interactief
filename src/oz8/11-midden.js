/* Opgave 1 · Value iteration: de beste actie in het midden */
(() => {
  const U = { NW: 8, N: 15, NO: 12, W: 2, O: 10, ZW: 7, Z: 16, ZO: 11 }, R = ['N', 'NO', 'O', 'ZO', 'Z', 'ZW', 'W', 'NW'], XY = { NW: [0, 0], N: [1, 0], NO: [2, 0], W: [0, 1], M: [1, 1], O: [2, 1], ZW: [0, 2], Z: [1, 2], ZO: [2, 2] };
  const A = { N: 'Noord', O: 'Oost', Z: 'Zuid', W: 'West' }, deel = a => { const i = R.indexOf(a); return [[a, .7, 'recht'], [R[(i + 1) % 8], .2, 'rechts'], [R[(i + 7) % 8], .1, 'links']]; };
  const waarde = a => deel(a).reduce((s, [q, p]) => s + p * U[q], 0);
  function bouw(root) {
    vak(root, 'Opgave', '<p>Je staat in het midden. De getallen U zijn de waarden van de vakjes. In het midden krijg je beloning 2, en er is geen verdiscontering (γ = 1). Kies je een richting, dan kom je met kans <b>0,7</b> in het vakje waar je heen wil, met kans <b>0,2</b> in het vakje rechts daarvan en met kans <b>0,1</b> in het vakje links daarvan.</p>');
    const k = add(root, '<section class="vak"></section>'), z = add(root, '<div class="twee"><section class="vak"></section><section class="vak"></section></div>');
    keuze(k, 'Actie', Object.entries(A), 'N', a => {
      const d = deel(a), van = q => d.find(x => x[0] === q);
      z.children[0].innerHTML = `<svg class="beeld" style="max-width:360px" viewBox="0 0 306 306" role="img" aria-label="Rooster met waarden">${Object.entries(XY).map(([q, [x, y]]) => `<g class="punt ${q === 'M' ? 'nu' : van(q) ? (van(q)[2] === 'recht' ? 'doel' : 'ok') : ''}" transform="translate(${3 + x * 100},${3 + y * 100})"><rect width="100" height="100"/><text x="50" y="${van(q) ? 40 : 50}" style="font-size:18px">${q === 'M' ? 'beloning 2' : `U = ${U[q]}`}</text>${van(q) ? `<text x="50" y="66" style="font-size:15px">kans ${komma(van(q)[1])}</text>` : ''}</g>`).join('')}</svg>`;
      const v = Object.keys(A).map(waarde), m = Math.max(...v);
      z.children[1].innerHTML = `<h2>${A[a]}</h2><p class="som">${d.map(([q, p]) => `${komma(p)}·${U[q]}`).join(' + ')} = <b>${komma(waarde(a))}</b></p>${tabel(['Actie', 'Verwachte waarde'], Object.keys(A).map((q, i) => [A[q], [komma(v[i]), Math.abs(v[i] - m) < 1e-9 ? 'ok' : '']]), { cls: 'smal', rij: i => Object.keys(A)[i] === a ? 'hier' : '' })}<p style="margin-top:10px"><b>Noord en Zuid zijn even goed</b>, allebei 13,7. De waarde van het midden is de beloning plus de beste verwachte waarde: <b>2 + 1 · 13,7 = 15,7</b>.</p>`;
    });
  }
  registerOpgave({ id: 'oz8-midden', zitting: 8, nr: '1', titel: 'Value iteration', tabs: [{ id: 'midden', titel: 'De beste actie', bouw }] });
})();

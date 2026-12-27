/* Opgave 5 · De tabellen van een netwerk leren uit data */
(() => {
  const D = '0001 0110 1010 0010 0111 1111 1001 0100 0101 1001 0001 0000 1101'.split(' ').map(r => ({ A: +r[0], B: +r[1], C: +r[2], D: +r[3] }));
  const N = { punten: { A: [50, 30], B: [170, 30], C: [110, 110], D: [110, 190] }, pijlen: ['A>C', 'B>C', 'C>D'] };
  const T = [['θ<sub>A</sub>', 'A', {}, 2, 1], ['θ<sub>B</sub>', 'B', {}, 2, 1], ...[[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => [`θ<sub>C${a}${b}</sub>`, 'C', { A: a, B: b }, 1, 1]), ['θ<sub>D0</sub>', 'D', { C: 0 }, 3, 1], ['θ<sub>D1</sub>', 'D', { C: 1 }, 3, 2]];
  const R = T.map(([n, x, v, a, b]) => { const r = D.filter(d => Object.keys(v).every(k => d[k] === v[k])), een = r.filter(d => d[x]).length; return { n, x, v, a, b, een, nul: r.length - een, som: (a + een) / (a + b + r.length) }; });
  const vw = r => { const k = Object.keys(r.v); return `P(${r.x} = 1${k.length ? ` | ${k.map(q => `${q} = ${r.v[q]}`).join(', ')}` : ''})`; };
  function bouw(root) {
    vak(root, 'Opgave', '<p>Je kent de vorm van het netwerk, maar niet de 8 kansen erin. Schat elke kans uit 13 rijen data. Neem telkens een prior Beta(a, b) en gebruik het <b>gemiddelde</b> van de posterior: <code>(a + enen) / (a + b + alle rijen)</code>.</p><p>Je kunt een prior lezen als rijen die je al eerder zag: a keer een 1 en b keer een 0.</p>');
    const tab = i => tabel(['', 'Kans op', 'Waarde'], R.slice(0, i).map(r => [r.n, vw(r), `<b>${alsBreuk(r.som)}</b> ${Math.abs(r.som * 100 - Math.round(r.som * 100)) < 1e-9 ? '=' : '≈'} ${komma(r.som, 2)}`]), { cls: 'smal', rij: k => k === i - 1 ? 'hier' : '' });
    const fig = r => `<div class="leer">${netSvg(N, { schaal: 1.1, min: 200, punt: x => r?.x === x ? 'nu' : r && x in r.v ? 'weet' : '' })}<table class="smal data"><tr>${['A', 'B', 'C', 'D'].map(k => `<th scope="col">${k}</th>`).join('')}</tr>${D.map(d => { const ok = r && Object.keys(r.v).every(k => d[k] === r.v[k]); return `<tr>${['A', 'B', 'C', 'D'].map(k => `<td class="${!r ? '' : !ok ? 'dof' : k === r.x ? (d[k] ? 'ok' : 'mis') : k in r.v ? 'nu' : ''}">${d[k]}</td>`).join('')}</tr>`; }).join('')}</table></div>`;
    return stapblad(root, [{ t: 'Elke kans leer je apart. Kijk enkel naar de rijen waar de ouders de juiste waarde hebben.', fig: fig() }, ...R.map((r, i) => ({ t: `<b>${r.n} = ${vw(r)}</b><br>${Object.keys(r.v).length ? `${r.een + r.nul} rijen passen bij de voorwaarde (blauw).` : 'Alle 13 rijen tellen mee.'} Daarin staat ${r.een} keer een 1 en ${r.nul} keer een 0.<br><code style="white-space:normal">Beta(${r.a} + ${r.een}, ${r.b} + ${r.nul})</code> heeft gemiddelde <b>${r.a + r.een} / ${r.a + r.b + r.een + r.nul}</b>.`, soort: i === 7 ? 'goed' : '', fig: fig(r), rest: tab(i + 1) }))], { min: 130 });
  }
  registerOpgave({ id: 'oz7-leren', zitting: 7, nr: '5', titel: 'Een netwerk leren', tabs: [{ id: 'schatten', titel: 'De 8 kansen', bouw }] });
})();

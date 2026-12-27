/* Opgave 1 · K-nearest neighbours */
(() => {
  const P = [[4, 1, 0], [2, 5, 0], [4, 7, 0], [5, 3, 1], [11, 2, 1], [10, 4, 1], [10, 6, 1], [11, 8, 1]], KL = ['vierkant', 'cirkel'], S = 36;
  const buren = (x, y) => P.map(p => [...p, Math.hypot(p[0] - x, p[1] - y)]).sort((a, b) => a[3] - b[3]);
  const stem = (x, y, k) => { const n = buren(x, y).slice(0, k).filter(p => p[2]).length; return n * 2 === k ? null : +(n * 2 > k); };
  function bouw(root) {
    let k = 1, q = [7, 6];
    const kk = vak(root, 'Opgave', '<p>Zoek de <b>k</b> dichtste punten en laat ze stemmen. De meerderheid bepaalt de klasse. Welke klasse krijgt (7, 6)? Klik in de figuur om een ander punt te proberen.</p>');
    const z = add(root, '<div class="zoek beeldeerst"><section class="vak"><div class="schuif" data-g></div><p class="zacht" style="margin-top:8px">De achtergrond toont welke klasse elk punt zou krijgen. Grijs is een gelijke stand.</p></section><section class="vak stapkaart"><div class="bericht" aria-live="polite"></div><div data-t></div><div class="rij"><button type="button">Terug naar (7, 6)</button></div></section></div>');
    let vlak = '';
    const vloer = () => { vlak = ''; for (let y = 0; y < 9; y += .25) for (let x = 0; x < 13; x += .25) { const c = stem(x + .125, y + .125, k); vlak += `<rect class="${c === null ? 'gelijk' : c ? 'cirkel' : 'vierkant'}" x="${x * S}" y="${y * S}" width="${S / 4 + .4}" height="${S / 4 + .4}"/>`; } };
    const teken = () => {
      const B = buren(...q), n = B.slice(0, k), c = stem(...q, k), dub = k < B.length && Math.abs(B[k][3] - B[k - 1][3]) < 1e-9 && B[k][2] !== B[k - 1][2];
      toonBoom($('[data-g]', z).parentElement.querySelector('[data-g]'), `<svg class="beeld knn" style="max-width:560px" viewBox="0 0 ${13 * S} ${9 * S}" role="img" aria-label="Punten in het vlak">${vlak}${n.map(p => `<line x1="${q[0] * S}" y1="${q[1] * S}" x2="${p[0] * S}" y2="${p[1] * S}"/>`).join('')}${P.map(([x, y, t]) => `<g transform="translate(${x * S},${y * S})">${t ? '<circle class="c" r="9"/>' : '<rect class="v" x="-8" y="-8" width="16" height="16"/>'}<text y="-18">(${x}, ${y})</text></g>`).join('')}<g transform="translate(${q[0] * S},${q[1] * S})"><circle class="vraag" r="12"/><text class="wit">?</text></g></svg>`);
      const b = $('.bericht', z); b.className = `bericht ${c === null ? 'laat' : 'goed'}`; b.innerHTML = `<div><b>${k}-NN voor (${q.map(v => komma(v, 1)).join('; ')}): ${c === null ? 'onbeslist' : KL[c]}.</b><br>${k === 1 && c !== null ? `De dichtste buur is een ${KL[c]}.` : c === null ? 'Evenveel stemmen voor beide klassen. Moet je toch kiezen, gooi dan een munt op.' : `${n.filter(p => p[2] === c).length} van de ${k} buren ${n.filter(p => p[2] === c).length === 1 ? 'is een' : 'zijn'} ${KL[c]}${n.filter(p => p[2] === c).length === 1 ? '' : c ? 's' : 'en'}.`}${dub ? ' Let op: de volgende buur ligt even ver, maar heeft een andere klasse.' : ''}${k === 3 && q[0] === 7 && q[1] === 6 ? ' De derde plaats is gedeeld door (5, 3) en (10, 4). Allebei zijn het cirkels, dus dat maakt niets uit.' : ''}</div>`;
      $('[data-t]', z).innerHTML = tabel(['Punt', 'Klasse', 'Afstand'], B.map(p => [`(${p[0]}, ${p[1]})`, KL[p[2]], komma(p[3], 2)]), { cls: 'smal', rij: i => i < k ? 'hier' : '' });
    };
    keuze(kk, 'k', [1, 2, 3, 5, 8].map(v => [v, `k = ${v}`]), 1, v => { k = +v; vloer(); teken(); });
    z.addEventListener('click', e => { if (e.target.closest('button')) { q = [7, 6]; return teken(); } const s = e.target.closest('svg'); if (!s) return; const r = s.getBoundingClientRect(); q = [(e.clientX - r.left) / r.width * 13, (e.clientY - r.top) / r.height * 9].map(v => Math.round(v * 4) / 4); teken(); });
  }
  registerOpgave({ id: 'oz10-knn', zitting: 10, nr: '1', titel: 'Dichtste buren', tabs: [{ id: 'figuur', titel: 'k-NN', bouw }] });
})();

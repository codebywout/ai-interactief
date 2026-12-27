/* Opgave 1 · K-nearest neighbours */
(() => {
  const P = [[4, 1, 0], [2, 5, 0], [4, 7, 0], [5, 3, 1], [11, 2, 1], [10, 4, 1], [10, 6, 1], [11, 8, 1]], KL = ['vierkant', 'cirkel'], S = 36;
  const buren = (x, y) => P.map(p => [...p, Math.hypot(p[0] - x, p[1] - y)]).sort((a, b) => a[3] - b[3]);
  const stem = (x, y, k) => { const n = buren(x, y).slice(0, k).filter(p => p[2]).length; return n * 2 === k ? null : +(n * 2 > k); };
  function bouw(root) {
    let k = 1, q = [7, 6];
    const kk = vak(root, 'Opgave', '<p>Zoek de <b>k</b> dichtste punten en laat ze stemmen. De meerderheid bepaalt de klasse. Welke klasse krijgt (7, 6)? Versleep het punt met “?” of klik ergens.</p>');
    const z = add(root, `<div class="zoek beeldeerst"><section class="vak spel"><svg class="beeld knn" style="max-width:560px" viewBox="0 0 ${13 * S} ${9 * S}" role="group" aria-label="Punten in het vlak"><g data-vloer></g><g data-lijn></g>${P.map(([x, y, t]) => `<g transform="translate(${x * S},${y * S})">${t ? '<circle class="c" r="9"/>' : '<rect class="v" x="-8" y="-8" width="16" height="16"/>'}<text y="-18">(${x}, ${y})</text></g>`).join('')}<g class="greep" data-greep tabindex="0" role="button" aria-label="Te bepalen punt, verplaats met de pijltjestoetsen"><circle class="vat" r="30"/><circle class="vraag" r="13"/><text class="wit">?</text></g></svg><p class="zacht" style="margin:0">De achtergrond toont de klasse van elk punt. Grijs is een gelijke stand.</p><div class="rij spelvoet"><button type="button" data-terug>Terug naar (7, 6)</button></div></section><section class="vak stapkaart"><div class="bericht" style="min-height:82px" aria-live="polite"></div><div data-t></div></section></div>`);
    const svg = $('.knn', z), greep = $('[data-greep]', z);
    const vloer = () => { let v = ''; for (let y = 0; y < 9; y += .25) for (let x = 0; x < 13; x += .25) { const c = stem(x + .125, y + .125, k); v += `<rect class="${c === null ? 'gelijk' : c ? 'cirkel' : 'vierkant'}" x="${x * S}" y="${y * S}" width="${S / 4 + .4}" height="${S / 4 + .4}"/>`; } $('[data-vloer]', z).innerHTML = v; };
    const teken = () => {
      const B = buren(...q), n = B.slice(0, k), c = stem(...q, k), dub = k < B.length && Math.abs(B[k][3] - B[k - 1][3]) < 1e-9 && B[k][2] !== B[k - 1][2], begin = q[0] === 7 && q[1] === 6, m = n.filter(p => p[2] === c).length;
      $('[data-lijn]', z).innerHTML = n.map(p => `<line x1="${q[0] * S}" y1="${q[1] * S}" x2="${p[0] * S}" y2="${p[1] * S}"/>`).join('');
      greep.setAttribute('transform', `translate(${q[0] * S},${q[1] * S})`);
      $('[data-terug]', z).disabled = begin;
      const b = $('.bericht', z); b.className = `bericht ${c === null ? 'laat' : 'goed'}`; b.innerHTML = `<div><b>${k}-NN voor (${q.map(v => komma(v, 2)).join('; ')}): ${c === null ? 'onbeslist' : KL[c]}.</b><br>${k === 1 && c !== null ? `De nearest neighbor is een ${KL[c]}.` : c === null ? 'Evenveel stemmen voor beide klassen. Moet je toch kiezen, gooi dan een munt op.' : `${m} van de ${k} buren ${m === 1 ? 'is een' : 'zijn'} ${KL[c]}${m === 1 ? '' : c ? 's' : 'en'}.`}${dub ? ' Let op: de volgende buur ligt even ver, maar heeft een andere klasse.' : ''}${k === 3 && begin ? ' De derde plaats is gedeeld door (5, 3) en (10, 4), allebei cirkels.' : ''}</div>`;
      $('[data-t]', z).innerHTML = tabel(['Punt', 'Klasse', 'Afstand'], B.map(p => [`(${p[0]}, ${p[1]})`, KL[p[2]], komma(p[3], 2)]), { cls: 'smal', rij: i => i < k ? 'hier' : '' });
    };
    keuze(kk, 'k', [1, 2, 3, 5, 8].map(v => [v, `k = ${v}`]), 1, v => { k = +v; vloer(); teken(); });
    const zet = (x, y) => { q = [Math.max(0, Math.min(13, x)), Math.max(0, Math.min(9, y))].map(v => Math.round(v * 4) / 4); teken(); };
    const uitMuis = e => { const r = svg.getBoundingClientRect(); zet((e.clientX - r.left) / r.width * 13, (e.clientY - r.top) / r.height * 9); };
    greep.addEventListener('pointerdown', e => greep.setPointerCapture(e.pointerId));
    greep.addEventListener('pointermove', e => { if (greep.hasPointerCapture(e.pointerId)) uitMuis(e); });
    svg.addEventListener('click', e => { if (!e.target.closest('[data-greep]')) uitMuis(e); });
    greep.addEventListener('keydown', e => { const d = { ArrowLeft: [-.25, 0], ArrowRight: [.25, 0], ArrowUp: [0, -.25], ArrowDown: [0, .25] }[e.key]; if (d) { e.preventDefault(); zet(q[0] + d[0], q[1] + d[1]); } });
    $('[data-terug]', z).addEventListener('click', () => zet(7, 6));
  }
  registerOpgave({ id: 'oz10-knn', zitting: 10, nr: '1', titel: 'Nearest neighbors', tabs: [{ id: 'figuur', titel: 'k-NN', bouw }] });
})();

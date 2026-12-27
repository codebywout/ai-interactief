/* Opgave 6 · Beslissingsboom voor woorden */
(() => {
  const W = [['CART', 1], ['CANE', 1], ['TART', 0], ['CANT', 0], ['TIRE', 0]], NR = ['1ste', '2de', '3de', '4de'];
  const juist = l => Math.max(l.filter(w => w[1]).length, l.filter(w => !w[1]).length), split = (l, i) => Object.entries(Object.groupBy(l, w => w[0][i])), score = (l, i) => split(l, i).reduce((s, [, g]) => s + juist(g), 0);
  const woord = ([w, p], i = -1) => `<span class="woord ${p ? 'plus' : 'min'}">${[...w].map((c, j) => j === i ? `<b>${c}</b>` : c).join('')} ${p ? '+' : '−'}</span>`;
  function bouw(root) {
    let pad = '';
    vak(root, 'Opgave', '<p>CART en CANE zijn positief. TART, CANT en TIRE zijn negatief. In elke knoop mag je naar <b>één letter</b> kijken. Kies telkens de letter waarmee je de meeste woorden juist indeelt (greedy). In een tak voorspel je wat daar het vaakst voorkomt.</p>');
    const k = add(root, '<section class="vak"></section>'), z = add(root, '<div class="blad"></div>');
    const toon = i => {
      const L = pad ? W.filter(w => w[0][0] === pad) : W, S = [0, 1, 2, 3].map(j => score(L, j)), m = Math.max(...S), basis = juist(L);
      z.innerHTML = `<section class="vak"><h2>Splits op de ${NR[i]} letter: ${S[i]} van ${L.length} juist</h2><div class="takken">${split(L, i).map(([c, g]) => `<div class="tak"><b class="letter">${c}</b><div class="rij">${g.map(w => woord(w, i)).join('')}</div><p>Voorspel <b>${g.filter(w => w[1]).length > g.length / 2 ? '+' : g.filter(w => w[1]).length === g.length / 2 ? 'om het even' : '−'}</b>: ${juist(g)} van ${g.length} juist.</p></div>`).join('')}</div></section>
      <section class="vak"><h2>Vergelijk</h2>${tabel(['Letter', 'Juist'], S.map((s, j) => [NR[j], [`${s} / ${L.length}`, s === m ? 'ok' : '']]), { cls: 'smal', rij: j => j === i ? 'hier' : '' })}<p style="margin-top:10px">${!pad ? 'De <b>eerste letter</b> is de beste: enkel CANT staat dan nog fout.' : pad === 'C' ? `Zonder verder te splitsen heb je hier al ${basis} van 3 juist. <b>Geen enkele letter doet beter</b>: CANT verschilt met één letter van CART en met één van CANE, maar nergens van allebei tegelijk. Je stopt.` : 'Beide woorden zijn negatief. <b>Alles is al juist</b>, dus je stopt.'}</p></section>`;
    };
    let rol = 0; const r1 = add(k, '<div class="rij" style="margin-bottom:8px"><span style="min-width:60px">Knoop</span></div>'), r2 = add(k, '<div class="rij"><span style="min-width:60px">Letter</span></div>');
    keuze(r1, 'Knoop', [['', 'Wortel'], ['C', 'Tak C'], ['T', 'Tak T']], '', v => { pad = v; toon(rol); });
    keuze(r2, 'Letter', NR.map((n, i) => [i, `${n} letter`]), 0, v => { rol = +v; toon(rol); });
    vak(root, 'De boom', `<div class="takken"><div class="tak"><b class="letter">C</b><p>Voorspel <b>+</b></p><div class="rij">${W.filter(w => w[0][0] === 'C').map(w => woord(w, 0)).join('')}</div></div><div class="tak"><b class="letter">T</b><p>Voorspel <b>−</b></p><div class="rij">${W.filter(w => w[0][0] === 'T').map(w => woord(w, 0)).join('')}</div></div></div><p style="margin-top:10px">Vraag enkel de eerste letter. Dat geeft <b>4 van de 5</b> juist. De boom mocht twee niveaus diep zijn, maar het tweede niveau helpt niet.</p>`);
  }
  registerOpgave({ id: 'oz10-boom', zitting: 10, nr: '6', titel: 'Beslissingsboom', tabs: [{ id: 'splitsen', titel: 'Splitsen', bouw }] });
  registerOpgave({ id: 'oz10-netwerk', zitting: 10, nr: '7', titel: 'Neuraal netwerk', tabs: [{ id: 'speeltuin', titel: 'Speeltuin', bouw: speeltuin }] });
})();

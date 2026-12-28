/* Opgave 6 · Beslissingsboom voor woorden */
(() => {
  const W = [['CART', 1], ['CANE', 1], ['TART', 0], ['CANT', 0], ['TIRE', 0]], NR = ['1ste', '2de', '3de', '4de'];
  const juist = l => Math.max(l.filter(w => w[1]).length, l.filter(w => !w[1]).length), split = (l, i) => Object.entries(Object.groupBy(l, w => w[0][i])), score = (l, i) => split(l, i).reduce((s, [, g]) => s + juist(g), 0);
  const woord = ([w, p], i = -1) => `<span class="woord ${p ? 'plus' : 'min'}">${[...w].map((c, j) => j === i ? `<b>${c}</b>` : c).join('')} ${p ? '+' : '−'}</span>`;
  function bouw(root) {
    let pad = '';
    vak(root, 'Opgave', '<p>CART en CANE zijn positief. TART, CANT en TIRE zijn negatief. In elke knoop mag je naar <b>één letter</b> kijken. Kies telkens de letter waarmee je de meeste woorden juist indeelt (greedy). In een tak voorspel je wat daar het vaakst voorkomt.</p>');
    const t = add(root, `<section class="vak spel">${spelkop('Kies een letter')}<div data-r></div><div class="bericht" role="status"></div><div data-t></div></section>`);
    const stand = { '': {}, C: {}, T: {} }; let letter = null;
    const slot = { '': 'De <b>eerste letter</b> is de beste: enkel CANT staat dan nog fout.', C: 'Zonder te splitsen heb je hier al 2 van 3 juist. <b>Geen enkele letter doet beter</b>, dus je stopt.', T: 'Beide woorden zijn negatief. <b>Alles is al juist</b>, dus je stopt.' };
    const teken = () => {
      const L = pad ? W.filter(w => w[0][0] === pad) : W, S = stand[pad], n = Object.keys(S).length, m = Math.max(...Object.values(S)), f = document.activeElement?.dataset?.l;
      $('[data-r]', t).innerHTML = `<div class="schuif"><table class="woorden"><tr>${NR.map((r, i) => `<th scope="col"><button type="button" data-l="${i}" class="${i === letter ? 'gekozen' : ''}" aria-pressed="${i === letter}">${r}</button></th>`).join('')}<th></th></tr>${L.map(([w, p]) => `<tr>${[...w].map((c, i) => `<td class="${i === letter ? 'nu' : ''}">${c}</td>`).join('')}<td class="${p ? 'ok' : 'mis'}">${p ? '+' : '−'}</td></tr>`).join('')}<tr>${NR.map((_, i) => `<td class="${i in S ? n === 4 && S[i] === m ? 'ok' : '' : 'dof'}">${i in S ? `${S[i]}/${L.length}` : '?'}</td>`).join('')}<td class="dof">juist</td></tr></table></div>`;
      if (f !== undefined) $(`[data-l="${f}"]`, t)?.focus();
      meld(t, n === 4 ? 'goed' : '', n === 4 ? slot[pad] : letter === null ? 'Klik bovenaan op een letter om daarop te splitsen.' : `De ${NR[letter]} letter geeft ${S[letter]} van ${L.length} juist. Probeer ook de andere.`, '', `${n} van 4 geprobeerd`);
      $('[data-t]', t).innerHTML = letter === null ? '' : `<div class="takken">${split(L, letter).map(([c, g]) => `<div class="tak"><b class="letter">${c}</b><div class="rij">${g.map(w => woord(w, letter)).join('')}</div><p>Voorspel <b>${g.filter(w => w[1]).length > g.length / 2 ? '+' : g.filter(w => w[1]).length === g.length / 2 ? 'om het even' : '−'}</b>: ${juist(g)} van ${g.length} juist.</p></div>`).join('')}</div>`;
    };
    keuze($('.spelkop', t), 'Knoop', [['', 'Wortel'], ['C', 'Tak C'], ['T', 'Tak T']], '', v => { pad = v; letter = null; teken(); });
    let was; const takken = ['', 'C', 'T'].flatMap(p => [0, 1, 2, 3].map(l => [p, l]));
    Vast.plan({ anker: t, n: 12, doe: k => { was ??= [pad, letter, stand[''], stand.C, stand.T]; [pad, letter] = takken[k]; stand[pad] = Object.fromEntries([0, 1, 2, 3].map(l => [l, score(pad ? W.filter(w => w[0][0] === pad) : W, l)])); teken(); }, herstel: () => { [pad, letter, stand[''], stand.C, stand.T] = was; was = null; teken(); } });
    t.addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (!b) return; letter = +b.dataset.l; stand[pad][letter] = score(pad ? W.filter(w => w[0][0] === pad) : W, letter); teken(); });
    vragen(root, 'De boom', [['Hoe ziet de volledige boom eruit?', 'Vraag enkel de <b>eerste letter</b>. Bij C voorspel je +, bij T voorspel je −. Dat geeft <b>4 van de 5</b> juist. Een tweede niveau helpt niet.'], ['Waarom helpt splitsen in tak C niet?', 'CANT verschilt met één letter van CART en met één van CANE, maar nergens van allebei tegelijk.']]);
  }
  registerOpgave({ id: 'oz10-boom', zitting: 10, nr: '6', titel: 'Decision tree', tabs: [{ id: 'splitsen', titel: 'Splitsen', bouw }] });
  registerOpgave({ id: 'oz10-netwerk', zitting: 10, nr: '7', titel: 'Neural network', tabs: [{ id: 'speeltuin', titel: 'Speeltuin', bouw: speeltuin }] });
})();

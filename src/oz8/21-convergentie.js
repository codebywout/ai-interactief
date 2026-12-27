/* Opgave 2 · Hoeveel iteraties heeft value iteration nodig? */
(() => {
  const n = s => `‖${s}‖`, G = 'γ', S = [
    [`${n('U<sub>N</sub> − U')} ≤ ε`, '<b>Doel:</b> na N iteraties is de fout hoogstens ε. De fout ‖…‖ is het grootste verschil over alle toestanden. U zijn de echte waarden.'],
    [`${n('BU<sub>i</sub> − U')} ≤ ${G} ${n('U<sub>i</sub> − U')}`, '<b>Gegeven:</b> elke iteratie (B) maakt de fout minstens een factor γ kleiner. Met γ = 0,9 blijft er dus hoogstens 90 % van over.'],
    [`${n('U<sub>N</sub> − U')} ≤ ${G}<sup>N</sup> ${n('U<sub>0</sub> − U')}`, 'Doe dat N keer. Dan staat er N keer een factor γ.'],
    [`${n('U<sub>N</sub> − U')} ≤ ${G}<sup>N</sup> ${n('U')}`, 'We starten met allemaal nullen: U₀ = 0. Dan blijft enkel de grootte van U over.'],
    [`${n('U<sub>N</sub> − U')} ≤ ${G}<sup>N</sup> · ${frac('R<sub>max</sub>', `1 − ${G}`)}`, '<b>Gegeven:</b> geen enkele waarde is groter dan R<sub>max</sub> / (1 − γ), met R<sub>max</sub> de grootste beloning.'],
    [`${G}<sup>N</sup> · ${frac('R<sub>max</sub>', `1 − ${G}`)} ≤ ε`, 'Zorg dat die bovengrens hoogstens ε is. Dan is de fout het zeker ook.'],
    [`N ≥ log<sub>${G}</sub> ( ${frac(`(1 − ${G}) ε`, 'R<sub>max</sub>')} )`, 'Neem de logaritme met grondtal γ. Omdat γ kleiner is dan 1, <b>draait het teken om</b>.'],
    [`N = ⌈ log<sub>${G}</sub> ( ${frac(`(1 − ${G}) ε`, 'R<sub>max</sub>')} ) ⌉`, 'N is een geheel getal, dus rond naar boven af (⌈ ⌉). Zo veel iteraties volstaan altijd. Soms zijn het er minder.']];
  function afleiding(root) { return stapblad(root, S.map(([, t], i) => ({ t, soort: i === 7 ? 'goed' : '', fig: `<h2>Afleiding</h2><div class="afleid">${S.slice(0, i + 1).map(([f], j) => `<div class="som ${j === i ? 'nu' : ''}">${f}</div>`).join('')}</div>` })), { min: 120 }); }
  function reken(root) {
    const k = vak(root, 'Kies de waarden', ''), z = add(root, '<section class="vak"></section>');
    const toon = ({ g, e, r }) => {
      const eps = 10 ** e, c = r / (1 - g), N = Math.max(0, Math.ceil(Math.log(eps / c) / Math.log(g) - 1e-9)), p = [...Array(121)].map((_, i) => [i * N / 100, g ** (i * N / 100) * c]);
      z.innerHTML = `<h2>N = ${N} iteraties</h2><p class="som">${komma(g)}<sup>N</sup> · ${komma(r)} / (1 − ${komma(g)}) ≤ ${komma(eps, 5)}</p>${lijnSvg([['', p]], { x: [0, Math.max(1, N * 1.2)], y: [0, c], xt: [0, Math.round(N / 2), N], yt: [0, c], xl: 'aantal iteraties', yl: 'bovengrens op de fout', extra: (X, Y) => `<path class="curve stip" d="M${X(N)} ${Y(0)}V${Y(c)}"/><text class="as" x="${X(N) - 6}" y="24" style="text-anchor:end">N = ${N}</text>` })}<p style="margin-top:8px">Hoe dichter γ bij 1 ligt, hoe trager de fout krimpt en hoe meer iteraties je nodig hebt.</p>`;
    };
    toon(regelaars(k, [['g', 'γ (verdiscontering)', .1, .99, .01, .9], ['r', 'R max (grootste beloning)', 1, 20, 1, 1], ['e', 'ε = 10 tot de macht', -4, 0, 1, -2]], toon).v);
  }
  registerOpgave({ id: 'oz8-convergentie', zitting: 8, nr: '2', titel: 'Convergentie', tabs: [{ id: 'afleiding', titel: 'Afleiding', bouw: afleiding }, { id: 'reken', titel: 'Reken zelf', bouw: reken }] });
})();

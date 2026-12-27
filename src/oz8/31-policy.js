/* Opgave 3 · Eén stap policy iteration */
(() => {
  const g = .5, r = -.05, buur = (s, d) => Math.max(0, Math.min(3, s + d));
  const E = (U, s, a) => .9 * U[buur(s, a)] + .1 * U[buur(s, -a)];
  /* los U = r + g · E(U) op voor vast beleid (Gauss-eliminatie op 3 onbekenden) */
  function evalueer(pi) {
    const M = [0, 1, 2].map(s => { const w = [0, 0, 0, 0]; w[buur(s, pi[s])] += .9; w[buur(s, -pi[s])] += .1; return [0, 1, 2].map(j => (j === s ? 1 : 0) - g * w[j]).concat(r + g * w[3]); });
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (j !== i) { const f = M[j][i] / M[i][i]; for (let k = 0; k < 4; k++) M[j][k] -= f * M[i][k]; }
    return [...M.map((m, i) => m[3] / m[i]), 1];
  }
  const kaart = (pi, U, nu, nieuw) => `<svg class="beeld" style="max-width:560px" viewBox="0 0 486 130" role="img" aria-label="Rooster met vier toestanden">${[0, 1, 2, 3].map(s => `<g class="punt ${s === nu ? 'nu' : s === 3 ? 'ok' : nieuw?.(s) ? 'op' : ''}" transform="translate(${3 + s * 120},24)"><rect width="120" height="90"/><text x="60" y="34" style="font-size:26px">${s === 3 ? '+1' : pi[s] > 0 ? '→' : '←'}</text>${U ? `<text x="60" y="68" style="font-weight:400">${komma(U[s], 4)}</text>` : ''}</g><text x="${63 + s * 120}" y="11" class="grijs">s${'₀₁₂₃'[s]}</text>`).join('')}</svg>`;
  function bouw(root) {
    vak(root, 'Opgave', '<p>Vier vakjes, en s₃ is het einde met reward +1. In de andere is de reward −0,05. De acties zijn links en rechts. Met kans 0,9 ga je de juiste kant op, met kans 0,1 de andere. Tegen de rand blijf je staan. γ = 0,5. We starten met de policy <b>altijd links</b>.</p><p><b>Policy iteration</b> herhaalt twee stappen: bereken de waarde van de huidige policy, en verbeter dan de policy.</p>');
    const L = [-1, -1, -1], P1 = [1, 1, 1], U0 = evalueer(L), U1 = evalueer(P1), k = v => komma(v, 4);
    const eq = [0, 1, 2].map(s => `U${'₀₁₂'[s]} = −0,05 + 0,5 · (0,9 · U${'₀₁₂₃'[buur(s, -1)]} + 0,1 · U${'₀₁₂₃'[buur(s, 1)]})`);
    const st = [
      { t: 'Start-policy: overal naar links, weg van het doel.', fig: kaart(L) },
      { t: '<b>Policy evaluation.</b> De waarde van een vakje is zijn reward plus γ maal de expected value van het volgende vakje. De policy ligt vast, dus er staat geen maximum in. Dat geeft 3 lineaire vergelijkingen. We kennen U₃ = 1.', fig: kaart(L), rest: eq.map(e => `<p class="som" style="margin:0;font-size:var(--t-klein)">${e}</p>`).join('') },
      { t: 'Los het stelsel op. Alle waarden zijn negatief: wie altijd naar links loopt, haalt het doel zelden.', fig: kaart(L, U0), rest: tabel(['', 'Waarde'], [0, 1, 2].map(s => [`U${'₀₁₂'[s]}`, k(U0[s])]), { cls: 'smal' }) },
      ...[0, 1, 2].map(s => { const l = E(U0, s, -1), q = E(U0, s, 1), m = (a) => `0,9 · ${k(U0[buur(s, a)])} + 0,1 · ${k(U0[buur(s, -a)])}`; return { t: `<b>Policy improvement in s${'₀₁₂'[s]}.</b> Welke richting geeft de hoogste expected value? <b>${q > l ? 'Rechts' : 'Links'}</b>.`, fig: kaart(L.map((a, i) => i <= s ? 1 : a), U0, s), rest: tabel(['Actie', 'Berekening', ''], [['links', `<code>${m(-1)}</code>`, k(l)], ['rechts', `<code>${m(1)}</code>`, [k(q), 'ok']]], { cls: 'smal' }) }; }),
      { t: '<b>De verbeterde policy π₁: overal naar rechts.</b> De policy is veranderd, dus het algoritme weet nog niet dat het klaar is.', soort: 'goed', fig: kaart(P1) },
      { t: '<b>Extra: nog een ronde.</b> Bereken de waarden van π₁. Rechts blijft overal de beste keuze, dus er verandert niets meer. Nu stopt het algoritme.', fig: kaart(P1, U1), rest: tabel(['', 'Links', 'Rechts'], [0, 1, 2].map(s => [`s${'₀₁₂'[s]}`, k(E(U1, s, -1)), [k(E(U1, s, 1)), 'ok']]), { cls: 'smal' }) }];
    return stapblad(root, st, { min: 130 });
  }
  registerOpgave({ id: 'oz8-policy', zitting: 8, nr: '3', titel: 'Policy iteration', tabs: [{ id: 'stappen', titel: 'Stap voor stap', bouw }] });
})();

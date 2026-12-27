/* Opgave 4 · Q-learning */
(() => {
  const a = .5, g = .9, EP = [[1, 'A', 'R', 'B', 1], [1, 'B', 'L', 'G', 0], [2, 'A', 'R', 'B', 1], [2, 'B', 'R', 'G', 6]];
  function bouw(root) {
    vak(root, 'Opgave', '<p><b>Q(s, a)</b> schat hoeveel actie a in toestand s oplevert. Na elke stap schuif je die schatting op naar een doel, met α = 0,5 en γ = 0,9:</p><p class="som">Q(s, a) ← Q(s, a) + α · [ r + γ · max Q(s′, ·) − Q(s, a) ]</p><p>Het doel rekent met de <b>beste</b> actie in de volgende toestand. G is het einde, dus daar is de rest 0.</p>');
    const Q = { A: { L: 1, R: 2 }, B: { L: 3, R: 5 } }, st = [];
    const tab = (s, x, mx) => tabel(['', 'L', 'R'], ['A', 'B'].map(t => [`<b>${t}</b>`, ...['L', 'R'].map(q => [komma(Q[t][q]), t === s && q === x ? 'ok' : t === mx && Q[t][q] === Math.max(Q[t].L, Q[t].R) ? 'nu' : ''])]), { cls: 'smal' });
    const wk = i => `<h2 style="margin-top:16px">Episodes</h2>${EP.map(([n, s, x, t, r], j) => `<p style="margin:0;padding:4px 8px" class="${j === i ? 'epnu' : ''}"${naarStap(j + 1)}>Episode ${n}: in <b>${s}</b> kies je <b>${x}</b>, je komt in ${t} en krijgt ${r}.</p>`).join('')}`;
    st.push({ t: 'De beginwaarden van Q. Klik op een stap om ernaartoe te gaan.', fig: `<h2>Q-tabel</h2>${tab()}${wk(-1)}` });
    EP.forEach(([n, s, x, t, r], i) => {
      const oud = Q[s][x], mx = t === 'G' ? 0 : Math.max(Q[t].L, Q[t].R), doel = r + g * mx, som = t === 'G' ? `${r}` : `${r} + 0,9 · max(${komma(Q[t].L)}; ${komma(Q[t].R)}) = ${komma(doel)}`;
      Q[s][x] = oud + a * (doel - oud);
      st.push({ t: `Doel: <b>${som}</b>${t === 'G' ? ' (G is het einde)' : ''}.<br><code style="white-space:normal">Q(${s}, ${x}) = ${komma(oud)} + 0,5 · (${komma(doel)} − ${komma(oud)}) = <b>${komma(Q[s][x])}</b></code>${i === 1 ? '<br>Dit was een verkennende stap: R leek beter, maar de agent koos L.' : i === 2 ? '<br>Het slechte resultaat van L in B heeft geen invloed: het maximum blijft 5, van R.' : ''}`, fig: `<h2>Q-tabel</h2>${tab(s, x, t)}${wk(i)}` });
    });
    st.push({ t: '<b>Greedy policy:</b> kies in elke toestand de hoogste Q. Dat is <b>R in A</b> (4,625) en <b>R in B</b> (5,5).', soort: 'goed', fig: `<h2>Q-tabel</h2>${tabel(['', 'L', 'R'], ['A', 'B'].map(t => [`<b>${t}</b>`, komma(Q[t].L), [komma(Q[t].R), 'ok']]), { cls: 'smal' })}` });
    const stop = stapblad(root, st, { min: 140 });
    vragen(root, 'Off-policy', [['De agent verkende in episode 1 (L in B) en kreeg niets. Verlaagde dat Q(A, R)?', 'Nee, enkel Q(B, L) daalde. Het doel voor Q(A, R) gebruikt de beste actie in B, en dat bleef R met waarde 5.'], ['Waarom heet Q-learning off-policy?', 'Het leert de waarde van het <b>greedy</b> policy, terwijl de agent zelf een andere, verkennende policy volgt.']]);
    return stop;
  }
  registerOpgave({ id: 'oz9-q', zitting: 9, nr: '4', titel: 'Q-learning', tabs: [{ id: 'stappen', titel: 'Stap voor stap', bouw }] });
})();

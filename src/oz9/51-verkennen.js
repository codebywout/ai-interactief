/* Opgave 5 · Verkennen of benutten */
(() => {
  const Q = { A: 5, B: 3, C: 1 };
  function eps(root) {
    const k = vak(root, 'ε-greedy', '<p>In toestand s zijn er drie acties, met Q-waarden 5, 3 en 1. Met kans 1 − ε neemt de agent de beste actie (<b>benutten</b>). Met kans ε (epsilon) kiest hij willekeurig uit alle drie (<b>verkennen</b>). De beste actie zit daar ook bij.</p>'), z = add(root, '<section class="vak"></section>');
    const toon = ({ e }) => { z.innerHTML = `<h2>Kans per actie</h2>${kansbalken([['A, Q = 5', 1 - e + e / 3, null, 'goed'], ['B, Q = 3', e / 3], ['C, Q = 1', e / 3]])}<p style="margin-top:12px">A: <code>${komma(1 - e)} + ${komma(e)}/3 = ${komma(1 - e + e / 3)}</code>. B en C: elk <code>${komma(e)}/3 = ${komma(e / 3)}</code>.</p><p>C krijgt evenveel kans als B, ook al lijkt C veel slechter. En zolang ε niet daalt, blijft dat zo.</p>`; };
    toon(regelaars(k, [['e', 'ε', 0, 1, .05, .2]], toon).v);
  }
  function functie(root) {
    const k = vak(root, 'Een verkenningsfunctie', '<p>Beter is een bonus voor acties die je weinig probeerde: <b>f(u, n) = u + k/n</b>. Hier is u de Q-waarde, n hoe vaak je de actie al probeerde, en k = 6.</p>'), z = add(root, '<div class="blad"></div>');
    const toon = v => {
      const f = { A: 5 + v.k / v.a, B: 3 + v.k / v.b, C: 1 + v.k / v.c }, m = Math.max(...Object.values(f)), b = Object.keys(f).find(x => f[x] === m), n = { A: v.a, B: v.b, C: v.c };
      z.innerHTML = `<section class="vak"><h2>Hoogste waarde: ${b}</h2>${kansbalken(Object.keys(f).map(x => [x, f[x] / Math.max(m, 7), komma(f[x], 2), x === b ? 'goed' : 'dof']))}<p style="margin-top:12px">${Object.keys(f).map(x => `<code>f(${Q[x]}, ${n[x]}) = ${Q[x]} + ${v.k}/${n[x]} = ${komma(f[x], 2)}</code>`).join('<br>')}</p></section>
      <section class="vak"><h2>Wat betekent dat voor de vorige toestand?</h2><p>Vanuit s₀ kom je in s, met beloning 0. Q(s₀, a₀) = 2, α = 0,5 en γ = 0,9.</p>${tabel(['Update', 'Berekening', 'Nieuwe Q(s₀, a₀)'], [['Gewoon: max van Q', '<code>2 + 0,5 · (0,9 · 5 − 2)</code>', '<b>3,25</b>'], ['Met bonus: max van f', `<code>2 + 0,5 · (0,9 · ${komma(m, 2)} − 2)</code>`, `<b>${komma(2 + .5 * (.9 * m - 2), 3)}</b>`]], { cls: 'smal' })}<p style="margin-top:8px">De bonus reist mee terug. Ook toestanden die <b>naar</b> weinig verkende plekken leiden, worden aantrekkelijk.</p></section>`;
    };
    const r = regelaars(k, [['a', 'n voor A', 1, 40, 1, 20], ['b', 'n voor B', 1, 40, 1, 4], ['c', 'n voor C', 1, 40, 1, 1], ['k', 'k', 0, 12, 1, 6]], toon); toon(r.v);
    add(k, '<div class="rij" style="margin-top:10px"><button type="button" data-c="1">Vraag 2 en 3: C één keer geprobeerd</button><button type="button" data-c="30">Vraag 4: C 30 keer geprobeerd</button></div>').addEventListener('click', e => { const c = e.target.closest('[data-c]')?.dataset.c; if (c) r.zet({ a: 20, b: 4, c: +c, k: 6 }); });
    vragen(root, 'Op lange termijn', [['C is 30 keer geprobeerd. Welke actie wint nu?', 'f(1, 30) = 1,2. A wint weer met 5,3. De bonus van een vaak geprobeerde actie verdwijnt vanzelf.'], ['Wat is het verschil met ε-greedy?', 'ε-greedy blijft C voor altijd met kans 0,067 kiezen, tenzij je ε laat dalen. Allebei vinden ze uiteindelijk het beste beleid, maar willekeurig verkennen kost onderweg meer (meer <b>regret</b>).']]);
  }
  registerOpgave({ id: 'oz9-verkennen', zitting: 9, nr: '5', titel: 'Verkennen of benutten', tabs: [{ id: 'epsilon', titel: '1. ε-greedy', bouw: eps }, { id: 'functie', titel: '2–4. Verkenningsfunctie', bouw: functie }] });
})();

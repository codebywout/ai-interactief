/* Les 5 · deel 14 en 15: modellen tellen en toepassingen */
deel(5, 14, 'tellen', 'Modellen tellen', {
  lead: 'Soms wil je weten hoeveel modellen een formule heeft, en niet enkel of er een is. Dat gebruik je later om met kansen te rekenen.',
  bron: 'Slides 05',
  bouw(root) {
    const S = leesS('A B, ¬B C'), V = ['A', 'B', 'C'], ok = m => S.every(c => c.some(l => (l[0] === '¬') !== m[letter(l)]));
    tekst(root, `<h2>Drie vragen</h2>`);
    add(root, `<section class="vak">${tabel(['Probleem', 'Vraag'], [['<b>SAT</b>', 'Is er een model?'], ['<b>#SAT</b>', 'Hoeveel modellen zijn er? (model counting)'], ['<b>WMC</b>', 'Elk model krijgt een gewicht. Hoeveel is de som van die gewichten? (weighted model counting)']])}</section>`);
    tekst(root, `<h2>#SAT met DPLL</h2>
      <p>Pas DPLL op drie plaatsen aan:</p>
      <ul><li>Stop niet bij het eerste model. Doorzoek bij elke splitsing <b>beide</b> takken, en tel hun aantallen op.</li><li>Stel dat alle clauses waar zijn terwijl nog k atoms geen waarde hebben. Elk van die atoms mag dan 0 of 1 zijn, dus deze tak telt <b>2<sup>k</sup></b> modellen.</li><li>Gebruik geen pure symbols. Je probeert dan maar één waarde van een atom, terwijl er met de andere waarde ook modellen kunnen zijn.</li></ul>
      <p>Voorbeeld: (A ∨ B) ∧ (¬B ∨ C). In elke knoop staat het aantal modellen onder die knoop.</p>`);
    const stop = toonDpll(root, S, { tel: true, V });
    tekst(root, `<h2>Gewogen tellen</h2>
      <p>Geef elk atom twee gewichten: w(A) als A waar is, en w(¬A) als A onwaar is. Het gewicht van een model is het <b>product</b> van de gewichten van alle atoms. Tel daarna de gewichten van alle modellen op.</p>
      <p>Neem je kansen als gewichten, met w(¬A) = 1 − w(A), dan is het resultaat de <b>kans dat de formule waar is</b>.</p>`);
    const z = demo(root, '(A ∨ B) ∧ (¬B ∨ C)'), u = add(z, '<div style="margin-top:12px"></div>');
    const r = regelaars(z, V.map((x, i) => [x, `w(${x})`, 0, 1, .1, [.5, .5, .5][i]]), w => { const M = werelden(V).filter(ok), g = m => V.reduce((p, x) => p * (m[x] ? w[x] : 1 - w[x]), 1); u.innerHTML = tabel(['Model', 'Gewicht', ''], [...M.map(m => [`<code>${alsModel(V, m)}</code>`, V.map(x => komma(m[x] ? w[x] : 1 - w[x], 1)).join(' · '), komma(g(m), 3)]), ['<b>Samen</b>', '', [`<b>${komma(M.reduce((s, m) => s + g(m), 0), 3)}</b>`, 'ok']]]); }, 1); r.zet({}); z.append(u);
    tekst(root, `<p>Zijn alle gewichten 0,5, dan heeft elk model gewicht 0,5<sup>3</sup> = 0,125. De vier modellen hebben samen gewicht 0,5. Dat klopt, want 4 van de 8 interpretations zijn een model.</p>
      <h2>Sneller tellen</h2>
      <ul><li><b>Caching</b>: na verschillende keuzes blijven soms precies dezelfde clauses over. Bewaar het aantal modellen, dan moet je het maar één keer berekenen.</li><li><b>Opsplitsen</b>: hebben twee groepen clauses geen gemeenschappelijke atoms, tel de modellen dan apart en <b>vermenigvuldig</b> de aantallen. A ∨ B heeft 3 modellen en C ∨ D ook, dus (A ∨ B) ∧ (C ∨ D) heeft 3 · 3 = 9 modellen.</li></ul>
      ${kader('Eén algoritme, drie problemen', '<p>De drie problemen gebruiken dezelfde search tree. Enkel de bewerkingen verschillen. Bij SAT combineer je twee takken met “of”, en bij #SAT en WMC met een som. Langs een tak combineer je bij SAT met “en”, en bij #SAT en WMC met een product. Zo’n paar bewerkingen heet een <b>semiring</b>.</p>', 'vb')}`);
    check(root, 'Er zijn 5 atoms. Na A = 1 en B = 0 zijn alle clauses waar. Hoeveel modellen telt deze tak?', [
      ['1', 'C, D en E mogen nog elke waarde hebben.'], ['8', 'C, D en E hebben nog geen waarde en mogen elk 0 of 1 zijn: 2 · 2 · 2 = 8.'], ['3', 'Elk atom zonder waarde verdubbelt het aantal modellen. Je telt ze dus niet op.'],
    ], 1);
    return stop;
  },
});

/* n dames als SAT: letter i = n · rij + kolom + 1 */
function damesSat(n) {
  const X = (r, k) => n * r + k + 1, S = [], v = [...Array(n).keys()], T = { een: 0, rij: 0, kolom: 0, schuin: 0 }, voeg = (t, c) => { S.push(c); T[t]++; };
  for (const r of v) voeg('een', v.map(k => X(r, k)));
  for (const r of v) for (const k of v) for (const r2 of v) for (const k2 of v) { if (X(r2, k2) <= X(r, k)) continue; if (r === r2) voeg('rij', [-X(r, k), -X(r2, k2)]); else if (k === k2) voeg('kolom', [-X(r, k), -X(r2, k2)]); else if (Math.abs(r - r2) === Math.abs(k - k2)) voeg('schuin', [-X(r, k), -X(r2, k2)]); }
  return { S, T };
}
deel(5, 15, 'toepassen', 'Problemen oplossen met SAT', {
  lead: 'Je kan een probleem oplossen door het als formule in CNF te schrijven en die aan een SAT-solver te geven. Een SAT-solver is een programma dat een model zoekt.',
  bron: 'Russell &amp; Norvig §7.7 (kort) · Slides 05',
  bouw(root) {
    tekst(root, `<h2>Voorbeeld: dames op een bord</h2>
      <p>Zet n dames op een bord van n bij n, zodat geen enkele een andere aanvalt. Neem voor elk vakje een atom X<sub>r,k</sub>, dat betekent: “er staat een dame in rij r, kolom k”. Dan heb je twee soorten clauses:</p>
      <ul><li><b>Minstens één</b> per rij: <code>X₁₁ ∨ X₁₂ ∨ X₁₃ ∨ …</code></li><li><b>Hoogstens één</b> per rij: voor elk paar vakjes in een rij zeg je dat ze niet allebei een dame hebben, zoals <code>¬X₁₁ ∨ ¬X₁₂</code>. Voor kolommen en diagonalen doe je hetzelfde.</li></ul>`);
    const z = demo(root, 'Maak de formule en los ze op'), u = add(z, '<div class="twee" style="margin-top:12px"></div>');
    const r = regelaars(z, [['n', 'n (dames)', 2, 10, 1, 6]], ({ n }) => { const { S, T } = damesSat(n), o = dpllSnel(S); u.innerHTML = `<div>${tabel(['', 'Aantal'], [['Atoms', n * n], ['Minstens één per rij', T.een], ['Hoogstens één per rij', T.rij], ['Hoogstens één per kolom', T.kolom], ['Hoogstens één per diagonaal', T.schuin], ['<b>Clauses samen</b>', `<b>${groep(S.length)}</b>`]])}</div><div>${o.sat ? bordDames(Array.from({ length: n }, (_, i) => o.m.filter(l => l > 0).map(l => l - 1).find(l => (l / n | 0) === i) % n)) : `<div class="bericht laat"><div><b>Unsatisfiable.</b> Voor ${n} dames is er geen oplossing. DPLL bewijst dat in ${aantal(o.n, 'aanroep', 'aanroepen')}.</div></div>`}</div>`; }, 0); r.zet({}); z.append(u);
    tekst(root, `<p>Voor 2 en 3 dames is er geen oplossing. De slides gebruiken het voorbeeld met 3 dames. De formule die je daar opstelt, is dus unsatisfiable.</p>
      <h2>Voorbeeld: een uurrooster</h2>
      <p>Het atom X<sub>i,j,k</sub> betekent “persoon i werkt in shift j op dag k”. Er zijn 50 personen, en in elke shift moet er minstens één werken. Voor elke shift j en elke dag k heb je dus deze clause:</p>
      <p class="formule">X<sub>1,j,k</sub> ∨ X<sub>2,j,k</sub> ∨ … ∨ X<sub>50,j,k</sub></p>
      <p>Een regel zoals “iedereen werkt tussen 10 en 20 dagen” vraagt heel veel clauses. Voor zulke regels gebruikt men vaak getallen in plaats van formules. Elke variabele is dan 0 of 1, en je schrijft de regel als een som die minstens 10 en hoogstens 20 is.</p>
      <h2>Wat propositional logic niet kan</h2>
      <ul><li><b>Je kan geen algemene regels schrijven.</b> De regel “er is wind in een vakje precies wanneer er een put naast ligt” moet je voor elk vakje apart schrijven. In een grot van 100 bij 100 zijn dat 10 000 formules.</li><li><b>Je kan niet over tijd spreken.</b> Verandert er iets in de wereld, dan heb je voor elk moment nieuwe atoms nodig.</li></ul>
      <p>In predicate logic kan je wel zeggen: “<b>voor elk</b> vakje x geldt …”. Daarover gaat de volgende les.</p>`);
    check(root, 'Hoeveel clauses heb je nodig voor “hoogstens één van A, B, C, D is waar”?', [
      ['1', 'Eén clause kan enkel “minstens één” zeggen.'], ['4', 'Je hebt één clause nodig per paar, niet per atom.'], ['6', 'Voor elk paar heb je één clause nodig, en er zijn 4 · 3 / 2 = 6 paren.'],
    ], 2);
  },
});

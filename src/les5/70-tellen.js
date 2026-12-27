/* Les 5 · deel 14 en 15: modellen tellen en toepassingen */
deel(5, 14, 'tellen', 'Modellen tellen', {
  lead: 'Soms wil je niet weten óf er een model is, maar hoeveel. Dat gebruik je later om met kansen te rekenen.',
  bron: 'Slides 05',
  bouw(root) {
    const S = leesS('A B, ¬B C'), V = ['A', 'B', 'C'], ok = m => S.every(c => c.some(l => (l[0] === '¬') !== m[letter(l)]));
    tekst(root, `<h2>Drie vragen</h2>`);
    add(root, `<section class="vak">${tabel(['Probleem', 'Vraag'], [['<b>SAT</b>', 'Is er een model?'], ['<b>#SAT</b>', 'Hoeveel modellen zijn er? (model counting)'], ['<b>WMC</b>', 'Hoeveel wegen alle modellen samen? (weighted model counting)']])}</section>`);
    tekst(root, `<h2>#SAT met DPLL</h2>
      <p>Pas DPLL op drie plaatsen aan:</p>
      <ul><li>Stop niet bij het eerste model, maar loop <b>beide</b> takken af en tel ze op.</li><li>Zijn alle clauses waar terwijl er nog k letters vrij zijn, dan zijn dat <b>2<sup>k</sup></b> modellen.</li><li>Gebruik geen pure symbols. Die slaan modellen over.</li></ul>
      <p>Voorbeeld: (A ∨ B) ∧ (¬B ∨ C). In elke knoop staat het aantal modellen.</p>`);
    const stop = toonDpll(root, S, { tel: true, V });
    tekst(root, `<h2>Gewogen tellen</h2>
      <p>Geef elke letter een gewicht w(A) als ze waar is en w(¬A) als ze onwaar is. Het gewicht van een model is het <b>product</b>. Tel daarna alle modellen op.</p>
      <p>Neem je kansen als gewichten, met w(¬A) = 1 − w(A), dan is het resultaat de <b>kans dat de formule waar is</b>.</p>`);
    const z = demo(root, '(A ∨ B) ∧ (¬B ∨ C)'), u = add(z, '<div style="margin-top:12px"></div>');
    const r = regelaars(z, V.map((x, i) => [x, `w(${x})`, 0, 1, .1, [.5, .5, .5][i]]), w => { const M = werelden(V).filter(ok), g = m => V.reduce((p, x) => p * (m[x] ? w[x] : 1 - w[x]), 1); u.innerHTML = tabel(['Model', 'Gewicht', ''], [...M.map(m => [`<code>${alsModel(V, m)}</code>`, V.map(x => komma(m[x] ? w[x] : 1 - w[x], 1)).join(' · '), komma(g(m), 3)]), ['<b>Samen</b>', '', [`<b>${komma(M.reduce((s, m) => s + g(m), 0), 3)}</b>`, 'ok']]]); }, 1); r.zet({}); z.append(u);
    tekst(root, `<p>Met alles op 0,5 weegt elk model 0,5<sup>3</sup> = 0,125. Vier modellen geven 0,5. Dat is gewoon 4 van de 8.</p>
      <h2>Sneller tellen</h2>
      <ul><li><b>Onthouden</b> (caching): dezelfde rest-formule komt vaak meerdere keren terug. Sla het antwoord op.</li><li><b>Opsplitsen</b>: hebben twee stukken geen gemeenschappelijke letters, tel ze dan apart en <b>vermenigvuldig</b>. Zo heeft (A ∨ B) ∧ (C ∨ D) er 3 · 3 = 9.</li></ul>
      ${kader('Eén algoritme, drie problemen', '<p>De boom is telkens dezelfde. Enkel wat je doet, verschilt: bij SAT neem je “of” over de takken, bij #SAT en WMC tel je op. Langs een tak neem je “en”, of vermenigvuldig je. Zo’n paar van optellen en vermenigvuldigen heet een <b>semiring</b>.</p>', 'vb')}`);
    check(root, 'Er zijn 5 letters. Na A = 1 en B = 0 zijn alle clauses waar. Hoeveel modellen telt deze tak?', [
      ['1', 'C, D en E mogen nog elke waarde hebben.'], ['8', 'Drie vrije letters: 2 · 2 · 2.'], ['3', 'Elke vrije letter verdubbelt het aantal.'],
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
  lead: 'Schrijf je probleem als formule, en laat een SAT-solver het werk doen.',
  bron: 'Russell &amp; Norvig §7.7 (kort) · Slides 05',
  bouw(root) {
    tekst(root, `<h2>Voorbeeld: dames op een bord</h2>
      <p>Neem een letter X<sub>r,k</sub> voor elk vakje: “er staat een dame in rij r, kolom k”. Dan heb je twee soorten clauses:</p>
      <ul><li><b>Minstens één</b> per rij: <code>X₁₁ ∨ X₁₂ ∨ X₁₃ ∨ …</code></li><li><b>Hoogstens één</b> per rij: voor elk paar <code>¬X₁₁ ∨ ¬X₁₂</code>. Hetzelfde voor kolommen en diagonalen.</li></ul>`);
    const z = demo(root, 'Maak de formule en los ze op'), u = add(z, '<div class="twee" style="margin-top:12px"></div>');
    const r = regelaars(z, [['n', 'n (dames)', 2, 10, 1, 6]], ({ n }) => { const { S, T } = damesSat(n), o = dpllSnel(S); u.innerHTML = `<div>${tabel(['', 'Aantal'], [['Letters', n * n], ['Minstens één per rij', T.een], ['Hoogstens één per rij', T.rij], ['Hoogstens één per kolom', T.kolom], ['Hoogstens één per diagonaal', T.schuin], ['<b>Clauses samen</b>', `<b>${groep(S.length)}</b>`]])}</div><div>${o.sat ? bordDames(Array.from({ length: n }, (_, i) => o.m.filter(l => l > 0).map(l => l - 1).find(l => (l / n | 0) === i) % n)) : `<div class="bericht laat"><div><b>Unsatisfiable.</b> Voor ${n} dames is er geen oplossing. DPLL bewijst dat in ${aantal(o.n, 'aanroep', 'aanroepen')}.</div></div>`}</div>`; }, 0); r.zet({}); z.append(u);
    tekst(root, `<p>Met 2 of 3 dames kan het niet. De slides werken met 3 dames: goed om de formules te oefenen, maar die formule is dus unsatisfiable.</p>
      <h2>Voorbeeld: een uurrooster</h2>
      <p>X<sub>i,j,k</sub> staat voor “persoon i werkt in shift j op dag k”. Er moet altijd iemand zijn. Dus voor elke shift en elke dag:</p>
      <p class="formule">X<sub>1,j,k</sub> ∨ X<sub>2,j,k</sub> ∨ … ∨ X<sub>50,j,k</sub></p>
      <p>Regels zoals “iedereen werkt tussen 10 en 20 dagen” geven heel veel clauses. Daarom gebruikt men dan vaak 0 en 1 als getallen, met sommen en ≤.</p>
      <h2>De grenzen van propositional logic</h2>
      <ul><li><b>Geen algemene regels.</b> “Bij elke put waait het ernaast” moet je apart schrijven voor elk vakje. In een grot van 100 bij 100 zijn dat 10 000 formules.</li><li><b>Geen tijd.</b> Verandert er iets, dan heb je voor elk moment nieuwe letters nodig.</li></ul>
      <p>Predicate logic lost dat op: daar kan je zeggen “<b>voor elk</b> vakje x geldt …”. Dat is de volgende les.</p>`);
    check(root, 'Hoeveel clauses heb je nodig voor “hoogstens één van A, B, C, D is waar”?', [
      ['1', 'Eén clause kan enkel “minstens één” zeggen.'], ['4', 'Je hebt er een nodig per paar.'], ['6', 'Eén per paar: 4 · 3 / 2.'],
    ], 2);
  },
});

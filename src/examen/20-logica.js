/* Examenvragen over propositional logic en first-order logic */
const F20 = s => L20(Fol.schrijf(Fol.lees(s)));
const volgtUit = (kb, f) => { const K = kb.map(lees), F = lees(f), V = [...new Set([...K, F].flatMap(letters))].sort(); return werelden(V).filter(m => K.every(k => k.v(m))).find(m => !F.v(m)); };
const entail = (kb, f, extra = []) => { const t = volgtUit([...kb, ...extra], f); return wa(`KB${extra.length ? ` ∪ {${extra.join(', ')}}` : ''} ⊨ ${f}`, !t, t ? `In het model ${alsModel(Object.keys(t), t)} is de linkerkant waar en ${f} onwaar.` : `In elk model van de linkerkant is ${f} waar.`); };
const clausesOpl = l => `<br>${l.map(c => L20(schrijfClause(leesClause(c)))).join('<br>')}`;

thema(5, 'propositielogica', 'Propositional logic', 'Je gaat na wat uit een knowledge base volgt, en je voert DPLL uit. Herhaal eerst <a href="#les5-begrip">les 5</a>.', () => {
  const KB = ['A ⇒ B', 'B ∨ C', '¬(A ∧ C)'], V = ['A', 'B', 'C'], M = werelden(V).filter(m => KB.every(k => lees(k).v(m)));
  return [
    { id: 'prop1', titel: 'Entailment', html: `<p>De knowledge base KB bevat ${lijst(KB.map(L20))}. Er zijn drie atoms: A, B en C.</p>`, delen: [
      vul('Hoeveel models heeft KB?', [['Aantal', M.length, `${M.length}`]], 1, () => waarheidstabel(V, KB)),
      entail(KB, 'B'), entail(KB, '¬A ∨ ¬C'), entail(KB, 'C', ['¬B']), entail(KB, 'A ⇒ (B ∧ ¬C)'), entail(KB, 'A ∨ C')] },
    { id: 'prop2', titel: 'Uitspraken over logica', html: '<p>KB, φ en ψ zijn willekeurige formules uit de propositional logic.</p>', delen: [
      wa('Als KB ⊨ φ, dan KB ∪ {ψ} ⊨ φ.', true, 'Met een extra formule komen er geen models bij. In elk model dat overblijft, was φ al waar.'),
      wa('Als φ satisfiable is, dan is ¬φ unsatisfiable.', false, 'A is satisfiable, en ¬A ook. Het klopt enkel als φ valid is.'),
      wa('Als KB ⊨ φ ∨ ψ, dan KB ⊨ φ of KB ⊨ ψ.', false, 'Neem KB = {A ∨ B}. Dan volgt A ∨ B, maar A niet en B ook niet.'),
      wa('KB ⊨ φ precies wanneer KB ∪ {¬φ} unsatisfiable is.', true, 'Dat is de contradiction theorem. Een bewijs met resolution steunt daarop.'),
      wa('Uit een unsatisfiable KB volgt elke formule.', true, 'Er is geen enkel model van KB, dus ook geen waarin de formule onwaar is.')] },
    { id: 'prop3', titel: 'DPLL', html: `<p>Gegeven zijn de clauses ${['¬A ∨ B', '¬B ∨ ¬C', 'C ∨ D', '¬A ∨ ¬D ∨ C', 'A ∨ B'].map(L20).join(', ')}. Vul 1 in voor waar en 0 voor onwaar.</p>`, delen: [
      wa('In deze clauses is er een pure symbol.', false, 'Elk atom komt minstens één keer met ¬ voor en minstens één keer zonder.'),
      vul('Je kiest A = 1. Welke waarden krijgen B en C achtereenvolgens door unit propagation?', [['B', 1], ['C', 0, '0']], 1, '¬A ∨ B wordt B, dus B = 1. Daarna wordt ¬B ∨ ¬C gelijk aan ¬C, dus C = 0.'),
      { t: 'kies', v: 'Wat gebeurt er daarna?', opties: ['Je vindt een model', 'Er is een conflict', 'Je moet opnieuw kiezen'], juist: 1, p: 1, uitleg: 'C ∨ D eist D = 1 en ¬A ∨ ¬D ∨ C eist D = 0. Je keert dus terug.' },
      vul('Je probeert A = 0. Welke waarden vind je nu?', [['B', 1], ['C', 0, '0'], ['D', 1]], 2, 'A ∨ B eist B = 1. Dan eist ¬B ∨ ¬C dat C = 0, en C ∨ D eist D = 1. Alle clauses zijn waar, dus dit is een model.')] },
  ];
});
thema(6, 'predicatenlogica', 'First-order logic', 'Je vertaalt zinnen, zet ze om naar clauses en geeft een bewijs met resolution. Herhaal eerst <a href="#les6-vertalen">vertalen</a>, <a href="#les6-factoring">factoring</a> en <a href="#les6-bewijzen">volledige bewijzen</a>.', () => {
  const kok = ['Gerecht(f(x)) <- Kok(x)', 'Maakt(x,f(x)) <- Kok(x)', 'Proeft(x,y) <- Maakt(x,y) & Gerecht(y)', 'Kok(Noor) <-', '<- Gerecht(x) & Proeft(Noor,x)'], slaap = ['Slaapt(x) | Slaapt(y) <-', '<- Slaapt(x) & Slaapt(y)'];
  return [
    { id: 'fol1', titel: 'Zinnen vertalen', html: `<p>Gebruik deze predicates:</p>${tabel(['Predicate', 'Betekenis'], [[L20('Bib(x)'), 'x is een bibliotheek'], [L20('Boek(x)'), 'x is een boek'], [L20('Lid(x,y)'), 'x is lid van y'], [L20('In(x,y)'), 'x staat in y'], [L20('Gelezen(x,y)'), 'x heeft y gelezen']], { cls: 'smal' })}`, delen: [
      open('Elke bibliotheek heeft een boek dat al haar leden gelezen hebben.', 2, () => `${F20('∀x (Bib(x) ⇒ ∃y (Boek(y) ∧ In(y,x) ∧ ∀z (Lid(z,x) ⇒ Gelezen(z,y))))')}<br>Bij ∀ hoort ⇒ en bij ∃ hoort ∧. ∃y staat voor ∀z, want het gaat om één boek voor alle leden.`),
      open('Er is iemand die lid is van een bibliotheek, maar geen enkel boek uit die bibliotheek gelezen heeft.', 2, () => `${F20('∃x∃y (Bib(y) ∧ Lid(x,y) ∧ ∀z (Boek(z) ∧ In(z,y) ⇒ ¬Gelezen(x,z)))')}<br>In plaats van ∀z mag je ook ${F20('¬∃z (Boek(z) ∧ In(z,y) ∧ Gelezen(x,z))')} schrijven.`)] },
    { id: 'fol2', titel: 'Een bewijs met resolution', html: `<p>Gegeven is:</p><ol><li>${F20('∀x (Kok(x) ⇒ ∃y (Gerecht(y) ∧ Maakt(x,y)))')}</li><li>${F20('∀x∀y (Maakt(x,y) ∧ Gerecht(y) ⇒ Proeft(x,y))')}</li><li>${F20('Kok(Noor)')}</li></ol><p>Je wil bewijzen dat ${F20('∃x (Gerecht(x) ∧ Proeft(Noor,x))')}.</p>`, delen: [
      open('Zet de drie formules en de negation van de conclusie om naar clauses.', 4, () => `Formule 1 geeft twee clauses, met de Skolem function f. Daarna volgen formule 2, formule 3 en de negation.${clausesOpl(kok)}`),
      open('Leid de empty clause af.', 4, () => bewijsOpl(kok, [{ r: [3, 5], p: 'Proeft', h: ['', '′'], d: 1 }, { r: [2, 6], p: 'Maakt', d: 1 }, { r: [1, 7], p: 'Gerecht', d: 1 }, { r: [4, 8], p: 'Kok' }]))] },
    { id: 'fol3', titel: 'Unsatisfiable', html: `<p>In een slaapzaal geldt voor elke x en y, ook als ze dezelfde persoon zijn:</p><ol><li>${F20('∀x∀y (Slaapt(x) ∨ Slaapt(y))')}</li><li>${F20('∀x∀y (¬Slaapt(x) ∨ ¬Slaapt(y))')}</li></ol>`, delen: [
      open('Zet beide formules om naar clauses en leid de empty clause af.', 4, () => `${bewijsOpl(slaap, [{ f: 1, z: 'k', p: 'Slaapt' }, { f: 2, z: 'l', p: 'Slaapt' }, { r: [3, 4], p: 'Slaapt', h: ['', '′'] }])}<br>Zonder factoring lukt het niet: elke resolvent van twee clauses met twee atoms heeft er opnieuw twee.`),
      wa('Clause 1 heeft op zichzelf een model.', true, 'Laat iedereen slapen. Pas samen met clause 2 is er geen model meer.')] },
    { id: 'fol4', titel: 'Unification', html: '<p>x, y en z zijn variabelen. A en B zijn constants.</p>', delen: [['P(x,f(y))', 'P(A,f(x))'], ['P(x,f(x))', 'P(f(y),y)'], ['Q(x,B,y)', 'Q(A,z,z)'], ['P(f(x),x)', 'P(y,B)'], ['Q(x,x,B)', 'Q(A,y,y)']].map(([s, t]) => { const st = unificeer(leesTerm(s), leesTerm(t)).at(-1); return wa(`${L20(s)} en ${L20(t)} hebben een mgu.`, !st.stop, st.stop ? st.t : `De mgu is ${L20(schrijfMgu(st.eq))}.`); }) },
  ];
});

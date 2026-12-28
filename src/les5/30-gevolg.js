/* Les 5 · deel 6 en 7: logisch gevolg en normaalvormen */
const GEVOLG = { a1: ['Geen put in (1,2)', m => !m[0], '¬P₁₂'], a2: ['Geen put in (2,2)', m => !m[1], '¬P₂₂'], a3: ['Put in (2,2) of (3,1)', m => m[1] || m[2], 'P₂₂ ∨ P₃₁'], a4: ['Put in (3,1)', m => m[2], 'P₃₁'] };
const mini = m => `<svg viewBox="0 0 92 62" aria-hidden="true">${[[0, 1, m[0], '1,2'], [1, 1, m[1], '2,2'], [0, 0, 0, '1,1'], [1, 0, 0, '2,1'], [2, 0, m[2], '3,1']].map(([k, r, p]) => `<g transform="translate(${1 + k * 30},${31 - r * 30})"><rect width="30" height="30"/>${p ? '<circle cx="15" cy="15" r="10"/>' : k === 1 && r === 0 ? '<path d="M7 12q4-5 8 0t8 0M7 19q4-5 8 0t8 0"/>' : ''}</g>`).join('')}</svg>`;
deel(5, 6, 'gevolg', 'Entailment', {
  lead: 'Je mag iets besluiten uit je knowledge base als het waar is in elke wereld die bij de knowledge base past. Dat heet <b>entailment</b>.',
  bron: 'Russell &amp; Norvig §7.3, 7.4.4, 7.5 · Slides 05',
  bouw(root) {
    tekst(root, `<h2>Terug in de grot</h2>
      <p>Je weet dat er geen wind is in (1,1) en wel wind in (2,1). Dat zijn de percepts in de KB. In elk van de vakjes (1,2), (2,2) en (3,1) kan een put zitten of niet, dus er zijn 2<sup>3</sup> = 8 mogelijke werelden. Een stip is een put. Een wereld met een blauwe kader is een model van de KB. We schrijven α (alfa) voor de formule die je wil besluiten.</p>`);
    const z = demo(root, 'Volgt dit uit de KB?'), u = add(z, '<div class="spel" style="margin-top:12px"></div>');
    keuze(z, 'Besluit α', Object.entries(GEVOLG).map(([k, v]) => [k, v[0]]), 'a1', k => {
      const [naam, f, t] = GEVOLG[k], M = Array.from({ length: 8 }, (_, i) => [i >> 2 & 1, i >> 1 & 1, i & 1]), kb = m => !m[0] && (m[1] || m[2]), K = M.filter(kb), ok = K.every(f), n = K.filter(f).length;
      u.innerHTML = `<div class="werelden">${M.map(m => `<figure class="${kb(m) ? 'kb' : ''}">${mini(m)}<figcaption class="${f(m) ? 'ja' : 'nee'}">α ${f(m) ? 'waar' : 'onwaar'}</figcaption></figure>`).join('')}</div><div class="bericht ${ok ? 'goed' : 'laat'}" role="status"><div>${ok ? `α is waar in alle ${K.length} werelden met een kader. <b>KB ⊨ ${t}</b>.` : `α is maar waar in ${n} van de ${K.length} werelden met een kader. Je mag dit <b>niet</b> besluiten.`}</div></div>`;
    }); z.append(u);
    tekst(root, `${kader('Entailment', '<p><b>KB ⊨ α</b> betekent: α is waar in <b>elk</b> model van KB. Je zegt: “α volgt uit KB”.</p>')}
      <p>“Er is geen put in (2,2)” volgt niet uit de KB, en “er is een put in (2,2)” ook niet. In sommige modellen van de KB is er wel een put en in andere niet, dus de KB bevat te weinig informatie om dat te besluiten.</p>
      <h2>⇒ of ⊨?</h2>
      <p>⇒ is een connective, dus een teken in een formule. ⊨ staat nooit in een formule, maar zegt iets <b>over</b> formules. Deze stellingen tonen het verband. KB ∪ {φ} betekent: de KB met φ eraan toegevoegd.</p>`);
    add(root, `<section class="vak">${tabel(['Stelling', 'Wat zegt ze?'], [['<b>Deduction</b>', 'KB ∪ {φ} ⊨ ψ precies wanneer KB ⊨ φ ⇒ ψ'], ['<b>Contraposition</b>', 'KB ∪ {φ} ⊨ ¬ψ precies wanneer KB ∪ {ψ} ⊨ ¬φ'], ['<b>Contradiction</b>', 'KB ⊨ φ precies wanneer KB ∪ {¬φ} unsatisfiable is']])}</section>`);
    tekst(root, `<p>De contradiction-stelling gebruiken we het meest. Wil je bewijzen dat φ uit de KB volgt, voeg dan ¬φ toe aan de KB. Bestaat er geen enkel model van de KB waarin ¬φ waar is, dan is φ waar in elk model van de KB. Dat is een bewijs uit het ongerijmde.</p>
      <p>De deduction-stelling kan je zo bewijzen. Stel dat KB ∪ {φ} ⊨ ψ, en neem een model van de KB. Is φ daarin onwaar, dan is φ ⇒ ψ waar, want een implication met een onware voorwaarde is waar. Is φ daarin waar, dan is het ook een model van KB ∪ {φ}. Dan is ψ waar, en dus ook φ ⇒ ψ. De omgekeerde richting bewijs je op dezelfde manier.</p>
      <h2>Hoe controleer je entailment?</h2>
      <p>De eenvoudigste manier is <b>model checking</b>: ga alle interpretations af en controleer of φ waar is in elk model van de KB. Dat werkt altijd, maar bij n atoms zijn er 2<sup>n</sup> interpretations, dus de rekentijd groeit exponentieel.</p>
      <p>De andere manier is <b>afleiden</b>: je maakt met vaste regels nieuwe formules uit de formules in de KB, zonder alle interpretations af te gaan. Een bekende regel is <b>modus ponens</b>: uit φ en φ ⇒ ψ leid je ψ af. Weet je dat het regent, en dat de straat nat is als het regent, dan leid je af dat de straat nat is.</p>
      ${kader('Sound en complete', '<p>KB ⊢ φ betekent: je kan φ met de regels van een methode afleiden uit de KB.</p><ul><li>Een methode is <b>sound</b> als alles wat ze afleidt ook echt volgt uit de KB. Als KB ⊢ φ, dan KB ⊨ φ.</li><li>Een methode is <b>complete</b> als ze alles kan afleiden wat volgt uit de KB. Als KB ⊨ φ, dan KB ⊢ φ.</li></ul>')}`);
    quiz(root, 'Sound, complete of geen van beide?', [
      { v: 'Een methode die nooit iets afleidt.', juist: 0, uitleg: 'Ze leidt niets fout af, maar ze mist ook alles wat wel volgt.', opties: [['Enkel sound'], ['Enkel complete'], ['Allebei']] },
      { v: 'Een methode die elke formule afleidt.', juist: 1, uitleg: 'Ze mist niets, maar leidt ook formules af die niet volgen.', opties: [['Enkel sound'], ['Enkel complete'], ['Allebei']] },
      { v: 'Alle interpretations afgaan.', juist: 2, uitleg: 'Je controleert precies de definitie van entailment, en er zijn eindig veel interpretations.', opties: [['Enkel sound'], ['Enkel complete'], ['Allebei']] },
    ]);
  },
});

deel(5, 7, 'cnf', 'Normal forms', {
  lead: 'De algoritmes in de volgende delen verwachten dat elke formule dezelfde vorm heeft, namelijk CNF. Je kan elke formule omzetten naar die vorm.',
  bron: 'Russell &amp; Norvig §7.5.2 · Slides 05',
  bouw(root) {
    tekst(root, '<h2>Twee vormen</h2>');
    add(root, `<section class="vak">${tabel(['', 'CNF', 'DNF'], [['<b>Voluit</b>', 'conjunctive normal form', 'disjunctive normal form'], ['<b>Vorm</b>', 'clauses met ∧ ertussen', 'conjunctions van literals met ∨ ertussen'], ['<b>Voorbeeld</b>', '<code>(A ∨ ¬B) ∧ (B ∨ C)</code>', '<code>(A ∧ B) ∨ (¬B ∧ C)</code>'], ['<b>Makkelijk te zien</b>', 'is ze valid?', 'is ze satisfiable?']])}</section>`);
    tekst(root, `<p>Een DNF is satisfiable zodra één van haar conjunctions waar kan zijn. Een conjunction van literals kan waar zijn, behalve als er een atom samen met zijn negation in staat, zoals A ∧ ¬A. Dat kan je controleren door de formule één keer te lezen.</p>
      <p>Een CNF is valid als elke clause altijd waar is. Een clause is enkel altijd waar als er een atom samen met zijn negation in staat, zoals A ∨ ¬A. Ook dat zie je door één keer te lezen.</p>
      <p>Je zou elke formule naar DNF kunnen omzetten om te zien of ze satisfiable is. Maar de DNF kan exponentieel groter zijn dan de oorspronkelijke formule, dus daar win je niets mee.</p>
      <h2>Naar CNF in vijf stappen</h2><p>Elke stap gebruikt equivalences uit deel 5, dus de formule blijft equivalent. Kies een formule of typ er zelf een.</p>`);
    formuleVeld(demo(root, 'Zet om naar CNF'), 'f-cnf', 'B₁₁ ⇔ (P₁₂ ∨ P₂₁)', (f, t) => {
      const { st, S } = naarCnf(t); if (st.some(s => s.tekst.length > 900)) throw Error('Deze formule wordt te lang. Probeer een kortere.');
      return `<ol class="cnfstappen">${st.map(s => `<li class="${s.zelfde ? 'zelfde' : ''}"><b>${s.naam}</b><span class="zacht">${s.zelfde ? 'Niets te doen.' : s.uitleg}</span>${s.zelfde ? '' : `<code>${s.tekst}</code>`}</li>`).join('')}</ol><p class="kopje" style="margin-top:12px">Als verzameling clauses</p>${inBlokken(S)}`;
    }, 6, [['Grot', 'B₁₁ ⇔ (P₁₂ ∨ P₂₁)'], ['Twee implications', '(P ⇒ Q) ⇔ (P ⇒ R)'], ['De Morgan', '¬(A ∧ (B ⇒ C))'], ['Verdelen', '(A ∧ B) ∨ (C ∧ D)']]);
    tekst(root, `<h2>Clauses als verzameling</h2>
      <p>In de clause A ∨ B ∨ A maakt de volgorde van de literals niet uit, en de tweede A verandert niets. Je kan een clause daarom als een verzameling literals schrijven: {A, B}. Een knowledge base in CNF is dan een verzameling clauses.</p>
      ${kader('De empty clause □', '<p>Een clause is waar als minstens één literal waar is. In de empty clause staat geen enkele literal, dus ze is <b>altijd onwaar</b>. We schrijven ze als □. Een lege <b>verzameling</b> clauses is altijd waar, want er is geen enkele clause die onwaar is.</p>', 'let')}
      <h2>Als de CNF te groot wordt</h2>
      <p>Ook naar CNF kan een formule exponentieel groeien, bijvoorbeeld (A₁ ∧ B₁) ∨ (A₂ ∧ B₂) ∨ … Met n conjunctions krijg je 2<sup>n</sup> clauses. Voeg je extra atoms toe, dan kan je een formule wel in polynomiale tijd omzetten. De nieuwe formule is dan niet equivalent met de oude, maar ze is wel satisfiable precies wanneer de oude dat is. Dat is genoeg voor algoritmes die enkel controleren of een formule satisfiable is.</p>`);
    check(root, 'Wat is ¬(A ⇒ B) in CNF?', [
      ['¬A ∨ B', 'Dit is A ⇒ B zelf, zonder de ¬ ervoor.'], ['A ∧ ¬B', '¬(¬A ∨ B) wordt met De Morgan A ∧ ¬B. Dat zijn twee clauses.'], ['¬A ∧ ¬B', 'Let op: ¬¬A wordt A.'],
    ], 1);
  },
});

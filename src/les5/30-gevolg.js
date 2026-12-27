/* Les 5 · deel 6 en 7: logisch gevolg en normaalvormen */
const GEVOLG = { a1: ['Geen put in (1,2)', m => !m[0], '¬P₁₂'], a2: ['Geen put in (2,2)', m => !m[1], '¬P₂₂'], a3: ['Put in (2,2) of (3,1)', m => m[1] || m[2], 'P₂₂ ∨ P₃₁'], a4: ['Put in (3,1)', m => m[2], 'P₃₁'] };
const mini = m => `<svg viewBox="0 0 92 62" aria-hidden="true">${[[0, 1, m[0], '1,2'], [1, 1, m[1], '2,2'], [0, 0, 0, '1,1'], [1, 0, 0, '2,1'], [2, 0, m[2], '3,1']].map(([k, r, p]) => `<g transform="translate(${1 + k * 30},${31 - r * 30})"><rect width="30" height="30"/>${p ? '<circle cx="15" cy="15" r="10"/>' : k === 1 && r === 0 ? '<path d="M7 12q4-5 8 0t8 0M7 19q4-5 8 0t8 0"/>' : ''}</g>`).join('')}</svg>`;
deel(5, 6, 'gevolg', 'Entailment', {
  lead: 'Wanneer mag je iets besluiten uit wat je weet? Als het waar is in elke wereld die nog mogelijk is.',
  bron: 'Russell &amp; Norvig §7.3, 7.4.4, 7.5 · Slides 05',
  bouw(root) {
    tekst(root, `<h2>Terug in de grot</h2>
      <p>Geen wind in (1,1), wel wind in (2,1). Is er een put in (1,2), (2,2) of (3,1)? Dat geeft 2<sup>3</sup> = 8 mogelijke werelden. Een blauwe kader betekent: past bij wat we weten. Een stip is een put.</p>`);
    const z = demo(root, 'Volgt dit uit de KB?'), u = add(z, '<div class="spel" style="margin-top:12px"></div>');
    keuze(z, 'Besluit α', Object.entries(GEVOLG).map(([k, v]) => [k, v[0]]), 'a1', k => {
      const [naam, f, t] = GEVOLG[k], M = Array.from({ length: 8 }, (_, i) => [i >> 2 & 1, i >> 1 & 1, i & 1]), kb = m => !m[0] && (m[1] || m[2]), K = M.filter(kb), ok = K.every(f), n = K.filter(f).length;
      u.innerHTML = `<div class="werelden">${M.map(m => `<figure class="${kb(m) ? 'kb' : ''}">${mini(m)}<figcaption class="${f(m) ? 'ja' : 'nee'}">α ${f(m) ? 'waar' : 'onwaar'}</figcaption></figure>`).join('')}</div><div class="bericht ${ok ? 'goed' : 'laat'}" role="status"><div>${ok ? `α is waar in alle ${K.length} werelden met een kader. <b>KB ⊨ ${t}</b>.` : `α is maar waar in ${n} van de ${K.length} werelden met een kader. Je mag dit <b>niet</b> besluiten.`}</div></div>`;
    }); z.append(u);
    tekst(root, `${kader('Entailment', '<p><b>KB ⊨ α</b> betekent: α is waar in <b>elk</b> model van KB. Je zegt: “α volgt uit KB”.</p>')}
      <p>“Geen put in (2,2)” volgt niet, en “wel een put in (2,2)” ook niet. De KB laat het gewoon open.</p>
      <h2>⇒ of ⊨?</h2>
      <p>⇒ is een teken ín een formule. ⊨ zegt iets <b>over</b> formules. Ze zijn wel verbonden:</p>`);
    add(root, `<section class="vak">${tabel(['Stelling', 'Zegt'], [['<b>Deduction</b>', 'KB ∪ {φ} ⊨ ψ precies wanneer KB ⊨ φ ⇒ ψ'], ['<b>Contraposition</b>', 'KB ∪ {φ} ⊨ ¬ψ precies wanneer KB ∪ {ψ} ⊨ ¬φ'], ['<b>Contradiction</b>', 'KB ⊨ φ precies wanneer KB ∪ {¬φ} unsatisfiable is']])}</section>`);
    tekst(root, `<p>De laatste is de belangrijkste. Wil je φ bewijzen, neem dan aan dat φ <b>niet</b> waar is. Loopt dat fout, dan moest φ wel waar zijn. Dat is een bewijs uit het ongerijmde.</p>
      <p>Waarom klopt het deduction theorem? Neem een model van KB. Is φ daar onwaar, dan is φ ⇒ ψ sowieso waar. Is φ daar waar, dan is het een model van KB ∪ {φ}, en dus is ψ waar. De omgekeerde richting gaat net zo.</p>
      <h2>Hoe reken je dit uit?</h2>
      <p>De eenvoudigste manier is <b>model checking</b>: ga alle interpretations af. Dat werkt altijd, maar het kost O(2<sup>n</sup>) tijd bij n atoms.</p>
      <p>De andere manier is <b>afleiden</b>: pas regels toe op de formules zelf, zonder naar werelden te kijken. Bekendste voorbeeld is <b>modus ponens</b>: uit φ en φ ⇒ ψ leid je ψ af.</p>
      ${kader('Sound en complete', '<p>KB ⊢ φ betekent: φ is afgeleid met de regels.</p><ul><li><b>Sound</b>: alles wat je afleidt, volgt ook echt. Als KB ⊢ φ, dan KB ⊨ φ.</li><li><b>Complete</b>: alles wat volgt, kan je ook afleiden. Als KB ⊨ φ, dan KB ⊢ φ.</li></ul>')}`);
    quiz(root, 'Sound, complete of geen van beide?', [
      { v: 'Een methode die nooit iets afleidt.', juist: 0, uitleg: 'Ze maakt nooit een fout, maar mist alles.', opties: [['Enkel sound'], ['Enkel complete'], ['Allebei']] },
      { v: 'Een methode die elke formule afleidt.', juist: 1, uitleg: 'Ze mist niets, maar leidt ook onzin af.', opties: [['Enkel sound'], ['Enkel complete'], ['Allebei']] },
      { v: 'Alle interpretations afgaan.', juist: 2, uitleg: 'Het is letterlijk de definitie, en er zijn eindig veel interpretations.', opties: [['Enkel sound'], ['Enkel complete'], ['Allebei']] },
    ]);
  },
});

deel(5, 7, 'cnf', 'Normal forms', {
  lead: 'Algoritmes werken makkelijker als elke formule dezelfde vorm heeft. Elke formule kan je omzetten naar CNF.',
  bron: 'Russell &amp; Norvig §7.5.2 · Slides 05',
  bouw(root) {
    tekst(root, '<h2>Twee vormen</h2>');
    add(root, `<section class="vak">${tabel(['', 'CNF', 'DNF'], [['<b>Voluit</b>', 'conjunctive normal form', 'disjunctive normal form'], ['<b>Vorm</b>', 'een “en” van “of”-stukken', 'een “of” van “en”-stukken'], ['<b>Voorbeeld</b>', '<code>(A ∨ ¬B) ∧ (B ∨ C)</code>', '<code>(A ∧ B) ∨ (¬B ∧ C)</code>'], ['<b>Makkelijk te zien</b>', 'is ze valid?', 'is ze satisfiable?']])}</section>`);
    tekst(root, `<p>Een DNF is satisfiable zodra één stuk kan. En een stuk kan, tenzij er een letter samen met haar negation in staat. Dat zie je in één keer lezen.</p>
      <p>Bij een CNF is het omgekeerd. Ze is valid als elk stuk altijd waar is, en dat is zo als er een letter samen met haar negation in staat: A ∨ ¬A.</p>
      <p>Waarom niet alles naar DNF omzetten? Omdat de formule daarbij exponentieel groot kan worden.</p>
      <h2>Naar CNF in vijf stappen</h2><p>Kies een formule of typ er zelf een.</p>`);
    formuleVeld(demo(root, 'Zet om naar CNF'), 'f-cnf', 'B₁₁ ⇔ (P₁₂ ∨ P₂₁)', (f, t) => {
      const { st, S } = naarCnf(t); if (st.some(s => s.tekst.length > 900)) throw Error('Deze formule wordt te lang. Probeer een kortere.');
      return `<ol class="cnfstappen">${st.map(s => `<li class="${s.zelfde ? 'zelfde' : ''}"><b>${s.naam}</b><span class="zacht">${s.zelfde ? 'Niets te doen.' : s.uitleg}</span>${s.zelfde ? '' : `<code>${s.tekst}</code>`}</li>`).join('')}</ol><p class="kopje" style="margin-top:12px">Als verzameling clauses</p>${inBlokken(S)}`;
    }, 6, [['Grot', 'B₁₁ ⇔ (P₁₂ ∨ P₂₁)'], ['Twee implications', '(P ⇒ Q) ⇔ (P ⇒ R)'], ['De Morgan', '¬(A ∧ (B ⇒ C))'], ['Verdelen', '(A ∧ B) ∨ (C ∧ D)']]);
    tekst(root, `<h2>Clauses als verzameling</h2>
      <p>In A ∨ B ∨ A maakt de volgorde niet uit, en dubbels ook niet. Schrijf een clause daarom als verzameling: {A, B}. Een knowledge base in CNF is dan een verzameling van clauses.</p>
      ${kader('De empty clause □', '<p>Een clause is waar als minstens één literal waar is. In de empty clause staat er geen, dus ze is <b>altijd onwaar</b>. Een lege <b>verzameling</b> clauses is net altijd waar: er is niets om te schenden.</p>', 'let')}
      <h2>Kan het korter?</h2>
      <p>Ook naar CNF kan een formule exponentieel groeien, bijvoorbeeld (A₁ ∧ B₁) ∨ (A₂ ∧ B₂) ∨ … Met n stukken krijg je 2<sup>n</sup> clauses. Met extra atoms kan het wel in polynomiale tijd. De nieuwe formule is dan niet equivalent, maar wel satisfiable precies wanneer de oude dat is. Voor de meeste algoritmes is dat genoeg.</p>`);
    check(root, 'Wat is ¬(A ⇒ B) in CNF?', [
      ['¬A ∨ B', 'Dit is A ⇒ B zelf, zonder ontkenning.'], ['A ∧ ¬B', '¬(¬A ∨ B) wordt met De Morgan A ∧ ¬B. Dat zijn twee clauses.'], ['¬A ∧ ¬B', 'Let op: ¬¬A wordt A.'],
    ], 1);
  },
});

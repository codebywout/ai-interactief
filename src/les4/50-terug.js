/* Les 4 · deel 10: slimmer terugkeren */
deel(4, 10, 'terug', 'Slimmer terugkeren', {
  lead: 'Gewone backtracking keert altijd terug naar de vorige keuze, ook als die keuze het probleem niet veroorzaakt. Het is beter om terug te keren naar een keuze die het probleem wel veroorzaakt.',
  bron: 'Russell &amp; Norvig §6.3.3–6.3.4',
  bouw(root) {
    const TOE = { NT: 'R', V: 'R', Q: 'G', NSW: 'B', T: 'R' }, zonder = (...x) => Object.fromEntries(Object.entries(TOE).filter(([k]) => !x.includes(k)));
    tekst(root, `<h2>Een nutteloze stap</h2>
      <p>De volgorde is NT, V, Q, NSW, T, SA. De eerste vijf gebieden hebben een kleur en SA is aan de beurt.</p>`);
    const cs = (v, l) => tabel(['Kleur', `Botst voor ${v} met`], l);
    const stop = stapblad(root, [
      { toe: TOE, nu: 'SA', soort: 'laat', t: 'SA kan geen enkele kleur krijgen.', rest: cs('SA', [['rood', 'NT en V'], ['groen', 'Q'], ['blauw', 'NSW']]) },
      { toe: { ...TOE, T: 'G' }, nu: 'T', soort: 'laat', t: '<b>Gewoon terugkeren</b> gaat naar T, de laatste keuze. We proberen T = groen, en daarna T = blauw. Dat helpt niet, want T is geen buur van SA.' },
      { toe: zonder('T'), nu: 'NSW', t: 'De <b>conflict set</b> van SA is {NT, V, Q, NSW}: de gebieden die een kleur onmogelijk maken. T zit er niet in. Spring dus terug naar NSW, het gebied in de conflict set dat we het laatst kozen.' },
      { toe: zonder('T', 'NSW'), nu: 'NSW', soort: 'laat', t: 'NSW kan geen andere kleur krijgen: V is al rood en Q is al groen. NSW <b>neemt de conflict set van SA over</b>, want ook die gebieden kunnen de oorzaak zijn.', rest: tabel(null, [['Eigen conflict set van NSW', '{V, Q}'], ['Van SA, zonder NSW zelf', '{NT, V, Q}'], ['<b>Samen</b>', '<b>{NT, V, Q}</b>']]) },
      { toe: { NT: 'R', V: 'R', Q: 'B', NSW: 'G' }, nu: 'Q', soort: 'laat', t: 'Spring naar Q. We proberen de laatste kleur, blauw. Dan moet NSW groen zijn, en loopt SA opnieuw vast.' },
      { toe: { NT: 'R', V: 'R' }, nu: 'V', t: 'Ook voor Q zijn nu alle kleuren geprobeerd. De conflict set van Q, samen met de overgenomen conflict set, is {NT, V}. Spring naar <b>V</b>.', rest: tabel(null, [['Eigen conflict set van Q', '{NT}'], ['Overgenomen, zonder Q', '{NT, V}'], ['<b>Samen</b>', '<b>{NT, V}</b>']]) },
      { toe: { NT: 'R', V: 'G', Q: 'G', NSW: 'R', T: 'R', SA: 'B' }, nu: 'V', soort: 'goed', t: 'Met V = groen lukt het. De echte oorzaak was NT = rood samen met V = rood.' },
    ].map(s => ({ t: s.t, soort: s.soort, rest: s.rest, fig: kaartAU(s.toe, { nu: s.nu, fout: s.soort === 'laat' && !(s.nu in s.toe) ? [s.nu] : [] }) })), { min: 110, tempo: 4200 });
    tekst(root, `${kader('Backjumping', '<p>Spring terug naar de laatste variabele in de conflict set, in plaats van naar de vorige keuze.</p>')}
      <p>Neemt een variabele ook de conflict set van een latere variabele over, zoals NSW hierboven, dan heet het <b>conflict-directed backjumping</b>. We schrijven conf(X) voor de conflict set van X. Keer je terug van X<sub>j</sub> naar X<sub>i</sub>, dan voeg je de twee conflict sets samen (∪) en laat je X<sub>i</sub> zelf weg:</p>
      <p class="formule">conf(X<sub>i</sub>) = conf(X<sub>i</sub>) ∪ conf(X<sub>j</sub>) − {X<sub>i</sub>}</p>
      <p>Gebruik je al forward checking, dan helpt gewone backjumping niet extra. Forward checking merkt het lege domain al op bij de keuze die het veroorzaakt, en keert daar dus meteen terug. Conflict-directed backjumping kan dan nog wel verder terugspringen.</p>
      <h2>Leer uit fouten</h2>
      <p>Met NT = rood en V = rood is er <b>nooit</b> een oplossing, welke kleuren je de andere gebieden ook geeft. Zo’n combinatie heet een <b>no-good</b>. Bewaar je ze als extra constraint, dan probeer je die combinatie nooit opnieuw.</p>
      <p>Dit heet <b>constraint learning</b>. Het is een van de belangrijkste technieken in moderne programma’s die CSP’s oplossen. In les 5 zie je hetzelfde idee bij SAT-solvers.</p>`);
    check(root, 'De keuzes waren A, B, C, D. Nu lukt E niet, met conflict set {A, C}. Waar spring je naartoe?', [
      ['D', 'Dat doet gewone backtracking. Maar D zit niet in de conflict set, dus een andere waarde voor D helpt niet.'], ['C', 'De laatste variabele in de conflict set.'], ['A', 'Dan sla je andere waarden van C over, en die kunnen een oplossing geven.'],
    ], 1);
    return stop;
  },
});

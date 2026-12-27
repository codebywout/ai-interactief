/* Les 4 · deel 10: slimmer terugkeren */
deel(4, 10, 'terug', 'Slimmer terugkeren', {
  lead: 'Gewone backtracking keert terug naar de vorige keuze, ook als die er niets mee te maken heeft. Het kan slimmer: zoek wie de schuldige is.',
  bron: 'Russell &amp; Norvig §6.3.3–6.3.4',
  bouw(root) {
    const TOE = { NT: 'R', V: 'R', Q: 'G', NSW: 'B', T: 'R' }, zonder = (...x) => Object.fromEntries(Object.entries(TOE).filter(([k]) => !x.includes(k)));
    tekst(root, `<h2>Een nutteloze stap</h2>
      <p>De volgorde is NT, V, Q, NSW, T, SA. We hebben al vijf gebieden ingevuld en SA is aan de beurt. Volg wat er gebeurt.</p>`);
    const cs = (v, l) => tabel(['Kleur', `Botst voor ${v} met`], l);
    const stop = stapblad(root, [
      { toe: TOE, nu: 'SA', soort: 'laat', t: 'SA kan geen enkele kleur krijgen.', rest: cs('SA', [['rood', 'NT en V'], ['groen', 'Q'], ['blauw', 'NSW']]) },
      { toe: { ...TOE, T: 'G' }, nu: 'T', soort: 'laat', t: '<b>Gewoon terugkeren</b> gaat naar T, de laatste keuze. We proberen T = groen, en daarna T = blauw. Dat helpt nooit: T grenst niet aan SA.' },
      { toe: zonder('T'), nu: 'NSW', t: 'De <b>conflictverzameling</b> van SA is {NT, V, Q, NSW}: de gebieden die een kleur onmogelijk maken. T zit er niet in. Spring dus naar NSW, de laatste in die verzameling.' },
      { toe: zonder('T', 'NSW'), nu: 'NSW', soort: 'laat', t: 'Maar NSW heeft ook geen andere kleur: rood botst met V en groen met Q. NSW <b>neemt de conflicten van SA over</b>.', rest: tabel(null, [['Eigen conflicten van NSW', '{V, Q}'], ['Van SA, zonder NSW zelf', '{NT, V, Q}'], ['<b>Samen</b>', '<b>{NT, V, Q}</b>']]) },
      { toe: { NT: 'R', V: 'R', Q: 'B', NSW: 'G' }, nu: 'Q', soort: 'laat', t: 'Spring naar Q. We proberen de laatste kleur, blauw. Dan moet NSW groen zijn, en loopt SA opnieuw vast.' },
      { toe: { NT: 'R', V: 'R' }, nu: 'V', t: 'Q heeft ook niets meer. Haar conflicten samen met wat ze overnam, zijn {NT, V}. Spring naar <b>V</b>.', rest: tabel(null, [['Eigen conflicten van Q', '{NT}'], ['Overgenomen, zonder Q', '{NT, V}'], ['<b>Samen</b>', '<b>{NT, V}</b>']]) },
      { toe: { NT: 'R', V: 'G', Q: 'G', NSW: 'R', T: 'R', SA: 'B' }, nu: 'V', soort: 'goed', t: 'Met V = groen lukt het. De echte oorzaak was NT = rood samen met V = rood.' },
    ].map(s => ({ t: s.t, soort: s.soort, rest: s.rest, fig: kaartAU(s.toe, { nu: s.nu, fout: s.soort === 'laat' && !(s.nu in s.toe) ? [s.nu] : [] }) })), { min: 110, tempo: 4200 });
    tekst(root, `${kader('Backjumping', '<p>Spring terug naar de laatste variabele in de conflictverzameling, in plaats van naar de vorige keuze.</p>')}
      <p>Neemt een variabele ook de conflicten van latere variabelen over, zoals NSW hierboven, dan heet het <b>conflict-directed backjumping</b>. Keer je terug van X<sub>j</sub> naar X<sub>i</sub>, dan wordt de verzameling van X<sub>i</sub>:</p>
      <p class="formule">conf(X<sub>i</sub>) = conf(X<sub>i</sub>) ∪ conf(X<sub>j</sub>) − {X<sub>i</sub>}</p>
      <p>Gewone backjumping voegt niets toe als je al forward checking doet: die ziet het lege domein nog voor je eraan begint. De versie die conflicten overneemt, kan wel verder springen.</p>
      <h2>Leer uit fouten</h2>
      <p>NT = rood met V = rood gaat <b>altijd</b> fout, wat de andere gebieden ook zijn. Zo’n combinatie heet een <b>no-good</b>. Sla je ze op als extra constraint, dan probeer je ze nooit opnieuw.</p>
      <p>Dit heet <b>constraint learning</b>. Het is een van de belangrijkste technieken in moderne oplossers. Je ziet het idee terug bij SAT-solvers.</p>`);
    check(root, 'De keuzes waren A, B, C, D. Nu lukt E niet, met conflictverzameling {A, C}. Waar spring je naartoe?', [
      ['D', 'Dat doet gewone backtracking. Maar D heeft geen schuld.'], ['C', 'De laatste variabele in de conflictverzameling.'], ['A', 'Dan sla je andere waarden van C over, en die kunnen een oplossing geven.'],
    ], 1);
    return stop;
  },
});

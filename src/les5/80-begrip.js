/* Les 5 · deel 16: begrip toetsen */
deel(5, 16, 'begrip', 'Begrip toetsen', {
  lead: 'De methodes uit deze les beantwoorden dezelfde vraag: volgt een formule φ uit de knowledge base?',
  bron: 'Les 5 herhaald',
  bouw(root) {
    add(root, `<section class="vak"><h2>Samenvatting</h2>${tabel(['Methode', 'Werkt voor', 'Hoe?'], [['<b>Truth table</b>', 'alles', 'ga alle 2<sup>n</sup> interpretations af'], ['<b>Resolution</b>', 'CNF', 'voeg ¬φ toe en zoek de empty clause'], ['<b>Forward chaining</b>', 'definite clauses', 'begin bij de facts en leid nieuwe atoms af, in lineaire tijd'], ['<b>Backward chaining</b>', 'definite clauses', 'begin bij het atom dat je wil bewijzen en werk terug naar de facts'], ['<b>DPLL</b>', 'CNF', 'backtracking met unit propagation'], ['<b>WalkSAT</b>', 'CNF, enkel om een model te vinden', 'begin met een willekeurige interpretation en draai telkens één atom om']])}</section>`);
    quiz(root, 'Meerkeuze', [
      { v: 'KB is unsatisfiable. Welke formules volgen eruit?', juist: 2, uitleg: 'KB heeft geen modellen. Er is dus geen enkel model waarin de formule onwaar is, en dan volgt ze volgens de definitie.', opties: [['Geen enkele'], ['Enkel valid formules'], ['Allemaal']] },
      { v: 'Wat is het verschil tussen ⊨ en ⊢?', juist: 0, uitleg: 'Is een methode sound en complete, dan geldt KB ⊢ φ precies wanneer KB ⊨ φ.', opties: [['⊨ gaat over waarheid, ⊢ over afleiden'], ['Er is geen verschil'], ['⊢ staat in formules, ⊨ niet']] },
      { v: 'Hoe bewijs je KB ⊨ A ∧ B met resolution?', juist: 1, uitleg: '¬(A ∧ B) wordt met De Morgan één clause.', opties: [['Voeg ¬A en ¬B toe als twee clauses', 'Dat is ¬A ∧ ¬B, de negation van A ∨ B.'], ['Voeg de clause ¬A ∨ ¬B toe'], ['Voeg A en B toe']] },
      { v: 'Resolution vindt niets nieuws meer, en er is geen empty clause. Wat weet je?', juist: 0, uitleg: 'Resolution is refutation-complete.', opties: [['KB ∪ {¬φ} is satisfiable, dus φ volgt niet'], ['Nog niets, je moet langer zoeken'], ['φ is onwaar in elk model van KB']] },
      { v: 'Welke clause krijgt voorrang in DPLL?', juist: 2, uitleg: 'Zo’n clause kan maar op één manier waar worden.', opties: [['De langste'], ['De eerste'], ['Een clause met één literal']] },
      { v: 'Waarom gebruik je bij #SAT geen pure symbols?', juist: 1, uitleg: 'De andere waarde kan ook modellen hebben.', opties: [['Het is te traag'], ['Je zou modellen niet meetellen'], ['Er zijn dan geen pure symbols']] },
      { v: 'Waar liggen de moeilijkste willekeurige 3-SAT-formules?', juist: 1, uitleg: 'Daar is de kans dat de formule satisfiable is ongeveer een half.', opties: [['Bij heel veel clauses'], ['Rond 4,3 clauses per atom'], ['Bij heel weinig clauses']] },
    ]);
    vragen(root, 'Leg uit in eigen woorden', [
      ['Waarom is “als 2 even is, dan is 5 even” onwaar, en “als 3 even is, dan is 5 even” waar?', 'Een implication is enkel onwaar als de voorwaarde waar is en het besluit onwaar. In de eerste zin is dat zo. In de tweede is de voorwaarde onwaar.'],
      ['Waarom kan resolution een entailment soms niet rechtstreeks afleiden, en is dat geen probleem?', 'Uit A ∨ B volgt bijvoorbeeld A ∨ B ∨ C, maar met resolution kan je die clause niet maken. Dat is geen probleem, want je voegt de negation toe en zoekt de empty clause. Die vind je altijd als de formule uit de KB volgt.'],
      ['Waarom is forward chaining complete voor definite clauses?', 'Maak alle afgeleide atoms waar en alle andere onwaar. Die interpretation is een model van de KB. Een atom dat je niet afgeleid hebt, is onwaar in dat model en volgt dus niet uit de KB.'],
      ['Wanneer kies je WalkSAT in plaats van DPLL?', 'Je kiest WalkSAT als je enkel een model zoekt, verwacht dat er een bestaat, en de formule te groot is om alles te doorzoeken. Om te bewijzen dat er geen model is, heb je DPLL nodig.'],
    ]);
    add(root, '<section class="vak"><h2>Verder oefenen</h2><p>In oefenzitting 4: <a href="#oz4-modellen">modellen tellen</a>, <a href="#oz4-koken">koken</a> (forward en backward), <a href="#oz4-geldigheid">validity</a>, <a href="#oz4-eenhoorns">eenhoorns</a> (resolution), <a href="#oz4-dpll">DPLL</a> en <a href="#oz4-kerker">de kerker</a>. In oefenzitting 5: <a href="#oz5-tellen">#SAT en WMC</a> en <a href="#oz5-rooster">lessen inplannen</a>.</p></section>');
  },
});

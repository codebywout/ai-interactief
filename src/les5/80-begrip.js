/* Les 5 · deel 16: begrip toetsen */
deel(5, 16, 'begrip', 'Begrip toetsen', {
  lead: 'Alles draait om één vraag: volgt φ uit wat ik weet?',
  bron: 'Les 5 herhaald',
  bouw(root) {
    add(root, `<section class="vak"><h2>Samenvatting</h2>${tabel(['Methode', 'Werkt voor', 'Hoe?'], [['<b>Waarheidstabel</b>', 'alles', 'ga alle 2<sup>n</sup> interpretaties af'], ['<b>Resolutie</b>', 'CNF', 'voeg ¬φ toe en zoek de lege clause'], ['<b>Voorwaarts</b>', 'definite clauses', 'van feiten naar besluiten, lineair'], ['<b>Achterwaarts</b>', 'definite clauses', 'van de vraag terug naar de feiten'], ['<b>DPLL</b>', 'CNF', 'backtracking met unit propagation'], ['<b>WalkSAT</b>', 'CNF, enkel om een model te vinden', 'draai telkens één letter om']])}</section>`);
    quiz(root, 'Meerkeuze', [
      { v: 'KB is onvervulbaar. Welke formules volgen eruit?', juist: 2, uitleg: 'KB heeft geen modellen. “In elk model waar” klopt dan vanzelf.', opties: [['Geen enkele'], ['Enkel geldige formules'], ['Allemaal']] },
      { v: 'Wat is het verschil tussen ⊨ en ⊢?', juist: 0, uitleg: 'Bij een correcte en volledige methode vallen ze samen.', opties: [['⊨ gaat over waarheid, ⊢ over afleiden'], ['Er is geen verschil'], ['⊢ staat in formules, ⊨ niet']] },
      { v: 'Hoe bewijs je KB ⊨ A ∧ B met resolutie?', juist: 1, uitleg: '¬(A ∧ B) wordt met De Morgan één clause.', opties: [['Voeg ¬A en ¬B toe als twee clauses', 'Dat is ¬A ∧ ¬B, de ontkenning van A ∨ B.'], ['Voeg de clause ¬A ∨ ¬B toe'], ['Voeg A en B toe']] },
      { v: 'Resolutie vindt niets nieuws meer, en er is geen lege clause. Wat weet je?', juist: 0, uitleg: 'Resolutie is weerleggingsvolledig.', opties: [['KB ∪ {¬φ} is vervulbaar, dus φ volgt niet'], ['Nog niets, je moet langer zoeken'], ['φ is onwaar in elk model van KB']] },
      { v: 'Welke clause krijgt voorrang in DPLL?', juist: 2, uitleg: 'Ze heeft maar één manier om waar te zijn.', opties: [['De langste'], ['De eerste'], ['Een clause met één literal']] },
      { v: 'Waarom gebruik je bij #SAT geen zuivere letters?', juist: 1, uitleg: 'De andere waarde kan ook modellen hebben.', opties: [['Het is te traag'], ['Je zou modellen niet meetellen'], ['Er zijn dan geen zuivere letters']] },
      { v: 'Waar liggen de moeilijkste willekeurige 3-SAT-formules?', juist: 1, uitleg: 'Daar is de kans op een oplossing ongeveer een half.', opties: [['Bij heel veel clauses'], ['Rond 4,3 clauses per letter'], ['Bij heel weinig clauses']] },
    ]);
    vragen(root, 'Leg uit in eigen woorden', [
      ['Waarom is “als 2 even is, dan is 5 even” onwaar, en “als 3 even is, dan is 5 even” waar?', 'Een implicatie is enkel onwaar als de voorwaarde waar is en het besluit onwaar. In de eerste zin is dat zo. In de tweede is de voorwaarde onwaar.'],
      ['Waarom kan resolutie een geldig gevolg soms niet rechtstreeks afleiden, en is dat geen probleem?', 'Ze kan bijvoorbeeld A ∨ B ∨ C niet maken uit A ∨ B. Maar voeg je de ontkenning toe, dan vindt ze altijd de lege clause als het gevolg klopt.'],
      ['Waarom is voorwaarts redeneren volledig voor definite clauses?', 'Zet alles wat je afleidde op waar en de rest op onwaar. Dat is een model van de KB. Wat je niet afleidde, is daar onwaar en volgt dus niet.'],
      ['Wanneer kies je WalkSAT in plaats van DPLL?', 'Als je enkel een oplossing zoekt, verwacht dat ze bestaat, en het probleem te groot is om alles af te zoeken. Om te bewijzen dat er geen oplossing is, heb je DPLL nodig.'],
    ]);
    add(root, '<section class="vak"><h2>Verder oefenen</h2><p>In oefenzitting 4: <a href="#oz4-modellen">modellen tellen</a>, <a href="#oz4-koken">koken</a> (voorwaarts en achterwaarts), <a href="#oz4-geldigheid">geldigheid</a>, <a href="#oz4-eenhoorns">eenhoorns</a> (resolutie), <a href="#oz4-dpll">DPLL</a> en <a href="#oz4-kerker">de kerker</a>. In oefenzitting 5: <a href="#oz5-tellen">#SAT en WMC</a> en <a href="#oz5-rooster">lessen inplannen</a>.</p></section>');
  },
});

/* Les 11 · deel 17: begrip toetsen */
deel(11, 17, 'begrip', 'Begrip toetsen', {
  lead: 'Leren is een functie zoeken die ook werkt op voorbeelden die je nog niet zag.',
  bron: 'Les 11 herhaald',
  bouw(root) {
    add(root, `<section class="vak"><h2>De formules</h2>${tabel(['Begrip', 'Formule'], [['<b>Entropy</b>', 'I(P(v₁), …, P(v<sub>n</sub>)) = Σ<sub>i</sub> −P(v<sub>i</sub>) log₂ P(v<sub>i</sub>)'], ['<b>Remainder</b>', 'R(A) = Σ<sub>i</sub> (p<sub>i</sub>+n<sub>i</sub>)/(p+n) · I(p<sub>i</sub>/(p<sub>i</sub>+n<sub>i</sub>), n<sub>i</sub>/(p<sub>i</sub>+n<sub>i</sub>))'], ['<b>Information gain</b>', 'Gain(A) = I(p/(p+n), n/(p+n)) − R(A)'], ['<b>Sample complexity</b>', 'N ≥ 1/ε (ln 1/δ + ln |H|)'], ['<b>Minkowski distance</b>', 'L<sup>p</sup> = (Σ<sub>i</sub> |x<sub>j,i</sub> − x<sub>q,i</sub>|<sup>p</sup>)<sup>1/p</sup>']])}<p class="zacht" style="margin-top:10px">De eerste drie staan in het formularium.</p></section>`);
    const wo = [['Waar'], ['Onwaar']];
    quiz(root, 'Waar of onwaar?', [
      { v: 'Een decision tree kan elke Boolean functie voorstellen.', juist: 0, uitleg: 'Maak desnoods voor elke rij van de truth table een weg.', opties: wo },
      { v: 'Het leeralgoritme met information gain vindt altijd de kleinste boom.', juist: 1, uitleg: 'Het is greedy. De kleinste boom vinden is onhaalbaar veel werk.', opties: wo },
      { v: 'Een consistente hypothesis is altijd gelijk aan de target function.', juist: 1, uitleg: 'Meerdere functies kunnen bij dezelfde voorbeelden passen.', opties: wo },
      { v: 'Een boom die geen fouten maakt op de training set, kan aan overfitting doen.', juist: 0, uitleg: 'Hij kan ook de noise geleerd hebben.', opties: wo },
      { v: 'Je mag de test set gebruiken om de grootte van de boom te kiezen.', juist: 1, uitleg: 'Daarvoor dient de validation set.', opties: wo },
      { v: 'k-nearest neighbors met een kleine k is gevoeliger voor noise.', juist: 0, uitleg: 'Bij k = 1 bepaalt één fout voorbeeld de voorspelling in zijn omgeving.', opties: wo },
    ]);
    const g = 1 - (5 / 8 * I11(4 / 5, 1 / 5) + 3 / 8 * 0), pac = nodig11(.1, .05, Math.log(1000));
    quiz(root, 'Reken zelf', [
      { v: 'Een groep heeft 4+ 4−. Een attribute verdeelt ze in 4+ 1− en 0+ 3−. Wat is de gain? (I(⅘, ⅕) ≈ 0,722)', juist: 0, uitleg: `R = 5/8 · 0,722 + 3/8 · 0 ≈ 0,451. De gain is 1 − 0,451 ≈ ${komma(g)}.`, opties: [[komma(g)], ['0,451', 'Dat is R.'], ['0,278', 'Je vergat de gewichten van de takken.']] },
      { v: 'Er zijn 1000 hypotheses, ε = 0,1 en δ = 0,05. Hoeveel voorbeelden volstaan? (ln 20 ≈ 3; ln 1000 ≈ 6,91)', juist: 1, uitleg: `(3 + 6,91) / 0,1 ≈ ${pac}, naar boven afgerond.`, opties: [['10', 'Je vergat te delen door ε.'], [String(pac)], ['10 000']] },
      { v: 'Een attribute heeft gain 0. Wat weet je over de takken?', juist: 2, uitleg: 'De verhouding tussen + en − is overal dezelfde als voordien.', opties: [['Ze zijn allemaal zuiver', 'Dan is de gain zo groot mogelijk.'], ['Ze zijn allemaal even groot'], ['Ze hebben allemaal dezelfde verhouding + en −']] },
    ]);
    vragen(root, 'Leg uit in eigen woorden', [
      ['Waarom verkies je een kleine boom?', 'Een kleine boom past zelden toevallig bij veel voorbeelden. Past hij toch, dan heeft hij waarschijnlijk een echt patroon gevonden. Een grote boom kan ook gewoon alle voorbeelden onthouden.'],
      ['Wat meet information gain?', 'Hoeveel de onzekerheid over de klasse gemiddeld daalt als je de waarde van een attribute kent. Je vergelijkt de entropy voor de test met het gewogen gemiddelde van de entropies in de takken.'],
      ['Waarom heb je drie groepen data nodig?', 'Met de training set leer je. Met de validation set kies je instellingen, zoals de grootte van de boom of k. Omdat je keuze daarop gebaseerd is, is het resultaat op die set te rooskleurig. Daarom meet je op het einde met de test set.'],
      ['Wat garandeert PAC learning?', 'Zie je genoeg voorbeelden, dan heeft een consistente hypothesis met kans minstens 1 − δ een fout van hoogstens ε. Dat geldt enkel als nieuwe voorbeelden uit dezelfde kansverdeling komen.'],
      ['Waarom moet je attributes normaliseren bij nearest neighbors?', 'Een attribute met grote getallen overheerst anders de afstand. Dan hangt het antwoord af van de eenheid die je toevallig koos.'],
    ]);
    add(root, '<section class="vak"><h2>Verder oefenen</h2><p>In oefenzitting 10: <a href="#oz10-knn">nearest neighbors</a>, <a href="#oz10-afstanden">afstanden</a>, <a href="#oz10-beleggen">beleggen</a> en <a href="#oz10-boom">decision tree</a>.</p></section>');
  },
});

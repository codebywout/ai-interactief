/* Opgave 5 en 6 · Bewijs door weerlegging met resolutie */
(() => {
  const KORT = 'Mov = beweegbaar, Blue = blauw, Green = groen.';
  const moeder = bewijsTab({
    inleiding: 'Bestaat er iemand die de schoonmoeder van Peter is? Neem aan van niet, en zoek een tegenspraak.',
    zinnen: [['x is schoonmoeder van y als x de moeder is van z, en z getrouwd is met y.', 'Schoonm(x,y) ← Moeder(x,z) ∧ Getrouwd(z,y)', [1]], ['x is moeder van y als x een vrouw is en ouder van y.', 'Moeder(x,y) ← Vrouw(x) ∧ Ouder(x,y)', [2]], ['An is een vrouw.', 'Vrouw(An)', [3]], ['An is ouder van Maria.', 'Ouder(An,Maria)', [4]], ['Maria is getrouwd met Peter.', 'Getrouwd(Maria,Peter)', [5]], ['<b>Omgekeerde van de vraag:</b> niemand is schoonmoeder van Peter.', '¬∃x Schoonm(x,Peter)', [6]]],
    basis: ['Schoonm(x,y) <- Moeder(x,z) & Getrouwd(z,y)', 'Moeder(x,y) <- Vrouw(x) & Ouder(x,y)', 'Vrouw(An)', 'Ouder(An,Maria)', 'Getrouwd(Maria,Peter)', '<- Schoonm(x,Peter)'],
    doel: '<p>We beginnen bij zin 6, het omgekeerde van de vraag, en werken naar de feiten toe.</p>',
    stappen: [{ r: [6, 1], p: 'Schoonm', h: ['', '′'] }, { r: [7, 2], p: 'Moeder', h: ['', '′'] }, { r: [8, 3], p: 'Vrouw' }, { r: [9, 4], p: 'Ouder' }, { r: [10, 5], p: 'Getrouwd' }],
    slot: 'Bewezen: Peter heeft een schoonmoeder. De vervanging x/An zegt ook wie: An.',
  });
  const factor = bewijsTab({
    inleiding: 'Volgt <code>∀x∃y p(f(x)) ∧ r(y)</code> uit de twee formules? Bij het omgekeerde verandert ∀x in ∃x. Voor die ene x verzin je een naam: <b>A</b> (een Skolem constant).',
    zinnen: [['Formule 1', '∀x p(x) ∨ ¬r(f(x))', [1]], ['Formule 2', '∀x∀y r(f(x)) ∨ r(f(f(y)))', [2]], ['<b>Omgekeerde van de vraag</b>', '∃x∀y ¬p(f(x)) ∨ ¬r(y)', [3]]],
    basis: ['p(x) <- r(f(x))', 'r(f(x)) | r(f(f(y)))', '<- p(f(A)) & r(y)'],
    doel: '<p>Hier heb je naast resolution ook <b>factoring</b> nodig: twee delen aan dezelfde kant gelijk maken, zodat er één overblijft.</p>',
    stappen: [{ r: [3, 1], p: 'p', h: ['', '′'] }, { f: 4, z: 'l', p: 'r' }, { f: 2, z: 'k', p: 'r' }, { r: [5, 6], p: 'r', h: ['', '′'] }],
    slot: 'Bewezen: de formule volgt uit de twee gegeven formules.',
  });
  const beweeg = bewijsTab({
    inleiding: `${KORT} In formule 1 staat de voorwaarde “alle beweegbare dingen zijn blauw”. Het omgekeerde daarvan is: er bestaat een beweegbaar ding dat niet blauw is. Noem dat ding <b>A</b>.`,
    zinnen: [['Als alle beweegbare dingen blauw zijn, dan zijn alle niet-beweegbare dingen groen.', '(∀x Mov(x) ⇒ Blue(x)) ⇒ (∀y ¬Mov(y) ⇒ Green(y))', [1, 2]], ['Bestaat er een niet-beweegbaar ding, dan zijn alle beweegbare dingen blauw.', '(∃x ¬Mov(x)) ⇒ (∀y Mov(y) ⇒ Blue(y))', [3]], ['D is niet beweegbaar.', '¬Mov(D)', [4]], ['<b>Omgekeerde van de vraag:</b> niets is groen.', '¬∃x Green(x)', [5]]],
    basis: ['Mov(A) | Mov(y) | Green(y)', 'Mov(y) | Green(y) <- Blue(A)', 'Mov(x) | Blue(y) <- Mov(y)', '<- Mov(D)', '<- Green(x)'],
    doel: '<p>Het plan:</p><ol><li>Toon dat alle beweegbare dingen blauw zijn.</li><li>Toon dat alles beweegbaar of groen is.</li><li>D is niet beweegbaar, dus D is groen.</li></ol>',
    stappen: [{ r: [3, 4], p: 'Mov', u: 'alle beweegbare dingen zijn blauw.' }, { r: [6, 2], p: 'Blue', h: ['', '₁'] }, { r: [7, 1], p: 'Mov', h: ['', '₂'] }, { f: 8, z: 'k', p: 'Mov', u: 'alles is beweegbaar of groen.' }, { r: [9, 4], p: 'Mov', u: 'D is groen.' }, { r: [10, 5], p: 'Green' }],
    slot: 'Bewezen: er bestaat een groen ding, namelijk D.',
  });
  const politiek = bewijsTab({
    inleiding: 'Pol = politicus, Man en Vrouw, Arm, Lui, en <code>Vr(x,y)</code> = x is een vriend van y. Te bewijzen: niemand is een vriend van Joel.',
    zinnen: [['Bestaat er een arme politicus, dan zijn alle politici mannen.', '(∃x Pol(x) ∧ Arm(x)) ⇒ (∀y Pol(y) ⇒ Man(y))', [1]], ['Heeft een politicus vrienden, dan is die arm en een vrouw.', '∀x (Pol(x) ∧ ∃y Vr(y,x)) ⇒ Arm(x) ∧ Vrouw(x)', [2, 3]], ['Luie personen hebben geen vrienden.', '∀x Lui(x) ⇒ ¬∃y Vr(y,x)', [4]], ['Iedereen is man of vrouw, maar niet allebei.', '∀x (Man(x) ∨ Vrouw(x)) ∧ ¬(Man(x) ∧ Vrouw(x))', [5, 6]], ['Is Joel niet lui, dan is Joel een politicus.', '¬Lui(Joel) ⇒ Pol(Joel)', [7]], ['<b>Omgekeerde van de vraag:</b> iemand is een vriend van Joel. Noem die S.', '∃x Vr(x,Joel)', [8]]],
    basis: ['Man(y) <- Pol(x) & Arm(x) & Pol(y)', 'Arm(x) <- Pol(x) & Vr(y,x)', 'Vrouw(x) <- Pol(x) & Vr(y,x)', '<- Lui(x) & Vr(y,x)', 'Man(x) | Vrouw(x)', '<- Man(x) & Vrouw(x)', 'Lui(Joel) | Pol(Joel)', 'Vr(S,Joel)'],
    doel: '<p>Het plan:</p><ol><li>Een politicus met vrienden moet een man zijn, maar ook een vrouw. Politici hebben dus geen vrienden.</li><li>Joel is lui of politicus. In beide gevallen heeft Joel geen vrienden.</li><li>Dat botst met S.</li></ol>',
    stappen: [{ r: [1, 2], p: 'Arm', h: ['₁', '₂'], d: 1 }, { f: 9, z: 'l', p: 'Pol', u: 'een politicus met vrienden is een man.' }, { r: [10, 6], p: 'Man', h: ['', '₃'], u: 'een politicus met vrienden is geen vrouw.' }, { r: [11, 3], p: 'Vrouw', h: ['', '₄'] }, { f: 12, z: 'l', p: 'Pol' }, { f: 13, z: 'l', p: 'Vr', u: 'politici hebben geen vrienden.' }, { r: [14, 7], p: 'Pol', u: 'als Joel een vriend heeft, dan is Joel lui.' }, { r: [15, 4], p: 'Lui', h: ['', '₅'] }, { f: 16, z: 'l', p: 'Vr', u: 'Joel heeft geen vrienden.' }, { r: [17, 8], p: 'Vr' }],
    slot: 'Bewezen: niemand is een vriend van Joel.',
  });
  const trein = bewijsTab({
    inleiding: 'Trein = treinliefhebber, Stoom en Elek = specialist in stoom- of elektrische locomotieven, <code>Leuk(x,y)</code> = x vindt y leuk. Te bewijzen: er is een stoomspecialist die geen elektrische specialist is.',
    zinnen: [['Ann en Tom zijn treinliefhebbers.', 'Trein(Ann) ∧ Trein(Tom)', [1, 2]], ['Een treinliefhebber is specialist in stoom of elektrisch (of allebei).', '∀x Trein(x) ⇒ Stoom(x) ∨ Elek(x)', [3]], ['Stoomspecialisten vinden hightech niet leuk.', '∀x Stoom(x) ⇒ ¬Leuk(x,Hightech)', [4]], ['Elektrische specialisten vinden snelheid leuk.', '∀x Elek(x) ⇒ Leuk(x,Snelheid)', [5]], ['Tom vindt niet leuk wat Ann leuk vindt.', '∀x Leuk(Ann,x) ⇒ ¬Leuk(Tom,x)', [6]], ['Ann vindt snelheid leuk.', 'Leuk(Ann,Snelheid)', [7]], ['<b>Omgekeerde van de vraag:</b> elke stoomspecialist is ook een elektrische specialist.', '∀x Stoom(x) ⇒ Elek(x)', [8]]],
    basis: ['Trein(Ann)', 'Trein(Tom)', 'Stoom(x) | Elek(x) <- Trein(x)', '<- Leuk(x,Hightech) & Stoom(x)', 'Leuk(x,Snelheid) <- Elek(x)', '<- Leuk(Ann,x) & Leuk(Tom,x)', 'Leuk(Ann,Snelheid)', 'Elek(x) <- Stoom(x)'],
    doel: '<p>We beginnen bij zin 8. Als elke stoomspecialist ook elektrisch doet, dan vindt elke treinliefhebber snelheid leuk. Maar Tom niet. Zin 4 over hightech heb je niet nodig.</p>',
    stappen: [{ r: [8, 3], p: 'Stoom', h: ['', '₂'], d: 1, u: 'elke treinliefhebber is een elektrische specialist.' }, { r: [9, 5], p: 'Elek', h: ['', '₂'], u: 'elke treinliefhebber vindt snelheid leuk.' }, { r: [10, 2], p: 'Trein', u: 'Tom vindt snelheid leuk.' }, { r: [11, 6], p: 'Leuk' }, { r: [12, 7], p: 'Leuk' }],
    slot: 'Bewezen: er is een stoomspecialist die geen elektrische specialist is.',
  });
  registerOpgave({ id: 'oz5-resolutie', zitting: 5, nr: '5', titel: 'Bewijs door weerlegging', tabs: [{ id: 'schoonmoeder', titel: 'Schoonmoeder', bouw: moeder }, { id: 'factoring', titel: 'Factoring', bouw: factor }, { id: 'beweegbaar', titel: 'Beweegbare dingen', bouw: beweeg }, { id: 'politici', titel: 'Politici', bouw: politiek }] });
  registerOpgave({ id: 'oz5-treinen', zitting: 5, nr: '6', titel: 'Treinliefhebbers', tabs: [{ id: 'bewijs', titel: 'Vertaling en bewijs', bouw: trein }] });
})();

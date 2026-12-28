/* Les 9 · deel 17: begrip toetsen */
deel(9, 17, 'begrip', 'Begrip toetsen', {
  lead: 'Je kent het model en zoekt voor elke toestand de beste actie. De Bellman equation is daarbij het vertrekpunt.',
  bron: 'Les 9 herhaald',
  bouw(root) {
    add(root, `<section class="vak"><h2>Samenvatting</h2>${tabel(['Vraag', 'Hoe pak je het aan?'], [['<b>Wat is een MDP?</b>', 'toestanden, acties, transition model P(s′ | s, a) en reward function R(s, a, s′)'], ['<b>Wat zoek je?</b>', 'de optimal policy π*: per toestand de beste actie'], ['<b>Hoe tel je rewards op?</b>', 'discounted: stap t krijgt gewicht γ<sup>t</sup>'], ['<b>Hoe goed is een toestand?</b>', 'U(s) = max<sub>a</sub> Q(s, a)'], ['<b>Hoe goed is een actie?</b>', 'Q(s, a) = Σ<sub>s′</sub> P(s′ | s, a) [R(s, a, s′) + γ U(s′)]'], ['<b>Value iteration</b>', 'herhaal de Bellman update tot δ klein is, neem dan de argmax'], ['<b>Policy iteration</b>', 'los een lineair stelsel op, verbeter de policy, en herhaal tot ze niet meer verandert']])}</section>`);
    const wo = [['Waar'], ['Onwaar']];
    quiz(root, 'Waar of onwaar?', [
      { v: 'De optimal policy zegt welke reeks acties je vanaf de start moet uitvoeren.', juist: 1, uitleg: 'Ze geeft een actie voor elke toestand. Welke reeks je krijgt, hangt van het toeval af.', opties: wo },
      { v: 'De Bellman equations vormen een lineair stelsel.', juist: 1, uitleg: 'Door het maximum zijn ze niet lineair. Bij policy evaluation valt het maximum weg, en dan wel.', opties: wo },
      { v: 'Bij een finite horizon kan de beste actie in dezelfde toestand veranderen met de tijd.', juist: 0, uitleg: 'De policy is dan nonstationary.', opties: wo },
      { v: 'Value iteration kan al een optimal policy geven voor de utilities juist zijn.', juist: 0, uitleg: 'Bij de robot klopte de policy al terwijl de fout nog groot was.', opties: wo },
      { v: 'Met een grotere γ heeft value iteration minder rondes nodig.', juist: 1, uitleg: 'Rewards ver in de toekomst tellen dan meer mee, en de stopregel wordt strenger.', opties: wo },
      { v: 'Met R(s, a, s′) mag je de reward weglaten als je de beste actie zoekt.', juist: 1, uitleg: 'De reward kan verschillen per actie. Weglaten mag enkel met R(s).', opties: wo },
    ]);
    /* X: Veilig geeft 3 en stopt, Gok geeft 10 of blijft */
    const X = { S: ['X', 'E'], A: s => s === 'X' ? ['Veilig', 'Gok'] : [], P: (s, a) => a === 'Veilig' ? [['E', 1, 3]] : [['E', .2, 10], ['X', .8, -1]] }, L = [nul9(X)]; for (let i = 0; i < 3; i++) L.push(ronde9(X, L[i], .5)); const eg = evalueer9(X, { X: 'Gok' }, .5).X, q1 = q9(X, 'X', 'Gok', L[1], .5);
    quiz(root, 'Reken zelf', [
      { v: 'In X kan je Veilig kiezen: reward 3 en gedaan. Of je kiest Gok: met kans 0,2 krijg je 10 en is het gedaan, met kans 0,8 krijg je −1 en blijf je in X. γ = 0,5 en U₀ = 0. Wat is U₁(X)?', juist: 1, uitleg: `Veilig geeft 3. Gok geeft 0,2 · 10 + 0,8 · (−1) = ${komma(q9(X, 'X', 'Gok', L[0], .5))}. Neem het maximum.`, opties: [[komma(q9(X, 'X', 'Gok', L[0], .5))], [komma(L[1].X)], ['10']] },
      { v: 'Zelfde probleem. Wat is Q(X, Gok) in de volgende ronde, met U₁(X) = 3?', juist: 2, uitleg: `0,2 · 10 + 0,8 · (−1 + 0,5 · 3) = 2 + 0,4 = ${komma(q1)}. Dat is minder dan 3, dus Veilig blijft de beste.`, opties: [['1,2', 'Je vergat γ U₁(X).'], ['3,6', 'Je vergat γ of de kost van 1.'], [komma(q1)]] },
      { v: 'Zelfde probleem. Hoeveel is de policy “altijd Gok” waard?', juist: 0, uitleg: 'U = 2 + 0,8 · (−1 + 0,5 U) = 1,2 + 0,4 U, dus 0,6 U = 1,2.', opties: [[komma(eg)], ['1,2', 'Dat is enkel de eerste stap.'], ['3']] },
    ]);
    vragen(root, 'Leg uit in eigen woorden', [
      ['Waarom heb je een policy nodig en geen plan?', 'In een stochastic wereld weet je niet waar een actie je brengt. Een plan klopt niet meer zodra er iets anders gebeurt dan verwacht. Een policy heeft voor elke toestand een actie klaar.'],
      ['Wat is het verschil tussen reward en utility?', 'De reward is wat je voor één stap krijgt. De utility van een toestand is de verwachte, discounted som van alle rewards vanaf die toestand. Een stap met een lage reward kan dus toch de beste zijn, zoals rusten als je moe bent.'],
      ['Waarom gebruik je een discount factor?', 'Zonder discounting kan de som van de rewards oneindig worden, en dan kan je policies niet vergelijken. Met γ kleiner dan 1 blijft de som eindig. Het drukt ook uit dat een reward nu meer waard is dan later.'],
      ['Waarom is policy evaluation makkelijker dan de Bellman equations oplossen?', 'De policy legt de actie vast. Er is dus geen maximum, en de vergelijkingen zijn lineair.'],
      ['Wat is policy loss?', 'Het grootste verschil, over alle toestanden, tussen wat de optimal policy oplevert en wat de policy oplevert die je uit je huidige schatting haalt. Het is iets anders dan de fout in de utilities.'],
    ]);
    add(root, '<section class="vak"><h2>Verder oefenen</h2><p>In oefenzitting 8: <a href="#oz8-midden">value iteration</a>, <a href="#oz8-convergentie">convergentie</a>, <a href="#oz8-policy">policy iteration</a> en <a href="#oz8-wezen">een wezen in een grot</a>.</p></section>');
  },
});

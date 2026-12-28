/* Les 10 · deel 16: begrip toetsen */
deel(10, 16, 'begrip', 'Begrip toetsen', {
  lead: 'Alles draait om dezelfde Bellman equation. Zonder model vervang je de verwachte waarde door samples.',
  bron: 'Les 9 en 10 herhaald',
  bouw(root) {
    add(root, `<section class="vak"><h2>Welke techniek wanneer?</h2>${tabel(['Situatie', 'Een policy evalueren', 'De optimal policy zoeken'], [['<b>Je kent T en R</b> (les 9)', 'policy evaluation', 'value iteration of policy iteration'], ['<b>Onbekend, model-based</b>', 'schat T en R, dan policy evaluation', 'schat T en R, dan value of policy iteration'], ['<b>Onbekend, model-free</b>', 'direct evaluation of TD learning', 'Q-learning']])}</section>`);
    add(root, `<section class="vak"><h2>De updates naast elkaar</h2>${tabel(['', 'Sample', 'Wat pas je aan?'], [['<b>TD</b>', 'r + γ U(s′)', 'U(s)'], ['<b>Q-learning</b>', 'r + γ max<sub>a′</sub> Q(s′, a′)', 'Q(s, a)'], ['<b>SARSA</b>', 'r + γ Q(s′, a′), met a′ de gekozen actie', 'Q(s, a)'], ['<b>Met features</b>', 'zoals Q-learning', 'elk gewicht, maal f<sub>i</sub>(s, a)']])}<p style="margin-top:10px">Telkens geldt: nieuw = oud + α (sample − oud).</p></section>`);
    const wo = [['Waar'], ['Onwaar']];
    quiz(root, 'Waar of onwaar?', [
      { v: 'TD learning vindt de optimal policy.', juist: 1, uitleg: 'TD leert de utility van de policy die je volgt.', opties: wo },
      { v: 'Q-learning is model-free.', juist: 0, uitleg: 'Je hebt T en R niet nodig, niet om te leren en niet om een actie te kiezen.', opties: wo },
      { v: 'Direct evaluation gebruikt dat toestanden aan elkaar hangen.', juist: 1, uitleg: 'Elke toestand krijgt haar eigen gemiddelde.', opties: wo },
      { v: 'Q-learning kan de optimal policy leren terwijl de agent willekeurig handelt.', juist: 0, uitleg: 'Het is off-policy. Wel moet elke actie vaak genoeg voorkomen en moet α dalen.', opties: wo },
      { v: 'Een greedy agent vindt altijd de optimal policy als je lang genoeg wacht.', juist: 1, uitleg: 'Hij kan voor altijd bij een slechtere actie blijven omdat hij de betere nooit probeert.', opties: wo },
      { v: 'De regret is 0 zodra je de optimal policy gevonden hebt.', juist: 1, uitleg: 'De fouten van onderweg blijven meetellen. De regret stijgt enkel niet meer als je de policy ook volgt.', opties: wo },
    ]);
    const q = 1 + .5 * (2 + .9 * 5 - 1), t = 3 + .5 * (2 + .9 * 4 - 3);
    quiz(root, 'Reken zelf', [
      { v: 'U(s) = 3, U(s′) = 4, r = 2, γ = 0,9 en α = 0,5. Wat wordt U(s) met TD?', juist: 0, uitleg: 'Sample: 2 + 0,9 · 4 = 5,6. Dus 3 + 0,5 · (5,6 − 3) = 4,3.', opties: [[komma(t)], ['5,6', 'Dat is de sample.'], ['4,5', 'Je vergat γ.']] },
      { v: 'Q(s, a) = 1. In s′ zijn de Q-waarden 5 en 3, en de agent kiest daar de tweede actie. r = 2, γ = 0,9, α = 0,5. Wat wordt Q(s, a) met Q-learning?', juist: 1, uitleg: `Sample: 2 + 0,9 · 5 = 6,5. Dus 1 + 0,5 · (6,5 − 1) = ${komma(q)}.`, opties: [['2,85', 'Dat is SARSA: die gebruikt de gekozen actie, met waarde 3.'], [komma(q)], ['6,5', 'Dat is de sample.']] },
      { v: 'Vanuit s deed je 8 keer actie a. Je kwam 6 keer in x en 2 keer in y. Wat is de geschatte T(s, a, y)?', juist: 1, uitleg: '2 / 8 = 0,25.', opties: [['2'], ['0,25'], ['0,33', 'Je deelde door 6 in plaats van door 8.']] },
      { v: 'w = 2, f = 0,5, difference = −4 en α = 0,1. Wat wordt w?', juist: 2, uitleg: '2 + 0,1 · (−4) · 0,5 = 1,8.', opties: [['1,6', 'Je vergat f.'], ['2,2', 'De difference is negatief.'], ['1,8']] },
    ]);
    vragen(root, 'Leg uit in eigen woorden', [
      ['Wat is het verschil tussen een MDP oplossen en reinforcement learning?', 'Bij een MDP ken je T en R en bereken je de policy vooraf. Bij reinforcement learning ken je ze niet. Je moet acties uitvoeren en leren uit de overgangen en rewards die je ziet.'],
      ['Waarom heeft TD geen transition model nodig?', 'TD gebruikt bij elke stap de s′ waar je echt terechtkomt. Waarschijnlijke uitkomsten komen vaker voor, dus het lopende gemiddelde krijgt vanzelf de juiste gewichten.'],
      ['Waarom leer je Q-waarden als je zelf acties wil kiezen?', 'Uit U kan je enkel een actie kiezen als je weet waar elke actie je brengt, en dat zit in het model. Uit Q neem je gewoon de actie met de hoogste waarde.'],
      ['Waarom is een vaste kans op willekeurige acties niet ideaal?', 'Je blijft fouten maken als je al alles weet, en je probeert slechte acties even vaak als veelbelovende. Een dalende ε of een exploration function geeft minder regret.'],
      ['Wat win en verlies je met features?', 'Je leert sneller, want één ervaring geldt voor alle toestanden met gelijkaardige features. Maar toestanden met dezelfde features kan je niet meer uit elkaar houden.'],
    ]);
    add(root, '<section class="vak"><h2>Verder oefenen</h2><p>In oefenzitting 9: <a href="#oz9-model">model-based leren</a>, <a href="#oz9-direct">direct evaluation</a>, <a href="#oz9-td">TD learning</a>, <a href="#oz9-q">Q-learning</a>, <a href="#oz9-verkennen">exploration of exploitation</a> en <a href="#oz9-benaderen">features</a>.</p></section>');
  },
});

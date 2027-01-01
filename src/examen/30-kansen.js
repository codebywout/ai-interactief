/* Examenvragen over Bayesian networks, hidden Markov models, leren, MDP's en reinforcement learning */
const STORING = { punten: { O: [40, 30], H: [180, 30], S: [110, 110], W: [290, 110], A: [40, 190], V: [200, 190], K: [200, 265] }, pijlen: ['O>S', 'H>S', 'S>A', 'S>V', 'W>V', 'V>K'] };
thema(7, 'netwerken', 'Bayesian networks', 'Je telt parameters, leest onafhankelijkheid af en rekent een kans uit. Herhaal eerst <a href="#les7-begrip">les 7</a>.', () => {
  const t = parameters(STORING, { H: 3 }), Z = { ziek: 1 / 5, ja: 3 / 4, nee: 1 / 4 }, een = Z.ziek * Z.ja, geen = (1 - Z.ziek) * Z.nee, een2 = een * Z.ja, geen2 = geen * Z.nee;
  const h1 = [1 / 5 * 3 / 4, 4 / 5 * 1 / 4], a2 = [3 / 4 * (h1[0] * 4 / 5 + h1[1] * 1 / 5), 1 / 4 * (h1[0] * 1 / 5 + h1[1] * 4 / 5)], b1 = [4 / 5 * 3 / 4 + 1 / 5 * 1 / 4, 1 / 5 * 3 / 4 + 4 / 5 * 1 / 4], s1 = h1.map((x, i) => x * b1[i]), deel1 = l => l[0] / (l[0] + l[1]);
  return [
    { id: 'net1', titel: 'Parameters en d-separation', html: `<p>Een bedrijf beschrijft storingen met dit netwerk. Onderhoud (O) en hitte (H) beïnvloeden storingen (S). Een storing geeft een alarm (A) en vertraging (V). Ook een werf (W) geeft vertraging, en vertraging geeft klachten (K).</p>${netSvg(STORING, { min: 260 })}<p>H heeft drie waarden. Alle andere variabelen zijn boolean.</p>`, delen: [
      vul('Hoeveel onafhankelijke parameters heeft het netwerk?', [['Aantal', t.som, `${t.som}`]], 2, `Tel per knoop (aantal waarden − 1) maal het aantal combinaties van de ouders: ${t.l.map(([x, n]) => `${x}: ${n}`).join(', ')}.`),
      dsep(STORING, 'O', 'H', []), dsep(STORING, 'O', 'H', ['A']), dsep(STORING, 'A', 'V', ['S']), dsep(STORING, 'A', 'W', ['K']), dsep(STORING, 'O', 'K', ['S']), dsep(STORING, 'H', 'W', [])] },
    { id: 'net2', titel: 'Twee tests', html: `<p>Iemand is ziek (Z) met kans 1/5. Twee tests, T₁ en T₂, hangen enkel af van Z. Bij een zieke is elke test positief met kans 3/4, bij een gezonde met kans 1/4.</p>${netSvg({ punten: { Z: [110, 26], T1: [40, 100], T2: [180, 100] }, namen: { T1: 'T₁', T2: 'T₂' }, pijlen: ['Z>T1', 'Z>T2'] })}`, delen: [
      vul('Wat is P(T₁ = positief)?', [['Kans', een + geen]], 1, '1/5 · 3/4 + 4/5 · 1/4 = 3/20 + 4/20 = 7/20.'),
      vul('Test 1 is positief. Wat is P(ziek | T₁)?', [['Kans', een / (een + geen)]], 1, 'De regel van Bayes geeft (3/20) / (7/20) = 3/7.'),
      vul('Ook test 2 is positief. Wat is P(ziek | T₁, T₂)?', [['Kans', een2 / (een2 + geen2)]], 2, 'Ziek: 1/5 · 3/4 · 3/4 = 9/80. Gezond: 4/5 · 1/4 · 1/4 = 4/80. Dat geeft 9/13.'),
      wa('T₁ en T₂ zijn independent.', false, 'Is T₁ positief, dan is ziek zijn waarschijnlijker, en dan is ook T₂ vaker positief. Gegeven Z zijn ze wel independent.')] },
    { id: 'net3', titel: 'Een klein bewijs', html: `${netSvg({ punten: { A: [40, 26], B: [140, 26], C: [240, 26] }, pijlen: ['A>B', 'B>C'] })}`, delen: [
      open('Bewijs met de factorisatie van dit netwerk dat P(C | A, B) = P(C | B).', 3, `Het netwerk zegt dat P(A, B, C) = P(A) P(B | A) P(C | B).<br>Volgens de definitie is P(C | A, B) = P(A, B, C) / P(A, B).<br>De noemer vind je door over C op te tellen: P(A, B) = P(A) P(B | A) · Σ<sub>c</sub> P(c | B) = P(A) P(B | A), want die som is 1.<br>Deel de twee door elkaar: P(A) P(B | A) valt weg en P(C | B) blijft over.`)] },
    { id: 'hmm1', titel: 'Hidden Markov model', html: `<p>Een machine is elke dag goed of stuk. Je ziet dat niet, maar je hoort wel of ze piept.</p>${tabel(['Kans', 'Waarde'], [['P(stuk op dag 1)', '1/5'], ['P(stuk morgen | stuk vandaag)', '4/5'], ['P(stuk morgen | goed vandaag)', '1/5'], ['P(piept | stuk)', '3/4'], ['P(piept | goed)', '1/4']], { cls: 'smal' })}<p>De machine piept op dag 1 en op dag 2.</p>`, delen: [
      vul('Filtering: wat is P(stuk op dag 1 | piept op dag 1)?', [['Kans', deel1(h1)]], 1, 'α(stuk) = 1/5 · 3/4 = 3/20 en α(goed) = 4/5 · 1/4 = 4/20. Normaliseer: 3/7.'),
      vul('Filtering: wat is P(stuk op dag 2 | piept op dag 1 en 2)?', [['Kans', deel1(a2), alsBreuk(deel1(a2), 500)]], 2, 'α(stuk) = 3/4 · (4/5 · 3/20 + 1/5 · 4/20) = 48/400. α(goed) = 1/4 · (1/5 · 3/20 + 4/5 · 4/20) = 19/400. Normaliseer: 48/67.'),
      vul('Smoothing: wat is P(stuk op dag 1 | piept op dag 1 en 2)?', [['Kans', deel1(s1), alsBreuk(deel1(s1), 500)]], 2, 'β(stuk) = 4/5 · 3/4 + 1/5 · 1/4 = 13/20 en β(goed) = 1/5 · 3/4 + 4/5 · 1/4 = 7/20. Vermenigvuldig met α van dag 1: 3 · 13 = 39 tegenover 4 · 7 = 28. Normaliseer: 39/67.')] },
  ];
});
thema(8, 'leren', 'Bayesian learning', 'Je leert kansen uit voorbeelden. Herhaal eerst <a href="#les8-begrip">les 8</a>.', () => {
  const p1 = 5 / 7, p2 = 3 / 7, m1 = p1 ** 2 / 4, m2 = p2 ** 2 * 3 / 4;
  return [
    nbvraag('nb1', 'Je noteert van zes films of je ze graag zag.', ['Genre', 'Duur', 'Taal', 'Oordeel'], [['actie', 'kort', 'Engels', 'graag'], ['actie', 'lang', 'Engels', 'graag'], ['drama', 'kort', 'Nederlands', 'graag'], ['actie', 'lang', 'Nederlands', 'niet'], ['drama', 'kort', 'Nederlands', 'niet'], ['drama', 'lang', 'Engels', 'niet']], ['actie', 'kort', 'Nederlands'], ['graag', 'niet'], [1, 3, 2], [
      { t: 'kies', v: 'Wat voorspelt 1-nearest neighbor met de Hamming distance?', opties: ['graag', 'niet', 'Er is een gelijke stand'], juist: 2, p: 1, uitleg: 'Film 1, 3, 4 en 5 verschillen in één attribute van de nieuwe film. Twee daarvan zag je graag en twee niet.' }]),
    { id: 'beta1', titel: 'Beta prior en MAP', html: '<p>Twee machines maken onderdelen. Van machine 1 test je vijf onderdelen: vier zijn goed en één is slecht. Van machine 2 test je er ook vijf: twee zijn goed en drie zijn slecht. De prior voor de kans op een goed onderdeel is telkens Beta(1, 1).</p>', delen: [
      vul('Schat voor elke machine de kans op een goed onderdeel met het gemiddelde van de posterior.', [['Machine 1', p1], ['Machine 2', p2]], 2, 'De posteriors zijn Beta(5, 2) en Beta(3, 4). Het gemiddelde van Beta(a, b) is a / (a + b).'),
      { t: 'kies', v: 'In een doos zit 1/4 van de onderdelen van machine 1 en 3/4 van machine 2. Elke zak in de doos komt van één machine. Je neemt een zak en test er twee onderdelen uit: allebei goed. Welke machine is de MAP-hypothese?', opties: ['Machine 1', 'Machine 2'], juist: 1, p: 2, uitleg: 'Machine 1: 1/4 · (5/7)² = 25/196. Machine 2: 3/4 · (3/7)² = 27/196.' },
      { t: 'kies', v: 'Welke machine is de ML-hypothese?', opties: ['Machine 1', 'Machine 2'], juist: 0, p: 1, uitleg: 'Maximum likelihood kijkt niet naar de prior: (5/7)² = 25/49 is groter dan (3/7)² = 9/49.' },
      vul('Wat is de posterior van machine 1?', [['Kans', m1 / (m1 + m2)]], 1, '25 / (25 + 27) = 25/52.')] },
  ];
});
thema(9, 'mdp', 'MDP’s en reinforcement learning', 'Je voert value iteration en Q-learning uit. Herhaal eerst <a href="#les9-begrip">les 9</a> en <a href="#les10-begrip">les 10</a>.', () => {
  const St = [['X', 'links', 'Y', 2], ['Y', 'rechts', 'X', 4], ['X', 'links', 'Y', 2], ['X', 'rechts', 'X', 0]], Q = { X: { links: 0, rechts: 0 }, Y: { links: 0, rechts: 0 } };
  const log = St.map(([s, a, z, r]) => { const oud = Q[s][a], m = Math.max(...Object.values(Q[z])); Q[s][a] = oud + .5 * (r + m - oud); return `Q(${s}, ${a}) = ${komma(oud)} + ½ (${r} + ${komma(m)} − ${komma(oud)}) = ${komma(Q[s][a])}`; });
  return [
    mdpvraag('mdp1', 'De verkoop van een winkel is laag of hoog. Elke maand kies je tussen wachten en reclame maken.', { laag: { wachten: [[1, 'laag', 1]], reclame: [[.5, 'hoog', 0], [.5, 'laag', 0]] }, hoog: { wachten: [[.5, 'hoog', 6], [.5, 'laag', 6]], reclame: [[1, 'hoog', 2]] } }, .5, [
      wa('Met γ = 0 is wachten in elke toestand de beste actie.', true, 'Enkel de reward van nu telt dan: 1 tegenover 0 bij laag, en 6 tegenover 2 bij hoog.')]),
    { id: 'rl1', titel: 'Q-learning', html: `<p>Een agent kent het transition model niet. Hij ziet deze overgangen, in deze volgorde:</p>${tabel(['Toestand', 'Actie', 'Volgende toestand', 'Reward'], St, { cls: 'smal' })}<p>Alle Q-waarden beginnen op 0. Neem α = ½ en γ = 1.</p>`, delen: [
      vul('Wat zijn de Q-waarden na de vier overgangen?', ['X', 'Y'].flatMap(s => ['links', 'rechts'].map(a => [`Q(${s}, ${a}) =`, Q[s][a], komma(Q[s][a])])), 4, log.join('<br>')),
      { t: 'kies', v: 'Welke actie kiest een greedy agent nu in X?', opties: ['links', 'rechts'], juist: Q.X.links > Q.X.rechts ? 0 : 1, p: 1, uitleg: 'Hij neemt de actie met de hoogste Q-waarde.' },
      vul('Schat uit deze overgangen T(X, links, Y).', [['Kans', 1, '1']], 1, 'De agent deed in X twee keer links en kwam twee keer in Y: 2/2.'),
      wa('Q-learning leert de optimal policy enkel als de agent zelf altijd greedy handelt.', false, 'Q-learning is off-policy. De agent moet net elke actie vaak genoeg proberen.')] },
  ];
});

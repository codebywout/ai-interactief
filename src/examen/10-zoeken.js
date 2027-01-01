/* Examenvragen over zoeken, spelbomen en constraints */
thema(2, 'zoeken', 'Zoeken', 'Je voert zoekstrategieën uit en je beoordeelt heuristics. Herhaal eerst <a href="#les2-ucs">les 2</a> en <a href="#les3-begrip">les 3</a> als dat nog niet vlot gaat.', () => [
  zoekvraag('zoek1', { punten: { S: [30, 110], A: [130, 40], B: [150, 180], C: [260, 110], D: [370, 40], G: [400, 180] }, randen: ['SA3', 'SB6', 'AB6', 'AC1', 'BC1', 'AD3', 'CD6', 'CG7', 'BG4', 'DG5'] }, { S: 6, A: 4, B: 4, C: 2, D: 2, G: 0 }, { S: 6, A: 4, B: 4, C: 8, D: 4, G: 0 }),
  roostervraag('rooster1', ['BCDE#', 'A#F##', '#GHIJ', 'KZLMN']),
  { id: 'zoek2', titel: 'Uitspraken over heuristics', html: '<p>h<sub>1</sub> en h<sub>2</sub> zijn twee admissible heuristics voor hetzelfde probleem. Elke actie kost minstens 1.</p>', delen: [
    wa('max(h<sub>1</sub>, h<sub>2</sub>) is admissible.', true, 'Beide zijn hoogstens de echte kost, dus het grootste van de twee ook.'),
    wa('h<sub>1</sub> + h<sub>2</sub> is altijd admissible.', false, 'Is h<sub>1</sub> = h<sub>2</sub> = de echte kost, dan is de som het dubbele.'),
    wa('½ h<sub>1</sub> + ½ h<sub>2</sub> is admissible.', true, 'Een gemiddelde is nooit groter dan het grootste van de twee.'),
    wa('Elke consistent heuristic die 0 is in elk doel, is admissible.', true, 'Tel h(x) ≤ kost + h(y) op langs het goedkoopste pad naar het doel. Dan krijg je h(start) ≤ kost van dat pad.'),
    wa('De heuristic die in elke toestand 1 geeft, ook in het doel, is admissible.', false, 'In het doel is de echte kost 0, en 1 is groter.'),
    wa('A* met h(n) = 0 in elke toestand werkt paden uit in dezelfde volgorde als uniform-cost search.', true, 'f = g + 0 = g, op de volgorde bij gelijke stand na.')] },
]);
thema(3, 'games', 'Spelbomen', 'Je rekent een game tree uit en je snoeit met alpha-beta pruning. De uitleg staat in <a href="#games-begrip">de zelfstudie over games</a>.', () => [
  boomvraag('boom1', [[[6, 3], [11, 7]], [[11, 1, 7], [12, 2]], [[9, 6], [10, 5]]]),
  boomvraag('boom2', [[[7, 2], [10, 8]], [[5, 2, 1], [12, 4]], [[3, 8], [9, 2]]]),
  kansvraag('kans1', { A: [[.5, [4, 7]], [.5, [8, 9]]], B: [[.9, [5, 6]], [.1, [12, 20]]], C: [[.2, [1, 3]], [.8, [7, 8]]] }, [
    wa('Tel je bij elk blad 10 op, dan kiest MAX nog dezelfde actie.', true, 'Elke verwachte waarde stijgt met precies 10, want de kansen tellen op tot 1.'),
    wa('Vervang je elk blad door zijn kwadraat, dan kiest MAX in een expectiminimax tree altijd nog dezelfde actie.', false, 'De volgorde van de bladeren blijft gelijk, maar de verwachte waarden kunnen van volgorde veranderen. Bij gewone minimax telt enkel de volgorde van de bladeren, en daar verandert er dus niets.')]),
]);
thema(4, 'csp', 'Constraints', 'Je maakt arcs consistent en je kiest de volgende variabele. Herhaal eerst <a href="#les4-begrip">les 4</a>.', () => {
  const D = w => Object.fromEntries([...'ABCD'].map(x => [x, [...w]]));
  const gebieden = { punten: { P: [30, 100], Q: [130, 34], R: [130, 166], T: [240, 100], U: [340, 34], V: [340, 166] }, randen: ['PQ', 'PR', 'QR', 'QT', 'RT', 'TU', 'TV'] };
  const gr = { punten: gebieden.punten, randen: gebieden.randen.map(r => r + '1') };
  return [
    acvraag('ac1', D([1, 2, 3, 4]), [['A', '<', 'B'], ['B', '<', 'C'], ['A', '≠', 'D'], ['D', '>', 'C']]),
    acvraag('ac2', D([0, 1, 2, 3]), [['A', '>', 'B'], ['B', '≠', 'C'], ['C', '<', 'D'], ['D', '<', 'A']]),
    { id: 'csp1', titel: 'Forward checking', html: `<p>Kleur deze graaf met rood (r), groen (g) en blauw (b). Knopen met een verbinding krijgen een verschillende kleur. Je kiest eerst <b>P = r</b> en daarna <b>T = g</b>.</p>${graafSvg(gr).replace(/<text class="gewicht".*?<\/text>/g, '')}`, delen: [
      { t: 'streep', v: 'Welke waarden vallen weg door forward checking, na beide keuzes?', rijen: { Q: ['r', 'g', 'b'], R: ['r', 'g', 'b'], U: ['r', 'g', 'b'], V: ['r', 'g', 'b'] }, weg: ['Qr', 'Qg', 'Rr', 'Rg', 'Ug', 'Vg'], p: 2, uitleg: 'P schrapt r bij zijn buren Q en R. T schrapt g bij zijn buren Q, R, U en V.' },
      { t: 'kies', v: 'Ziet forward checking al dat deze keuzes fout zijn?', opties: ['Ja', 'Nee'], juist: 1, p: 1, uitleg: 'Elke variabele heeft nog minstens één waarde. Forward checking kijkt enkel naar de buren van de variabele die je net koos.' },
      { t: 'kies', v: 'Ziet arc consistency dat deze keuzes fout zijn?', opties: ['Ja', 'Nee'], juist: 0, p: 1, uitleg: 'Q en R hebben allebei enkel nog b en mogen niet gelijk zijn. De arc Q → R schrapt dus de laatste waarde van Q.' },
      { t: 'kies', v: 'Welke variabele kiest de degree heuristic als allereerste, nog voor P?', opties: ['P', 'Q', 'T', 'U'], juist: 2, p: 1, uitleg: 'T heeft vier buren, meer dan elke andere knoop.' }] },
    { id: 'csp2', titel: 'Uitspraken over CSP’s', delen: [
      wa('Houdt elke variabele na arc consistency precies één waarde over, dan heeft de CSP een oplossing.', true, 'Alle constraints zijn tussen twee variabelen. Elke arc is consistent, dus die ene waarden passen telkens bij elkaar.'),
      wa('Houdt elke variabele na arc consistency minstens twee waarden over, dan heeft de CSP een oplossing.', false, 'Neem drie variabelen die allemaal verschillend moeten zijn, met telkens het domain {1, 2}. Elke arc is consistent, maar er is geen oplossing.'),
      wa('Arc consistency kan een waarde schrappen die in een oplossing voorkomt.', false, 'Een geschrapte waarde past bij geen enkele waarde van een andere variabele. Ze kan dus in geen enkele oplossing zitten.'),
      wa('Is de constraint graph een boom, dan kan je de CSP oplossen zonder ooit terug te keren.', true, 'Maak de arcs consistent van de bladeren naar de wortel. Kies daarna van de wortel naar de bladeren: er is altijd een waarde die past.')] },
  ];
});

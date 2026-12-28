/* Les 8 · deel 16: begrip toetsen */
deel(8, 16, 'begrip', 'Begrip toetsen', {
  lead: 'Leren is hier inference: je zoekt welke hypothese of welke parameters het best bij de data passen.',
  bron: 'Les 8 herhaald',
  bouw(root) {
    add(root, `<section class="vak"><h2>Samenvatting</h2>${tabel(['Vraag', 'Hoe pak je het aan?'], [['<b>Hoe waarschijnlijk is een hypothese?</b>', 'posterior = α · likelihood · prior'], ['<b>Wat voorspel je?</b>', 'Bayesian: gewogen gemiddelde. MAP of ML: kies één hypothese'], ['<b>Volledige data?</b>', 'tel: |X = x en ouders = v| / |ouders = v|'], ['<b>Klasse voorspellen?</b>', 'naive Bayes: P(c) maal P(x<sub>i</sub> | c) voor elk attribuut, en normaliseer'], ['<b>Weinig data of voorkennis?</b>', 'Beta(a, b) wordt Beta(a + s, b + f), en neem het gemiddelde'], ['<b>Ontbrekende waarden?</b>', 'EM: vul aan met gewichten, tel, en herhaal'], ['<b>Zelfde tabel op meer plaatsen?</b>', 'parameter tying: tel alles samen']])}</section>`);
    const wo = [['Waar'], ['Onwaar']];
    quiz(root, 'Waar of onwaar?', [
      { v: 'Met een uniforme prior geven MAP en ML dezelfde hypothese.', juist: 0, uitleg: 'Een constante prior verandert de argmax niet.', opties: wo },
      { v: 'Een Bayesian prediction gebruikt enkel de waarschijnlijkste hypothese.', juist: 1, uitleg: 'Ze gebruikt alle hypotheses, met hun posterior als gewicht. MAP gebruikt er maar één.', opties: wo },
      { v: 'In naive Bayes zijn de attributen independent van elkaar.', juist: 1, uitleg: 'Ze zijn enkel conditionally independent, gegeven de klasse. Zonder de klasse te kennen, hangen ze meestal samen.', opties: wo },
      { v: 'Parameter tying verlaagt het aantal parameters.', juist: 0, uitleg: 'Knopen delen een tabel. Er is dus ook meer data per parameter.', opties: wo },
      { v: 'EM vindt altijd de parameters met de grootste likelihood.', juist: 1, uitleg: 'EM vindt een lokaal optimum. Dat hangt af van je beginwaarden.', opties: wo },
    ]);
    const D = rijen8('RL', '11 10 11 00 01 00 1? 00'), s = { R: .5, L1: .5, L0: .5 }, a = breuk8(eStap8(RL, s, D), params8(RL)[1]);
    quiz(root, 'Reken zelf', [
      { v: 'De prior is Beta(2, 2). Je ziet 6 keer waar en 0 keer onwaar. Wat is het gemiddelde van de posterior?', juist: 2, uitleg: 'Beta(8, 2) heeft gemiddelde 8/10.', opties: [['1', 'Dat is de ML-schatting.'], ['0,6'], ['0,8']] },
      { v: 'Regen → Te laat. Van de regendagen zijn er twee met “te laat”, één met “op tijd” en één met een vraagteken. Je begint met P(L | R) = 0,5. Wat is P(L | R) na één ronde EM?', juist: 1, uitleg: `De teller is ${a[0]} en de noemer is 4. Dat geeft ${komma(a[2])} / 4 = ${komma(a[2] / a[3])}.`, opties: [['0,5'], ['0,625'], ['0,667', 'Dat is de waarde waar EM uiteindelijk naartoe gaat.']] },
      { v: 'Je leert het netwerk A → C ← B, met boolean variabelen. Hoeveel parameters zijn er?', juist: 2, uitleg: '1 voor A, 1 voor B en 4 voor C.', opties: [['3'], ['5'], ['6'], ['8']] },
    ]);
    vragen(root, 'Leg uit in eigen woorden', [
      ['Waarom is maximum likelihood gevaarlijk met weinig data?', 'Je besluit dan te snel. Zie je iets toevallig nooit, dan wordt de kans erop 0, en zie je het altijd, dan wordt ze 1. Een prior met virtual counts houdt de schatting voorzichtig.'],
      ['Waarom neem je de logaritme van de likelihood?', 'De likelihood is een product over alle voorbeelden. De logaritme maakt er een som van, die je makkelijk kan afleiden. Omdat de logaritme stijgend is, blijft het maximum op dezelfde plaats.'],
      ['Waarom heet leren met ontbrekende waarden een probleem van kip en ei?', 'Met de ontbrekende waarden kan je de parameters tellen, en met de parameters kan je de ontbrekende waarden schatten. Je hebt geen van beide, dus EM begint met een gok en wisselt de twee af.'],
      ['Wat is het verschil tussen een generative en een discriminative model?', 'Een generative model leert de joint distribution van klasse en attributen, en kan elke vraag daarover beantwoorden. Een discriminative model leert enkel de kans op de klasse, gegeven de attributen.'],
    ]);
    add(root, '<section class="vak"><h2>Verder oefenen</h2><p>In oefenzitting 7: <a href="#oz7-beta">Beta-priors</a> en <a href="#oz7-leren">een netwerk leren</a>.</p></section>');
  },
});

/* Les 2 · deel 2: een zoekprobleem formuleren */
deel(2, 2, 'formuleren', 'Een zoekprobleem formuleren', {
  lead: 'Voor je kan zoeken, schrijf je het probleem op in een vaste vorm. Daarna werkt elk zoekalgoritme op elk probleem.',
  bron: 'Russell &amp; Norvig §3.1–3.2 · Slides 02',
  bouw(root) {
    tekst(root, '<h2>Vijf vragen</h2><p>Een zoekprobleem ligt vast als je deze vijf vragen beantwoordt. Rechts staat het antwoord voor de rit van Arad naar Boekarest.</p>');
    const vraag = (naam, v) => `<b>${naam}</b><br><span class="zacht">${v}</span>`;
    add(root, `<section class="vak">${tabel(['Ingrediënt', 'De rit'], [
      [vraag('Toestanden', 'In welke situaties kan je zijn?'), 'In één van de 20 steden'],
      [vraag('Initial state', 'Waar begin je?'), 'In Arad'],
      [vraag('Acties', 'Wat kan je doen, en waar kom je dan uit?'), 'Naar een buurstad rijden'],
      [vraag('Goal test', 'Wanneer ben je klaar?'), 'Als je in Boekarest bent'],
      [vraag('Kosten (optioneel)', 'Wat kost elke actie?'), 'De afstand in mijl']])}</section>`);
    tekst(root, `<p>Het boek geeft “waar kom je dan uit?” een eigen naam: het <b>transition model</b>.</p>
      <h2>Wat zoek je?</h2>
      <ul><li>Een <b>pad</b> is een reeks acties. Zijn kost is de som van de kosten van die acties.</li><li>Een <b>oplossing</b> is een pad van de initial state naar een doel. Arad → Sibiu → Fagaras → Boekarest is er een, met kost ${kost(ROEMENIE, 'ASFB')}.</li><li>Een <b>optimal solution</b> heeft de laagste kost. Via Rimnicu Vilcea en Pitesti is dat ${kost(ROEMENIE, 'ASRPB')}.</li></ul>
      <h2>De state space</h2>
      <p>Alle toestanden samen, met de acties ertussen, vormen de <b>state space</b>. Bij de rit is dat gewoon de kaart. Bij andere problemen moet je die kaart zelf bedenken.</p>
      <p>Neem de stofzuiger uit les 1. Er zijn 2 plaatsen, en elk van de 2 vakjes is vuil of proper. Dat geeft 2 · 2 · 2 = <b>8 toestanden</b>. </p>
      <p>In elk blokje hieronder is links vakje A en rechts vakje B. Stippen zijn vuil. Een pijl opzij is <b>rijden</b>, een pijl naar beneden is <b>zuigen</b>. Elke actie kost 1. Acties die niets veranderen, staan er niet bij.</p>`);
    stofDemo(root);
    tekst(root, `<p>Je ziet meteen twee dingen. Er kunnen <b>meerdere doelen</b> zijn: hier twee. En je kan <b>rondjes</b> rijden zonder iets te bereiken.</p>
      <p>De state space groeit snel. Met 10 vakjes zijn het er al 10 · 2<sup>10</sup> = 10 240. Je tekent ze dus bijna nooit helemaal. Een algoritme maakt enkel de toestanden die het nodig heeft.</p>
      <h2>Wat hoort in een toestand?</h2>
      <p>Dit is de moeilijkste keuze. “In Arad” zegt niets over de radio of het weer, want dat verandert niets aan je route. Zulke details weglaten heet <b>abstraction</b>.</p>
      ${kader('Vuistregel', '<p>Zet in een toestand alles wat je nodig hebt om te weten:</p><ul><li>welke acties je kan doen, en wat ze kosten;</li><li>waar je dan uitkomt;</li><li>of je klaar bent.</li></ul><p>Laat de rest weg.</p>')}`);
    quiz(root, 'Kies de juiste toestand', [
      { v: 'Je rijdt van Arad naar Boekarest, langs de kortste weg.', juist: 0, opties: [['De stad waar je bent', 'Meer heb je niet nodig om te weten welke wegen er zijn en of je er bent.'], ['De stad en waar je al was', 'Welke wegen er nu zijn, hangt niet af van waar je al was. Het afgelegde pad hou je apart bij.'], ['De stad en de radiozender', 'De zender verandert niets aan je route.']] },
      { v: 'Een handelaar moet elke stad bezoeken en daarna terug naar huis, zo kort mogelijk.', juist: 1, opties: [['De stad waar je bent', 'Dan weet je niet of je klaar bent.'], ['De stad en welke steden je al bezocht', 'Zonder die lijst weet je niet of je naar huis mag.'], ['De stad en hoeveel steden je al bezocht', 'Dan weet je niet welke je nog moet bezoeken.']] },
      { v: 'Een elektrische auto rijdt naar Boekarest. Onderweg kan de batterij leeg raken.', juist: 2, opties: [['De stad waar je bent', 'Met een bijna lege batterij haal je sommige wegen niet. De stad alleen zegt dus niet welke acties kunnen.'], ['De stad en de kleur van de auto', 'De kleur verandert niets aan wat je kan doen.'], ['De stad en hoe vol de batterij is', 'Samen bepalen ze welke wegen je nog haalt.']] },
    ]);
    tekst(root, `<h2>Voorbeeld: de 8-puzzel</h2>
      <p>Acht tegels en één leeg vakje op een bord van 3 bij 3. Los er eerst zelf één op, en denk na: wat zijn hier de vijf ingrediënten?</p>`);
    const stop = puzzel(root);
    add(root, `<section class="vak"><h2>De 8-puzzel als zoekprobleem</h2>${tabel(null, [['<b>Toestanden</b>', 'De plaats van de acht tegels en het lege vakje'], ['<b>Initial state</b>', 'Het bord waarmee je start'], ['<b>Acties</b>', 'Het lege vakje schuift naar links, rechts, boven of onder'], ['<b>Goal test</b>', 'Is het bord gelijk aan het doel?'], ['<b>Kosten</b>', 'Elke zet kost 1']])}</section>`);
    tekst(root, `<p><b>Kies je acties slim.</b> Je zou elke tegel apart kunnen laten bewegen. Dat zijn 8 · 4 = 32 acties, en de meeste kunnen niet. Laat je het lege vakje schuiven, dan zijn het er maar 4.</p>
      <p>Vanuit één startbord kan je 9!/2 = 181 440 borden bereiken. Bij 15 tegels op een bord van 4 bij 4 zijn dat er al meer dan 10 biljoen. Daarom maakt het uit welk algoritme je kiest.</p>`);
    check(root, 'Je zoekt een route met zo weinig mogelijk overstappen. Wat verandert er tegenover de kortste route in mijl?', [
      ['De toestanden', 'De plaatsen blijven dezelfde.'],
      ['De goal test', 'Je wil nog altijd op dezelfde plaats aankomen.'],
      ['De kosten', 'Een actie kost dan 1 per overstap in plaats van het aantal mijl.'],
    ], 2);
    return stop;
  },
});

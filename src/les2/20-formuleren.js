/* Les 2 · deel 2: een zoekprobleem formuleren */
deel(2, 2, 'formuleren', 'Een zoekprobleem formuleren', {
  lead: 'Voor je kan zoeken, schrijf je het probleem op in een vaste vorm. Daarna werkt elk zoekalgoritme op elk probleem.',
  bron: 'Russell &amp; Norvig §3.1–3.2 · Slides 02',
  bouw(root) {
    tekst(root, '<h2>Vijf ingrediënten</h2><p>Elk zoekprobleem bestaat uit deze vijf. Rechts staat wat ze zijn voor onze rit.</p>');
    add(root, `<section class="vak">${tabel(['Ingrediënt', 'Betekenis', 'Rit naar Boekarest'], [
      ['<b>Toestanden</b>', 'Alle situaties die kunnen voorkomen', 'De steden'],
      ['<b>Acties</b>', 'Wat je in een toestand kan doen, en welke toestand daarop volgt', 'Naar een buurstad rijden'],
      ['<b>Begintoestand</b>', 'Waar je start', 'Arad'],
      ['<b>Doeltest</b>', 'Is deze toestand een doel? Er mogen meerdere doelen zijn.', 'Is het Boekarest?'],
      ['<b>Kosten</b> (optioneel)', 'Wat elke actie kost', 'De afstand in mijl']])}</section>`);
    tekst(root, `<p>Het boek noemt “welke toestand volgt op deze actie” apart: het <b>transitiemodel</b>.</p>
      <p>Alle toestanden samen vormen de <b>toestandsruimte</b>. Je kan ze tekenen als een graaf: toestanden zijn punten, acties zijn pijlen.</p>
      ${kader('Pad, oplossing, optimaal', '<p>Een <b>pad</b> is een reeks acties. De kost van een pad is de som van de kosten van zijn acties. Een <b>oplossing</b> is een pad van de begintoestand naar een doel. Een <b>optimale</b> oplossing heeft de laagste kost van allemaal.</p>')}
      <h2>Laat weg wat niet telt</h2>
      <p>“In Arad” zegt niets over de radio, het weer of je medereizigers. Dat weglaten heet <b>abstractie</b>. Een goede abstractie is:</p>
      <ul><li><b>geldig</b>: elke oplossing op papier kan je ook echt uitvoeren;</li><li><b>nuttig</b>: elke stap is makkelijker dan het hele probleem.</li></ul>
      <h2>Voorbeeld 1: de stofzuigerwereld</h2>
      <p>Twee vakjes, elk proper of vuil, en de stofzuiger staat in één van beide. Dat geeft 2 · 2 · 2 = 8 toestanden. Met n vakjes zijn het er n · 2<sup>n</sup>: n plaatsen voor de stofzuiger, en 2 mogelijkheden per vakje.</p>
      <p>De acties zijn links, rechts en zuigen. Het doel is dat alles proper is. Elke actie kost 1.</p>
      <h2>Voorbeeld 2: de 8-puzzel</h2>
      <p>Acht tegels en één leeg vakje op een bord van 3 bij 3. Los er eerst zelf één op.</p>`);
    const stop = puzzel(root);
    add(root, `<section class="vak"><h2>De 8-puzzel als zoekprobleem</h2>${tabel(null, [['<b>Toestanden</b>', 'De plaats van de acht tegels en het lege vakje'], ['<b>Acties</b>', 'Het lege vakje schuift naar links, rechts, boven of onder'], ['<b>Begintoestand</b>', 'Het bord waarmee je start'], ['<b>Doeltest</b>', 'Is het bord gelijk aan het doel?'], ['<b>Kosten</b>', 'Elke zet kost 1']])}</section>`);
    tekst(root, `<p>De actie “het lege vakje schuift” is een slimme keuze. Er zijn dan maar vier acties. Laat je elke tegel apart bewegen, dan zijn het er 8 · 4 = 32, en de meeste kunnen niet.</p>
      <p>Er zijn 9! = 362 880 manieren om het bord te vullen. Vanuit één bord bereik je er precies de helft: 181 440. Bij 15 tegels op een bord van 4 bij 4 zijn dat er al meer dan 10 biljoen.</p>
      <h2>Voorbeeld 3: oneindig veel toestanden</h2>
      <p>Donald Knuth vermoedde dat je vanuit 4 elk positief geheel getal kan maken, met enkel faculteit, vierkantswortel en naar beneden afronden. Voor 5:</p>
      <p class="formule">⌊√√√√√(4!)!⌋ = 5</p>
      <p>De toestanden zijn getallen, en daar is geen grens aan. Een klein probleem kan dus een oneindige toestandsruimte hebben.</p>
      <h2>In het echt</h2>
      <p>Routes plannen, een rondreis langs alle klanten, chips ontwerpen, een robotarm sturen, een toestel in elkaar zetten: het zijn allemaal zoekproblemen.</p>`);
    check(root, 'Je zoekt een route met zo weinig mogelijk overstappen. Wat verandert er tegenover de kortste route in mijl?', [
      ['De toestanden', 'De plaatsen blijven dezelfde.'],
      ['De doeltest', 'Je wil nog altijd op dezelfde plaats aankomen.'],
      ['De kosten', 'Een actie kost dan 1 per overstap in plaats van het aantal mijl.'],
    ], 2);
    return stop;
  },
});

/* Les 1 · deel 3: AI vandaag */
deel(1, 3, 'vandaag', 'AI vandaag: kansen en risico’s', {
  lead: 'AI is veel meer dan ChatGPT. Language models zijn één soort AI, en ze steunen op technieken die je in dit vak leert.',
  bron: 'Russell &amp; Norvig §1.4–1.5 · Slides 01 en 02',
  bouw(root) {
    tekst(root, `<h2>Wat kan AI?</h2>
      <p>Routes plannen, talen vertalen, spraak herkennen, spam filteren, medische beelden beoordelen, robots en auto’s besturen. In schaken en go verslaat AI de wereldkampioen.</p>
      <h2>Hoe werkt een language model?</h2>
      <p>Een groot language model (LLM) vult tekst aan, stukje per stukje. Zo’n stukje heet een <b>token</b>: een woord of een deel ervan. Het model schat telkens de kans</p>
      <p class="formule">P(volgende token | vorige tokens)</p>
      <p>Lees het streepje als “gegeven”. Na “De kat zit op de” krijgt “mat” een hoge kans en “wolk” een lage.</p>
      <p>Enkel aanvullen volstaat niet altijd. Een voorbeeld uit de les: een man en een geit moeten met een boot de rivier over. Een ouder language model haalde er een kool bij. Het vulde de bekende puzzel aan in plaats van het probleem op te lossen.</p>
      <p>Wat ontbrak, is <b>zoeken</b>: mogelijke stappen vooruit bekijken en nagaan of ze naar het doel leiden. Dat is het onderwerp van les 2.</p>
      <h2>Wat zijn de risico’s?</h2>`);
    add(root, `<section class="vak">${tabel(['Risico', 'Waarom?'], [
      ['<b>Autonome wapens</b>', 'Ze kiezen zelf een doelwit. Een kleine groep kan er enorm veel inzetten.'],
      ['<b>Toezicht en beïnvloeding</b>', 'AI kan iedereen tegelijk volgen en berichten op maat sturen.'],
      ['<b>Vooroordelen</b>', 'Een model leert ook de vooroordelen in de data, bijvoorbeeld bij leningen.'],
      ['<b>Werk</b>', 'Taken verdwijnen en er komen er bij. Het risico is dat de ongelijkheid groeit.'],
      ['<b>Veiligheid</b>', 'Fouten in auto’s of waterbeheer kosten levens, en de systemen zijn moeilijk te controleren.'],
      ['<b>Cyberaanvallen</b>', 'AI helpt bij de verdediging, maar ook bij phishing en malware.'],
    ])}</section>`);
    tekst(root, `${kader('Te kennen', '<p>Volg het grote AI-nieuws, zoals Nobelprijzen, AI-veiligheid en de AI Act. De les zegt uitdrukkelijk dat je de grote krantenkoppen moet kennen.</p>', 'let')}
      <h2>Wat komt er in dit vak?</h2>
      <ol><li><b>Zoeken</b>, ook in spelen</li><li><b>Automatisch redeneren</b>: constraints en logica</li><li><b>Kansen</b>: Bayesian networks</li><li><b>Plannen en reinforcement learning</b></li><li><b>Machine learning</b>: neural networks en beslissingsbomen</li><li><b>Language models</b> en generative AI</li><li><b>Ethiek en maatschappij</b></li></ol>`);
    check(root, 'Wat berekent een language model in elke stap?', [
      ['De kans op elk mogelijk volgend token', 'Daarna wordt er één gekozen en begint het opnieuw.'],
      ['Het best mogelijke antwoord op de vraag', 'Het model kiest geen volledig antwoord in één keer.'],
      ['Het kortste pad naar het doel', 'Dat doet een zoekalgoritme.'],
    ], 0);
  },
});

/* Les 13 · deel 21: begrip toetsen */
deel(13, 21, 'begrip', 'Begrip toetsen', {
  lead: 'Van tellen naar neural networks: elk language model schat <b>hoe waarschijnlijk</b> een tekst is.',
  bron: 'Les 13 herhaald · Formularium 19',
  bouw(root) {
    add(root, `<section class="vak"><h2>De formules</h2>${tabel(['Begrip', 'Formule'], [['<b>Bigram</b>', 'P(w<sub>j</sub> | w<sub>j−1</sub>) = aantal(w<sub>j−1</sub> w<sub>j</sub>) / aantal(w<sub>j−1</sub>)'], ['<b>Laplace</b>', '(aantal(w<sub>j−1</sub> w<sub>j</sub>) + 1) / (aantal(w<sub>j−1</sub>) + |V|)'], ['<b>Interpolation</b>', 'λ₃ P(trigram) + λ₂ P(bigram) + λ₁ P(unigram)<br>met λ₁ + λ₂ + λ₃ = 1'], ['<b>Perplexity</b>', 'P(X)<sup>−1/N</sup>'], ['<b>Temperature</b>', 'e<sup>x<sub>i</sub>/T</sup> / Σ<sub>j</sub> e<sup>x<sub>j</sub>/T</sup>'], ['<b>Cosine similarity</b>', 'A · B / (‖A‖ ‖B‖)'], ['<b>Analogie</b> *', 'D = C + (B − A)']])}<p style="margin-top:10px">Deze formules staan in deel 19 van het formularium. De formule met * staat er niet in, en moet je dus zelf kennen.</p></section>`);
    const wo = [['Waar'], ['Onwaar']];
    quiz(root, 'Waar of onwaar?', [
      { v: 'Een bigram model kan een zin die nooit in het corpus stond een kans boven 0 geven.', juist: 0, uitleg: 'Elk paar woorden in de zin moet wel in het corpus staan, of je gebruikt smoothing.', opties: wo },
      { v: 'Een model met een hogere perplexity voorspelt de tekst beter.', juist: 1, uitleg: 'Een lagere perplexity is beter.', opties: wo },
      { v: 'Beam search met een grotere k vindt altijd de waarschijnlijkste zin.', juist: 1, uitleg: 'Zolang k niet alle rijen bewaart, is er geen garantie.', opties: wo },
      { v: 'Een LLM voorspelt ook na RLHF nog altijd token per token.', juist: 0, uitleg: 'De gewichten zijn aangepast, maar de werking blijft dezelfde.', opties: wo },
      { v: 'De tussenstappen die een LLM schrijft, zijn altijd juist.', juist: 1, uitleg: 'Ze helpen vaak, maar kunnen fouten bevatten.', opties: wo },
      { v: 'De vector (2, 4) heeft met (1, 2) een cosine similarity van 1.', juist: 0, uitleg: 'Ze wijzen in dezelfde richting.', opties: wo },
    ]);
    quiz(root, 'Reken zelf', [
      { v: 'Corpus: “ik leer graag”, “jij leert graag”, “ik leer nu”, “ik leer graag AI”. Wat is P(“ik leer graag”) met een bigram model, met &lt;bos&gt; en &lt;eos&gt;?', juist: 1, uitleg: '3/4 · 1 · 2/3 · 2/3 = 1/3.', opties: [['1/4', 'Dat is hoe vaak de zin in het corpus staat. Vermenigvuldig de bigrams.'], ['1/3'], ['1/2', 'Vergeet de stap naar &lt;eos&gt; niet.']] },
      { v: 'Een model geeft een tekst van 3 tokens de kansen 1/2, 1/4 en 1/8. Wat is de perplexity?', juist: 2, uitleg: 'P = 1/64, en 64<sup>1/3</sup> = 4.', opties: [['64', 'Neem nog de derdemachtswortel.'], ['14/3', 'Je nam het gewone gemiddelde van 2, 4 en 8. Perplexity is het geometrische gemiddelde.'], ['4']] },
      { v: 'Wat is de cosine similarity van (3, 4) en (4, 3)?', juist: 0, uitleg: '(12 + 12) / (5 · 5) = 24/25 = 0,96.', opties: [['0,96'], ['24', 'Deel nog door de lengtes.'], ['1', 'De richtingen verschillen een beetje.']] },
    ]);
    vragen(root, 'Leg uit in eigen woorden', [
      ['Waarom heb je smoothing nodig?', 'Een n-gram die niet in het corpus staat, krijgt kans 0. Daardoor wordt de kans van de hele tekst 0 en de perplexity oneindig. Smoothing geeft ook ongeziene n-grams een kleine kans.'],
      ['Waarom vergelijk je teksten met perplexity en niet met hun kans?', 'De kans van een tekst daalt met elk woord dat erbij komt. Perplexity neemt een gemiddelde per woord, zodat je teksten van verschillende lengte kan vergelijken.'],
      ['Wat kan self-attention dat een n-gram model niet kan?', 'Het kan verbanden leggen met woorden die ver weg staan, en leert zelf welke woorden belangrijk zijn. Een n-gram model kijkt enkel naar een vast aantal vorige woorden, en heeft precies die rij nodig in het corpus.'],
      ['Wat is het verschil tussen greedy search en beam search?', 'Greedy search kiest telkens het waarschijnlijkste token. Beam search houdt de k beste rijen over, en kan daardoor een zin vinden die minder goed begint maar in totaal een hogere kans heeft.'],
      ['Waarom combineer je een LLM met een symbolische methode?', 'Een LLM begrijpt gewone taal en stelt snel oplossingen voor, maar geeft geen garantie dat ze kloppen. Een zoekalgoritme of solver kan controleren of elke stap mag, en gericht zoeken naar een betere oplossing.'],
      ['Wat is het verschil tussen CBOW en Skip-gram?', 'CBOW voorspelt een woord uit zijn context. Skip-gram voorspelt de context uit een woord. Bij beide zijn de rijen van de gewichten W de embeddings.'],
    ]);
    add(root, '<section class="vak"><h2>Verder oefenen</h2><p>Oefenzitting 11 gaat over deze les: <a href="#oz11-bigrammen">bigrams</a>, <a href="#oz11-schaars">hoeveel tekst</a>, <a href="#oz11-genereren">genereren</a>, <a href="#oz11-embeddings">embeddings</a>, <a href="#oz11-prompts">prompts</a> en <a href="#oz11-notebooks">notebooks</a>. Bij deze les en oefenzitting is er geen modeloplossing.</p></section>');
  },
});

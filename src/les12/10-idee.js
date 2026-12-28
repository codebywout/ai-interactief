/* Les 12 · deel 1 en 2: representation learning en geschiedenis */
deel(12, 1, 'features', 'Zelf features leren', {
  lead: 'Een neural network zoekt zelf uit <b>welke eigenschappen</b> van de data belangrijk zijn.',
  bron: 'Russell &amp; Norvig H21 (inleiding) · Slides 12',
  bouw(root) {
    tekst(root, `<h2>Wie kiest de attributes?</h2>
      <p>In les 11 kreeg het leeralgoritme een tabel met attributes, zoals het weer en de afstand. Een mens had die attributes gekozen. Attributes heten hier ook <b>features</b>.</p>
      <p>Neem nu een foto van een handgeschreven cijfer. Voor de computer is dat een lange rij getallen: de helderheid van elke pixel. Eén pixel zegt bijna niets over het cijfer. Je zou zelf features kunnen bedenken, zoals het aantal gesloten lussen. Een 8 heeft er twee, een 0 heeft er één. Dat heet <b>feature engineering</b>. Het vraagt veel werk, en voor foto’s of geluid weet je vaak niet welke features goed zijn.</p>
      ${kader('Representation learning', '<p>Het programma krijgt de <b>ruwe data</b> en leert zelf welke features nuttig zijn. Het leert de features en de classifier samen. Dat heet ook <b>end-to-end learning</b>.</p>')}
      <h2>Laag per laag</h2>
      <p>Een neural network bestaat uit <b>lagen</b>. Elke laag krijgt de getallen van de vorige laag en maakt er nieuwe getallen van. Zo ontstaan stap voor stap ingewikkelder features. Bij een netwerk dat dieren herkent, ziet dat er ongeveer zo uit:</p>`);
    add(root, `<section class="vak">${tabel(['Laag', 'Waarop reageert ze?'], [['Input', 'de helderheid van één pixel'], ['Eerste lagen', 'een rand: een overgang van licht naar donker'], ['Middelste lagen', 'een hoek of een boog, gemaakt van enkele randen'], ['Laatste lagen', 'een oog of een oor, gemaakt van bogen'], ['Output', 'kat, hond of vogel']])}</section>`);
    tekst(root, `<p>Niemand programmeert deze tabel. Het netwerk leert ze uit voorbeelden. In een echt netwerk zijn de features vaak minder netjes, en kan je ze moeilijk uitleggen.</p>
      ${kader('Shallow en deep', '<p>De lagen tussen de input en de output heten <b>hidden layers</b>. Een netwerk met één hidden layer is <b>shallow</b> (ondiep). <b>Deep learning</b> gebruikt meerdere hidden layers na elkaar.</p>')}
      <p>Deze les gaat over het basismodel: de <b>multilayer perceptron</b>. Eerst zie je hoe het rekent, en daarna hoe het leert.</p>`);
    check(root, 'Je herkent fruit met een decision tree. Je meet zelf de kleur en de lengte van elk stuk. Is dat representation learning?', [['Ja, want de boom leert uit voorbeelden', 'De boom leert wel, maar de features heb jij gekozen.'], ['Nee', 'Jij koos de features. Dat is feature engineering.']], 1);
  },
});

deel(12, 2, 'geschiedenis', 'Van neuron naar deep learning', {
  lead: 'Het idee komt uit de biologie, maar een neural network is <b>geen</b> model van je hersenen.',
  bron: 'Russell &amp; Norvig §1.2 en H21 · Slides 12',
  bouw(root) {
    tekst(root, `<h2>Een cel in je hersenen</h2>
      <p>Een neuron krijgt signalen van andere neuronen. Is het totale signaal sterk genoeg, dan geeft het zelf een signaal door. De plaats waar twee neuronen elkaar raken, heet een synapse. Sommige synapsen geven het signaal sterker door dan andere. Als je iets leert, verandert die sterkte.</p>`);
    add(root, `<section class="vak">${tabel(['In een neuron', 'In een neural network'], [['<b>Dendrites</b> brengen signalen binnen', 'inputs'], ['De <b>synapse</b> bepaalt hoe sterk een signaal telt', 'gewicht'], ['Het neuron <b>vuurt</b> boven een drempel', 'activation function'], ['De <b>axon</b> geeft het signaal door', 'output'], ['Leren verandert de synapsen', 'leren verandert de gewichten']])}</section>`);
    tekst(root, `<p>De vergelijking stopt daar. Een neural network is een wiskundige functie. Het werkt niet zoals een brein.</p>
      <h2>Pieken en dalen</h2>`);
    add(root, `<section class="vak">${tabel(['Jaar', 'Wat gebeurde er?'], [['1943', 'McCulloch en Pitts beschrijven een kunstmatig neuron.'], ['1958', 'Rosenblatt maakt de <b>perceptron</b>: één laag die uit voorbeelden leert.'], ['1969', 'Minsky en Papert tonen wat een perceptron niet kan. De interesse zakt weg.'], ['1970–74', 'Linnainmaa en Werbos beschrijven hoe je gradients efficiënt berekent.'], ['1986', 'Rumelhart, Hinton en Williams maken <b>backpropagation</b> bekend.'], ['1989', 'LeCun gebruikt convolutional networks voor beelden.'], ['1990–2010', 'Andere methodes werken vaak beter.'], ['2012', '<b>AlexNet</b> wint met ruime voorsprong de ImageNet-wedstrijd voor beeldherkenning. Deep learning breekt door.'], ['2017', 'De <b>transformer</b> verschijnt, de basis van de huidige taalmodellen.'], ['2022', 'ChatGPT']])}</section>`);
    tekst(root, `<h2>Waarom brak het pas in 2012 door?</h2>
      <p>Het basisidee was toen al decennia oud. Vier dingen veranderden:</p>
      <ul><li><b>Data.</b> Op het web staat enorm veel tekst en beeld. Vaak heb je geen labels nodig. Verberg een woord en laat het netwerk dat woord voorspellen. Het juiste antwoord staat al in de tekst. Dat heet <b>self-supervised</b> leren.</li>
      <li><b>Rekenkracht.</b> Grafische chips (GPU’s) doen heel veel vermenigvuldigingen tegelijk.</li>
      <li><b>Methodes.</b> Er kwamen betere activation functions, betere manieren om te trainen en nieuwe soorten netwerken.</li>
      <li><b>Schaal.</b> Een groter model met meer data en rekenkracht wordt op een voorspelbare manier beter. Dat verband heet een <b>scaling law</b>.</li></ul>`);
    check(root, 'Een taalmodel leert het volgende woord voorspellen uit gewone webteksten. Waarom heb je geen mens nodig om labels te geven?', [['Het model leert zonder juiste antwoorden', 'Er is wel een juist antwoord nodig om de fout te meten.'], ['Het volgende woord staat al in de tekst', 'De data levert zelf het juiste antwoord.'], ['Het web bevat al labels']], 1);
  },
});

/* Les 1 · deel 1: wat is AI? */
deel(1, 1, 'ai', 'Wat is AI?', {
  lead: 'Artificiële intelligentie (AI) wil intelligente machines niet alleen begrijpen, maar ook bouwen. Alleen: wat is “intelligent”? Er zijn vier antwoorden, en dit vak kiest er één.',
  bron: 'Russell &amp; Norvig §1.1 · Slides 01',
  bouw(root) {
    tekst(root, `<h2>Twee vragen, vier benaderingen</h2>
      <p>Je kan AI indelen met twee vragen:</p>
      <ul><li>Kijk je naar het <b>denken</b> van de machine, of naar haar <b>gedrag</b>?</li><li>Vergelijk je haar met een <b>mens</b>, of met wat <b>rationeel</b> is? Rationeel betekent hier: het juiste doen, gegeven wat je weet.</li></ul>
      <p>Mensen maken fouten. Een machine die mensen nabootst, is dus niet hetzelfde als een machine die het juiste doet.</p>
      <h2>Handelen als een mens</h2>
      <p>Alan Turing stelde in 1950 een test voor. Een ondervrager stelt schriftelijke vragen. Kan hij aan de antwoorden niet zien of ze van een mens of een computer komen, dan slaagt de computer voor de <b>Turingtest</b>.</p>
      <p>Daarvoor moet de computer vier dingen kunnen:</p>
      <ul><li>taal verwerken, om te communiceren;</li><li>kennis voorstellen, om te onthouden wat hij weet;</li><li>automatisch redeneren, om vragen te beantwoorden;</li><li>leren, om zich aan te passen en patronen te vinden.</li></ul>
      <p>De <b>totale Turingtest</b> vraagt ook contact met de echte wereld. Dan komen er twee bij: zien en horen (computervisie en spraakherkenning), en bewegen (robotica).</p>
      <p>Toch proberen onderzoekers zelden om de test te halen. De vergelijking met vliegen legt uit waarom: het lukte pas toen ingenieurs stopten met vogels na te doen en de aerodynamica bestudeerden.</p>
      <h2>Denken als een mens</h2>
      <p>Hier moet het programma ook op dezelfde <b>manier</b> tot zijn antwoord komen. Je moet dan eerst weten hoe mensen denken. Dat kan door op je eigen gedachten te letten, met psychologische experimenten of met hersenscans.</p>
      <p>Dit is het terrein van de <b>cognitieve wetenschap</b>. Dit vak gaat er niet verder op in.</p>
      <h2>Rationeel denken</h2>
      <p>Aristoteles zocht al regels voor juist redeneren. Zijn bekendste soort voorbeeld: Socrates is een mens, en alle mensen zijn sterfelijk. Dus is Socrates sterfelijk. Uit ware uitgangspunten volgt altijd een ware conclusie. Zo ontstond de <b>logica</b>.</p>
      <p>Logica vraagt zekere kennis, en die heb je zelden. <b>Kansrekening</b> vult dat gat: daarmee redeneer je juist met onzekere informatie.</p>
      <p>Juist denken alleen volstaat niet. Je moet er ook iets mee <b>doen</b>.</p>
      <h2>Rationeel handelen</h2>
      ${kader('Rationele agent', '<p>Een agent is iets dat handelt. Een rationele agent handelt zo dat hij de beste uitkomst bereikt, of bij onzekerheid de beste <b>verwachte</b> uitkomst.</p>')}
      <p>Juist redeneren helpt daarbij, maar is niet altijd nodig. Je hand van een hete kachel trekken is rationeel, en je denkt er niet over na.</p>
      <p>Dit is de benadering van dit vak. Ze heeft twee voordelen:</p>
      <ul><li>Ze is <b>algemener</b> dan rationeel denken: redeneren is maar één manier om goed te handelen.</li><li>Ze is <b>meetbaar</b>: wat rationeel is, kan je wiskundig vastleggen. Dat lukt niet met “zoals een mens”.</li></ul>
      <p>Altijd exact de beste actie kiezen kost vaak te veel rekentijd. In de praktijk zoek je dan een goede actie binnen de beschikbare tijd. Dat heet <b>beperkte rationaliteit</b>.</p>`);
    plaatsSpel(root, 'Leg elk voorbeeld in een vak', [
      ['dm', 'Denken als een mens'], ['dr', 'Rationeel denken'], ['hm', 'Handelen als een mens'], ['hr', 'Rationeel handelen'],
    ], [
      { t: 'Een chatbot die je niet van een mens kan onderscheiden', v: 'hm', u: 'Enkel het gedrag telt, met de mens als maatstaf.' },
      { t: 'Een model dat dezelfde denkfouten maakt als proefpersonen', v: 'dm', u: 'De weg naar het antwoord moet op die van een mens lijken.' },
      { t: 'Een programma dat wiskundige stellingen bewijst met logica', v: 'dr', u: 'Het gaat om juiste conclusies.' },
      { t: 'Een auto die de actie met het beste verwachte resultaat kiest', v: 'hr', u: 'Dat is een rationele agent.' },
    ]);
    tekst(root, `<h2>Krijgt de machine het juiste doel?</h2>
      <p>Een rationele agent doet het juiste voor het doel dat <b>jij</b> hem geeft. Bij schaken is dat doel duidelijk: winnen. In de echte wereld is het moeilijker.</p>
      <p>Neem een zelfrijdende auto met als enige doel “veilig”. Die blijft best in de garage. Je wil dus een afweging tussen veilig, snel en comfortabel, en die is lastig op te schrijven.</p>
      ${kader('Value alignment', '<p>Het probleem om het doel van de machine te laten overeenkomen met wat mensen echt willen. Hoe slimmer de machine, hoe erger de gevolgen van een fout doel.</p>')}
      <p>Een mogelijke oplossing: laat de machine weten dat ze ons doel niet volledig kent. Dan heeft ze een reden om voorzichtig te zijn, toestemming te vragen en van ons te leren.</p>`);
    check(root, 'Waarom is de Turingtest geen test voor rationeel handelen?', [
      ['Omdat de computer niet kan bewegen', 'Dat is juist voor de gewone test, maar het is niet de reden.'],
      ['Omdat de maatstaf een mens is, en mensen niet altijd het juiste doen', 'Een computer die elke som foutloos oplost, valt net door de mand.'],
      ['Omdat de test enkel naar het denken kijkt', 'Omgekeerd: de test kijkt enkel naar het gedrag.'],
    ], 1);
  },
});

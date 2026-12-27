/* Les 1 · deel 6: de taakomgeving (PEAS en eigenschappen) */
(() => {
  /* P = prestatiemaat, E = omgeving, A = actuatoren, S = sensoren (tabel uit de les) */
  const AGENTS = {
    dokter: ['Medische diagnose', { P: 'Gezonde patiënt, lage kosten', E: 'Patiënt, ziekenhuis, personeel', A: 'Vragen, testen en behandelingen tonen', S: 'Ingetypte of ingesproken symptomen' }],
    robot: ['Grijprobot', { P: 'Percentage onderdelen in de juiste bak', E: 'Lopende band met onderdelen, bakken', A: 'Arm en hand', S: 'Camera, druk- en hoeksensoren' }],
    fabriek: ['Raffinaderij', { P: 'Zuiverheid, opbrengst, veiligheid', E: 'Installatie, grondstoffen, operatoren', A: 'Kleppen, pompen, verwarming', S: 'Temperatuur-, druk- en debietmeters' }],
    leraar: ['Leraar Engels', { P: 'Score van de student op een test', E: 'Studenten, testbureau', A: 'Oefeningen, feedback en spraak', S: 'Toetsenbord en microfoon' }],
    llm: ['LLM-agent', { P: 'Taak gelukt, juist, veilig, goedkoop', E: 'Gebruikers, documenten, web, API’s', A: 'Antwoorden, tools oproepen, code uitvoeren', S: 'Prompts, gesprek, resultaten van tools' }],
  };
  /* Per vraag: de opties. Per omgeving: [juiste optie, waarom], in dezelfde volgorde. */
  const VRAGEN = [
    ['Zien de sensoren alles wat telt?', 'Volledig observeerbaar', 'Gedeeltelijk observeerbaar'],
    ['Ligt de volgende toestand vast door de toestand en de actie?', 'Deterministisch', 'Stochastisch'],
    ['Heeft een actie gevolgen voor later?', 'Episodisch: nee', 'Sequentieel: ja'],
    ['Verandert de omgeving terwijl de agent nadenkt?', 'Statisch', 'Semidynamisch', 'Dynamisch'],
    ['Zijn toestanden, tijd en acties telbaar?', 'Discreet', 'Continu'],
    ['Zijn er nog andere agents?', 'Eén agent', 'Meerdere agents'],
  ];
  const OMGEVING = {
    schaak: ['Schaken met klok', [[0, 'Je ziet het hele bord.'], [0, 'Enkel de tegenstander kiest vrij. Zo’n omgeving heet ook strategisch.'], [1, 'Een zet bepaalt de rest van de partij.'], [1, 'Het bord blijft gelijk, maar je klok loopt.'], [0, 'Er is een eindig aantal zetten per beurt.'], [1, 'Je tegenstander is ook een agent, een concurrent.']]],
    poker: ['Poker', [[1, 'Je ziet de kaarten van de anderen niet.'], [1, 'De kaarten worden willekeurig gedeeld.'], [1, 'Wat je nu inzet, telt later mee.'], [0, 'Er gebeurt niets terwijl jij nadenkt.'], [0, 'Kaarten en inzetten zijn telbaar.'], [1, 'Je speelt tegen anderen.']]],
    woord: ['Kruiswoordraadsel', [[0, 'Je ziet het hele rooster en alle omschrijvingen.'], [0, 'Een letter invullen heeft altijd hetzelfde effect.'], [1, 'Een ingevuld woord beperkt de kruisende woorden.'], [0, 'Het rooster verandert niet vanzelf.'], [0, 'Vakjes en letters zijn telbaar.'], [0, 'Je speelt alleen.']]],
    taxi: ['Zelfrijdende taxi', [[1, 'Je ziet niet wat er achter de hoek gebeurt.'], [1, 'Het verkeer is nooit helemaal te voorspellen.'], [1, 'Een verkeerde afslag heeft gevolgen voor de hele rit.'], [2, 'Het verkeer rijdt door terwijl je nadenkt.'], [1, 'Snelheid en positie zijn reële getallen.'], [1, 'De andere bestuurders beslissen ook.']]],
  };

  deel(1, 6, 'omgeving', 'De taakomgeving', {
    lead: 'Voor je een agent bouwt, beschrijf je zijn probleem. De eigenschappen van de omgeving bepalen daarna welke techniek je kan gebruiken.',
    bron: 'Russell &amp; Norvig §2.3 · Slides 01',
    bouw(root) {
      tekst(root, `<h2>PEAS: beschrijf het probleem</h2>
        <p>Een taakomgeving beschrijf je met vier onderdelen. De Engelse beginletters vormen <b>PEAS</b>. Voor een zelfrijdende taxi:</p>`);
      add(root, `<section class="vak">${tabel(['Onderdeel', 'Taxi'], [
        ['<b>P</b>erformance measure (prestatiemaat)', 'Veilig, snel, wettelijk, comfortabel, winstgevend'],
        ['<b>E</b>nvironment (omgeving)', 'Wegen, verkeer, voetgangers, klanten, het weer'],
        ['<b>A</b>ctuators (actuatoren)', 'Stuur, gaspedaal, rem, richtingaanwijzer, claxon, scherm'],
        ['<b>S</b>ensors (sensoren)', 'Camera’s, radar, snelheidsmeter, gps, microfoon']])}</section>`);
      tekst(root, '<p>De doelen spreken elkaar soms tegen, zoals snel en veilig. De prestatiemaat moet dan een afweging maken.</p>');
      const kop = demo(root, 'Maak zelf een PEAS-beschrijving', '<p>Kies een agent:</p>'), w = wissel(add(root, '<div class="blad"></div>'));
      keuze(kop, 'Agent', Object.entries(AGENTS).map(([k, a]) => [k, a[0]]), 'dokter', k => w.zet(v => {
        const [naam, x] = AGENTS[k];
        plaatsSpel(v, naam, [['P', 'Prestatiemaat', 'Hoe meet je succes?'], ['E', 'Omgeving', 'Waar werkt hij in?'], ['A', 'Actuatoren', 'Waarmee handelt hij?'], ['S', 'Sensoren', 'Waarmee neemt hij waar?']],
          [...{ dokter: 'ASPE', robot: 'EPSA', fabriek: 'SEAP', leraar: 'PASE', llm: 'SAEP' }[k]].map(l => ({ t: x[l], v: l })));
      }));
      tekst(root, `<h2>Zeven eigenschappen</h2>
        <h3>1. Volledig of gedeeltelijk observeerbaar</h3>
        <p>Volledig observeerbaar: de sensoren tonen alles wat telt voor de keuze. Een schaakcomputer ziet het hele bord. Een pokerspeler ziet de kaarten van de anderen niet, dus dat is gedeeltelijk observeerbaar. De agent moet dan zelf bijhouden wat hij niet ziet.</p>
        <h3>2. Eén of meerdere agents</h3>
        <p>Iets anders is ook een agent als zijn gedrag het best te begrijpen is als het maximaliseren van een eigen maat, die van jouw gedrag afhangt. Schaken is <b>competitief</b>: jouw winst is zijn verlies. Verkeer is deels <b>coöperatief</b>: niemand wil een botsing.</p>
        <h3>3. Deterministisch of niet</h3>
        <p>Deterministisch: de volgende toestand ligt vast door de huidige toestand en de actie. Anders is de omgeving <b>niet-deterministisch</b>. Werk je met kansen, zoals “25 % kans op regen”, dan heet ze <b>stochastisch</b>.</p>
        <h3>4. Episodisch of sequentieel</h3>
        <p>Episodisch: elke beslissing staat los van de vorige. Zo keurt een robot aan een lopende band elk stuk apart. Sequentieel: een keuze nu heeft gevolgen voor later, zoals bij schaken. Dan moet je vooruitdenken.</p>
        <h3>5. Statisch of dynamisch</h3>
        <p>Dynamisch: de wereld verandert terwijl de agent nadenkt, zoals in het verkeer. <b>Semidynamisch</b>: de wereld blijft gelijk, maar je score niet. Dat is schaken met een klok.</p>
        <h3>6. Discreet of continu</h3>
        <p>Schaken heeft een eindig aantal toestanden en zetten: discreet. Snelheid en stuurhoek van een auto veranderen vloeiend: continu.</p>
        <h3>7. Bekend of onbekend</h3>
        <p>Dit gaat over wat de agent weet: kent hij de regels van zijn wereld? Dat is iets anders dan observeerbaar. Bij patience ken je de regels, maar zie je niet alle kaarten. Bij een nieuw computerspel zie je alles, maar weet je niet wat de knoppen doen.</p>
        ${kader('Moeilijkste geval', '<p>Gedeeltelijk observeerbaar, meerdere agents, niet-deterministisch, sequentieel, dynamisch, continu en onbekend. Een taxi besturen is dat bijna allemaal; enkel de regels zijn grotendeels bekend.</p>')}`);
      const kop2 = demo(root, 'Welke eigenschappen heeft deze omgeving?'), w2 = wissel(add(root, '<div class="blad"></div>'));
      keuze(kop2, 'Omgeving', Object.entries(OMGEVING).map(([k, o]) => [k, o[0]]), 'schaak', k => w2.zet(v => {
        const [naam, a] = OMGEVING[k];
        quiz(v, naam, VRAGEN.map(([q, ...o], i) => ({ v: q, opties: o.map((t, j) => [t, j === a[i][0] ? a[i][1] : `Tip: ${a[i][1].charAt(0).toLowerCase()}${a[i][1].slice(1)}`]), juist: a[i][0] })));
      }));
      tekst(root, '<p>De grens is niet altijd scherp. Een diagnose stellen uit een lijst symptomen is episodisch. Plan je ook testen en volg je de behandeling op, dan is het sequentieel.</p>');
      return [w.stop, w2.stop];
    },
  });
})();

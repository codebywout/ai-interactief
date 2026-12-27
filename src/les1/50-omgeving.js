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
    ['Zien de sensors alles wat telt?', 'Fully observable', 'Partially observable'],
    ['Ligt de volgende toestand vast door de toestand en de actie?', 'Deterministic', 'Stochastic'],
    ['Heeft een actie gevolgen voor later?', 'Episodic: nee', 'Sequential: ja'],
    ['Verandert de omgeving terwijl de agent nadenkt?', 'Static', 'Semidynamic', 'Dynamic'],
    ['Zijn toestanden, tijd en acties telbaar?', 'Discrete', 'Continuous'],
    ['Zijn er nog andere agents?', 'Single-agent', 'Multiagent'],
  ];
  const OMGEVING = {
    schaak: ['Schaken met klok', [[0, 'Je ziet het hele bord.'], [0, 'Enkel de tegenstander kiest vrij. Zo’n omgeving heet ook strategic.'], [1, 'Een zet bepaalt de rest van de partij.'], [1, 'Het bord blijft gelijk, maar je klok loopt.'], [0, 'Er is een eindig aantal zetten per beurt.'], [1, 'Je tegenstander is ook een agent, een concurrent.']]],
    poker: ['Poker', [[1, 'Je ziet de kaarten van de anderen niet.'], [1, 'De kaarten worden willekeurig gedeeld.'], [1, 'Wat je nu inzet, telt later mee.'], [0, 'Er gebeurt niets terwijl jij nadenkt.'], [0, 'Kaarten en inzetten zijn telbaar.'], [1, 'Je speelt tegen anderen.']]],
    woord: ['Kruiswoordraadsel', [[0, 'Je ziet het hele rooster en alle omschrijvingen.'], [0, 'Een letter invullen heeft altijd hetzelfde effect.'], [1, 'Een ingevuld woord beperkt de kruisende woorden.'], [0, 'Het rooster verandert niet vanzelf.'], [0, 'Vakjes en letters zijn telbaar.'], [0, 'Je speelt alleen.']]],
    taxi: ['Zelfrijdende taxi', [[1, 'Je ziet niet wat er achter de hoek gebeurt.'], [1, 'Het verkeer is nooit helemaal te voorspellen.'], [1, 'Een verkeerde afslag heeft gevolgen voor de hele rit.'], [2, 'Het verkeer rijdt door terwijl je nadenkt.'], [1, 'Snelheid en positie zijn reële getallen.'], [1, 'De andere bestuurders beslissen ook.']]],
  };

  deel(1, 6, 'omgeving', 'De task environment', {
    lead: 'Voor je een agent bouwt, beschrijf je zijn probleem. De eigenschappen van de omgeving bepalen daarna welke techniek je kan gebruiken.',
    bron: 'Russell &amp; Norvig §2.3 · Slides 01',
    bouw(root) {
      tekst(root, `<h2>PEAS: beschrijf het probleem</h2>
        <p>Een task environment beschrijf je met vier onderdelen. De Engelse beginletters vormen <b>PEAS</b>. Voor een zelfrijdende taxi:</p>`);
      add(root, `<section class="vak">${tabel(['Onderdeel', 'Taxi'], [
        ['<b>P</b>erformance measure: hoe meet je succes?', 'Veilig, snel, wettelijk, comfortabel, winstgevend'],
        ['<b>E</b>nvironment: waar werkt hij in?', 'Wegen, verkeer, voetgangers, klanten, het weer'],
        ['<b>A</b>ctuators: waarmee handelt hij?', 'Stuur, gaspedaal, rem, richtingaanwijzer, claxon, scherm'],
        ['<b>S</b>ensors: waarmee neemt hij waar?', 'Camera’s, radar, snelheidsmeter, gps, microfoon']])}</section>`);
      tekst(root, '<p>De doelen spreken elkaar soms tegen, zoals snel en veilig. De performance measure moet dan een afweging maken.</p>');
      const kop = demo(root, 'Maak zelf een PEAS-beschrijving', '<p>Kies een agent:</p>'), w = wissel(add(root, '<div class="blad"></div>'));
      keuze(kop, 'Agent', Object.entries(AGENTS).map(([k, a]) => [k, a[0]]), 'dokter', k => w.zet(v => {
        const [naam, x] = AGENTS[k];
        plaatsSpel(v, naam, [['P', 'Performance measure', 'Hoe meet je succes?'], ['E', 'Omgeving', 'Waar werkt hij in?'], ['A', 'Actuators', 'Waarmee handelt hij?'], ['S', 'Sensors', 'Waarmee neemt hij waar?']],
          [...{ dokter: 'ASPE', robot: 'EPSA', fabriek: 'SEAP', leraar: 'PASE', llm: 'SAEP' }[k]].map(l => ({ t: x[l], v: l })));
      }));
      tekst(root, `<h2>Zeven eigenschappen</h2>
        <h3>1. Fully of partially observable</h3>
        <p>Fully observable: de sensors tonen alles wat telt voor de keuze. Een schaakcomputer ziet het hele bord. Een pokerspeler ziet de kaarten van de anderen niet, dus dat is partially observable. De agent moet dan zelf bijhouden wat hij niet ziet.</p>
        <h3>2. Single-agent of multiagent</h3>
        <p>Wanneer telt iets anders als agent? Als het zelf iets wil bereiken, en jouw keuzes daar invloed op hebben. Een tegenspeler of een andere bestuurder dus wel, een muur niet. Schaken is <b>competitive</b>: jouw winst is zijn verlies. Verkeer is deels <b>cooperative</b>: niemand wil een botsing.</p>
        <h3>3. Deterministic of niet</h3>
        <p>Deterministic: de volgende toestand ligt vast door de huidige toestand en de actie. Anders is de omgeving <b>nondeterministic</b>. Werk je met kansen, zoals “25 % kans op regen”, dan heet ze <b>stochastic</b>.</p>
        <h3>4. Episodic of sequential</h3>
        <p>Episodic: elke beslissing staat los van de vorige. Zo keurt een robot aan een lopende band elk stuk apart. Sequential: een keuze nu heeft gevolgen voor later, zoals bij schaken. Dan moet je vooruitdenken.</p>
        <h3>5. Static of dynamic</h3>
        <p>Dynamic: de wereld verandert terwijl de agent nadenkt, zoals in het verkeer. <b>Semidynamic</b>: de wereld blijft gelijk, maar je score niet. Dat is schaken met een klok.</p>
        <h3>6. Discrete of continuous</h3>
        <p>Schaken heeft een eindig aantal toestanden en zetten: discrete. Snelheid en stuurhoek van een auto veranderen vloeiend: continuous.</p>
        <h3>7. Known of unknown</h3>
        <p>Dit gaat over wat de agent weet: kent hij de regels van zijn wereld? Dat is iets anders dan observable. Bij patience ken je de regels, maar zie je niet alle kaarten. Bij een nieuw computerspel zie je alles, maar weet je niet wat de knoppen doen.</p>
        ${kader('Moeilijkste geval', '<p>Partially observable, multiagent, nondeterministic, sequential, dynamic, continuous en unknown. Een taxi besturen is dat bijna allemaal; enkel de regels zijn grotendeels bekend.</p>')}`);
      const kop2 = demo(root, 'Welke eigenschappen heeft deze omgeving?'), w2 = wissel(add(root, '<div class="blad"></div>'));
      keuze(kop2, 'Omgeving', Object.entries(OMGEVING).map(([k, o]) => [k, o[0]]), 'schaak', k => w2.zet(v => {
        const [naam, a] = OMGEVING[k];
        quiz(v, naam, VRAGEN.map(([q, ...o], i) => ({ v: q, opties: o.map((t, j) => [t, j === a[i][0] ? a[i][1] : `Tip: ${a[i][1].charAt(0).toLowerCase()}${a[i][1].slice(1)}`]), juist: a[i][0] })));
      }));
      tekst(root, '<p>De grens is niet altijd scherp. Een diagnose stellen uit een lijst symptomen is episodic. Plan je ook testen en volg je de behandeling op, dan is het sequential.</p>');
      return [w.stop, w2.stop];
    },
  });
})();

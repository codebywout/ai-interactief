/* Les 1 · Agents: PEAS en soorten omgevingen. */
(() => {
  /* P = prestatiemaat, E = omgeving, A = actuatoren, S = sensoren (tabel uit de les) */
  const AGENTS = {
    dokter: ['Medische diagnose', { P: 'Gezonde patiënt, lage kosten', E: 'Patiënt, ziekenhuis, personeel', A: 'Vragen, testen en behandelingen tonen', S: 'Ingetypte of ingesproken symptomen' }],
    robot: ['Grijprobot', { P: 'Percentage onderdelen in de juiste bak', E: 'Lopende band met onderdelen, bakken', A: 'Arm en hand', S: 'Camera, druk- en hoeksensoren' }],
    fabriek: ['Raffinaderij', { P: 'Zuiverheid, opbrengst, veiligheid', E: 'Installatie, grondstoffen, operatoren', A: 'Kleppen, pompen, verwarming', S: 'Temperatuur-, druk- en debietmeters' }],
    leraar: ['Leraar Engels', { P: 'Score van de student op een test', E: 'Studenten, testbureau', A: 'Oefeningen, feedback en spraak', S: 'Toetsenbord en microfoon' }],
    llm: ['LLM-agent', { P: 'Taak gelukt, juist, veilig, goedkoop', E: 'Gebruikers, documenten, web, API’s', A: 'Antwoorden, tools oproepen, code uitvoeren', S: 'Prompts, gesprek, resultaten van tools' }],
  };
  const LUS = `<svg class="beeld" style="max-width:420px" viewBox="0 0 420 170" role="img" aria-label="De agent neemt de omgeving waar met sensoren en handelt met actuatoren"><g class="punt"><rect x="4" y="45" width="120" height="80" rx="6"/><text x="64" y="85">Agent</text></g><g class="punt"><rect x="296" y="45" width="120" height="80" rx="6"/><text x="356" y="85">Omgeving</text></g>
    <path class="boog" d="M296 62H132"/><path class="pijl" d="M125 62l11-5v10z"/><path class="boog" d="M124 108H288"/><path class="pijl" d="M295 108l-11-5v10z"/><text x="210" y="28" style="font-weight:600">Sensoren</text><text class="grijs" x="210" y="47">waarnemingen</text><text x="210" y="127" style="font-weight:600">Actuatoren</text><text class="grijs" x="210" y="146">acties</text></svg>`;

  function peas(root) {
    const kop = add(root, `<div class="twee"><section class="vak"><h2>Een agent beschrijven</h2><p>Een agent neemt zijn omgeving waar en handelt. Je beschrijft hem met <b>PEAS</b>: performance measure, environment, actuators en sensors.</p><p>Kies een agent:</p></section><section class="vak">${LUS}</section></div>`);
    const w = wissel(add(root, '<div class="blad"></div>'));
    keuze(kop.children[0], 'Agent', Object.entries(AGENTS).map(([k, a]) => [k, a[0]]), 'dokter', k => w.zet(v => {
      const [naam, x] = AGENTS[k];
      plaatsSpel(v, naam, [['P', 'Prestatiemaat', 'Hoe meet je succes?'], ['E', 'Omgeving', 'Waar werkt hij in?'], ['A', 'Actuatoren', 'Waarmee handelt hij?'], ['S', 'Sensoren', 'Waarmee neemt hij waar?']],
        [...{ dokter: 'ASPE', robot: 'EPSA', fabriek: 'SEAP', leraar: 'PASE', llm: 'SAEP' }[k]].map(l => ({ t: x[l], v: l })));
    }));
  }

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
  function omgevingen(root) {
    const kop = vak(root, 'Soorten omgevingen', '<p>De omgeving bepaalt welke technieken je kan gebruiken. Kies een omgeving:</p>');
    const w = wissel(add(root, '<div class="blad"></div>'));
    keuze(kop, 'Omgeving', Object.entries(OMGEVING).map(([k, o]) => [k, o[0]]), 'schaak', k => w.zet(v => {
      const [naam, a] = OMGEVING[k];
      quiz(v, naam, VRAGEN.map(([q, ...o], i) => ({ v: q, opties: o.map((t, j) => [t, j === a[i][0] ? a[i][1] : `Tip: ${a[i][1].charAt(0).toLowerCase()}${a[i][1].slice(1)}`]), juist: a[i][0] })));
    }));
  }
  registerOpgave({ id: 'les1-agents', zitting: -19, nr: '2', titel: 'Agents en omgevingen', tabs: [{ id: 'peas', titel: 'PEAS', bouw: peas }, { id: 'omgevingen', titel: 'Omgevingen', bouw: omgevingen }] });
})();

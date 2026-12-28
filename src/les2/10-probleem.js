/* Les 2 · deel 1: problemen oplossen door te zoeken */
deel(2, 1, 'probleem', 'Problemen oplossen door te zoeken', {
  lead: 'Soms brengt geen enkele actie je meteen bij je doel. Dan denkt een agent eerst een hele reeks acties uit, en pas daarna voert hij ze uit. Dat vooruitdenken heet zoeken.',
  bron: 'Russell &amp; Norvig §3.1 · Slides 02',
  bouw(root) {
    tekst(root, `<h2>Een voorbeeld: naar Boekarest</h2>
      <p>Je bent in Arad, in Roemenië, en morgen vertrekt je vlucht uit Boekarest. Vanuit Arad gaan er drie wegen: naar Zerind, Timisoara en Sibiu. Geen enkele komt meteen aan in Boekarest.</p>
      <p>Zonder kaart kan je enkel gokken. Met een kaart kan je routes eerst in gedachten uitproberen, zonder één mijl te rijden.</p>`);
    const el = add(root, `<section class="vak spel rit">${spelkop('Plan je rit van Arad naar Boekarest')}<div data-g></div><div class="bericht" role="status"></div>${spelvoet()}</section>`);
    const BEST = 'ASRPB'; let pad = 'A';
    const teken = (t, soort = '') => {
      const klaar = pad.at(-1) === 'B', k = kost(ROEMENIE, pad), b = kost(ROEMENIE, BEST), buur = buren(ROEMENIE, pad.at(-1)).map(x => x[0]);
      toonBoom($('[data-g]', el), kaartSvg(ROEMENIE, { klik: 1, pad, punt: x => x === pad.at(-1) ? (klaar ? 'doel nu' : 'nu') : pad.includes(x) ? 'op' : x === 'B' ? 'eind' : !klaar && buur.includes(x) ? 'kan' : '' }));
      $('[data-terug]', el).disabled = $('[data-opnieuw]', el).disabled = pad.length < 2; $('[data-los]', el).disabled = klaar && k === b; losKnop(el);
      meld(el, klaar ? 'goed' : soort, klaar ? (k === b ? 'Aangekomen, langs de kortste weg.' : `Aangekomen. Er is een kortere weg, van ${b} mijl.`) : t || `Je bent in ${STAD[pad.at(-1)]}. Klik op een buurstad.`, [...pad].map(x => STAD[x]).join(' → '), `${k} mijl`);
    };
    opKnoop($('[data-g]', el), x => {
      if (pad.at(-1) === 'B') return;
      if (!buren(ROEMENIE, pad.at(-1)).some(y => y[0] === x)) return teken(`Er is geen rechtstreekse weg van ${STAD[pad.at(-1)]} naar ${STAD[x]}.`, 'laat');
      pad += x; teken();
    });
    $('.spelvoet', el).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; pad = b.hasAttribute('data-terug') ? pad.slice(0, -1) : b.hasAttribute('data-opnieuw') ? 'A' : BEST; teken(); });
    teken();
    tekst(root, `<h2>Vier stappen</h2>
      <p>Een agent die zo werkt, doorloopt vier stappen:</p>
      <ol><li><b>Goal formulation: kies je doel.</b> Je wil in Boekarest geraken. Acties die daar niet bij helpen, hoef je niet te bekijken.</li><li><b>Problem formulation: beschrijf het probleem.</b> Welke toestanden en acties tellen mee? Hier is de toestand de stad waar je bent, en een actie is naar een buurstad rijden.</li><li><b>Search: zoek een oplossing.</b> Probeer in gedachten reeksen van acties uit, tot er één bij het doel aankomt. Zo’n reeks heet een <b>oplossing</b>. Soms blijkt dat er geen is.</li><li><b>Execution: voer ze uit.</b> Doe de acties één voor één.</li></ol>
      <p>Op de kaart hierboven deed je stap 3. De eerste twee stappen lagen al vast.</p>
      <h2>Wanneer kan je alles vooraf plannen?</h2>
      <p>In deze les heeft de omgeving altijd deze drie eigenschappen uit les 1:</p>
      <ul><li><b>Fully observable</b>: je weet in welke stad je bent.</li><li><b>Known</b>: je weet waar elke weg naartoe gaat.</li><li><b>Deterministic</b>: neem je de weg naar Sibiu, dan kom je zeker in Sibiu aan.</li></ul>
      <p>Dan is de oplossing een <b>vaste reeks</b> acties. Je weet vooraf waar elke actie je brengt, dus tijdens het uitvoeren hoef je niet meer te kijken. Dat heet <b>open-loop</b>.</p>
      <p>Kan er onderweg iets misgaan, zoals een weg die afgesloten is? Dan moet je wel blijven kijken en zo nodig je plan aanpassen. Dat heet <b>closed-loop</b>.</p>
      <h2>Zoeken zonder schatting</h2>
      <p>Deze les gaat over <b>uninformed</b> (blind) zoeken: het algoritme herkent het doel, maar weet onderweg niet hoe ver het nog is. In de volgende les krijgt het daar wel een schatting van: een <b>heuristic</b>.</p>`);
    check(root, 'Waarom kan je in deze omgeving de hele rit vooraf plannen?', [
      ['Omdat elke actie een voorspelbaar gevolg heeft', 'De omgeving is deterministic en known. Je weet dus vooraf waar je na elke actie bent.'],
      ['Omdat de kaart klein is', 'Ook met een grote kaart kan je vooraf plannen. Het zoeken duurt dan gewoon langer.'],
      ['Omdat alle wegen even lang zijn', 'Ze zijn niet even lang, en dat hoeft ook niet. De lengte bepaalt enkel welke route de kortste is.'],
    ], 0);
  },
});

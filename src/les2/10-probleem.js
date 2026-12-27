/* Les 2 · deel 1: problemen oplossen door te zoeken */
deel(2, 1, 'probleem', 'Problemen oplossen door te zoeken', {
  lead: 'Soms is niet meteen duidelijk welke actie de juiste is. Dan bekijkt een agent eerst een hele reeks acties, en pas daarna doet hij iets. Dat vooruitkijken heet zoeken.',
  bron: 'Russell &amp; Norvig §3.1 · Slides 02',
  bouw(root) {
    tekst(root, `<h2>Een voorbeeld: naar Boekarest</h2>
      <p>Je bent in Arad, in Roemenië, en morgen vertrekt je vlucht uit Boekarest. Vanuit Arad gaan er drie wegen: naar Zerind, Timisoara en Sibiu. Geen enkele komt meteen aan in Boekarest. Zonder kaart kan je enkel gokken.</p>
      <p>Mét kaart kan je de rit eerst in gedachten maken.</p>`);
    const el = add(root, `<section class="vak spel">${spelkop('Plan je rit van Arad naar Boekarest')}<div data-g></div><div class="bericht" role="status"></div>${spelvoet()}</section>`);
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
      <p>Wat je net deed, bestaat uit vier stappen:</p>
      <ol><li><b>Doel kiezen.</b> Boekarest bereiken. Alles wat daar niet bij helpt, valt weg.</li><li><b>Probleem formuleren.</b> Welke toestanden en acties tellen mee? Hier: in welke stad ben je, en naar welke buurstad rij je.</li><li><b>Zoeken.</b> Bekijk in gedachten reeksen van acties tot er één het doel bereikt. Die reeks is een <b>oplossing</b>.</li><li><b>Uitvoeren.</b> Doe de acties één voor één.</li></ol>
      <h2>Wanneer werkt dit?</h2>
      <p>We nemen in deze les een eenvoudige omgeving aan: volledig observeerbaar, deterministisch, discreet en bekend. Dan is de oplossing een <b>vaste reeks</b> acties. Je kan ze met je ogen dicht uitvoeren.</p>
      <p>Is er toeval, zoals een afgesloten weg, dan moet je onderweg blijven kijken en je plan aanpassen.</p>
      <h2>Zoeken zonder hulp</h2>
      <p>Deze les gaat over <b>ongeïnformeerd</b> (blind) zoeken. Het algoritme weet niet hoe ver een toestand nog van het doel ligt. In de volgende les krijgt het wel zo’n schatting: een heuristiek.</p>`);
    check(root, 'Waarom kan je in deze omgeving de hele rit vooraf plannen?', [
      ['Omdat elke actie een voorspelbaar gevolg heeft', 'Je weet na elke stap zeker waar je bent.'],
      ['Omdat de kaart klein is', 'Ook op een grote kaart kan je plannen. Het zoeken duurt dan enkel langer.'],
      ['Omdat alle wegen even lang zijn', 'De wegen zijn niet even lang, en dat hoeft ook niet.'],
    ], 0);
  },
});

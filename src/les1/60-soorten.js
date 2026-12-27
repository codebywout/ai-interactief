/* Les 1 · deel 7: soorten agents */
(() => {
  /* Blokken van het schema: [kennis links, vraag rechts, vanaf welk niveau]; niveau 1 reflex, 2 model, 3 doel, 4 nut */
  const schema = n => {
    const rij = [['', 'Sensoren', 1, 'rand'], [n > 1 ? 'Toestand en model van de wereld' : '', 'Hoe is de wereld nu?', n > 1 ? 2 : 1], ...(n > 2 ? [['', 'Hoe wordt de wereld als ik A doe?', 3]] : []), ...(n > 3 ? [['Nutsfunctie', 'Hoe tevreden ben ik dan?', 4]] : []), [n < 3 ? 'Als-dan-regels' : n === 3 ? 'Doelen' : '', 'Welke actie kies ik nu?', n === 3 ? 3 : 1], ['', 'Actuatoren', 1, 'rand']];
    return `<div class="schema" role="img" aria-label="Schema: ${rij.map(r => r[1]).join(', dan ')}">${rij.map(([k, v, vanaf, c]) => `${k ? `<span class="kennis${vanaf === n ? ' nieuw' : ''}">${k}</span>` : '<span></span>'}<span class="blok ${c || ''}${vanaf === n && n > 1 ? ' nieuw' : ''}">${v}</span>`).join('')}</div>`;
  };
  const groot = v => { if (v < 1e6) return String(v).replace(/\B(?=(\d{3})+$)/g, ' '); const e = Math.floor(Math.log10(v)); return `ongeveer ${komma(v / 10 ** e, 1)} · 10<sup>${e}</sup>`; };
  const soort = (root, titel, n, html) => add(root, `<section class="vak soort"><div><h2>${titel}</h2>${html}</div>${schema(n)}</section>`);

  deel(1, 7, 'soorten', 'Vijf soorten agents', {
    lead: 'Hoe schrijf je een kort programma dat zich rationeel gedraagt? We beginnen met de eenvoudigste agent en voegen telkens één idee toe.',
    bron: 'Russell &amp; Norvig §2.4 · Slides 01',
    bouw(root) {
      tekst(root, `<p>Een agent bestaat uit twee delen: de <b>architectuur</b> (het toestel met zijn sensoren en actuatoren) en het <b>programma</b>. AI gaat vooral over dat programma.</p>
        <h2>Waarom geen tabel?</h2>
        <p>Je zou voor elke waarnemingsreeks de juiste actie in een tabel kunnen zetten. Onze stofzuiger heeft 4 mogelijke waarnemingen. Voor reeksen van lengte 1 tot T heb je dan nodig:</p>
        <p class="formule">4 + 4<sup>2</sup> + 4<sup>3</sup> + … + 4<sup>T</sup> rijen</p>`);
      const z = demo(root, 'Hoe groot wordt de tabel?'), u = add(z, '<p style="margin-top:8px"></p>');
      const r = regelaars(z, [['T', 'T (aantal stappen)', 1, 40, 1, 5]], v => { let s = 0; for (let t = 1; t <= v.T; t++) s += 4 ** t; u.innerHTML = `Na ${aantal(v.T, 'stap', 'stappen')} heeft de tabel <b>${groot(s)}</b> rijen. De regel “zuig als het vuil is, ga anders naar het andere vakje” blijft even kort.`; }, 0);
      r.el.dispatchEvent(new Event('input')); r.zet({}); z.append(u);
      tekst(root, '<p>Voor schaken zijn het er minstens 10<sup>150</sup>, meer dan er atomen zijn in het zichtbare heelal. De uitdaging is dus: goed gedrag uit een <b>klein programma</b> halen. In elk schema hieronder is groen wat er nieuw bij komt.</p>');
      soort(root, '1. Eenvoudige reflexagent', 1, '<p>Kijkt enkel naar de <b>huidige</b> waarneming en volgt als-dan-regels.</p><p><b>Taxi:</b> als de auto voor je remt, rem dan ook.</p><p><b>Zwak punt:</b> werkt enkel als de omgeving volledig observeerbaar is. Neem de stofzuiger zijn plaatssensor af. Bij [proper] weet hij niet welke kant hij op moet, en kan hij eeuwig tegen de muur rijden. Willekeurig links of rechts kiezen helpt hem daar wel uit.</p>');
      soort(root, '2. Agent met een model', 2, '<p>Houdt een interne <b>toestand</b> bij: wat hij nu niet ziet, maar wel onthouden heeft. Daarvoor heeft hij twee modellen nodig:</p><ul><li><b>transitiemodel</b>: hoe verandert de wereld, door mij en vanzelf?</li><li><b>sensormodel</b>: hoe zie ik de wereld via mijn sensoren?</li></ul><p><b>Taxi:</b> onthoudt dat er een auto in de dode hoek zit.</p><p><b>Zwak punt:</b> weet niet waar hij naartoe wil.</p>');
      soort(root, '3. Agent met een doel', 3, '<p>Kijkt <b>vooruit</b>: wat gebeurt er als ik dit doe, en brengt dat me bij mijn doel?</p><p><b>Taxi:</b> links, rechts of rechtdoor? Dat hangt af van de bestemming. Een nieuwe bestemming vraagt geen nieuwe regels, enkel een nieuw doel.</p><p>Zijn er meerdere stappen nodig, dan moet hij <b>zoeken</b>. Daarover gaat les 2.</p><p><b>Zwak punt:</b> een doel is bereikt of niet. Snel of traag maakt voor hem geen verschil.</p>');
      soort(root, '4. Agent met een nutsfunctie', 4, '<p>Geeft elke toestand een getal: het <b>nut</b> (utility). Hij kiest de actie met het hoogste <b>verwachte nut</b>: het gemiddelde over de mogelijke uitkomsten, gewogen met hun kans.</p><p><b>Taxi:</b> de snelweg duurt 20 minuten, maar met 30 % kans op file 50 minuten. Dat is gemiddeld 0,7 · 20 + 0,3 · 50 = 29 minuten. De gewone weg duurt altijd 25 minuten, dus die is beter.</p><p>Nut helpt bij doelen die elkaar tegenspreken en bij onzekere uitkomsten.</p>');
      tekst(root, `<h2>5. Lerende agent</h2>
        <p>Elke agent hierboven kan ook leren. Dan heeft hij vier onderdelen:</p>`);
      add(root, `<section class="vak">${tabel(['Onderdeel', 'Taak', 'Taxi'], [
        ['<b>Uitvoerder</b> (performance element)', 'Kiest de acties. Dit was tot nu toe de hele agent.', 'Neemt een scherpe bocht'],
        ['<b>Criticus</b> (critic)', 'Zegt hoe goed het gaat, met een vaste maatstaf van buitenaf', 'De klant geeft geen fooi: dat was slecht'],
        ['<b>Leerder</b> (learning element)', 'Past de uitvoerder aan', 'Neemt bochten voortaan rustiger'],
        ['<b>Probleemgenerator</b> (problem generator)', 'Stelt nieuwe dingen voor om van te leren', 'Test de remmen op een natte weg'],
      ])}</section>`);
      tekst(root, `<p>Die laatste is nodig omdat de uitvoerder anders altijd doet wat nu het beste lijkt. Soms moet je iets proberen dat op korte termijn minder goed is.</p>
        <h2>Hoe stelt een agent de wereld voor?</h2>
        <p>Er zijn drie niveaus, van eenvoudig naar rijk. Neem telkens een taxirit:</p>
        <ul><li><b>Atomair</b>: een toestand is één geheel, bijvoorbeeld “in Brussel”. Zo werkt zoeken in les 2.</li><li><b>Opgedeeld</b> (factored): een toestand is een lijst variabelen, zoals plaats, brandstof en geld. Zo werken constraints en Bayesiaanse netwerken.</li><li><b>Gestructureerd</b>: er zijn objecten met onderlinge relaties, zoals “de vrachtwagen staat achter de koe”. Zo werkt predicatenlogica.</li></ul>
        <p>Een rijkere voorstelling zegt meer in minder woorden, maar redeneren en leren wordt er moeilijker mee.</p>`);
      quiz(root, 'Welke agent is dit?', [
        { v: 'Een thermostaat: onder 19 °C gaat de verwarming aan.', opties: [['Reflexagent'], ['Agent met een model'], ['Agent met een doel'], ['Agent met een nutsfunctie']], juist: 0, uitleg: 'Eén regel op basis van de huidige temperatuur.' },
        { v: 'Een gps die de route kiest met de beste afweging tussen tijd en tol.', opties: [['Reflexagent'], ['Agent met een model'], ['Agent met een doel'], ['Agent met een nutsfunctie']], juist: 3, uitleg: 'Alle routes bereiken het doel. Het nut bepaalt welke de beste is.' },
        { v: 'Een robot die een weg zoekt uit een doolhof. Elke uitweg is goed.', opties: [['Reflexagent'], ['Agent met een model'], ['Agent met een doel'], ['Agent met een nutsfunctie']], juist: 2, uitleg: 'Hij kijkt vooruit naar een doel, en er is geen verschil tussen goede oplossingen.' },
      ]);
    },
  });
})();

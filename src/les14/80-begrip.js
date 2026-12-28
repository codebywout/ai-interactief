/* Les 14 · deel 19: begrip toetsen */
deel(14, 19, 'begrip', 'Begrip toetsen', {
  lead: 'De techniek bepaalt wat <b>kan</b>. Mensen bepalen wat <b>mag</b>, en wie daarop toeziet.',
  bron: 'Les 14 herhaald',
  bouw(root) {
    add(root, `<section class="vak"><h2>De begrippen</h2>${tabel(['Begrip', 'Kort'], [['<b>Value alignment</b>', 'Het doel van de machine komt overeen met wat we echt willen.'], ['<b>Off-switch game</b>', 'Een onzekere robot laat zich uitzetten, want jouw keuze geeft informatie.'], ['<b>Low impact</b>', 'Een straf voor elke onnodige verandering.'], ['<b>Verification</b>', 'Voldoet het systeem aan de specificatie?'], ['<b>Validation</b>', 'Voldoet de specificatie aan wat nodig is?'], ['<b>Demographic parity</b>', 'Een even groot deel van elke groep krijgt het resultaat.'], ['<b>Equal opportunity</b>', 'Van wie het verdient, krijgt in elke groep een even groot deel het resultaat.'], ['<b>Well calibrated</b>', 'Dezelfde score betekent dezelfde kans, in elke groep.'], ['<b>AI Act</b>', 'Regels volgens het risico van de toepassing: onaanvaardbaar, hoog, beperkt, minimaal.']])}</section>`);
    const wo = [['Waar'], ['Onwaar']];
    quiz(root, 'Waar of onwaar?', [
      { v: 'Een machine moet een bewustzijn hebben om gevaarlijk te zijn.', juist: 1, uitleg: 'Een bekwaam systeem met een fout doel volstaat.', opties: wo },
      { v: 'De Asilomar-principes voor AI uit 2017 zijn een wet.', juist: 1, uitleg: 'Het zijn principes waar onderzoekers vrijwillig achter staan.', opties: wo },
      { v: 'Als je geslacht uit de data verwijdert, kan een model niet meer discrimineren op geslacht.', juist: 1, uitleg: 'Andere kenmerken kunnen er sterk mee samenhangen.', opties: wo },
      { v: 'De AI Act verbiedt vooral toepassingen, en geen technieken.', juist: 0, uitleg: 'Hetzelfde model kan voor iets onschuldigs of iets gevaarlijks dienen.', opties: wo },
      { v: 'Een robot die helemaal zeker is van je voorkeur, wint niets door jou te vragen.', juist: 0, uitleg: 'Jouw antwoord geeft hem dan geen nieuwe informatie.', opties: wo },
      { v: 'Een spamfilter is volgens de AI Act een systeem met een hoog risico.', juist: 1, uitleg: 'Het risico is minimaal.', opties: wo },
    ]);
    quiz(root, 'Reken zelf', [
      { v: 'Een robot denkt met kans 0,7 dat je zijn plan goed vindt (+20), en met kans 0,3 dat je het slecht vindt (−30). Wat doet hij het best?', juist: 2, uitleg: 'Meteen doen geeft 0,7 · 20 − 0,3 · 30 = 5. Voorleggen geeft 0,7 · 20 + 0,3 · 0 = 14.', opties: [['Meteen doen, met 5', 'Voorleggen geeft meer.'], ['Niets doen, met 0'], ['Voorleggen, met 14']] },
      { v: 'In groep A zijn 50 van de 100 kandidaten bekwaam, en 40 van hen worden uitgenodigd. In groep B zijn dat er 20 van de 100, en 16 van hen worden uitgenodigd. Niemand anders wordt uitgenodigd. Wat klopt?', juist: 0, uitleg: 'Van de bekwame kandidaten is dat telkens 80%. Van alle kandidaten is het 40% tegenover 16%.', opties: [['Equal opportunity is gehaald, demographic parity niet'], ['Demographic parity is gehaald, equal opportunity niet', 'Vergelijk 40/100 met 16/100.'], ['Beide zijn gehaald']] },
      { v: 'Programma A vraagt 0,9 keer de prijs van B, en B vraagt 1,2 keer de prijs van A. Wat gebeurt er met de prijzen?', juist: 0, uitleg: '0,9 · 1,2 = 1,08. Dat is meer dan 1.', opties: [['Ze stijgen met 8% per ronde'], ['Ze dalen'], ['Ze stijgen met 30% per ronde', 'Vermenigvuldig de factoren.']] },
    ]);
    vragen(root, 'Leg uit in eigen woorden', [
      ['Wat heeft koning Midas met AI te maken?', 'Hij kreeg precies wat hij vroeg, en niet wat hij wilde. Een agent maximaliseert de utility function die we hem geven. Vergeten we iets belangrijks, dan houdt hij daar geen rekening mee.'],
      ['Waarom kan je “eerlijk” niet zomaar in een formule zetten?', 'Er zijn meerdere redelijke definities, zoals demographic parity, equal opportunity en well calibrated. Als de groepen verschillen, kan je ze meestal niet tegelijk halen. Kiezen welke definitie telt, is een keuze over waarden.'],
      ['Waarom is een hoge score op een test set geen garantie dat een systeem veilig is?', 'De test set kan dezelfde toevallige verbanden bevatten als de training set, zoals sneeuw bij wolven. In de echte wereld komen andere situaties voor, en mensen kunnen het systeem bewust misleiden.'],
      ['Geef een argument voor en een argument tegen een verbod op autonome wapens.', 'Voor een verbod: een machine mag niet beslissen wie er sterft, en er dreigt een wapenwedloop. Tegen een verbod: nauwkeurige wapens kunnen slachtoffers vermijden, en een verbod werkt niet als andere landen zich er niet aan houden.'],
      ['Waarom regelt de AI Act toepassingen en geen technieken?', 'Dezelfde techniek kan onschuldig of gevaarlijk zijn. Het risico hangt af van waarvoor je ze gebruikt en voor wie de gevolgen zijn. Een wet over toepassingen veroudert ook minder snel. Voor modellen met een algemeen gebruik zijn er wel aparte regels.'],
      ['Wat is het verschil tussen een job die blootgesteld is aan AI en een job die verdwijnt?', 'Blootgesteld betekent dat AI sommige taken kan uitvoeren. Er blijven andere taken over, en door lagere kosten kan de vraag stijgen. Zo kan er evenveel of meer werk zijn.'],
    ]);
    add(root, '<section class="vak"><h2>Klaar met de lessen</h2><p>Dit was de laatste les. Bij deze les hoort geen oefenzitting en geen modeloplossing. Volg ook het nieuws over AI, zoals <a href="#les1-vandaag">les 1</a> aanraadt. Oefen nu verder met de oefenzittingen in het menu.</p></section>');
  },
});

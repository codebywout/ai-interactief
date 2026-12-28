/* Les 14 · deel 1 tot 4: het debat. Kleine helpers voor de hele les staan bovenaan. */
const g14 = (v, n = 2) => komma(Math.abs(v) < .5 * 10 ** -n ? 0 : v, n).replace('-', '−');
const groot14 = v => String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, ' ');
/* Knoppen waarvan er één gekozen is, met daaronder een tekst die nooit verspringt */
function kies14(root, knoppen, tekstVan, cls) {
  let nu = 0; const kn = add(root, `<div class="${cls}">${knoppen.map((k, i) => `<button type="button" data-i="${i}">${k}</button>`).join('')}</div>`), u = add(root, '<div class="uit14" aria-live="polite"></div>');
  const teken = () => { kn.querySelectorAll('button').forEach((b, i) => { b.className = i === nu ? 'gekozen' : ''; b.setAttribute('aria-pressed', i === nu); }); u.innerHTML = tekstVan(nu); };
  kn.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { nu = +b.dataset.i; teken(); } });
  let was = null; Vast.plan({ anker: u, n: knoppen.length, doe: k => { was ??= nu; nu = k; teken(); }, herstel: () => { nu = was ?? nu; was = null; teken(); } }); teken();
}

deel(14, 1, 'debat', 'Waarover gaat het debat?', {
  lead: 'Weinig mensen betwijfelen nog dat AI werkt. Het debat gaat over <b>hoe snel</b>, <b>voor wie</b> en <b>met welke regels</b>.',
  bron: 'Russell &amp; Norvig §27.3 · Slides 14',
  bouw(root) {
    tekst(root, `<h2>Drie vragen</h2>
      <ol><li><b>Wat kan AI nu?</b></li><li><b>Wat kan er misgaan?</b></li><li><b>Wie beslist?</b></li></ol>
      <p>Deze les geeft argumenten van verschillende kanten. Bij veel vragen is er geen juist antwoord. Je moet wel elk standpunt kunnen uitleggen, en feiten van meningen onderscheiden.</p>
      <h2>Zeventig jaar in zeven stappen</h2><p>Klik op een jaar.</p>`);
    const J = [['1956', 'De workshop in Dartmouth geeft het vakgebied zijn naam: <i>artificial intelligence</i>. Het idee is dat je elk aspect van intelligentie zo precies kan beschrijven dat een machine het kan nabootsen.'], ['1966–72', 'De robot Shakey plant zelf zijn bewegingen, met zoeken en logica. Hij doet ongeveer een half uur over één meter.'], ['2005', 'De auto Stanley rijdt 212 km door de woestijn zonder bestuurder, en wint de DARPA Grand Challenge.'], ['2012', 'Een deep neural network wint de ImageNet-wedstrijd voor beeldherkenning met grote voorsprong.'], ['2022', 'ChatGPT brengt language models bij het grote publiek.'], ['2025', 'AI-systemen halen het niveau van een gouden medaille op de internationale wiskunde-olympiade.'], ['2026', 'Volgens de slides weerlegt een AI-systeem een vermoeden van Erdős. AI levert dus nieuw wiskundig onderzoek.']];
    kies14(demo(root, 'Tijdlijn'), J.map(j => j[0]), i => `<p><b>${J[i][0]}.</b> ${J[i][1]}</p>`, 'rij');
    tekst(root, '<h2>Wat AI al oplevert</h2>');
    add(root, `<section class="vak">${tabel(['Domein', 'Resultaat'], [['<b>Wetenschap</b>', 'AlphaFold voorspelt de vorm van eiwitten. Dat leverde in 2024 een deel van de Nobelprijs Chemie op. De Nobelprijs Natuurkunde ging naar Hopfield en Hinton, voor hun werk rond neural networks.'], ['<b>Gezondheid</b>', 'In een studie vond screening met AI 29% meer borstkankers, zonder meer vals alarm.'], ['<b>Overstromingen</b>', 'Waarschuwingen tot een week vooraf, voor 2 miljard mensen in 150 landen.'], ['<b>Vervoer</b>', 'In 2026 rijden taxi’s zonder bestuurder in verschillende Amerikaanse steden.']])}<p style="margin-top:10px">De cijfers komen uit de slides van december 2026. Ze kunnen snel verouderen.</p></section>`);
    tekst(root, `<h2>Sneller dan verwacht, trager dan beloofd</h2>
      <p>Voorspellingen over AI zijn vaak fout, en in <b>twee richtingen</b>:</p>
      <ul><li><b>Vroeger dan verwacht:</b> AlphaGo versloeg in 2016 een van de beste go-spelers. Veel experts dachten dat dit nog tien jaar zou duren.</li><li><b>Later dan beloofd:</b> in 2016 raadde Hinton aan om geen radiologen meer op te leiden. In 2026 is er een tekort aan radiologen.</li></ul>
      <p>Wat een systeem in een test <b>kan</b>, komt vaak vroeger dan verwacht. Er een goed product of beroep van maken, duurt langer.</p>`);
    check(root, 'Een AI-systeem wint een programmeerwedstrijd. Waarom vervangt het daarom nog niet elke programmeur?', [['Het systeem kan niet programmeren', 'Het lost net moeilijke opgaven op.'], ['Wedstrijdopgaven zijn precies omschreven en komen met tests', 'Gewoon werk is vaak vaag, en je weet niet altijd wanneer het juist is.'], ['Wedstrijden zijn altijd vals gespeeld']], 1);
  },
});

deel(14, 2, 'posities', 'Vier standpunten', {
  lead: 'Twee vragen verdelen de meningen: <b>hoe sterk</b> wordt AI binnenkort, en <b>hoe streng</b> moeten de regels zijn?',
  bron: 'Slides 14',
  bouw(root) {
    tekst(root, '<h2>Twee vragen, vier vakken</h2><p>Links staat wie denkt dat AI de komende jaren beperkt blijft. Rechts staat wie grote veranderingen verwacht. Bovenaan wil men nu strenge regels, onderaan weinig regels. Klik op een vak.</p>');
    const P = [['Schade vandaag', 'AI blijft beperkt, strenge regels', 'De problemen bestaan nu al: bias, toezicht, verlies van werk en autonome wapens. Leg regels op voor concrete toepassingen, zoals de AI Act doet.', 'Organisaties zoals Stop Killer Robots'], ['Risico op een ramp', 'AI wordt heel sterk, strenge regels', 'Mensen kunnen binnen enkele jaren de controle verliezen. Vertraag de ontwikkeling, en verbied superintelligentie tot ze veilig is.', 'Hinton, Bengio, Future of Life Institute'], ['Sceptici', 'AI blijft beperkt, weinig regels', 'AI op het niveau van mensen is nog ver weg, en language models alleen volstaan niet. Waarschuwingen voor de ondergang zijn overdreven. Houd onderzoek open.', 'LeCun, Andrew Ng'], ['De race winnen', 'AI wordt heel sterk, weinig regels', 'AI is van strategisch belang. Lichte en gelijke regels zorgen dat een land niet achteropraakt.', 'Een groot deel van de industrie, de Amerikaanse regering']];
    kies14(demo(root, 'De vier standpunten'), P.map(p => `<b>${p[0]}</b><small>${p[1]}</small>`), i => `<p>${P[i][2]}</p><p class="zacht">Voorbeelden uit de slides: ${P[i][3]}.</p>`, 'vier14');
    tekst(root, `<p>Dit schema is een vereenvoudiging. Veel mensen zitten ergens tussenin.</p>
      <h2>Hype</h2>
      <p>Bedrijven en media maken graag grote verhalen over AI. Stel daarom bij elke bewering drie vragen:</p>
      <ul><li>Wie zegt het, en wat wint die persoon of organisatie erbij?</li><li>Is het gemeten, of is het een voorspelling?</li><li>Over welk systeem en welke taak gaat het?</li></ul>
      <p>AI kost ook veel <b>elektriciteit</b>. Volgens het Internationaal Energieagentschap verdubbelt het verbruik van datacenters tegen 2030, tot ongeveer 945 TWh per jaar.</p>`);
    check(root, '“AI kan ooit gevaarlijk worden, maar de grootste problemen zijn vandaag bias en massatoezicht. Leg die toepassingen regels op.” Bij welk standpunt past dat het best?', [['Risico op een ramp', 'Dat standpunt richt zich op verlies van controle.'], ['Schade vandaag', 'Het gaat over concrete schade en regels voor toepassingen.'], ['Sceptici', 'Sceptici willen net weinig regels.']], 1);
  },
});

deel(14, 3, 'superintelligentie', 'AGI en superintelligentie', {
  lead: 'Wat als een machine zichzelf kan <b>verbeteren</b>? Dat idee bestaat al sinds 1965.',
  bron: 'Russell &amp; Norvig §27.3.7 · Slides 14',
  bouw(root) {
    tekst(root, '<h2>Drie begrippen</h2>');
    add(root, `<section class="vak">${tabel(['Begrip', 'Betekenis'], [['<b>Human-level AI</b>', 'doet elke taak minstens even goed en goedkoop als mensen'], ['<b>AGI</b>', '<i>artificial general intelligence</i>: breed inzetbaar in plaats van goed in één taak. Er is geen vaste definitie.'], ['<b>Superintelligentie</b>', 'veel beter dan de beste mensen, in bijna elk domein']])}</section>`);
    tekst(root, `<h2>De intelligence explosion</h2>
      <p>In 1965 beschreef I. J. Good deze redenering. Machines ontwerpen is zelf een taak voor intelligentie. Een machine die slimmer is dan mensen, kan dus een nog betere machine ontwerpen. Die ontwerpt weer een betere, enzovoort. Hij noemde dat een <b>intelligence explosion</b>.</p>
      <p>Of dat echt gebeurt, hangt af van hoe <b>moeilijk</b> de volgende verbetering is. Hieronder staat een eigen, sterk vereenvoudigd model. De eerste verbetering is 1 punt. Elke volgende verbetering is f keer zo groot als de vorige.</p>`);
    const d = demo(root, 'Extra: explosie of plafond?'), u = add(d, '<div></div>');
    const toon = ({ xf }) => { let n = 1, s = 1; const P = [[0, 1]]; for (let i = 1; i <= 12; i++) { n += s; s *= xf; P.push([i, n]); } u.innerHTML = `${lijnSvg([['', P]], { x: [0, 12], y: [0, 40], xt: [0, 3, 6, 9, 12], yt: [0, 10, 20, 30, 40], xl: 'aantal verbeteringen', yl: 'niveau', aria: 'Niveau na elke verbetering' })}<p class="regel14">${xf < 1 ? `Elke verbetering is kleiner. Het niveau blijft onder ${g14(1 + 1 / (1 - xf), 1)}.` : xf === 1 ? 'Elke verbetering is even groot. Het niveau stijgt gelijkmatig.' : 'Elke verbetering is groter. Het niveau stijgt steeds sneller.'}</p>`; };
    toon(regelaars(d, [['xf', 'f', .5, 1.5, .1, 1.2]], toon, 1).v);
    tekst(root, `<p>Niemand kent f. Voorstanders van het idee denken dat AI-onderzoek door AI steeds sneller gaat. Sceptici denken dat er grenzen zijn, zoals data, energie en experimenten die tijd kosten.</p>
      <h2>Wanneer?</h2>
      <p>De schattingen lopen sterk uiteen. Volgens de slides noemen leiders van AI-bedrijven 2026 tot 2029, voorspellers ongeveer 2030, en AI-onderzoekers in een enquête ongeveer 2042. LeCun noemt geen datum, en vindt dat language models niet de juiste weg zijn.</p>
      <h2>Waarover maken mensen zich zorgen?</h2>`);
    add(root, `<section class="vak">${tabel(['Mythe', 'Echte zorg'], [['AI wordt kwaadaardig.', 'AI wordt heel bekwaam, met een doel dat afwijkt van wat wij willen.'], ['AI krijgt een bewustzijn.', 'Ook zonder bewustzijn kan een systeem schade veroorzaken.'], ['Robots zijn het gevaar.', 'Een lichaam is niet nodig. Toegang tot het internet volstaat.'], ['Enkel mensen die niets van AI kennen, maken zich zorgen.', 'Ook winnaars van de Turing Award en de Nobelprijs waarschuwen.']])}</section>`);
    tekst(root, '<p>Er is ook een mythe aan de andere kant: dat <b>alle</b> waarschuwingen enkel reclame zijn. Sommige bedrijven hebben er belang bij om hun product machtig te laten lijken. Maar ook onderzoekers die niets verkopen, waarschuwen.</p>');
    check(root, 'Wat is de kern van de zorg over superintelligentie?', [['Machines krijgen gevoelens en willen wraak', 'Gevoelens zijn niet nodig voor het probleem.'], ['Een bekwaam systeem streeft een doel na dat niet precies ons doel is', 'Dat is het value alignment probleem uit deel 5.'], ['Machines worden te traag']], 1);
  },
});

deel(14, 4, 'onderzoekers', 'Hoe reageren onderzoekers?', {
  lead: 'Wetenschappers legden zichzelf al eerder regels op. Kan dat <b>ook voor AI</b>?',
  bron: 'Slides 14',
  bouw(root) {
    tekst(root, `<h2>Twee lessen uit de geschiedenis</h2>
      <p><b>Kernenergie.</b> Op 11 september 1933 noemde de natuurkundige Rutherford het onzin om energie uit atomen te willen halen. Een dag later bedacht Leo Szilard de kettingreactie. Iemand die zegt dat iets onmogelijk is, kan dus snel ongelijk krijgen. Stuart Russell gebruikt dit voorbeeld in zijn boek <i>Human Compatible</i>.</p>
      <p><b>Biotechnologie.</b> In 1974 vroegen biologen om sommige experimenten met DNA tijdelijk te stoppen. In 1975 spraken ongeveer 140 experts in Asilomar regels af: hoe groter het risico, hoe strenger de regels. Daarna ging het onderzoek verder.</p>
      <h2>Asilomar voor AI</h2>
      <p>In 2017 kwamen AI-onderzoekers op dezelfde plaats samen. Ze schreven <b>23 principes</b>, in drie groepen:</p>
      <ul><li><b>Onderzoek:</b> maak AI die nuttig is, en bespaar niet op veiligheid om sneller te zijn dan een ander.</li><li><b>Ethiek en waarden:</b> veiligheid, uitleg bij fouten, value alignment, privacy, gedeelde voordelen en geen wapenwedloop.</li><li><b>Lange termijn:</b> houd rekening met grote risico’s, en controleer systemen die zichzelf verbeteren heel streng.</li></ul>
      <h2>Drie open brieven</h2><p>Elke brief vroeg meer dan de vorige. Klik op een brief.</p>`);
    const B = [['Maart 2023', 'Een pauze', 'Stop minstens zes maanden met het trainen van systemen die sterker zijn dan GPT-4. De grote bedrijven deden dat niet.'], ['Mei 2023', 'Een prioriteit', 'Het risico dat AI de mensheid doet uitsterven, moet wereldwijd even ernstig genomen worden als pandemieën en kernoorlog. Ook de leiders van grote AI-bedrijven tekenden.'], ['Oktober 2025', 'Een verbod', 'Geen superintelligentie tot wetenschappers het erover eens zijn dat ze veilig is, en er een groot draagvlak is bij de bevolking.']];
    kies14(demo(root, 'Van pauze naar verbod'), B.map(b => `<b>${b[1]}</b><small>${b[0]}</small>`), i => `<p>${B[i][2]}</p>`, 'drie13');
    tekst(root, `<h2>Experts zijn het oneens</h2>
      <p>Hinton, Bengio en LeCun kregen samen de Turing Award van 2018 voor deep learning. Hinton en Bengio waarschuwen voor verlies van controle. LeCun vindt dat gevaar sterk overdreven. Alle drie kennen ze het vak. Expertise alleen beslist de vraag dus niet: kijk naar de <b>argumenten</b>.</p>
      ${kader('Drie soorten risico’s', '<p>Het International AI Safety Report verzamelt het wetenschappelijke bewijs. Het deelt de risico’s in:</p><ul><li><b>Malicious use:</b> iemand gebruikt AI om schade te doen.</li><li><b>Malfunctions:</b> het systeem faalt, of doet iets wat de makers niet wilden.</li><li><b>Systemic risks:</b> schade aan de samenleving, omdat AI overal tegelijk gebruikt wordt.</li></ul>')}`);
    const r = [['Malicious use'], ['Malfunction'], ['Systemic risk']];
    quiz(root, 'Welk soort risico?', [
      { v: 'Oplichters bootsen met AI de stem van een familielid na.', juist: 0, uitleg: 'Een mens gebruikt AI met slechte bedoelingen.', opties: r },
      { v: 'Een zelfrijdende auto herkent een stopbord met een sticker niet.', juist: 1, uitleg: 'Het systeem faalt, zonder dat iemand dat wil.', opties: r },
      { v: 'Bijna alle banken gebruiken hetzelfde model. Eén fout treft daardoor het hele land.', juist: 2, uitleg: 'Het risico komt doordat het model overal gebruikt wordt.', opties: r },
    ]);
  },
});

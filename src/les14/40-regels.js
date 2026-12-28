/* Les 14 · deel 14 tot 18: ethiek, recht en bestuur */
deel(14, 14, 'verantwoordelijk', 'Wie is verantwoordelijk?', {
  lead: '“De computer deed het” is <b>geen excuus</b>. Achter elk systeem staan mensen die keuzes maakten.',
  bron: 'Russell &amp; Norvig §27.3 · Slides 14',
  bouw(root) {
    tekst(root, `<h2>De drie wetten van Asimov</h2>
      <p>Schrijver Isaac Asimov bedacht in 1942 regels voor de robots in zijn verhalen:</p>
      <ol><li>Een robot mag een mens geen kwaad doen, ook niet door niets te doen.</li><li>Een robot moet mensen gehoorzamen, behalve als dat in strijd is met wet 1.</li><li>Een robot moet zichzelf beschermen, behalve als dat in strijd is met wet 1 of 2.</li></ol>
      <p>Later voegde hij een wet 0 toe: handel in het belang van de hele mensheid.</p>
      <p>De wetten klinken goed, maar je kan ze moeilijk programmeren. Wat is “kwaad doen”? Bijna elke actie heeft een kleine kans op schade. Een robot die nooit enig risico neemt, kan geen auto besturen. De verhalen van Asimov gaan dan ook over wat er misgaat. De wetten zeggen ook niets over mensen die een robot <b>misbruiken</b>.</p>
      <h2>Regels voor mensen: Etzioni</h2>
      <p>Oren Etzioni stelde in 2017 drie andere regels voor. Die leggen de verantwoordelijkheid bij wie het systeem <b>inzet</b>:</p>
      <ol><li>Een AI-systeem moet alle wetten volgen die gelden voor wie het inzet.</li><li>Een AI-systeem moet duidelijk zeggen dat het geen mens is.</li><li>Een AI-systeem mag vertrouwelijke informatie niet bewaren of delen zonder toestemming.</li></ol>
      <p>De tweede regel staat nu in de Europese wet, zie <a href="#les14-aiact">deel 16</a>.</p>
      <h2>Een ongeval met een zelfrijdende auto</h2>
      <p>Wie is aansprakelijk: de fabrikant, de maker van de software, de eigenaar of de passagier? De wet moet dat vastleggen. Er is nog een vraag: hoe veilig is <b>veilig genoeg</b>? Moet de auto beter rijden dan een gemiddelde bestuurder, of mag hij nooit een fout maken?</p>`);
    const d = demo(root, 'Extra: het aantal ongevallen', '<p>Stel dat er per jaar 600 dodelijke ongevallen zijn als mensen rijden.</p>'), u = add(d, '<div></div>');
    const toon = ({ vd, vb }) => { const m = 600 * (1 - vd / 100), z = 600 * vd / 100 * (1 - vb / 100), s = m + z; u.innerHTML = `${tabel(['Ongevallen met', 'Per jaar'], [['menselijke bestuurders', groot14(m)], ['zelfrijdende auto’s', groot14(z)], ['<b>samen</b>', [`<b>${groot14(s)}</b>`, 'nu']]], { cls: 'smal gelijk10' })}<p class="regel14">${vd === 0 || vb === 0 ? 'Het totaal blijft gelijk.' : `Er zijn ${groot14(600 - s)} ongevallen minder.${z ? ` Toch zijn er ${groot14(z)} waarbij een machine reed.` : ''}`}</p>`; };
    toon(regelaars(d, [['vd', 'Zelfrijdende auto’s (%)', 0, 100, 10, 50], ['vb', 'Veiliger dan mensen (%)', 0, 100, 10, 50]], toon, 0).v);
    tekst(root, `<p>Ook als het totaal daalt, zijn er mensen die sterven door een fout van een machine. Dat kunnen andere mensen zijn dan vroeger. Of je dat aanvaardt, is een ethische keuze.</p>
      <h2>De Moral Machine</h2>
      <p>In dit onderzoek kozen mensen uit 233 landen en gebieden wie een zelfrijdende auto moet sparen als een ongeval niet te vermijden is. Ze maakten samen 40 miljoen keuzes. De voorkeuren <b>verschillen per cultuur</b>. “Doe wat mensen willen” is dus nog geen volledig antwoord.</p>`);
    check(root, 'Een bedrijf laat een chatbot kortingen beloven die niet bestaan. Wat zegt de eerste regel van Etzioni?', [['De chatbot is zelf aansprakelijk', 'Een chatbot kan je niet voor de rechter brengen.'], ['Niemand is aansprakelijk, want het was een fout van de AI', 'Dat is net het excuus dat de regel uitsluit.'], ['Voor het bedrijf gelden dezelfde wetten als wanneer een medewerker het beloofde', 'Wie het systeem inzet, blijft verantwoordelijk.']], 2);
  },
});

const EIS14 = [['Menselijke controle', 'Mensen kunnen ingrijpen en beslissen.', 'Een arts kan het advies van het systeem altijd weigeren.'], ['Robuustheid en veiligheid', 'Het systeem is betrouwbaar en beveiligd, en heeft een plan als het faalt.', 'Valt de camera uit, dan stopt de auto veilig aan de kant.'], ['Privacy en databeheer', 'Persoonlijke gegevens zijn beschermd, en de data zijn van goede kwaliteit.', 'Enkel de behandelende dienst kan de patiëntgegevens zien.'], ['Transparantie', 'Beslissingen zijn te volgen en uit te leggen. Mensen weten dat ze met AI te maken hebben.', 'De bank zegt welke gegevens tot de weigering leidden.'], ['Diversiteit en eerlijkheid', 'Het systeem vermijdt bias en is toegankelijk voor iedereen.', 'De spraakherkenning is getest met verschillende accenten.'], ['Maatschappij en milieu', 'Het systeem is goed voor de samenleving en het milieu.', 'Het bedrijf meet hoeveel energie de training kost.'], ['Verantwoording', 'Iemand legt rekenschap af, en schade wordt hersteld.', 'Een externe partij kan het systeem doorlichten, en je kan bezwaar indienen.']];
deel(14, 15, 'trustworthy', 'Trustworthy AI', {
  lead: 'Europa beschreef eerst wat <b>betrouwbare AI</b> is, en maakte er daarna een wet van.',
  bron: 'Slides 14',
  bouw(root) {
    tekst(root, `<h2>Van principes naar wet</h2>`);
    add(root, `<section class="vak">${tabel(['Jaar', 'Wat?', 'Verplicht?'], [['2017', 'Asilomar-principes, door onderzoekers', 'nee'], ['2018', 'GDPR, over persoonsgegevens', ['ja', 'ok']], ['2019', 'Richtlijnen voor trustworthy AI, door experts voor de EU', 'nee'], ['2024', 'AI Act', ['ja', 'ok']]])}</section>`);
    tekst(root, `<h2>GDPR</h2>
      <p>De <b>GDPR</b> (in het Nederlands AVG) beschermt persoonsgegevens. De belangrijkste principes, met een voorbeeld van een sportclub die een app maakt:</p>
      <ul><li><b>Doelbinding:</b> verzamel gegevens voor één duidelijk doel. Een adres voor de ledenlijst mag je niet doorgeven voor reclame.</li><li><b>Minimale gegevens:</b> vraag enkel wat nodig is. De club heeft je geloof niet nodig.</li><li><b>Juistheid:</b> verbeter foute gegevens.</li><li><b>Beperkte bewaring:</b> verwijder gegevens die niet meer nodig zijn.</li><li><b>Beveiliging:</b> zorg dat niemand anders erbij kan.</li><li><b>Rechtmatig, eerlijk en transparant:</b> zeg wat je doet, en heb er een geldige reden voor.</li><li><b>Verantwoording:</b> je moet kunnen aantonen dat je de regels volgt.</li></ul>
      <h2>Zeven vereisten</h2>
      <p>Trustworthy AI is volgens de Europese experts <b>wettig</b>, <b>ethisch</b> en <b>robuust</b>. Ze werkten dat uit in zeven vereisten. Klik op een vereiste voor een voorbeeld.</p>`);
    kies14(demo(root, 'De zeven vereisten'), EIS14.map((e, i) => `${i + 1}. ${e[0]}`), i => `<p><b>${EIS14[i][1]}</b></p><p>Voorbeeld: ${EIS14[i][2]}</p>`, 'zeven14');
    const o = (...l) => l.map(i => [EIS14[i][0]]);
    quiz(root, 'Welke vereiste is niet vervuld?', [
      { v: 'Een app voor sollicitaties begrijpt mensen die stotteren slecht.', juist: 1, uitleg: 'Een groep mensen wordt benadeeld.', opties: o(2, 4, 5) },
      { v: 'Een systeem sluit automatisch sociale woningen af voor huurders, en geen enkele ambtenaar kan dat tegenhouden.', juist: 0, uitleg: 'Mensen kunnen niet ingrijpen.', opties: o(0, 1, 2) },
      { v: 'Een helpdesk verzwijgt dat je met een chatbot praat.', juist: 2, uitleg: 'Mensen moeten weten dat ze met AI te maken hebben.', opties: o(5, 1, 3) },
    ]);
    tekst(root, '<h2>Kan de industrie zichzelf regels opleggen?</h2><p>Principes zijn snel gemaakt en gemakkelijk aan te passen. Maar niemand is verplicht ze te volgen, en wie het wel doet, kan achterop raken. Een wet geldt voor iedereen en kan boetes opleggen. Ze is wel trager, en kan bij het verschijnen al verouderd zijn.</p>');
  },
});

const LAAG14 = [['Onaanvaardbaar', 'verboden'], ['Hoog risico', 'strenge eisen'], ['Beperkt risico', 'transparantie'], ['Minimaal risico', 'geen nieuwe plichten']];
const APP14 = [['Een filter dat spam uit je mailbox haalt', 3, 'Er is bijna geen risico voor mensen.'], ['Een systeem dat cv’s sorteert voor een vacature', 1, 'Werk is een van de gebieden met een hoog risico. Een fout kan iemand een job kosten.'], ['Een overheid geeft burgers punten voor hun gedrag, en wie weinig punten heeft, mag niet reizen', 0, 'Dit is social scoring, en dat is verboden.'], ['Een chatbot op de website van een winkel', 2, 'De winkel moet zeggen dat je met AI praat.'], ['Software die examens verbetert', 1, 'Onderwijs is een gebied met een hoog risico. De score kan je toekomst bepalen.'], ['Een camera die de emoties van werknemers meet', 0, 'Emotieherkenning op het werk en op school is verboden, behalve om medische redenen of voor de veiligheid.'], ['Tegenstanders in een videospel', 3, 'Een spel heeft geen gevolgen voor je rechten of veiligheid.'], ['Een model dat beslist of je een lening krijgt', 1, 'Kredietscores horen bij essentiële diensten, en hebben een hoog risico.']];
deel(14, 16, 'aiact', 'De AI Act', {
  lead: 'De Europese AI Act kijkt naar het <b>risico van de toepassing</b>, niet naar de techniek.',
  bron: 'Slides 14 · Verordening (EU) 2024/1689',
  bouw(root) {
    tekst(root, `<h2>Vier niveaus</h2>
      <p>Hetzelfde neural network kan foto’s van katten sorteren of beslissen wie een lening krijgt. Het eerste is onschuldig, het tweede niet. De AI Act deelt daarom <b>toepassingen</b> in vier niveaus in. Hoe hoger het risico, hoe strenger de regels.</p>`);
    let i = 0, k = null; const n = APP14.length, d = demo(root, 'Welk niveau?', '<div data-u></div><div class="piramide14"></div><div class="bericht" role="status" style="margin-top:12px"></div><div class="rij" style="margin-top:12px"><button type="button" class="p" data-n>Volgende</button></div>'), P = $('.piramide14', d), FOUT = ['Dit niveau is enkel voor wat de wet verbiedt.', 'Dit niveau is voor toepassingen die iemands veiligheid, rechten of kansen sterk beïnvloeden.', 'Dit niveau is voor systemen waarbij vooral telt dat je weet dat het AI is.', 'Dit niveau is voor toepassingen zonder echte gevolgen voor mensen.'];
    P.innerHTML = LAAG14.map(([a, b], j) => `<button type="button" data-l="${j}"><b>${a}</b><small>${b}</small></button>`).join('');
    const teken = () => { const [t, j, w] = APP14[i], ok = k === j, m = $('.bericht', d); $('[data-u]', d).innerHTML = `<p><span class="zacht">${i + 1} van ${n}</span><br><b>${t}</b></p>`; P.querySelectorAll('button').forEach((b, x) => { b.className = k === x ? ok ? 'juist' : 'fout' : ''; }); m.className = `bericht ${k === null ? 'onzicht' : ok ? 'goed' : 'laat'}`; m.innerHTML = k === null ? '&nbsp;' : `<div><b>${ok ? 'Juist.' : 'Niet juist.'}</b> ${ok ? w : FOUT[k]}</div>`; const v = $('[data-n]', d); v.disabled = !ok; v.textContent = i === n - 1 ? 'Opnieuw' : 'Volgende'; };
    d.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.l) k = +b.dataset.l; else if ('n' in b.dataset) { i = (i + 1) % n; k = null; } else return; teken(); });
    let was = null; Vast.plan({ anker: d, n: n + 4, doe: q => { was ??= [i, k]; if (q < n) { i = q; k = APP14[q][1]; } else { i = 2; k = q - n; } teken(); }, herstel: () => { [i, k] = was ?? [i, k]; was = null; teken(); } }); teken();
    tekst(root, `<h2>Wat is verboden?</h2>
      <p>Artikel 5 verbiedt acht praktijken. De verboden gelden sinds februari 2025. Een boete kan oplopen tot 35 miljoen euro of 7% van de wereldwijde omzet.</p>
      <ol><li><b>Manipulatie</b> die mensen misleidt en ernstige schade veroorzaakt.</li><li><b>Misbruik van kwetsbaarheid</b>, zoals leeftijd, een handicap of armoede.</li><li><b>Social scoring</b> die leidt tot een onterechte of overdreven behandeling.</li><li><b>Misdrijven voorspellen</b> enkel op basis van een profiel of persoonlijkheid.</li><li><b>Gezichten verzamelen</b> van het internet of van camera’s, om er een databank mee te maken.</li><li><b>Emotieherkenning</b> op het werk en in het onderwijs, behalve om medische redenen of voor de veiligheid.</li><li><b>Biometrische indeling</b> om bijvoorbeeld afkomst, politieke voorkeur, geloof of seksuele geaardheid af te leiden.</li><li><b>Gezichtsherkenning in real time</b> door de politie op openbare plaatsen, met enkele strikte uitzonderingen.</li></ol>
      <p>In 2026 kwam er een verbod bij op AI-systemen die intieme deepfakes maken zonder toestemming.</p>
      ${kader('Wat is hoog risico?', '<p>AI in deze gebieden: kritieke infrastructuur, onderwijs, werk, essentiële diensten zoals krediet, politie, migratie, justitie en democratie. Ook AI die instaat voor de veiligheid van een product, zoals bij een operatierobot.</p>')}`);
    check(root, 'Is gezichtsherkenning altijd verboden in de EU?', [['Ja, de techniek is verboden', 'De wet kijkt naar het gebruik.'], ['Nee, het hangt af van het gebruik', 'Je gsm ontgrendelen met je gezicht mag. Een databank maken met gezichten van het internet mag niet.'], ['Nee, er zijn geen regels voor gezichtsherkenning']], 1);
  },
});

deel(14, 17, 'plichten', 'Plichten en planning', {
  lead: 'Wie een systeem met een hoog risico maakt, moet <b>vooraf aantonen</b> dat het aan de eisen voldoet.',
  bron: 'Slides 14 · Verordening (EU) 2024/1689',
  bouw(root) {
    tekst(root, `<h2>Een voorbeeld: cv’s sorteren</h2><p>Een bedrijf verkoopt een systeem dat cv’s sorteert. Dat is hoog risico. De wet legt zeven eisen op.</p>`);
    add(root, `<section class="vak">${tabel(['Eis', 'Voor het cv-systeem'], [['<b>Risicobeheer</b>', 'Ga na wat er kan misgaan, ook na de verkoop.'], ['<b>Databeheer</b>', 'Gebruik representatieve cv’s, en onderzoek ze op bias.'], ['<b>Documentatie</b>', 'Beschrijf hoe het systeem werkt en getest is.'], ['<b>Logs</b>', 'Bewaar automatisch wat het systeem deed.'], ['<b>Transparantie</b>', 'Leg de werkgever uit wat het systeem wel en niet kan.'], ['<b>Menselijke controle</b>', 'Een mens kan de rangschikking negeren of het systeem stoppen.'], ['<b>Nauwkeurigheid en beveiliging</b>', 'Meet de fouten, en bescherm het systeem tegen aanvallen.']])}</section>`);
    tekst(root, `<p>Voor het systeem op de markt komt, moet het een beoordeling doorstaan en een CE-markering krijgen. Wie nadeel ondervindt van een beslissing met een systeem met een hoog risico, heeft recht op een <b>uitleg</b>.</p>
      <h2>Grote modellen voor algemeen gebruik</h2>
      <p>Een language model kan voor duizenden toepassingen dienen. Daarom zijn er aparte regels voor <b>general-purpose AI</b>. De maker moet documentatie geven, het auteursrecht respecteren, en een samenvatting publiceren van de trainingsdata.</p>
      <p>De zwaarste modellen hebben een <b>systemic risk</b>. Dat vermoedt de wet vanaf 10²⁵ berekeningen tijdens de training. De makers moeten hun model laten aanvallen door testers (<i>red-teaming</i>), incidenten melden en het goed beveiligen.</p>
      <h2>Transparantie voor iedereen</h2>
      <p>Een chatbot moet zeggen dat hij AI is. Deepfakes moeten een label krijgen. De makers van generative AI moeten hun uitvoer zo merken dat een computer ze kan herkennen.</p>
      <h2>Wanneer geldt wat?</h2>`);
    add(root, `<section class="vak">${tabel(['Datum', 'Wat?'], [['augustus 2024', 'De wet treedt in werking.'], ['februari 2025', 'De verboden praktijken gelden.'], ['augustus 2025', 'De regels voor general-purpose AI gelden.'], ['augustus 2026', 'De regels voor transparantie gelden. Generatoren die al bestonden, krijgen nog enkele maanden om hun uitvoer te merken.'], ['december 2027', 'De regels voor hoog risico gelden. Eerst was dat augustus 2026.'], ['augustus 2028', 'Ze gelden ook voor AI in producten zoals liften en speelgoed.']], { cls: 'smal' })}</section>`);
    tekst(root, `<h2>Een compromis</h2>
      <p>Het uitstel komt van de <b>Digital Omnibus</b>, een aanpassing uit 2026. Er is kritiek van twee kanten:</p>
      <ul><li>Bedrijven vrezen dat strenge regels Europa minder competitief maken.</li><li>Burgerrechtenorganisaties vinden dat systemen met een hoog risico nu te lang zonder toezicht blijven.</li></ul>
      <p>Andere landen kiezen anders. Volgens de slides willen de Verenigde Staten op federaal niveau zo weinig mogelijk regels. De Verenigde Naties overleggen, maar kunnen landen moeilijk verplichten.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Een bedrijf brengt in 2026 een systeem voor kredietscores op de markt. Welke regels van de AI Act gelden dan al?', juist: 1, uitleg: 'De eisen voor hoog risico gelden pas vanaf december 2027. De verboden gelden al sinds 2025.', opties: [['Alle regels'], ['Onder meer de verboden, maar nog niet de eisen voor hoog risico'], ['Geen enkele']] },
      { v: 'Waarom zijn er aparte regels voor general-purpose AI?', juist: 0, uitleg: 'De indeling in niveaus kijkt naar de toepassing, maar die ligt bij zulke modellen niet vast.', opties: [['Je weet vooraf niet waarvoor men het model gebruikt'], ['Zulke modellen zijn verboden'], ['Zulke modellen hebben nooit een risico']] },
    ]);
  },
});

const DEBAT14 = [['Verbieden we superintelligentie tot ze bewezen veilig is?', ['Een fout kan onomkeerbaar zijn. Bij zo’n risico test je eerst.', 'Bij medicijnen en vliegtuigen eisen we ook vooraf een bewijs.'], ['Niemand kan precies zeggen wat superintelligentie is, dus is een verbod moeilijk te controleren.', 'Een land dat zich niet aan het verbod houdt, krijgt een voorsprong.'], 'Wie beslist of het bewijs volstaat?'],
  ['Was het uitstel van de AI Act verstandig?', ['Bedrijven en toezichthouders waren nog niet klaar, en de normen ontbraken.', 'Slechte uitvoering van een goede wet helpt niemand.'], ['Mensen worden vandaag al beoordeeld door systemen met een hoog risico.', 'Uitstel beloont wie zich niet voorbereidde.'], 'Welke schade kan er gebeuren tussen nu en december 2027?'],
  ['Is de fabrikant altijd aansprakelijk als een robottaxi een ongeval veroorzaakt?', ['De passagier rijdt niet, en kan het ongeval niet vermijden.', 'Zo heeft de fabrikant een sterke reden om de auto veilig te maken.'], ['Een ongeval kan ook komen door slecht onderhoud of door anderen.', 'Te veel risico kan een techniek tegenhouden die levens redt.'], 'Hoe veilig is veilig genoeg?'],
  ['Zijn language models de weg naar algemene intelligentie?', ['Ze werden veel sneller beter dan de meeste experts dachten.', 'Met tools en redeneren lossen ze steeds langere taken op.'], ['Ze leren uit tekst, en niet uit handelen in de wereld.', 'Ze geven geen garantie dat een redenering klopt.'], 'Welk resultaat zou jou van mening doen veranderen?'],
  ['Kunnen we AI bouwen waarvan we het gedrag kunnen bewijzen?', ['Voor delen kan het: een zoekalgoritme of een logische solver heeft bewezen eigenschappen.', 'Je kan een onbetrouwbaar systeem laten controleren door een betrouwbaar.'], ['Een neural network heeft geen leesbare regels om te bewijzen.', 'Je moet eerst precies opschrijven wat “goed gedrag” is, en dat is het moeilijkste.'], 'Wat bewijs je: het systeem, of de specificatie?']];
deel(14, 18, 'zelf', 'Zelf het debat voeren', {
  lead: 'Je hoeft het niet eens te zijn met een argument om het <b>goed te kunnen uitleggen</b>.',
  bron: 'Slides 14',
  bouw(root) {
    tekst(root, `<h2>Zo bouw je een standpunt op</h2>
      <ol><li><b>Wat</b> bedoel je precies? Over welk systeem en welk gebruik gaat het?</li><li><b>Wie</b> heeft er voordeel bij, en wie draagt het risico?</li><li>Wat is een <b>feit</b>, en wat is een voorspelling of een waarde?</li><li>Wat is het <b>sterkste argument</b> van de andere kant?</li><li>Welke <b>maatregel</b> stel je voor, en wie controleert ze?</li></ol>
      <h2>Vijf vragen</h2><p>Ze zijn gebaseerd op de discussievragen in de slides. Bedenk eerst zelf een argument voor en een argument tegen. Er staat geen juist antwoord bij, want dat is er niet.</p>`);
    const d = demo(root, 'Argumenten voor en tegen'); let i = 0, open = false; const u = add(d, '<div></div><div class="rij" style="margin-top:12px"><button type="button" class="p" data-o>Toon argumenten</button><button type="button" data-n>Volgende vraag</button></div>') && d;
    const vak14 = add(d, '<div></div>'); d.insertBefore(vak14, $('[data-o]', d).closest('.rij'));
    const lijst = l => `<ul>${l.map(x => `<li>${x}</li>`).join('')}</ul>`, teken = () => { const [v, a, b, q] = DEBAT14[i]; vak14.innerHTML = `<p><span class="zacht">Vraag ${i + 1} van ${DEBAT14.length}</span><br><b>${v}</b></p><div class="${open ? '' : 'onzicht'}"><div class="takken"><div class="tak"><b>Voor</b>${lijst(a)}</div><div class="tak"><b>Tegen</b>${lijst(b)}</div></div><p style="margin-top:12px"><b>Denk verder:</b> ${q}</p></div>`; $('[data-o]', u).disabled = open; };
    d.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; if ('o' in b.dataset) open = true; else if ('n' in b.dataset) { i = (i + 1) % DEBAT14.length; open = false; } teken(); });
    let was = null; Vast.plan({ anker: vak14, n: DEBAT14.length, doe: q => { was ??= [i, open]; i = q; open = true; teken(); }, herstel: () => { [i, open] = was ?? [i, open]; was = null; teken(); } }); teken();
    const o = [['Feit'], ['Voorspelling'], ['Waarde']];
    quiz(root, 'Feit, voorspelling of waarde?', [
      { v: '“In 2030 doet AI de helft van alle kantoorwerk.”', juist: 1, uitleg: 'Dit gaat over de toekomst. Je kan het nu niet meten.', opties: o },
      { v: '“Een machine mag nooit beslissen over leven en dood.”', juist: 2, uitleg: 'Dit zegt wat mag en niet mag. Geen enkele meting bewijst het.', opties: o },
      { v: '“In een experiment losten medewerkers met AI 14% meer problemen per uur op.”', juist: 0, uitleg: 'Dit is gemeten. Je kan de studie nakijken.', opties: o },
    ]);
  },
});

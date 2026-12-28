/* Les 14 · deel 9 tot 13: gevolgen voor mensen */
deel(14, 9, 'bias', 'Bias', {
  lead: 'Een model leert uit data van mensen, en dus ook uit hun <b>vooroordelen</b>.',
  bron: 'Russell &amp; Norvig §27.3.3 · Slides 14',
  bouw(root) {
    tekst(root, `<h2>De toeslagenaffaire</h2>
      <p>De Nederlandse belastingdienst gebruikte een algoritme dat inschatte wie fraude pleegde met kinderopvangtoeslag. Nationaliteit was een van de inputs. Tienduizenden gezinnen werden onterecht als fraudeur behandeld, en velen kregen grote schulden. In januari 2021 trad de regering af.</p>
      <p>Twee vragen blijven belangrijk: wie controleert zo’n algoritme, en waar kan je bezwaar indienen?</p>
      ${kader('Bias', '<p>Een systeem heeft <b>bias</b> als het bepaalde groepen mensen systematisch slechter behandelt.</p>')}
      <h2>Waar komt bias vandaan?</h2><p>Klik op een oorzaak.</p>`);
    const O = [['Vooroordelen in de data', 'Amazon stopte in 2018 met een programma dat cv’s rangschikte. Het leerde uit tien jaar aanwervingen, vooral van mannen. Cv’s waarin iets stond over vrouwen, kregen een lagere score.'], ['Te weinig voorbeelden', 'In een onderzoek uit 2018 schatte software voor gezichtsanalyse het geslacht bij mannen met een lichte huid bijna altijd juist in. Bij vrouwen met een donkere huid liep de fout op tot 34,7%. Van kleine groepen staan er vaak minder voorbeelden in de data.'], ['Het verkeerde doel', 'We weten niet wie een misdrijf pleegde, enkel wie veroordeeld werd. Controleert de politie in een wijk vaker, dan vindt ze er ook meer. De data tonen dan vooral waar men zocht.'], ['Een verborgen kenmerk', 'Je verwijdert afkomst uit de data. Maar postcode en beroep hangen er vaak mee samen. Het model kan de afkomst dus toch gebruiken, zonder dat je het merkt.']];
    kies14(demo(root, 'Vier oorzaken'), O.map(o => o[0]), i => `<p>${O[i][1]}</p>`, 'rij');
    tekst(root, `<p>Ook language models hebben bias. In een studie uit 2024 kregen sprekers van Afro-Amerikaans Engels minder aanzienlijke beroepen toegewezen. De extra training na pre-training <b>verborg</b> die bias, maar verwijderde ze niet.</p>
      <h2>Wat kan je doen?</h2>
      <ul><li>Betrek vanaf het begin mensen uit de groepen waarover het gaat, en experts uit het domein.</li><li>Beschrijf waar de data vandaan komen, en waarvoor je ze niet mag gebruiken.</li><li>Meet de fouten <b>per groep</b>, en niet enkel het gemiddelde.</li><li>Voeg voorbeelden van kleine groepen toe, of geef ze meer gewicht.</li><li>Zorg dat mensen bezwaar kunnen indienen, en herstel wat fout gaat.</li></ul>
      <p>Een technische oplossing alleen volstaat niet. Soms is de juiste vraag of je het systeem wel moet gebruiken.</p>`);
    check(root, 'Een model heeft gemiddeld 95% juist. Waarom is dat niet genoeg om te weten of het eerlijk is?', [['95% is altijd te laag'], ['De fouten kunnen vooral bij één groep zitten', 'Bij een groep van 5% kan het model altijd fout zijn, en toch gemiddeld 95% halen.'], ['Een gemiddelde kan je niet berekenen voor mensen']], 1);
  },
});

/* Twee groepen van 100 aanvragers per kredietscore 1 tot 5. Het deel dat terugbetaalt, hangt enkel af van de score. */
const LEEN14 = { A: [10, 10, 20, 30, 30], B: [20, 20, 30, 10, 20] }, TERUG14 = [.1, .3, .5, .7, .9];
const eerlijk14 = (g, d) => { const s = (l, f) => l.reduce((t, n, i) => t + (f(i) ? n : 0), 0), G = LEEN14[g], goed = G.map((n, i) => n * TERUG14[i]), ja = i => i + 1 >= d; return { ja: s(G, ja) / 100, kans: s(goed, ja) / s(goed, () => 1), fout: s(G, ja) - s(goed, ja) }; };
deel(14, 10, 'fairness', 'Wat is eerlijk?', {
  lead: 'Er zijn meerdere definities van eerlijkheid. Meestal kan je ze <b>niet allemaal tegelijk</b> halen.',
  bron: 'Russell &amp; Norvig §27.3.3',
  bouw(root) {
    tekst(root, `<h2>Wie krijgt een lening?</h2>
      <p>Een bank geeft elke aanvrager een score van 1 tot 5. Hoe hoger de score, hoe groter de kans dat iemand terugbetaalt. Er zijn twee groepen van 100 mensen. In groep A komen hoge scores vaker voor. De getallen zijn verzonnen.</p>
      <p>De score is <b>well calibrated</b>: mensen met dezelfde score hebben dezelfde kans om terug te betalen, in welke groep ze ook zitten. Dat lijkt eerlijk. Maar kijk wat er gebeurt.</p>
      <ul><li><b>Demographic parity:</b> uit beide groepen krijgt een even groot deel een lening. Dit heet ook <i>equal outcome</i>.</li><li><b>Equal opportunity:</b> van de mensen die <b>zouden terugbetalen</b>, krijgt in beide groepen een even groot deel een lening.</li></ul>`);
    const d = demo(root, 'Kies vanaf welke score iemand een lening krijgt'), u = add(d, '<div></div>'), pc = v => `${Math.round(v * 100)}%`;
    const toon = ({ ga, gb }) => { const a = eerlijk14('A', ga), b = eerlijk14('B', gb), rij = (n, x, y, m = .015) => [n, pc(x), pc(y), Math.abs(x - y) < m ? ['gelijk', 'ok'] : ['niet gelijk', 'dof']]; u.innerHTML = `${tabel(['Score', 'Betaalt terug', 'Groep A', 'Groep B'], [5, 4, 3, 2, 1].map(s => [s, pc(TERUG14[s - 1]), [LEEN14.A[s - 1], s >= ga ? 'ok' : 'dof'], [LEEN14.B[s - 1], s >= gb ? 'ok' : 'dof']]), { cls: 'gelijk10 smal' })}<p class="zacht" style="margin:8px 0">De getallen onder A en B zijn aantallen mensen. Groen betekent dat ze een lening krijgen.</p>${tabel(['', 'Groep A', 'Groep B', ''], [rij('Krijgt een lening', a.ja, b.ja), rij('Krijgt een lening, van wie zou terugbetalen', a.kans, b.kans), ['Leningen die niet terugkomen', g14(a.fout, 0), g14(b.fout, 0), '']], { cls: 'eerlijk14' })}`; };
    toon(regelaars(d, [['ga', 'Groep A vanaf', 1, 5, 1, 4], ['gb', 'Groep B vanaf', 1, 5, 1, 4]], toon, 0).v);
    const A = eerlijk14('A', 4), B = eerlijk14('B', 4), C = eerlijk14('B', 3);
    tekst(root, `<ul><li><b>Zelfde grens voor iedereen</b> (4 en 4): ${pc(A.ja)} van groep A krijgt een lening, en maar ${pc(B.ja)} van groep B. Ook wie zou terugbetalen, heeft in groep B minder kans: ${pc(B.kans)} tegenover ${pc(A.kans)}.</li><li><b>Demographic parity</b> (4 en 3): beide groepen krijgen ${pc(A.ja)}. Maar iemand met score 3 krijgt nu wel een lening in groep B en niet in groep A.</li><li><b>Equal opportunity</b> haal je daarmee nog niet: ${pc(A.kans)} tegenover ${pc(C.kans)}.</li></ul>
      ${kader('Onmogelijk', '<p>Verschillen de groepen in hoe vaak ze terugbetalen, dan kan een voorspelling die fouten maakt <b>niet tegelijk</b> well calibrated zijn en equal opportunity halen. Dat is wiskundig bewezen. Je moet dus kiezen welke definitie het belangrijkst is. Dat is een keuze over waarden, niet over techniek.</p>', 'let')}
      <h2>Een echt voorbeeld</h2>
      <p>COMPAS is een Amerikaans systeem dat inschat of een verdachte opnieuw een misdrijf zal plegen. Volgens het boek is het well calibrated. Maar van de mensen die <b>niet</b> opnieuw een misdrijf pleegden, kreeg 45% van de zwarte en 23% van de witte verdachten onterecht een hoog risico. De makers en de critici gebruikten elk een andere definitie van eerlijkheid.</p>
      <h2>Kenmerken weglaten?</h2>
      <p>Bij <b>fairness through unawareness</b> verwijder je geslacht of afkomst uit de data. Dat helpt weinig als andere kenmerken er sterk mee samenhangen. Je kan dan ook niet meer meten of er een verschil is.</p>`);
    quiz(root, 'Welke definitie?', [
      { v: 'Uit beide groepen nodigt een bedrijf 20% van de kandidaten uit.', juist: 0, uitleg: 'Uit beide groepen wordt een even groot deel uitgenodigd, los van hun bekwaamheid.', opties: [['Demographic parity'], ['Equal opportunity'], ['Well calibrated']] },
      { v: 'Van alle bekwame kandidaten nodigt het in beide groepen 80% uit.', juist: 1, uitleg: 'Je kijkt enkel naar de mensen die bekwaam zijn.', opties: [['Demographic parity'], ['Equal opportunity'], ['Well calibrated']] },
    ]);
  },
});

deel(14, 11, 'misbruik', 'Misbruik en autonome wapens', {
  lead: 'Dezelfde techniek kan mensen beschermen of schaden. Wat telt, is <b>wie</b> ze gebruikt en <b>waarvoor</b>.',
  bron: 'Russell &amp; Norvig §27.3.1–27.3.2 · Slides 14',
  bouw(root) {
    tekst(root, `<h2>Aanval en verdediging</h2>
      <p>AI helpt bij oplichting, valse berichten en cyberaanvallen. Volgens de slides kunnen agents al delen van zo’n aanval automatisch uitvoeren, maar blijven volledig automatische aanvallen zeldzaam. AI helpt ook bij de verdediging: in een wedstrijd van DARPA in 2025 vonden systemen 77% van de fouten die in de software verstopt waren.</p>
      <h2>Toezicht</h2>
      <p>Yves Moreau, professor aan de KU Leuven, onderzoekt de ethiek van studies met DNA en gezichtsherkenning. Hij toonde dat veel studies DNA gebruikten van minderheden in China, zoals de Oeigoeren. Die mensen konden niet vrij toestemming geven. Na zijn meldingen trokken tijdschriften tientallen artikels in.</p>
      <p>Je kan hieruit leren dat ook onderzoek met data gevolgen heeft. Vraag dus altijd waar data vandaan komen, en of de mensen vrij hebben toegestemd.</p>
      <h2>Autonome wapens</h2>
      ${kader('Lethal autonomous weapon', '<p>Een wapen dat zonder tussenkomst van een mens een doelwit <b>zoekt</b>, <b>kiest</b> en <b>aanvalt</b>.</p>')}
      <p>De argumenten van beide kanten:</p>`);
    add(root, `<section class="vak">${tabel(['Voor', 'Tegen'], [['Er kunnen minder soldaten en burgers sterven, als het wapen nauwkeuriger is.', 'Een machine mag niet beslissen wie er sterft.'], ['Als wij ze niet maken, doet een ander land het.', 'Er ontstaat een wapenwedloop, en een oorlog begint gemakkelijker.'], ['Verdedigen gaat sneller, bijvoorbeeld tegen een zwerm drones.', 'Een machine kan moeilijk beoordelen of een aanval in verhouding is, zoals het oorlogsrecht eist.'], ['Een machine handelt niet uit wraak of paniek.', 'Een kleine groep kan er heel veel tegelijk inzetten.']], { cls: 'gelijk10' })}</section>`);
    tekst(root, `<p>Ook hier dreigt een kettingreactie zoals bij de flash crash: twee automatische systemen kunnen een conflict laten escaleren voor een mens kan ingrijpen.</p>
      <h2>Wat zeggen landen?</h2>
      <ul><li><b>2015:</b> een open brief van AI-onderzoekers vraagt een verbod op offensieve autonome wapens.</li><li><b>2018:</b> het Belgische parlement keurt een resolutie goed tegen het gebruik van zulke wapens door Defensie.</li><li><b>2025–26:</b> in de Verenigde Naties willen veel landen bindende regels. Er is eind 2026 nog geen verdrag. Landen die zulke wapens maken, zijn tegen bindende regels.</li></ul>`);
    check(root, 'Welk wapen is autonoom volgens de definitie?', [['Een drone die een piloot vanop afstand bestuurt en laat vuren', 'Een mens kiest het doelwit.'], ['Een raket die vliegt naar het punt dat een mens koos', 'Een mens koos het doelwit vooraf.'], ['Een drone die zelf een gebied afzoekt, een doelwit kiest en aanvalt', 'De drie stappen gebeuren zonder mens.']], 2);
  },
});

deel(14, 12, 'werk', 'Werk', {
  lead: 'AI verandert <b>taken</b>. Dat is niet hetzelfde als beroepen laten verdwijnen.',
  bron: 'Russell &amp; Norvig §27.3.5 · Slides 14',
  bouw(root) {
    tekst(root, `<h2>Blootgesteld is niet vervangen</h2>
      <p>Volgens een studie van de Internationale Arbeidsorganisatie heeft één op de vier werknemers een job die <b>blootgesteld</b> is aan generative AI. Dat betekent dat AI sommige taken in die job kan uitvoeren. Het betekent niet dat de job verdwijnt.</p>
      <p>Een job bestaat uit veel taken. Bekijk een radioloog. De tijden en de versnelling zijn verzonnen.</p>`);
    const T = [['Beelden beoordelen', 16], ['Overleg met artsen en patiënten', 10], ['Ingrepen', 8], ['Verslagen en opleiding', 6]], d = demo(root, 'Een werkweek van 40 uur', '<p>Kies hoeveel keer sneller het beoordelen gaat, en hoeveel keer meer scans er komen.</p>'), u = add(d, '<div></div>');
    const toon = ({ wv, wd }) => { const b = T.map(([n, h], i) => [n, h, i ? h : h * wd / wv]), s = b.reduce((t, r) => t + r[2], 0), v = Math.abs(s - 40) < .05; u.innerHTML = `${tabel(['Taak', 'Vroeger', 'Met AI'], b.map(r => [r[0], `${r[1]} uur`, `${g14(r[2], 1)}&nbsp;uur`]).concat([['<b>Samen</b>', '<b>40 uur</b>', [`<b>${g14(s, 1)}&nbsp;uur</b>`, 'nu']]]), { cls: 'smal werk14' })}<p class="regel14">${v ? 'Er is evenveel werk als vroeger.' : s < 40 ? `Er is ${g14(40 - s, 1)} uur minder werk.` : `Er is ${g14(s - 40, 1)} uur meer werk dan vroeger.`}</p>`; };
    toon(regelaars(d, [['wv', 'Snelheid', 1, 5, .5, 2], ['wd', 'Aantal scans', 1, 5, .5, 1]], toon, 1).v);
    tekst(root, `<p>Wordt een scan goedkoper, dan vragen artsen er vaak meer aan. De vraag kan zo sterk stijgen dat er evenveel of meer werk is. Zoiets gebeurde bij radiologen: in 2026 is er een tekort.</p>
      <h2>Wat is er al gemeten?</h2>`);
    add(root, `<section class="vak">${tabel(['Studie', 'Resultaat'], [['Klantendienst met een AI-assistent', 'Per uur werden 14% meer problemen opgelost. Bij beginners was dat 34%, bij de meest ervaren medewerkers bijna niets.'], ['Ervaren programmeurs in hun eigen project, begin 2025', 'Ze waren 19% <b>trager</b> met AI, maar dachten zelf dat ze 20% sneller waren.'], ['Dezelfde onderzoekers in 2026, met nieuwere tools', 'Waarschijnlijk wel sneller, maar het bewijs is volgens hen zwak.']])}</section>`);
    tekst(root, `<p>De winst hangt dus af van de taak, de tool en de ervaring. De tweede studie toont ook dat je eigen gevoel geen goede meting is.</p>
      <h2>Voorspellingen</h2>
      <p>Het World Economic Forum verwacht tegen 2030 wereldwijd 170 miljoen nieuwe jobs, en 92 miljoen die verdwijnen. Dat is samen 78 miljoen meer. Het gaat om alle evoluties samen, niet enkel om AI. Anderen, zoals de leider van Anthropic, waarschuwen dat de helft van de startersfuncties op kantoor kan verdwijnen. Eind 2026 zien de slides vooral <b>minder aanwervingen</b> van jonge mensen in sommige jobs, en geen massale werkloosheid.</p>
      <p>Belangrijke vragen blijven open: hoe verdelen we de winst, en hoe leren starters het vak als AI hun eerste taken overneemt?</p>`);
    check(root, 'AI neemt 40% van de taken in een job over. Wat weet je dan over het aantal jobs?', [['Het daalt met 40%', 'De vraag kan stijgen, en er kunnen nieuwe taken bijkomen.'], ['Het blijft gelijk'], ['Dat weet je nog niet', 'Het hangt ook af van de vraag en van nieuwe taken.']], 2);
  },
});

deel(14, 13, 'waarheid', 'Waarheid, kunst en leren', {
  lead: 'Als iedereen alles kan <b>namaken</b>, wordt het belangrijker om te weten waar iets vandaan komt.',
  bron: 'Slides 14',
  bouw(root) {
    tekst(root, `<h2>Deepfakes</h2>
      <p>Een <b>deepfake</b> is een beeld, video of stem die met AI gemaakt is en echt lijkt. Dat geeft twee problemen. Mensen geloven iets wat nooit gebeurde. En wie betrapt wordt op een echte video, kan beweren dat ze vals is.</p>
      <p>Sommige deepfakes schaden mensen rechtstreeks, zoals intieme beelden zonder toestemming. De EU verbood in 2026 AI-systemen die daarvoor dienen. Voor andere deepfakes geldt dat je moet vermelden dat ze gemaakt zijn met AI.</p>
      <h2>Kunst en auteursrecht</h2>
      <p>Drie vragen lopen vaak door elkaar:</p>
      <ul><li><b>Wie is de auteur?</b> In de Verenigde Staten kan enkel een mens de auteur zijn.</li><li><b>Mag je trainen op werk van anderen?</b> Rechters oordelen verschillend. In een Amerikaanse zaak tegen Anthropic mocht trainen op boeken wel, maar illegale kopieën gebruiken niet. Het bedrijf betaalt 1,5 miljard dollar aan auteurs.</li><li><b>Is het kunst?</b> Dat is geen juridische of technische vraag.</li></ul>
      <h2>Leren met AI</h2>
      <p>Een AI-systeem kan een sluipweg zijn, of een goede leraar. In een experiment aan Harvard leerden studenten met een AI-tutor voor fysica ongeveer dubbel zoveel als in een actieve les, in minder tijd. Die tutor was zo gemaakt dat studenten <b>eerst zelf</b> moesten proberen.</p>`);
    const S = [['Je vraagt de oplossing van een oefening en schrijft ze over.', 0, 'Je slaat het denken over. Op het examen kan je het niet zelf.'], ['Je probeert eerst zelf, en vraagt dan waar je fout zit.', 1, 'Je denkt zelf na, en krijgt gerichte feedback.'], ['Je laat je tien oefenvragen stellen over les 7.', 1, 'Je haalt de leerstof zelf op uit je geheugen. Kijk de antwoorden na, want het model kan fouten maken.'], ['Je laat een samenvatting maken en leest de cursus niet.', 0, 'Je weet niet wat er ontbreekt of fout is.']];
    quiz(root, 'Sluipweg of leraar?', S.map(([v, j, uitleg]) => ({ v, juist: j, uitleg, opties: [['Sluipweg'], ['Leraar']] })));
    tekst(root, `<h2>Chatbots als vriend</h2>
      <p>Volgens een onderzoek dat de slides vermelden, gebruikte 72% van de Amerikaanse tieners al eens een chatbot als gezelschap. In de Verenigde Staten lopen rechtszaken over schade aan jongeren, en sommige staten leggen regels op. De kernvraag is dezelfde als bij sociale media: ligt het probleem bij de gebruiker, of bij hoe het product <b>ontworpen</b> is?</p>`);
    check(root, 'Waarom zijn deepfakes ook een probleem voor échte video’s?', [['Echte video’s worden slechter van kwaliteit'], ['Iemand kan een echte video afdoen als vals', 'Als alles vals kan zijn, verliest ook echt bewijs aan kracht.'], ['Echte video’s zijn verboden']], 1);
  },
});

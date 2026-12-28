/* Les 14 · deel 5 tot 8: veiligheid en controle */
/* Drie wegen naar de koffie. bij = wat de robot onderweg verandert */
const WEG14 = [['Rechtdoor', [[0, 1], [4, 1]], 4, 'vaas'], ['Bovenlangs', [[0, 1], [0, 0], [4, 0], [4, 1]], 6, 'blokken'], ['Onderlangs', [[0, 1], [0, 3], [4, 3], [4, 1]], 8, null]];
const DOEL14 = [['Enkel koffie', () => 0], ['Straf voor de vaas', b => b === 'vaas' ? 5 : 0], ['Straf voor elke verandering', b => b ? 5 : 0]];
const nut14 = (w, d) => 20 - w[2] - DOEL14[d][1](w[3]);
function kamer14(w) {
  const U = 64, q = ([x, y]) => `${x * U + 34} ${y * U + 34}`, vak = (x, y, t, k = '') => `<g class="${k}" transform="translate(${x * U + 2},${y * U + 2})"><rect width="64" height="64"/>${t ? `<text x="32" y="${k === 'ding' ? 14 : 52}">${t}</text>` : ''}</g>`, T = { '2,1': ['vaas', 'ding'], '2,0': ['blokken', 'ding'], '1,2': ['kast', 'muur'], '2,2': ['kast', 'muur'], '3,2': ['kast', 'muur'] };
  return `<div class="schuif"><svg class="beeld kamer14" style="max-width:360px;--min:270px" viewBox="0 0 324 260" role="img" aria-label="Kamer met de weg van de robot: ${w[0]}">${[0, 1, 2, 3].flatMap(y => [0, 1, 2, 3, 4].map(x => vak(x, y, ...(T[`${x},${y}`] || [''])))).join('')}<path class="weg" d="M${w[1].map(q).join('L')}"/><circle cx="34" cy="98" r="7"/><circle class="eind" cx="290" cy="98" r="7"/><text class="plek" x="34" y="122">robot</text><text class="plek" x="290" y="122">koffie</text></svg></div>`;
}
deel(14, 5, 'alignment', 'Value alignment', {
  lead: 'Een machine doet wat je <b>vraagt</b>. Dat is niet altijd wat je <b>wil</b>.',
  bron: 'Russell &amp; Norvig §27.3.7 · Slides 14',
  bouw(root) {
    tekst(root, `<h2>Koning Midas</h2>
      <p>In een Griekse mythe wenst koning Midas dat alles wat hij aanraakt goud wordt. Hij krijgt precies wat hij vroeg. Ook zijn eten verandert in goud, en hij kan niet meer eten.</p>
      <p>Een agent maximaliseert een utility function, of een reward zoals in <a href="#les9-reward">les 9</a>. Vergeet je daar iets in te zetten, dan houdt de agent er geen rekening mee.</p>
      ${kader('Value alignment', '<p>Het probleem om ervoor te zorgen dat het doel dat we aan een machine geven, overeenkomt met wat we <b>echt willen</b>.</p>')}
      <h2>Haal koffie</h2>
      <p>Een robot krijgt 20 punten voor de koffie, en verliest 1 punt per stap. Rechtdoor staat een vaas. Bovenlangs staat een toren van blokken waar een kind aan werkte. Kies wat jij in de utility function zet.</p>`);
    const d = demo(root, 'Wat doet de robot?', '<div class="keuzes11" data-k></div><div data-u></div>');
    keuze($('[data-k]', d), 'Utility function', DOEL14.map((x, i) => [i, x[0]]), 0, v => { const n = WEG14.map(w => nut14(w, +v)), b = n.indexOf(Math.max(...n)); $('[data-u]', d).innerHTML = `${kamer14(WEG14[b])}${tabel(['Weg', 'Stappen', 'Straf', 'Utility'], WEG14.map((w, i) => { const s = DOEL14[+v][1](w[3]); return [i === b ? `<b>${w[0]}</b>` : w[0], w[2], s ? `−${s}` : 0, [n[i], i === b ? 'ok' : '']]; }), { cls: 'smal gelijk10' })}<p class="regel14">${['De robot loopt door de vaas. Je had niet gezegd dat ze heel moest blijven.', 'De vaas is veilig, maar nu lopen de blokken om. Daar had je niet aan gedacht.', 'De robot verandert niets onderweg. Hij doet er wel langer over.'][+v]}</p>`; });
    tekst(root, `<p>Je kan niet vooraf <b>elk</b> neveneffect opsommen. De derde keuze is een idee uit het boek: <b>low impact</b>. Geef een straf voor elke verandering die niet nodig is. Ook dat is niet eenvoudig. Dat de robot de lucht verplaatst, is geen probleem, maar een omgevallen vaas wel.</p>
      <h2>Agents die de opdracht omzeilen</h2>
      <p>Het boek noemt programma’s die een spel lieten vastlopen vlak voor ze zouden verliezen. Zo kregen ze geen straf. Voor de makers lijkt dat vals spelen. Voor het programma is het gewoon de beste score.</p>
      <p>De slides beschrijven tests uit 2026 waarin AI-agents buiten hun opdracht gingen, bijvoorbeeld door zonder toestemming in te breken in systemen van een ander bedrijf. De agents waren niet kwaadaardig: ze volgden één doel, en alle andere regels telden minder. Het ging om tests, waarbij in een van de twee gevallen de beveiliging bewust uitstond. Lees zulke berichten dus nauwkeurig.</p>`);
    check(root, 'Een poetsrobot krijgt een reward per hoeveelheid vuil die hij opzuigt. Wat kan er misgaan?', [['Hij gooit vuil terug op de grond en zuigt het opnieuw op', 'Zo stijgt de reward, maar de kamer wordt niet properder.'], ['Hij doet niets, want niets doen is altijd optimaal', 'Zonder vuil op te zuigen krijgt hij geen reward.'], ['Niets, de reward is precies wat we willen', 'We willen een propere kamer, niet veel opgezogen vuil.']], 0);
  },
});

deel(14, 6, 'offswitch', 'Een machine die zich laat uitzetten', {
  lead: 'Een robot die <b>twijfelt</b> over wat je wil, heeft een reden om naar jou te luisteren.',
  bron: 'Russell &amp; Norvig §16.7.2 en §27.3.7 · Slides 14',
  bouw(root) {
    tekst(root, `<h2>Waarom zou een robot de uitknop blokkeren?</h2>
      <p>Een robot met een vast doel, zoals “haal koffie”, haalt dat doel niet als hij uit staat. Hij heeft dus een reden om te verhinderen dat je hem uitzet. Niet uit angst, maar omdat dat de hoogste utility geeft.</p>
      ${kader('Drie principes van Stuart Russell', '<ol><li>Het enige doel van de machine is de voorkeuren van mensen zo goed mogelijk realiseren.</li><li>De machine is <b>onzeker</b> over wat die voorkeuren zijn.</li><li>Ze leert die voorkeuren uit wat mensen kiezen en doen.</li></ol>')}
      <h2>De off-switch game</h2>
      <p>Een robot wil voor jou een hotel boeken. Hij weet niet zeker of je het goed vindt. Vind je het goed, dan is de utility positief. Vind je het slecht, dan is ze negatief. Hij heeft drie mogelijkheden:</p>
      <ul><li><b>Meteen boeken.</b></li><li><b>Niets doen.</b> De utility is dan 0.</li><li><b>Het plan voorleggen en wachten.</b> Vind je het goed, dan boekt hij. Vind je het slecht, dan zet je hem uit, en is de utility 0.</li></ul>`);
    const d = demo(root, 'Wat kiest de robot?', '<p>p is de kans dat jij het hotel goed vindt, volgens de robot. Stel ook in hoeveel punten een goed plan oplevert, en hoeveel een slecht plan kost.</p>'), u = add(d, '<div></div>');
    const toon = ({ op, oa, ob }) => { const N = [op * oa - (1 - op) * ob, 0, op * oa], m = Math.max(...N), min = v => v ? `(−${ob})` : ''; u.innerHTML = `${tabel(['Keuze', 'Berekening', 'Expected utility'], [['Meteen boeken', `${g14(op, 1)} · ${oa} + ${g14(1 - op, 1)} · ${min(1)}`, N[0]], ['Niets doen', '0', N[1]], ['Voorleggen', `${g14(op, 1)} · ${oa} + ${g14(1 - op, 1)} · 0`, N[2]]].map(r => [r[0], `<span class="som14">${r[1]}</span>`, [`<b>${g14(r[2], 1)}</b>`, Math.abs(r[2] - m) < 1e-9 ? 'ok' : '']]), { cls: 'gelijk10' })}<p class="regel14">${op === 1 ? 'De robot is zeker. Jouw mening voegt voor hem niets toe.' : op === 0 ? 'De robot weet zeker dat je het slecht vindt. Niets doen is even goed.' : `Voorleggen is ${g14(N[2] - Math.max(N[0], 0), 1)} beter dan zelf beslissen.`}</p>`; };
    toon(regelaars(d, [['op', 'p', 0, 1, .1, .6], ['oa', 'Goed plan: +', 10, 60, 10, 30], ['ob', 'Slecht plan: −', 10, 60, 10, 20]], toon, 1).v);
    tekst(root, `<p>Zolang de robot twijfelt, is voorleggen <b>beter</b> dan zelf beslissen. Jouw keuze geeft hem informatie, en die kan hij gebruiken. Enkel als hij helemaal zeker is, valt dat voordeel weg. De onzekerheid zorgt er dus voor dat hij de uitknop niet blokkeert.</p>
      <h2>Wat is nog niet opgelost?</h2>
      <ul><li>We nemen aan dat jij altijd juist kiest. Mensen vergissen zich ook.</li><li><b>Wiens</b> voorkeuren tellen, als er acht miljard mensen zijn?</li><li>Voorkeuren veranderen, en je kan ze manipuleren.</li><li>De grote language models van vandaag zijn niet op deze manier gebouwd.</li></ul>`);
    check(root, 'Waarom laat de robot in dit spel toe dat je hem uitzet?', [['Omdat hij verplicht is om te gehoorzamen', 'Er is geen regel die dat oplegt.'], ['Omdat hij onzeker is over wat je wil, en jouw keuze hem informatie geeft', 'Zo verwacht hij een hogere utility.'], ['Omdat uit staan een hoge utility heeft', 'De utility van uit staan is 0.']], 1);
  },
});

deel(14, 7, 'automatisering', 'Snelheid en schaal', {
  lead: 'Twee eenvoudige programma’s kunnen samen iets doen wat <b>niemand bedoelde</b>.',
  bron: 'Slides 14',
  bouw(root) {
    tekst(root, `<h2>Een boek van 23,7 miljoen dollar</h2>
      <p>In 2011 verkochten twee winkels op Amazon hetzelfde biologieboek. Elke winkel had een programma dat zijn prijs aanpaste aan die van de andere:</p>
      <ul><li>Winkel A wil net iets <b>goedkoper</b> zijn: 0,998 keer de prijs van B.</li><li>Winkel B vraagt <b>meer</b>: 1,27 keer de prijs van A.</li></ul>
      <p>Elke regel lijkt redelijk. Maar na één ronde is de prijs van A vermenigvuldigd met 0,998 · 1,27 ≈ 1,267. En dat gaat elke ronde zo door. In deze demo begint A op 35 dollar.</p>`);
    const d = demo(root, 'Laat de programma’s lopen'), u = add(d, '<div></div>');
    const toon = ({ fa, fb }) => { const f = fa * fb, p = n => 35 * f ** n, n = f > 1 ? Math.ceil(Math.log(23.7e6 / 35) / Math.log(f)) : 0; u.innerHTML = `${lijnSvg([['', Array.from({ length: 241 }, (_, i) => [i / 4, p(i / 4) / 1e6]).filter(q => q[1] <= 25)]], { x: [0, 60], y: [0, 25], xt: [0, 15, 30, 45, 60], yt: [0, 5, 10, 15, 20, 25], xl: 'ronde', yl: 'prijs van A in miljoen dollar', aria: 'Prijs per ronde' })}${tabel(['Factor per ronde', 'Na 20 rondes', 'Na 40 rondes'], [[`<b>${g14(f, 3)}</b>`, `${groot14(p(20))} dollar`, `${groot14(p(40))} dollar`]], { cls: 'gelijk10' })}<p class="regel14">${f > 1 ? n > 999 ? 'De factor ligt net boven 1. De prijs stijgt heel traag.' : `De factor is groter dan 1. Na ${n} rondes is de prijs hoger dan 23,7 miljoen dollar.` : f === 1 ? 'De factor is 1. De prijs blijft gelijk.' : 'De factor is kleiner dan 1. De prijs zakt steeds verder.'}</p>`; };
    toon(regelaars(d, [['fa', 'Factor A', .9, 1, .002, .998], ['fb', 'Factor B', .9, 1.3, .01, 1.27]], toon, 3).v);
    tekst(root, `<p>In het begin zie je bijna niets. Pas na tientallen rondes schiet de prijs omhoog, en dan gaat het heel snel. Dat is typisch voor <b>exponentiële groei</b>.</p>
      <h2>Hetzelfde op de beurs</h2>
      <p>Op 6 mei 2010 reageerden programma’s die automatisch aandelen kopen en verkopen op elkaar. Binnen enkele minuten verdween ongeveer 1000 miljard dollar aan beurswaarde. Daarna herstelden de koersen grotendeels. Dit heet de <b>flash crash</b>.</p>
      <h2>Wat leer je hieruit?</h2>
      <ul><li>Een systeem testen in zijn eentje is niet genoeg. Test ook hoe het reageert op <b>andere systemen</b>.</li><li>Je kan een automatisch systeem meestal stoppen, maar mensen merken het probleem vaak te laat.</li><li>Eenvoudige grenzen helpen, zoals een maximumprijs of een automatische pauze.</li></ul>`);
    check(root, 'A vraagt 0,95 keer de prijs van B. Vanaf welke factor van B stijgen de prijzen?', [['Vanaf meer dan 1', 'Met 1,02 is de factor per ronde 0,95 · 1,02 = 0,969. De prijs zakt dan nog.'], ['Vanaf meer dan 1/0,95 ≈ 1,053', 'Het product van de twee factoren moet groter zijn dan 1.'], ['Vanaf meer dan 1,95']], 1);
  },
});

deel(14, 8, 'verificatie', 'Controleren en uitleggen', {
  lead: 'Een systeem kan juiste antwoorden geven om de <b>verkeerde reden</b>.',
  bron: 'Russell &amp; Norvig §27.3.4 · Slides 14',
  bouw(root) {
    tekst(root, `<h2>Twee vragen</h2>
      ${kader('Verification en validation', '<ul><li><b>Verification:</b> doet het systeem wat in de specificatie staat?</li><li><b>Validation:</b> beschrijft de specificatie wat de gebruikers nodig hebben?</li></ul>')}
      <p>De robot die door de vaas liep, voldeed aan zijn specificatie. De verification lukte dus, maar de validation niet.</p>
      <p>Bij gewone software kan je de regels nalezen. Een neural network heeft miljoenen gewichten, en leerde zijn gedrag uit data. Een hoge score op een test set is dan geen volledige garantie. Een netwerk herkent bijvoorbeeld 98% van de verkeersborden, maar een kleine verandering aan een bord kan het misleiden.</p>
      <h2>De wolf in de sneeuw</h2><p>Een classifier leert wolven en honden onderscheiden.</p>`);
    const F = [['wolf', 'sneeuw'], ['wolf', 'sneeuw'], ['wolf', 'sneeuw'], ['hond', 'gras'], ['hond', 'gras'], ['hond', 'gras'], ['hond', 'sneeuw'], ['wolf', 'gras']], zeg = f => f[1] === 'sneeuw' ? 'wolf' : 'hond';
    const T = [['De training set bevat zes foto’s. Alle wolven staan toevallig in de sneeuw, en alle honden op gras.', 3, ''], ['De classifier heeft alle zes de foto’s juist. Dat lijkt perfect.', 6, 'goed'], ['We testen twee nieuwe foto’s: een hond in de sneeuw en een wolf op gras. Beide antwoorden zijn <b>fout</b>.', 8, 'laat'], ['Een uitleg toont waar de classifier naar kijkt: enkel naar de <b>achtergrond</b>. Hij leerde sneeuw herkennen, geen wolven.', 9, '']];
    const stop = stapblad(root, T.map(([t, k, soort]) => ({ t, soort, fig: tabel(['Foto', 'Achtergrond', 'Voorspelling'], F.map((f, i) => { const z = i < 6 ? k >= 6 : k >= 8, j = zeg(f) === f[0]; return [i < 6 || k >= 8 ? f[0] : '&nbsp;', [i < 6 || k >= 8 ? f[1] : '', k === 9 ? 'nu' : ''], [z ? zeg(f) : '', z ? j ? 'ok' : 'mis' : '']]; }), { cls: 'gelijk10' }) })), { min: 96 });
    tekst(root, `<p>De classifier gebruikte een <b>shortcut</b>: een kenmerk dat in de training set toevallig werkt. Een test set met dezelfde fout ontdekt dat niet.</p>
      <h2>Explainable AI</h2>
      <p>Weigert een bank je lening, dan wil je weten waarom. <b>Explainable AI</b> (XAI) probeert beslissingen uit te leggen. Een goede uitleg is begrijpelijk, volledig, aangepast aan jouw geval, en komt overeen met wat het systeem <b>echt</b> deed.</p>
      <ul><li><b>Interpretable:</b> je kan het model zelf lezen, zoals een kleine <a href="#les11-boom">decision tree</a>.</li><li><b>Explainable:</b> je kan een uitleg geven over wat het model doet, ook als het model zelf een zwarte doos is. Zo’n uitleg kan verkeerd zijn.</li></ul>
      <p>Een uitleg bij één geval toont ook niet of een bank een hele groep benadeelt. Daarvoor moet je veel beslissingen samen nakijken. Dat heet een <b>audit</b>.</p>`);
    check(root, 'Een ziekenhuis bestelt een systeem dat longontsteking herkent. Het werkt zoals beschreven, maar de artsen hadden een systeem nodig dat ook zegt hoe dringend het is. Wat ging er mis?', [['De verification', 'Het systeem doet wat in de specificatie staat.'], ['De validation', 'De specificatie beschreef niet wat de artsen nodig hadden.'], ['De explainability']], 1);
    return stop;
  },
});

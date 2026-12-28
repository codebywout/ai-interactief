/* Les 13 · deel 17 tot 20: woorden en zinnen als vectoren */
deel(13, 17, 'embeddings', 'Woorden als vectoren', {
  lead: 'Een computer rekent met getallen. Een <b>embedding</b> maakt van een woord een rij getallen, zodat gelijkaardige woorden dicht bij elkaar liggen.',
  bron: 'Russell &amp; Norvig §24.1 · Slides 13',
  bouw(root) {
    tekst(root, `<h2>Eerste idee: one-hot</h2>
      <p>Geef elk woord een eigen plaats in een vector. Zet daar een 1, en overal elders 0. Dat heet <b>one-hot encoding</b>. Met een woordenschat van drie woorden:</p>`);
    add(root, `<section class="vak">${tabel(['Woord', 'kat', 'poes', 'trein'], [['kat', 1, 0, 0], ['poes', 0, 1, 0], ['trein', 0, 0, 1]], { cls: 'gelijk10 smal' })}</section>`);
    tekst(root, `<p>Het nadeel: elk woord ligt <b>even ver</b> van elk ander woord. “kat” lijkt evenveel op “trein” als op “poes”. Ook worden de vectoren heel lang: zo lang als de woordenschat.</p>
      <p>Tel je de one-hot vectoren van alle woorden in een zin op, dan krijg je een vector voor de zin. Vergelijk je zinnen zo, dan tel je enkel gelijke woorden. “De film was goed” lijkt dan sterk op “de film was slecht”, en helemaal niet op “ik heb genoten”.</p>
      <h2>Beter idee: kijk naar de buren</h2>
      <p>Wat is een “blorp”? Lees: “Ik schenk een blorp in”, “deze blorp is te heet om te drinken”. Je weet genoeg: het is een drank. De woorden errond verraden de betekenis.</p>
      ${kader('Distributional hypothesis', '<p>Woorden die in gelijkaardige contexten voorkomen, hebben een gelijkaardige betekenis.</p>')}
      <p>Je kan dat gewoon tellen. Neem een <b>window</b> van 2: kijk bij elk woord naar de twee woorden ervoor en de twee erna. Tel welke woorden daar staan. De rij met aantallen is de vector van het woord. In dit kleine corpus laten we lidwoorden en voorzetsels weg.</p>`);
    const Z = EMB13.map(s => s.split(' ')), d = demo(root, 'Tel de buren van een woord', '<div class="keuzes11" data-k></div><div data-u></div>');
    keuze($('[data-k]', d), 'Woord', EW13.map(w => [w, w]), 'kat', w => { $('[data-u]', d).innerHTML = `<div class="corpus13">${Z.map(s => { const k = s.filter(x => !STOP13.includes(x)), i = k.indexOf(w), b = i < 0 ? [] : buur13(k, i).map(j => k[j]); return `<p class="zin ${i < 0 ? 'zacht' : ''}">${s.map(x => `<span class="${x === w ? 'dit' : b.includes(x) ? 'volgt' : ''}">${x}</span>`).join('')}</p>`; }).join('')}</div>`; });
    const m = Math.max(...EW13.flatMap(w => EV13[w])); add(root, `<section class="vak"><h2>De co-occurrence tabel</h2><p>Elke rij is de vector van een woord. Hoe sterker de kleur, hoe hoger het aantal.</p><div class="schuif"><table class="tel13"><thead><tr><th></th>${EK13.map(k => `<th><span>${k}</span></th>`).join('')}</tr></thead><tbody>${EW13.map(w => `<tr><th>${w}</th>${EV13[w].map(v => `<td style="--v:${Math.round(v / m * 70)}%">${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`);
    tekst(root, `<p>De rijen van kat, hond en katje lijken op elkaar. Die van auto en bus ook. Niemand vertelde dat het dieren of voertuigen zijn.</p>
      <h2>Minder dimensies</h2>
      <p>Met een echte woordenschat heeft elke vector duizenden plaatsen, en de meeste zijn 0. Men drukt de tabel daarom samen tot bijvoorbeeld 300 getallen per woord, zodat de afstanden zo goed mogelijk bewaard blijven. Hoe je dat uitrekent, valt buiten de cursus. Zo’n korte vector heet een <b>word embedding</b>.</p>`);
    check(root, 'Waarom lijken “kat” en “katje” in de tabel op elkaar?', [['Ze delen de letters k, a en t', 'De tabel kijkt niet naar letters.'], ['Ze hebben dezelfde buren', 'Bij beide staan “eet”, “slaapt”, “brokjes” en “zetel”.'], ['Ze staan vaak naast elkaar', 'Ze staan hier nooit in dezelfde zin.']], 1);
  },
});

/* Twee pijlen in een rooster van 5 bij 5 */
function pijlen13(R, { naam = [], hoek = false } = {}) {
  const U = 50, O = [40, 270], q = ([x, y]) => [O[0] + x * U, O[1] - y * U], kop = (x, y, h, k = 11) => `<path class="kop" d="M${x} ${y}L${x - k * Math.cos(h - .42)} ${y - k * Math.sin(h - .42)}L${x - k * Math.cos(h + .42)} ${y - k * Math.sin(h + .42)}Z"/>`; let s = '';
  for (let i = 0; i <= 5; i++) s += `<path class="hulp" d="M${O[0]} ${O[1] - i * U}h${5 * U}M${O[0] + i * U} ${O[1]}v${-5 * U}"/><text class="as" x="${O[0] - 14}" y="${O[1] - i * U}">${i}</text>${i ? `<text class="as" x="${O[0] + i * U}" y="${O[1] + 18}">${i}</text>` : ''}`;
  if (hoek) { const a = R.map(v => Math.atan2(v[1], v[0])), r = 36, p = a.map(h => `${O[0] + r * Math.cos(h)} ${O[1] - r * Math.sin(h)}`); s += `<path class="hoek13" d="M${p[0]}A${r} ${r} 0 0 ${a[1] > a[0] ? 0 : 1} ${p[1]}"/>`; }
  R.forEach((v, i) => { const [x, y] = q(v), h = Math.atan2(y - O[1], x - O[0]); s += `<g class="${'abc'[i]}"><path class="lijn" d="M${O}L${x - 9 * Math.cos(h)} ${y - 9 * Math.sin(h)}"/>${kop(x, y, h)}</g><text class="naam13" x="${x + 13 * Math.cos(h)}" y="${y - 12}">${naam[i]}</text>`; });
  return `<svg class="beeld vectoren" style="max-width:320px" viewBox="8 -4 306 300" role="img" aria-label="Vectoren als pijlen">${s}</svg>`;
}
deel(13, 18, 'cosine', 'Cosine similarity', {
  lead: 'Hoe sterk lijken twee vectoren op elkaar? Kijk naar de <b>hoek</b> ertussen, niet naar hun lengte.',
  bron: 'Slides 13 · Formularium 19',
  bouw(root) {
    tekst(root, `<h2>Waarom niet gewoon de afstand?</h2>
      <p>Stel dat “hond” 1000 keer in je corpus staat en “puppy” 10 keer. De aantallen voor “hond” zijn dan veel groter, ook al staan er dezelfde woorden naast. De pijlen wijzen in <b>dezelfde richting</b>, maar de ene is veel langer. Met afstanden lijken ze ver uit elkaar te liggen. Met hoeken niet.</p>
      ${kader('Cosine similarity', '<p class="formule">cos(θ) = (A · B) / (‖A‖ ‖B‖) = Σ<sub>i</sub> A<sub>i</sub>B<sub>i</sub> / (√(Σ<sub>i</sub> A<sub>i</sub>²) · √(Σ<sub>i</sub> B<sub>i</sub>²))</p><p>θ is de hoek tussen de vectoren A en B. A · B is het <b>scalair product</b>: vermenigvuldig de getallen plaats per plaats en tel op. ‖A‖ is de lengte van A.</p>')}`);
    const d = demo(root, 'Verander de pijlen'), f = add(d, '<div style="display:grid;justify-items:center"></div>'), u = add(d, '<div></div>');
    const toon = ({ ax, ay, bx, by }) => { const A = [ax, ay], B = [bx, by], p = punt13(A, B), c = Math.min(1, cos13(A, B)); f.innerHTML = pijlen13([A, B], { naam: ['A', 'B'], hoek: true }); u.innerHTML = `${tabel(null, [['A · B', `${ax} · ${bx} + ${ay} · ${by} = <b>${p}</b>`], ['‖A‖ · ‖B‖', `√${ax * ax + ay * ay} · √${bx * bx + by * by} ≈ ${g13(len13(A) * len13(B), 2)}`], ['cos(θ)', `<b>${g13(c, 2)}</b>`], ['θ', `${Math.round(Math.acos(c) * 180 / Math.PI)}°`]], { cls: 'smal gelijk10' })}`; };
    toon(regelaars(d, [['ax', 'A, eerste getal', 1, 4, 1, 4], ['ay', 'A, tweede getal', 0, 4, 1, 1], ['bx', 'B, eerste getal', 0, 4, 1, 2], ['by', 'B, tweede getal', 1, 4, 1, 3]], toon, 0).v);
    const X = [1, 2, 2], Y = [2, 0, 1];
    add(root, `<section class="vak">${tabel(['cos(θ)', 'Hoek', 'Betekenis'], [['1', '0°', 'zelfde richting, dus heel gelijkaardig'], ['0', '90°', 'niets gemeen'], ['−1', '180°', 'tegengestelde richting']])}<p style="margin-top:10px">Met aantallen kan de cosine niet negatief zijn, want alle getallen zijn minstens 0.</p></section>`);
    tekst(root, `<h2>Met drie getallen</h2>
      <p>Neem A = (1, 2, 2) en B = (2, 0, 1).</p>
      <ol><li>Het scalair product is 1 · 2 + 2 · 0 + 2 · 1 = <b>${punt13(X, Y)}</b>.</li><li>De lengtes zijn √(1 + 4 + 4) = 3 en √(4 + 0 + 1) = √5 ≈ ${g13(Math.sqrt(5), 2)}.</li><li>De cosine similarity is 4 / (3 · √5) ≈ <b>${g13(cos13(X, Y), 2)}</b>.</li></ol>
      <h2>Terug naar de dieren en voertuigen</h2><p>Dit zijn de cosine similarities tussen de rijen van de tabel uit deel 17:</p>`);
    add(root, `<section class="vak">${tabel(['', ...EW13], EW13.map(a => [`<b>${a}</b>`, ...EW13.map(b => [g13(cos13(EV13[a], EV13[b]), 2), a === b ? 'dof' : cos13(EV13[a], EV13[b]) > .5 ? 'ok' : ''])]), { cls: 'gelijk10 smal' })}</section>`);
    check(root, 'Wat is de cosine similarity van (1, 3) en (2, 6)?', [['1', 'De tweede vector is twee keer de eerste. De richting is dezelfde.'], ['0,5', 'De lengte speelt geen rol.'], ['20', 'Dat is het scalair product. Deel nog door de lengtes.']], 0);
  },
});

const WP13 = { land: { a: ['Italië', [1, 1.5]], b: ['Rome', [2, 4]], c: ['Spanje', [3, 1]], x: 'Madrid', t: 'Rome staat tot Italië zoals … tot Spanje' }, tijd: { a: ['lopen', [1, 3]], b: ['liep', [3, 3.5]], c: ['slapen', [1.5, 1]], x: 'sliep', t: 'liep staat tot lopen zoals … tot slapen' } };
function analogie13({ a, b, c, x }, stap) {
  const U = 60, q = ([p, r]) => [30 + p * U, 320 - r * U], d = [c[1][0] + b[1][0] - a[1][0], c[1][1] + b[1][1] - a[1][1]], P = [a, b, c, [x, d]].map(([n, v]) => [n, ...q(v)]);
  const pijl = (i, j, k) => { const [, x1, y1] = P[i], [, x2, y2] = P[j], h = Math.atan2(y2 - y1, x2 - x1), m = 12, X = x2 - m * Math.cos(h), Y = y2 - m * Math.sin(h); return `<g class="${k}"><path class="lijn" d="M${x1 + m * Math.cos(h)} ${y1 + m * Math.sin(h)}L${X - 7 * Math.cos(h)} ${Y - 7 * Math.sin(h)}"/><path class="kop" d="M${X} ${Y}L${X - 11 * Math.cos(h - .42)} ${Y - 11 * Math.sin(h - .42)}L${X - 11 * Math.cos(h + .42)} ${Y - 11 * Math.sin(h + .42)}Z"/></g>`; };
  return `<svg class="beeld vectoren" style="max-width:340px" viewBox="0 0 370 330" role="img" aria-label="Woorden als punten">${[0, 1, 2, 3, 4, 5].map(i => `<path class="hulp" d="M30 ${320 - i * U}h300M${30 + i * U} 320v-300"/>`).join('')}${stap > 0 ? pijl(0, 1, 'a') : ''}${stap > 1 ? pijl(2, 3, 'b') : ''}${P.slice(0, stap > 1 ? 4 : 3).map(([n, X, Y], i) => `<circle class="stip13 ${i === 3 ? 'nieuw' : ''}" cx="${X}" cy="${Y}" r="6"/><text class="naam13" x="${X}" y="${i === 1 || i === 3 ? Y - 18 : Y + 20}">${n}</text>`).join('')}</svg>`;
}
deel(13, 19, 'word2vec', 'Word2Vec', {
  lead: 'In plaats van buren te tellen, laat je een klein neural network de buren <b>voorspellen</b>. De gewichten worden de vectoren.',
  bron: 'Russell &amp; Norvig §24.1 · Slides 13 · Formularium 19',
  bouw(root) {
    tekst(root, `<h2>Twee opgaven voor het netwerk</h2><p>Neem de zin “de kat eet lekkere vis” met een window van 2. Klik om te zien wat het netwerk krijgt en wat het moet voorspellen.</p>`);
    const Z = 'de kat eet lekkere vis'.split(' '), d = demo(root, 'CBOW of Skip-gram', '<div class="keuzes11" data-k></div><div data-u></div>');
    keuze($('[data-k]', d), 'Model', [['cbow', 'CBOW'], ['skip', 'Skip-gram']], 'cbow', k => { const c = k === 'cbow'; $('[data-u]', d).innerHTML = `<p class="zin">${Z.map((w, i) => `<span class="${(i === 2) === c ? 'volgt' : 'dit'}">${w}</span>`).join(' ')}</p><p class="sleutel"><i class="in13"></i> input <i class="uit13"></i> te voorspellen</p><p>${c ? '<b>CBOW</b> (<i>continuous bag of words</i>): voorspel het woord in het midden uit zijn buren.' : '<b>Skip-gram</b>: voorspel de buren uit het woord in het midden.'}</p>`; });
    tekst(root, `<h2>Hoe het netwerk eruitziet</h2>
      <ol><li>De input is een woord als <b>one-hot</b> vector.</li><li>Er is één hidden layer, met gewichten W. Is de woordenschat 10 000 woorden en wil je vectoren van 300 getallen, dan heeft W 10 000 rijen en 300 kolommen.</li><li>Tweede gewichten W′ en een softmax geven een kans voor elk woord.</li></ol>
      <p>Een one-hot vector vermenigvuldigen met W geeft precies <b>één rij van W</b>: de rij van dat woord. In het klein, met drie woorden en vectoren van twee getallen:</p>
      <p class="formule">(0, 1, 0) · W = rij 2 van W</p>`);
    add(root, `<section class="vak">${tabel(['W', '', ''], [['kat', '0,9', '0,1'], [['poes', 'nu'], ['0,8', 'nu'], ['0,2', 'nu']], ['trein', '−0,7', '0,6']], { cls: 'gelijk10 smal' })}<p style="margin-top:10px">Voor “poes” is de hidden layer dus (0,8; 0,2). Dat is meteen de embedding van “poes”.</p></section>`);
    tekst(root, `<p>Het voorspellen zelf is niet het doel. Na de training gooi je W′ weg en houd je de rijen van W. Woorden met dezelfde buren moeten dezelfde voorspellingen geven, en krijgen daardoor gelijkaardige rijen. Bij CBOW neem je het gemiddelde van de rijen van alle buren.</p>
      <h2>Rekenen met woorden</h2>
      <p>In zulke vectoren krijgen verbanden soms een vaste <b>richting</b>. De stap van een land naar zijn hoofdstad is dan ongeveer telkens dezelfde pijl. Het bekendste voorbeeld is koning − man + vrouw ≈ koningin.</p>
      <p class="formule">D = C + (B − A)</p><p>Lees: A staat tot B zoals C tot D. De plaatsen in de figuur zijn verzonnen, met 2 getallen per woord.</p>`);
    let k = 'land', nr = 0; const d2 = demo(root, 'Zoek het vierde woord', '<div class="keuzes11" data-k></div><div data-f style="display:grid;justify-items:center"></div><p data-t></p><div class="rij"><button type="button" class="p" data-n>Volgende stap</button></div>'), T = { land: ['A = Italië, B = Rome en C = Spanje. Wat is D?', 'B − A is de pijl van Italië naar Rome.', 'Teken dezelfde pijl vanaf Spanje. Het dichtste woord is <b>Madrid</b>.'], tijd: ['A = lopen, B = liep en C = slapen. Wat is D?', 'B − A is de pijl van lopen naar liep.', 'Teken dezelfde pijl vanaf slapen. Het dichtste woord is <b>sliep</b>.'] };
    const teken = () => { $('[data-f]', d2).innerHTML = analogie13(WP13[k], nr); $('[data-t]', d2).innerHTML = T[k][nr]; $('[data-n]', d2).textContent = nr === 2 ? 'Opnieuw' : 'Volgende stap'; };
    keuze($('[data-k]', d2), 'Voorbeeld', [['land', 'Hoofdsteden'], ['tijd', 'Werkwoorden']], 'land', v => { k = v; nr = 0; teken(); });
    $('[data-n]', d2).addEventListener('click', () => { nr = (nr + 1) % 3; teken(); });
    tekst(root, `<p>Dit werkt vaak, maar er is <b>geen garantie</b>. De uitkomst valt zelden precies op een woord. Je neemt het dichtste, en dat kan verkeerd zijn. Ook vooroordelen uit de tekst komen in de vectoren terecht.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Welk model voorspelt de context uit één woord?', juist: 1, uitleg: 'Skip-gram gaat van het woord naar zijn buren.', opties: [['CBOW', 'CBOW voorspelt het woord uit de context.'], ['Skip-gram'], ['Een bigram model']] },
      { v: 'A = (1, 1), B = (2, 3), C = (4, 0). Wat is D = C + (B − A)?', juist: 0, uitleg: 'B − A = (1, 2), dus D = (5, 2).', opties: [['(5, 2)'], ['(3, −2)', 'Je trok B − A af.'], ['(6, 3)', 'Dat is C + B. Trek A er nog af.']] },
    ]);
  },
});

/* Kleine zoekdemo voor RAG: verzonnen vectoren met drie getallen (drinken, sport, boeken) */
const DOC13 = [['De bib is op zaterdag open tot 17 uur.', [.4, .3, .6]], ['Koffie in de cafetaria kost 1,20 euro.', [.9, .1, .1]], ['Het zwembad sluit in juli voor werken.', [.1, .9, 0]], ['Je mag tien boeken tegelijk lenen.', [.2, .1, .8]]], VR13 = { boek: ['Hoeveel boeken mag ik meenemen?', [.05, .15, .95], 3, 'Je mag tien boeken tegelijk lenen [bron 4].'], koffie: ['Wat betaal ik voor een espresso?', [.95, .05, .15], 1, 'Koffie kost 1,20 euro [bron 2].'], zwem: ['Kan ik in juli baantjes trekken?', [.05, .95, .05], 2, 'Nee, het zwembad is dan gesloten [bron 3].'] };
deel(13, 20, 'rag', 'Zinnen als vectoren en RAG', {
  lead: 'Ook een hele zin kan een vector worden. Zo zoek je op <b>betekenis</b> in plaats van op woorden.',
  bron: 'Slides 13',
  bouw(root) {
    tekst(root, `<h2>Eén woord, twee betekenissen</h2>
      <p>“Ik zit op de bank” en “ik breng geld naar de bank”. Word2Vec geeft “bank” in beide zinnen <b>dezelfde</b> vector. Die ligt ergens tussen meubels en geld in. Je hebt een vector nodig die van de hele zin afhangt.</p>
      <h2>Van woorden naar een zin</h2>
      <ul><li><b>Mean pooling:</b> neem het gemiddelde van de vectoren van alle woorden. Dat is eenvoudig, maar de volgorde gaat verloren. “Hond bijt man” en “man bijt hond” krijgen dezelfde vector.</li><li><b>Met een LLM:</b> neem de getallen uit een hidden layer. Door self-attention hangt de vector van elk token af van de context. Neem de vector van het laatste token, of het gemiddelde van alle tokens.</li></ul>
      <p>Zulke <b>sentence embeddings</b> vergelijk je met cosine similarity. Je kan er teksten mee clusteren, zoals in <a href="#les8-clusteren">les 8</a>, en ermee zoeken.</p>
      ${kader('RAG: retrieval-augmented generation', '<ol><li>Maak vooraf een embedding van elk stuk tekst in je documenten.</li><li>Maak een embedding van de vraag, en zoek de stukken met de hoogste cosine similarity.</li><li>Zet die stukken in de prompt, en laat het LLM antwoorden met een verwijzing naar de bron.</li></ol>')}
      <p>De vectoren hieronder zijn verzonnen, met drie getallen. Echte embeddings hebben er honderden of duizenden.</p>`);
    const d = demo(root, 'Vraag het aan vier documenten', '<div class="keuzes11" data-k></div><div data-u></div>');
    keuze($('[data-k]', d), 'Vraag', Object.entries(VR13).map(([k], i) => [k, ['Boeken', 'Espresso', 'Zwemmen'][i]]), 'boek', k => { const [v, q, , a] = VR13[k], s = DOC13.map(([, x]) => cos13(q, x)), top = s.indexOf(Math.max(...s)); $('[data-u]', d).innerHTML = `<p><b>${v}</b></p>${tabel(['Bron', 'Tekst', 'cos'], DOC13.map(([t], i) => [[i + 1, i === top ? 'ok' : ''], [t, i === top ? 'ok' : ''], [g13(s[i], 2), i === top ? 'ok' : '']]))}<div class="prompt13" style="margin-top:12px"><small>Prompt voor het LLM</small><p>Antwoord met deze bron: “${DOC13[top][0]}” Vraag: ${v}</p></div><div class="prompt13 goed"><small>Antwoord</small><p>${a}</p></div>`; });
    tekst(root, `<p>Bij de vraag over espresso staat het woord “espresso” in geen enkel document. Toch vindt de zoekopdracht de juiste zin, want de betekenis ligt dicht bij koffie.</p>
      <h2>Waarom niet alles in de prompt?</h2>
      <p>Duizenden documenten passen niet in de context, of maken elk antwoord traag en duur. RAG kiest enkel wat nodig is. Je kan ook de bron nakijken, en nieuwe documenten toevoegen zonder het model opnieuw te trainen.</p>
      <p>RAG maakt hallucinations zeldzamer, maar sluit ze niet uit. Vindt het zoeken het verkeerde stuk, dan is ook het antwoord fout.</p>`);
    check(root, 'Wat doet het LLM in RAG?', [['Een antwoord schrijven met de gevonden stukken tekst', 'Het zoeken gebeurt vooraf, met embeddings.'], ['Opnieuw trainen op je documenten', 'De gewichten blijven gelijk.'], ['Alle documenten lezen bij elke vraag', 'Het krijgt enkel de stukken die het best passen.']], 0);
    add(root, '<section class="vak"><h2>Oefen verder</h2><p>Oefenzitting 11 heeft een oefening over <a href="#oz11-embeddings">embeddings</a> en een over <a href="#oz11-notebooks">zinnen en tools</a>.</p></section>');
  },
});

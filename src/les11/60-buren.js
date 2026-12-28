/* Les 11 · deel 14 tot 16: nearest neighbors, afstanden, curse of dimensionality */
const kleur11 = (f, B, H, s, X, Y) => { let v = ''; for (let y = 0; y < H; y += s) { let a = 0, c = f(s / 2, y + s / 2); for (let x = s; x <= B + 1e-9; x += s) { const n = x < B - 1e-9 ? f(x + s / 2, y + s / 2) : null; if (n !== c) { v += `<rect class="r11 r${c}" x="${X * a}" y="${Y * y}" width="${X * (x - a) + .5}" height="${Y * s + .5}"/>`; a = x; c = n; } } } return v; };
deel(11, 14, 'knn', 'Nearest neighbors', {
  lead: 'Leer niets op voorhand. Bewaar alle voorbeelden, en kijk bij een nieuwe vraag naar de voorbeelden die er het <b>dichtst</b> bij liggen.',
  bron: 'Russell &amp; Norvig §19.7.1 · Slides 11',
  bouw(root) {
    const S = 46, q = [5, 3.9]; let k = 1;
    tekst(root, `<h2>Appel of peer?</h2>
      <p>Je meet van stukken fruit de lengte en het gewicht, en zet elk stuk als een punt op een vlak. Blauwe vierkanten zijn appels en oranje cirkels zijn peren. Wat is een nieuw stuk fruit? Kijk naar het dichtstbijzijnde punt en neem dezelfde klasse.</p>
      ${kader('k-nearest neighbors', '<p>Gegeven een nieuw punt x<sub>q</sub> (q van <i>query</i>, vraag):</p><ol><li>Zoek de k voorbeelden die het dichtst bij x<sub>q</sub> liggen.</li><li>Laat ze stemmen. De klasse met de meeste stemmen is de voorspelling ŷ(x<sub>q</sub>).</li></ol><p>Bij twee klassen neem je k oneven, zodat er geen gelijke stand is.</p>')}`);
    const d = demo(root, 'Klik in het vlak', '<p>De kleur van de achtergrond is de voorspelling op die plaats. Je kan het vraagteken ook met de pijltjestoetsen verplaatsen.</p><div class="keuzes11" data-k></div>'), u = add(d, `<div><svg class="beeld knn" style="max-width:560px" viewBox="0 0 ${10 * S} ${8 * S}" role="group" aria-label="Punten in het vlak"><g data-v></g><g data-l></g>${KN11.map(([x, y, c]) => `<g transform="translate(${x * S},${y * S})">${c ? '<circle class="c" r="7"/>' : '<rect class="v" x="-6.5" y="-6.5" width="13" height="13"/>'}</g>`).join('')}<g data-g tabindex="0" role="button" aria-label="Nieuw punt, verplaats met de pijltjestoetsen"><circle class="vraag" r="12"/><text class="wit" y="0">?</text></g></svg><p data-t style="margin-top:10px"></p></div>`), svg = $('svg', u), g = $('[data-g]', u);
    const teken = () => { const B = buren11(KN11, q).slice(0, k), m = B.filter(b => b.x[2]).length, c = m * 2 > k; $('[data-l]', u).innerHTML = B.map(({ x }) => `<line x1="${q[0] * S}" y1="${q[1] * S}" x2="${x[0] * S}" y2="${x[1] * S}"/>`).join(''); g.setAttribute('transform', `translate(${q[0] * S},${q[1] * S})`); $('[data-t]', u).innerHTML = `Stemmen: ${k - m} voor appel en ${m} voor peer. Voorspelling: <b>${c ? 'peer' : 'appel'}</b>.`; };
    keuze($('[data-k]', d), 'k', [1, 3, 5, 15, 33].map(v => [v, `k = ${v}`]), 1, v => { k = +v; $('[data-v]', u).innerHTML = kleur11((x, y) => stem11(KN11, [x, y], k) ? 'c' : 'v', 10, 8, .2, S, S); teken(); });
    const zet = (x, y) => { q[0] = Math.max(.3, Math.min(9.7, x)); q[1] = Math.max(.3, Math.min(7.7, y)); teken(); };
    svg.addEventListener('click', e => { const r = svg.getBoundingClientRect(); zet((e.clientX - r.left) / r.width * 10, (e.clientY - r.top) / r.height * 8); });
    g.addEventListener('keydown', e => { const v = { ArrowLeft: [-.2, 0], ArrowRight: [.2, 0], ArrowUp: [0, -.2], ArrowDown: [0, .2] }[e.key]; if (v) { e.preventDefault(); zet(q[0] + v[0], q[1] + v[1]); } });
    tekst(root, `<h2>Welke k?</h2>
      <ul><li><b>k = 1</b>: elk punt heeft gelijk op zijn eigen plaats, ook de twee punten die in de verkeerde groep liggen. Rond die punten ontstaan eilandjes. Dat is overfitting.</li><li><b>k = 3 of 5</b>: de eilandjes verdwijnen, want één afwijkend punt verliest de stemming.</li><li><b>k heel groot</b>: ook verre punten stemmen mee. Bij k = 33 stemmen op één na alle punten mee, waar je ook klikt. De plaats doet er dan nauwelijks nog toe. Dat is underfitting.</li></ul>
      <p>Je kiest k met een validation set, net zoals de grootte van een boom.</p>
      <h2>Getallen voorspellen</h2><p>Voor regression neem je het <b>gemiddelde</b> van de buren:</p>
      <p class="formule">ŷ(x<sub>q</sub>) = (y₁ + y₂ + … + y<sub>k</sub>) / k</p>
      <p>Een voorbeeld: de drie koten die het meest op het jouwe lijken, kosten 420, 450 en 480 euro. Je schat de prijs op ${(420 + 450 + 480) / 3} euro.</p>
      <h2>Wat kost het?</h2>
      <p>Leren kost niets, want je bewaart enkel de data. Voorspellen kost wel tijd: zonder extra hulpmiddelen moet je de afstand tot elk voorbeeld berekenen. Bij veel data gebruikt men bijvoorbeeld hashing om sneller goede kandidaten te vinden.</p>`);
    check(root, 'De klassen van de 5 dichtste buren zijn, van dichtbij naar ver: peer, appel, appel, peer, appel. Wat zeggen k = 1 en k = 5?', [['Peer en appel', 'k = 1 kijkt enkel naar de dichtste. Bij k = 5 wint appel met 3 tegen 2.'], ['Appel en appel'], ['Peer en peer']], 0);
    add(root, '<section class="vak"><h2>Oefen verder</h2><p>In <a href="#oz10-knn">oefenzitting 10</a> teken je de grenzen voor verschillende waarden van k.</p></section>');
  },
});

deel(11, 15, 'afstand', 'Welke afstand?', {
  lead: 'Wie je dichtste buur is, hangt af van hoe je afstand meet, en van de eenheden die je gebruikt.',
  bron: 'Russell &amp; Norvig §19.7.1 · Slides 11',
  bouw(root) {
    const A = [1, 1], B = [5, 4];
    tekst(root, `<h2>Door de lucht of door de straten</h2>
      <p>Je wil van (1, 1) naar (5, 4). In rechte lijn is dat √(4² + 3²) = <b>${lp11(A, B)}</b>. In een stad met rechte straten moet je 4 opzij en 3 omhoog, samen <b>${lp11(A, B, 1)}</b>. Beide zijn geldige afstanden.</p>
      ${kader('Minkowski distance', '<p class="formule">L<sup>p</sup>(x<sub>j</sub>, x<sub>q</sub>) = (Σ<sub>i</sub> |x<sub>j,i</sub> − x<sub>q,i</sub>|<sup>p</sup>)<sup>1/p</sup></p><p>x<sub>j,i</sub> is attribute i van voorbeeld j. Je kiest p:</p><ul><li>p = 1 geeft de <b>Manhattan distance</b>, langs de straten;</li><li>p = 2 geeft de <b>Euclidean distance</b>, in rechte lijn.</li></ul>')}
      <h2>Voronoi diagram</h2>
      <p>Geef elke plaats de kleur van haar dichtste punt. Zo krijg je een <b>Voronoi diagram</b>. Het toont hoe nearest neighbor met k = 1 het vlak verdeelt.</p>`);
    const u = rng11(12), P = []; while (P.length < 9) { const x = [.6 + u() * 8.8, .6 + u() * 4.8]; if (!P.some(p => Math.hypot(p[0] - x[0], p[1] - x[1]) < 1.5)) P.push(x); }
    const S = 46, d = demo(root, 'Vergelijk de grenzen', '<div class="keuzes11" data-k></div><div data-u></div>');
    keuze($('[data-k]', d), 'Afstand', [[2, 'Euclidean'], [1, 'Manhattan']], 2, p => { const f = (x, y) => { let b = 0, m = 1e9; P.forEach((q, i) => { const w = p == 1 ? Math.abs(q[0] - x) + Math.abs(q[1] - y) : (q[0] - x) ** 2 + (q[1] - y) ** 2; if (w < m) { m = w; b = i; } }); return b; }; $('[data-u]', d).innerHTML = `<svg class="beeld voronoi11" style="max-width:560px" viewBox="0 0 ${10 * S} ${6 * S}" role="img" aria-label="Voronoi diagram">${'<g class="vlak11">' + kleur11(f, 10, 6, .05, S, S) + '</g>'}${P.map(q => `<circle class="stip" cx="${q[0] * S}" cy="${q[1] * S}" r="5"/>`).join('')}</svg><p style="margin-top:10px">${p == 1 ? 'Met de Manhattan distance zijn de grenzen horizontaal, verticaal of onder 45°.' : 'Met de Euclidean distance ligt elke grens recht tussen twee punten.'}</p>`; });
    const Q = [25, 2000], C = { An: [60, 2010], Bo: [26, 2100] }, sd = [15, 500], n = v => v.map((x, i) => x / sd[i]);
    tekst(root, `<h2>Schaal je attributes</h2><p>Je zoekt wie het meest lijkt op iemand van ${Q[0]} jaar met een inkomen van ${groot9(Q[1])} euro.</p>`);
    add(root, `<section class="vak">${tabel(['', 'Leeftijd', 'Inkomen', 'Gewone afstand', 'Geschaalde afstand'], Object.entries(C).map(([k, v]) => { const r = f => lp11(f(Q), f(v)), min = f => Math.min(...Object.values(C).map(w => lp11(f(Q), f(w)))), id = x => x; return [`<b>${k}</b>`, v[0], groot9(v[1]), [komma(r(id), 1), r(id) === min(id) ? 'ok' : ''], [komma(r(n), 2), r(n) === min(n) ? 'ok' : '']]; }))}</section>`);
    tekst(root, `<p>Met de gewone afstand wint An, ook al is het verschil in leeftijd 35 jaar. Het inkomen heeft grotere getallen en bepaalt bijna alles. Als je het inkomen in duizenden euro’s zou schrijven, wint plots Bo. Het antwoord mag niet van de eenheid afhangen.</p>
      ${kader('Normalization', '<p>Zet elk attribute op een vergelijkbare schaal. Trek bijvoorbeeld het gemiddelde af en deel door de standaardafwijking. Die zegt hoe ver de waarden typisch van het gemiddelde liggen.</p>')}
      <p>In de laatste kolom deelden we de leeftijd door ${sd[0]} en het inkomen door ${sd[1]}. Het gemiddelde aftrekken verandert een verschil niet. Je kan attributes ook een <b>gewicht</b> geven, zodat belangrijke attributes zwaarder tellen. Die gewichten kan je leren.</p>`);
    quiz(root, 'Reken zelf', [
      { v: 'Wat is de Manhattan distance tussen (2, 7) en (5, 3)?', juist: 1, uitleg: '|2 − 5| + |7 − 3| = 3 + 4 = 7.', opties: [['5', 'Dat is de Euclidean distance.'], ['7'], ['1', 'Neem de absolute waarde van elk verschil.']] },
      { v: 'Attribute A gaat van 0 tot 1 en attribute B van 0 tot 1000. Wat gebeurt er zonder normalization?', juist: 0, uitleg: 'De verschillen in B zijn veel groter en overheersen de som.', opties: [['B bepaalt bijna alles'], ['A bepaalt bijna alles'], ['Ze tellen even zwaar']] },
    ]);
    add(root, '<section class="vak"><h2>Oefen verder</h2><p>In <a href="#oz10-afstanden">oefenzitting 10</a> kies je zelf een afstand voor verschillende soorten data.</p></section>');
  },
});

const rib11 = d => (10 / 1e6) ** (1 / d);
deel(11, 16, 'dimensies', 'Curse of dimensionality', {
  lead: 'Met veel attributes liggen zelfs je dichtste buren <b>ver weg</b>. Dan werkt nearest neighbors slecht.',
  bron: 'Russell &amp; Norvig §19.7.1 · Slides 11',
  bouw(root) {
    tekst(root, `<h2>Tien buren zoeken</h2>
      <p>Verspreid een miljoen punten gelijkmatig over een kubus met zijde 1. Hoe groot is het deelkubusje dat je nodig hebt om 10 punten te vangen? Het moet 10 / 1 000 000 van het volume innemen.</p>
      <p>Met d dimensies heeft een kubusje met zijde ℓ volume ℓ<sup>d</sup>. Dus:</p>
      <p class="formule">ℓ<sup>d</sup> = k / N, dus ℓ = (k / N)<sup>1/d</sup></p>
      <p>Hier is k = 10 het aantal buren en N = 1 000 000 het aantal punten. Elk attribute is één dimensie.</p>`);
    const d = demo(root, 'Meer dimensies'), u = add(d, '<div></div>'), kr = Array.from({ length: 200 }, (_, i) => [i + 1, rib11(i + 1)]);
    const toon = ({ dm }) => { const l = rib11(dm); u.innerHTML = `${lijnSvg([['', kr]], { x: [0, 200], y: [0, 1], xt: [0, 50, 100, 150, 200], yt: [0, .5, 1], xl: 'aantal dimensies d', yl: 'zijde ℓ', aria: 'Zijde van de buurt per aantal dimensies', extra: (X, Y) => `<path class="nu8" d="M${X(dm)} ${Y(0)}V${Y(l)}"/><circle class="pt8" cx="${X(dm)}" cy="${Y(l)}" r="6"/>` })}<p>Met <b>${dm} ${dm === 1 ? 'dimensie' : 'dimensies'}</b> is ℓ = <b>${komma(l, dm < 3 ? 5 : 3)}</b>. In elke richting loopt de buurt dus over ${komma(l * 100, dm < 3 ? 3 : 1)} % van de hele zijde.</p>`; };
    toon(regelaars(d, [['dm', 'd', 1, 200, 1, 2]], toon, 0).v);
    tekst(root, `<p>In twee dimensies zijn de buren echt dichtbij. Met 17 dimensies is het kubusje al half zo breed als de hele ruimte. Met 200 dimensies is het bijna even breed. Een buur kan dan op elk attribute sterk verschillen, en zegt weinig over jouw punt.</p>
      ${kader('Curse of dimensionality', '<p>Hoe meer dimensies, hoe leger de ruimte. Om buren even dichtbij te houden, heb je exponentieel meer voorbeelden nodig.</p>')}
      <p>Er komt nog iets bij. Nearest neighbors gebruikt <b>alle</b> attributes, ook die geen rol spelen. Een decision tree laat zulke attributes gewoon weg, zoals Wind in deel 9.</p>
      <h2>Wanneer gebruik je wat?</h2>`);
    add(root, `<section class="vak">${tabel(['', 'Decision tree', 'k-nearest neighbors'], [['<b>Leren</b>', 'boom bouwen', 'enkel data bewaren'], ['<b>Voorspellen</b>', 'snel: enkele tests', 'traag bij veel data'], ['<b>Uitleg</b>', 'je kan de regels lezen', 'je kan de buren tonen'], ['<b>Onbelangrijke attributes</b>', 'worden meestal niet gekozen', 'verstoren de afstand'], ['<b>Instelling tegen overfitting</b>', 'grootte van de boom', 'k']])}</section>`);
    check(root, 'Je hebt 5 nuttige attributes en voegt er 100 willekeurige aan toe. Wat gebeurt er met k-nearest neighbors?', [['Het wordt beter, want er is meer informatie', 'De extra attributes bevatten geen informatie.'], ['Het wordt slechter', 'De willekeurige verschillen overheersen de afstand.'], ['Er verandert niets', 'Elk attribute telt mee in de afstand.']], 1);
  },
});

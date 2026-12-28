/* Les 7 · deel 12 tot 14: enumeration, factoren en variable elimination. Vraag: P(K | l, m) */
const F7 = (() => {
  const B = [true, false], fL = g => IK.L({ G: g }), fM = s => IK.M({ S: s }), pg = (g, s, k) => cel('G', { G: g, S: s, K: k }), p = (x, v) => v ? IK[x]() : 1 - IK[x]();
  const f1 = (s, k) => B.reduce((q, g) => q + pg(g, s, k) * fL(g), 0), f2 = k => B.reduce((q, s) => q + p('S', s) * fM(s) * f1(s, k), 0), r = B.map(k => p('K', k) * f2(k));
  return { B, fL, fM, pg, p, f1, f2, r, som: r[0] + r[1] };
})();
const tf = v => v ? 'waar' : 'onwaar';
deel(7, 12, 'enumeratie', 'Inference by enumeration', {
  lead: 'De eenvoudigste methode telt alle gevallen op. Door de sommen op de juiste plaats te zetten, reken je al veel minder.',
  bron: 'Russell &amp; Norvig §13.3.1 · Slides 07',
  bouw(root) {
    tekst(root, `<h2>De vraag</h2><p>Lou belt, en je leest een melding. Zit er een kabel los? Je vraagt P(K | l,m). De query is K, de evidence is l en m, en de hidden variables zijn S en G.</p>`);
    add(root, `<section class="vak">${afleiding7([['P(K | l,m)', 'de vraag'], [`α ${SOM('s')}${SOM('g')}P(s,K,g,m,l)`, 'S en G uitsommeren'], [`α ${SOM('s')}${SOM('g')}P(s) P(K) P(g | s,K) P(m | s) P(l | g)`, 'factorization'], [`α P(K) ${SOM('s')}P(s) P(m | s) ${SOM('g')}P(g | s,K) P(l | g)`, 'sommen naar binnen schuiven']])}</section>`);
    tekst(root, `<p>In de derde regel bereken je voor elke combinatie van s en g een product van vijf getallen. In de vierde regel staat P(K) nog maar één keer, en P(s) P(m | s) één keer per waarde van s.</p>
      <h2>De berekening als boom</h2><p>Voor k (de kabel zit los) ziet de laatste regel er zo uit. Bij elke splitsing tel je de takken op, en langs een tak vermenigvuldig je.</p>`);
    const T = (x, y, t, k = '') => `<text x="${x}" y="${y}" class="${k}">${t}</text>`, G = [[45, 1, 1], [135, 1, 0], [225, 0, 1], [315, 0, 0]];
    let s = `<circle class="stip7" cx="180" cy="22" r="6"/>`; [[90, 1], [270, 0]].forEach(([x, S]) => { s += `<path class="boog" d="M180 22L${x} 92"/><circle class="stip7" cx="${x}" cy="92" r="6"/>${T(x + (S ? -18 : 18), 48, `${komma(F7.p('S', S))} · ${komma(F7.fM(S))}`)}${T(x + (S ? -40 : 40), 92, S ? 's' : '¬s', 'as')}`; });
    G.forEach(([x, S, g]) => { const o = S ? 90 : 270; s += `<path class="boog" d="M${o} 92L${x} 165L${x} 215"/><circle class="stip7" cx="${x}" cy="165" r="6"/>${T(x + (g ? -14 : 14), 122, komma(F7.pg(g, S, true)))}${T(x + 17, 165, g ? 'g' : '¬g', 'as')}${T(x, 230, komma(F7.fL(g)))}`; });
    add(root, `<section class="vak"><div class="schuif"><svg class="beeld som7" style="max-width:480px;--min:300px" viewBox="0 0 360 245" role="img" aria-label="De som als boom: eerst splitsen op S, dan op G">${s}</svg></div><p class="zacht">Bovenaan staan P(s) · P(m | s), in het midden P(g | s,k), en onderaan P(l | g).</p></section>`);
    tekst(root, `<p>Onderaan staat ${komma(F7.fL(1))} en ${komma(F7.fL(0))} twee keer. Je berekent dus twee keer hetzelfde. Hier is dat niet erg, maar in een netwerk met veel knopen gebeurt het heel vaak. Met n boolean variabelen groeit het rekenwerk als 2<sup>n</sup>.</p>
      <h2>Variabelen die je mag weglaten</h2>
      <p>Neem de vraag P(K | l), zonder de melding. Nu moet je ook over M sommeren. Die som staat helemaal achteraan en is 1:</p>
      <p class="formule">${L7(`α P(K) ${SOM('s')}P(s) ${SOM('g')}P(g | s,K) P(l | g) ${SOM('m')}P(m | s)`)}</p>
      ${kader('Irrelevante variabelen', '<p>Een variabele mag je weglaten, tenzij ze in de query of de evidence zit, of een <b>voorouder</b> is van een van die variabelen.</p>')}
      <p>M is geen voorouder van K of L, dus M valt weg. Schrap zulke variabelen voor je begint te rekenen.</p>`);
    check(root, 'Welke variabelen zijn irrelevant voor P(G | s)?', [['Enkel M', 'Ook L is geen voorouder van G of S.'], ['M en L', 'K is een ouder van G en blijft dus nodig.'], ['K, M en L', 'K is een voorouder van G. Je moet over K sommeren.']], 1);
  },
});

deel(7, 13, 'factoren', 'Rekenen met factoren', {
  lead: 'Een <b>factor</b> is een tabel met een getal voor elke combinatie van waarden. Je hebt twee bewerkingen nodig: vermenigvuldigen en uitsommeren.',
  bron: 'Russell &amp; Norvig §13.3.2 · Slides 07',
  bouw(root) {
    tekst(root, `<h2>Van CPT naar factor</h2>
      <p>Elke CPT is een factor. Evidence vul je meteen in. Weet je dat Lou belt, dan blijft van P(L | G) enkel de kans op l over. Die hangt nog af van G:</p>
      <p class="formule">${L7(`f<sub>L</sub>(G): ${komma(F7.fL(1))} als G waar is, en ${komma(F7.fL(0))} als G onwaar is`)}</p>
      <h2>Vermenigvuldigen</h2>
      <p>Bij <b>pointwise multiplication</b> combineer je rijen die dezelfde waarde hebben voor de gemeenschappelijke variabelen. Het resultaat bevat alle variabelen van de twee factoren samen. Hier hebben f(X,Y) en g(Y,Z) de variabele Y gemeen.</p>`);
    const f = [[1, 1, .6], [1, 0, .4], [0, 1, .2], [0, 0, .8]], g = [[1, 1, .5], [1, 0, .5], [0, 1, .1], [0, 0, .9]], h = f.flatMap(a => g.filter(b => b[0] === a[1]).map(b => ({ v: [a[0], a[1], b[1]], a: a[2], b: b[2], ia: f.indexOf(a), ib: g.indexOf(b) }))), W = x => x ? 'w' : 'o';
    const tab = (k, r, nu) => tabel(k, r, { cls: 'smal cijfers', rij: i => nu.includes(i) ? 'hier' : '' });
    const st = h.map((q, i) => ({ t: `Y is in beide rijen <b>${tf(q.v[1])}</b>, dus deze rijen passen bij elkaar: ${komma(q.a)} · ${komma(q.b)} = <b>${komma(q.a * q.b)}</b>.`, fig: `<h2>f(X,Y) en g(Y,Z)</h2><div class="naast7">${tab(['X', 'Y', 'f'], f.map(r => [W(r[0]), W(r[1]), komma(r[2])]), [q.ia])}${tab(['Y', 'Z', 'g'], g.map(r => [W(r[0]), W(r[1]), komma(r[2])]), [q.ib])}</div>`, rest: tab(['X', 'Y', 'Z', 'h(X,Y,Z)'], h.map((r, j) => [...r.v.map(W), j <= i ? komma(r.a * r.b) : '']), [i]) }));
    const e = [1, 0].flatMap(x => [1, 0].map(z => { const r = h.filter(q => q.v[0] === x && q.v[2] === z).map(q => q.a * q.b); return [W(x), W(z), r.map(v => komma(v)).join(' + '), komma(r[0] + r[1])]; }));
    st.push({ soort: 'goed', t: '<b>Klaar.</b> h heeft drie variabelen, dus 2³ = 8 rijen.', fig: st.at(-1).fig, rest: tab(['X', 'Y', 'Z', 'h(X,Y,Z)'], h.map(r => [...r.v.map(W), komma(r.a * r.b)]), []) });
    const stop = stapblad(root, st);
    tekst(root, `<p class="zacht">w staat voor waar en o voor onwaar.</p><h2>Uitsommeren</h2><p>Om Y weg te werken, tel je de rijen op die enkel in Y verschillen. Zo wordt h(X,Y,Z) een factor over X en Z:</p>`);
    add(root, `<section class="vak">${tabel(['X', 'Z', 'Y waar + Y onwaar', 'Resultaat'], e, { cls: 'smal' })}</section>`);
    tekst(root, `${kader('Grootte van een factor', '<p>Een factor met n boolean variabelen heeft 2<sup>n</sup> getallen. Een grote factor kost dus veel geheugen en rekenwerk.</p>', 'let')}`);
    check(root, 'Je vermenigvuldigt f(A,B), g(B,C) en h(B,D), en sommeert dan B uit. Welke variabelen heeft het resultaat?', [['A, C en D', 'Samen hebben ze A, B, C en D. Daarna verdwijnt B.'], ['A, B, C en D', 'Dat is de factor voor je B uitsommeert.'], ['Enkel B', 'Door uit te sommeren verdwijnt B net.']], 0);
    return stop;
  },
});

deel(7, 14, 'eliminatie', 'Variable elimination', {
  lead: 'Werk van rechts naar links, en bewaar elk tussenresultaat als een factor. Dan bereken je niets twee keer.',
  bron: 'Russell &amp; Norvig §13.3.2–13.3.3 · Slides 07',
  bouw(root) {
    const { B, fL, fM, pg, p, f1, f2, r, som } = F7;
    tekst(root, `<h2>Dezelfde vraag, met factoren</h2><p>We berekenen opnieuw P(K | l,m), en gebruiken deze vorm:</p><p class="formule">${L7(`α P(K) ${SOM('s')}P(s) P(m | s) ${SOM('g')}P(g | s,K) P(l | g)`)}</p><p>Eerst werk je G weg, en daarna S.</p>`);
    const nt = (weg, nu) => netSvg(IN, { punt: x => x === 'K' ? 'op' : 'LM'.includes(x) ? 'weet' : weg.includes(x) ? 'dof' : x === nu ? 'nu' : '' }), fl = (l, k = {}) => `<div class="factoren plaats7">${l.map(n => `<span class="${k[n] || ''}"><code>${n}</code></span>`).join('')}</div>`, sk = [[true, true], [true, false], [false, true], [false, false]];
    const a = ['P(K)', 'P(S)', 'f<sub>M</sub>(S)', 'P(G | S,K)', 'f<sub>L</sub>(G)'];
    const stop = stapblad(root, [
      { t: 'Elke knoop geeft één factor. L en M zijn bekend, dus vul je ze in: f<sub>L</sub>(G) = P(l | G) en f<sub>M</sub>(S) = P(m | S).', fig: nt(''), rest: `${fl(a)}<div style="margin-top:12px">${tabel(['', 'waar', 'onwaar'], [['f<sub>L</sub>(G)', ...B.map(v => komma(fL(v)))], ['f<sub>M</sub>(S)', ...B.map(v => komma(fM(v)))]], { cls: 'smal' })}</div>` },
      { t: 'Werk <b>G</b> weg. Neem alle factoren waar G in zit, vermenigvuldig ze, en sommeer G uit. Je krijgt een nieuwe factor f₁(S,K).', fig: nt('', 'G'), rest: `${fl(a, { [a[3]]: 'nu', [a[4]]: 'nu' })}<div style="margin-top:12px">${tabel(['S', 'K', 'f₁(S,K)'], sk.map(([s, k]) => [tf(s), tf(k), `${B.map(g => `${komma(pg(g, s, k))} · ${komma(fL(g))}`).join(' + ')} = <b>${komma(f1(s, k), 4)}</b>`]), { cls: 'smal' })}</div>` },
      { t: 'Werk <b>S</b> weg. S zit in P(S), f<sub>M</sub>(S) en f₁(S,K). Je krijgt f₂(K).', fig: nt('G', 'S'), rest: `${fl(['P(K)', 'P(S)', 'f<sub>M</sub>(S)', 'f₁(S,K)'], { 'P(S)': 'nu', 'f<sub>M</sub>(S)': 'nu', 'f₁(S,K)': 'nu' })}<div style="margin-top:12px">${tabel(['K', 'f₂(K)'], B.map(k => [tf(k), `${B.map(s => `${komma(p('S', s))} · ${komma(fM(s))} · ${komma(f1(s, k), 4)}`).join(' + ')} = <b>${komma(f2(k), 5)}</b>`]), { cls: 'smal' })}</div>` },
      { t: `Vermenigvuldig met P(K), en normaliseer. <b>P(k | l,m) = ${komma(r[0] / som)}</b>. De melding verklaart al waarom Lou belt, dus een losse kabel blijft onwaarschijnlijk.`, soort: 'goed', fig: nt('GS'), rest: `${fl(['P(K)', 'f₂(K)'], { 'P(K)': 'nu', 'f₂(K)': 'nu' })}<div style="margin-top:12px">${tabel(['K', 'P(K) · f₂(K)', 'Na normaliseren'], B.map((k, i) => [tf(k), `${komma(p('K', k))} · ${komma(f2(k), 5)} = ${komma(r[i], 5)}`, `<b>${komma(r[i] / som)}</b>`]), { cls: 'smal' })}</div>` },
    ], { min: 120, breed: 'breed' });
    tekst(root, `${kader('Variable elimination', '<ol><li>Schrap irrelevante variabelen.</li><li>Maak van elke CPT een factor, en vul de evidence in.</li><li>Kies een hidden variable. Vermenigvuldig <b>alle</b> factoren waar ze in zit, en sommeer ze uit. Zet de nieuwe factor bij de rest.</li><li>Herhaal tot er geen hidden variables meer zijn.</li><li>Vermenigvuldig wat overblijft, en normaliseer.</li></ol>')}
      <h2>De volgorde</h2><p>Je mag de hidden variables in elke volgorde wegwerken: het antwoord blijft hetzelfde. Het rekenwerk hangt wel af van de volgorde, want het wordt bepaald door de <b>grootste factor</b> die onderweg ontstaat. De beste volgorde vinden is zelf een moeilijk probleem.</p>
      <p>Neem dit netwerk, met de vraag P(A | e):</p>`);
    const Q = { punten: { A: [150, 28], B: [70, 100], C: [230, 100], D: [150, 172], E: [150, 244] }, pijlen: ['A>B', 'A>C', 'B>D', 'C>D', 'D>E'] };
    add(root, `<section class="vak">${netSvg(Q, { schaal: 1.2, punt: x => x === 'A' ? 'op' : x === 'E' ? 'weet' : '' })}</section>`);
    quiz(root, 'Welke factor ontstaat er?', [
      { v: 'Je werkt eerst D weg.', juist: 0, uitleg: 'D zit in P(D | B,C) en in P(e | D). E is bekend en telt dus niet als variabele.', opties: [[L7(`f(B,C) = ${SOM('d')}P(d | B,C) P(e | d)`)], [L7(`f(B,C,E) = ${SOM('d')}P(d | B,C) P(e | d)`), 'E is evidence. Die waarde is al ingevuld, dus E is geen variabele van de factor.'], [L7(`f(B,C) = ${SOM('d')}P(d | B,C)`), 'Je vergeet P(e | D). Daar zit D ook in.']] },
      { v: 'Je werkt eerst B weg.', juist: 1, uitleg: 'B zit in P(B | A) en in P(D | B,C). Deze factor heeft drie variabelen, eentje meer dan als je met D begint.', opties: [[L7(`f(A,D) = ${SOM('b')}P(b | A) P(D | b,C)`), 'C zit ook in P(D | B,C) en is nog niet weggewerkt.'], [L7(`f(A,C,D) = ${SOM('b')}P(b | A) P(D | b,C)`)], [L7(`f(A) = ${SOM('b')}P(b | A)`), 'Je vergeet P(D | B,C).']] },
    ]);
    tekst(root, `<h2>Hoe moeilijk is inference?</h2>
      <ul><li>Is er tussen elke twee knopen <b>hoogstens één pad</b>, zonder op de richting te letten, dan heet het netwerk een <b>polytree</b> of singly connected. Exacte inference is dan lineair in de grootte van het netwerk, dus in het totale aantal getallen in de CPT’s. Het netwerk met de internetstoring is een polytree.</li>
      <li>Zijn er meerdere paden, zoals A → B → D en A → C → D hierboven, dan is het netwerk <b>multiply connected</b>. Exacte inference is in het algemeen NP-hard. Voor grote netwerken schat je de kansen dan, bijvoorbeeld door veel werelden te trekken.</li></ul>`);
    check(root, 'Wat bepaalt hoeveel werk variable elimination kost?', [['Het aantal waarnemingen', 'Evidence maakt factoren net kleiner.'], ['De grootste factor die onderweg ontstaat', 'Een factor met n boolean variabelen heeft 2ⁿ getallen.'], ['Enkel het aantal knopen', 'Twee netwerken met evenveel knopen kunnen heel verschillend zijn.']], 1);
    return stop;
  },
});

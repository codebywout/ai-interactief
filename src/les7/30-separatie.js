/* Les 7 · deel 8 tot 11: independence aflezen en bewijzen */
deel(7, 8, 'structuren', 'Drie knopen', {
  lead: 'Of twee knopen independent zijn, kan je aflezen uit de pijlen. Daarvoor moet je enkel weten hoe drie knopen naast elkaar werken.',
  bron: 'Slides 07 · Formularium 11',
  bouw(root) {
    const q = (v, b) => komma(kans(IN, v, b), 3), klein = (p, m) => netSvg({ punten: { A: [40, p === 'op' ? 90 : 25], C: [120, p === 'op' ? 25 : 90], B: [200, p === 'op' ? 90 : 25] }, pijlen: m }, { min: 180, schaal: 1 });
    tekst(root, `<h2>Drie vormen</h2><p>A en B zijn niet rechtstreeks verbonden, maar C ligt ertussen. Vertelt A iets over B?</p>`);
    add(root, `<section class="vak"><div class="vormen7"><div><h3>Fork</h3>${klein('op', ['C>A', 'C>B'])}<p>C is een gemeenschappelijke oorzaak.</p></div><div><h3>Chain</h3>${klein('neer', ['A>C', 'C>B'])}<p>A werkt via C op B.</p></div><div><h3>Collider</h3>${klein('neer', ['A>C', 'B>C'])}<p>C is een gemeenschappelijk gevolg.</p></div></div>${tabel(['', 'C onbekend', 'C bekend'], [['<b>Fork</b>', ['afhankelijk', 'nee'], ['independent', 'ja']], ['<b>Chain</b>', ['afhankelijk', 'nee'], ['independent', 'ja']], ['<b>Collider</b>', ['independent', 'ja'], ['afhankelijk', 'nee']]])}</section>`);
    tekst(root, `<p>Bij een fork en een chain <b>blokkeert</b> C de weg zodra je C kent. Bij een collider is het net omgekeerd: daar is de weg geblokkeerd tot je C kent.</p>
      <h2>In het voorbeeld</h2><p>Alle drie de vormen zitten in het netwerk van deel 4. Een kans die niet verandert, wijst op independence.</p>`);
    add(root, `<section class="vak">${tabel(['Vorm', 'Middelste onbekend', 'Middelste bekend'], [
      ['<b>Fork</b><br>Melding ← Storing → Geen internet', `P(g) = ${q({ G: true })}<br>P(g | m) = ${q({ G: true }, { M: true })}`, `P(g | s) = ${q({ G: true }, { S: true })}<br>P(g | s,m) = ${q({ G: true }, { S: true, M: true })}`],
      ['<b>Chain</b><br>Storing → Geen internet → Lou belt', `P(l) = ${q({ L: true })}<br>P(l | s) = ${q({ L: true }, { S: true })}`, `P(l | g) = ${q({ L: true }, { G: true })}<br>P(l | g,s) = ${q({ L: true }, { G: true, S: true })}`],
      ['<b>Collider</b><br>Storing → Geen internet ← Kabel los', `P(k) = ${q({ K: true })}<br>P(k | s) = ${q({ K: true }, { S: true })}`, `P(k | g) = ${q({ K: true }, { G: true })}<br>P(k | g,s) = ${q({ K: true }, { G: true, S: true })}`],
    ])}</section>`);
    tekst(root, `<p>Bij de collider herken je explaining away: de twee oorzaken hebben niets met elkaar te maken, tot je het gevolg ziet.</p>
      ${kader('Ook een gevolg van de collider telt', `<p>Hoor je enkel dat Lou belt, dan is er waarschijnlijk geen internet. Ook dan hangen S en K dus van elkaar af: P(k | l) = ${q({ K: true }, { L: true })} en P(k | l,s) = ${q({ K: true }, { L: true, S: true })}. Een collider laat door als je de knoop zelf kent, <b>of een afstammeling ervan</b>.</p>`, 'let')}`);
    check(root, 'Twee studenten hebben allebei een slecht cijfer. Je weet dat het examen heel moeilijk was. Vertelt het cijfer van de ene nog iets over dat van de andere?', [['Ja', 'Het examen is een gemeenschappelijke oorzaak. Zodra je die kent, is de weg geblokkeerd.'], ['Nee', 'Dit is een fork, en je kent de middelste knoop.']], 1);
  },
});

deel(7, 9, 'dseparatie', 'd-separation', {
  lead: 'In een groter netwerk bekijk je alle paden tussen twee knopen. Zijn ze allemaal geblokkeerd, dan zijn de knopen independent.',
  bron: 'Russell &amp; Norvig §13.2 · Slides 07 · Formularium 11',
  bouw(root) {
    tekst(root, `<h2>Paden</h2>
      <p>Een <b>pad</b> loopt langs pijlen van de ene knoop naar de andere. Je mag ook tegen de richting van een pijl in gaan. Op elk pad kijk je naar alle knopen tussen begin en einde.</p>
      ${kader('Geblokkeerd', '<p>Een pad is geblokkeerd door de evidence als er <b>minstens één</b> van deze knopen op ligt:</p><ol><li>een collider (→ C ←), waarbij C en alle afstammelingen van C <b>niet</b> in de evidence zitten;</li><li>een andere knoop die <b>wel</b> in de evidence zit.</li></ol><p>Zijn alle paden tussen X en Y geblokkeerd, dan zijn X en Y <b>d-separated</b>. Dan geldt X ⊥ Y gegeven de evidence. Is er één open pad, dan zijn ze <b>d-connected</b>.</p>')}
      <p>Of een knoop een collider is, hangt af van het pad. In A → C ← B is C een collider. Op het pad A → C → E is C dat niet.</p>`);
    const vb = [['A', 'B', []], ['A', 'B', ['C']], ['A', 'B', ['H']], ['A', 'H', []], ['A', 'H', ['C']], ['A', 'D', ['E']], ['A', 'D', ['B', 'E']]];
    const st = vb.map(([x, y, w]) => { const p = paden(DS, x, y)[0], dicht = !!blokkade(DS, p, w); return { soort: dicht ? 'goed' : 'laat', t: `<b>${x} en ${y}, ${w.length ? `gegeven ${w.join(' en ')}` : 'zonder evidence'}</b><br>Er is één pad: ${L7(padTekst(DS, p))}. ${padUitleg(DS, p, w)} Het pad is <b>${dicht ? 'geblokkeerd' : 'open'}</b>, dus ${x} en ${y} zijn ${dicht ? 'independent' : 'niet independent'}.`, fig: netSvg(DS, { schaal: 1.2, punt: q => q === x || q === y ? 'nu' : w.includes(q) ? 'weet' : '', pijl: dicht ? null : padOpen(p) }) }; });
    const stop = stapblad(root, st, { min: 170 });
    tekst(root, `<h2>Oefen zelf</h2><p>De blauwe knoop is de start, en de gele knopen zijn de evidence. Klik op elke knoop die <b>independent</b> is van de start.</p>`);
    const el = add(root, `<section class="vak spel ruim2 hoog">${spelkop("Welke knopen zijn d-separated?")}<div data-g></div><div class="bericht" role="status"></div>${spelvoet({ terug: false, extra: '<button type="button" data-nieuw>Nieuwe opgave</button>' })}</section>`);
    const alle = DSK.flatMap(x => { const r = DSK.filter(y => y !== x), W = [...r.map(a => [a]), ...r.flatMap((a, i) => r.slice(i + 1).map(b => [a, b]))]; return W.map(w => ({ x, w, s: r.filter(y => !w.includes(y) && gescheiden(DS, x, y, w)) })); }).filter(o => o.s.length > 0 && o.s.length < 5 && o.w.some(q => afstammelingen(DS, 'C').has(q) || afstammelingen(DS, 'D').has(q) || 'BCD'.includes(q)));
    let nu = alle.find(o => o.x === 'A' && o.w.join('') === 'H'), ok, mis, open;
    if (!nu) nu = alle[0];
    const teken = (soort, t) => { const klaar = ok.size === nu.s.length; $('[data-g]', el).innerHTML = netSvg(DS, { klik: 1, schaal: 1.2, punt: q => q === nu.x ? 'nu' : nu.w.includes(q) ? 'weet' : ok.has(q) ? 'ok' : mis.has(q) ? 'fout' : '', pijl: padOpen(open) }); $('[data-los]', el).disabled = klaar; $('[data-opnieuw]', el).disabled = !ok.size && !mis.size; losKnop(el); meld(el, klaar ? 'goed' : soort, klaar ? `<b>Klaar.</b> Independent van ${nu.x}: ${nu.s.join(', ')}. ${t}` : t, `Start ${nu.x}, evidence ${nu.w.join(' en ')}`, `${ok.size} van ${nu.s.length}`); };
    const begin = () => { ok = new Set(); mis = new Set(); open = null; teken('', 'Ga voor elke knoop na of er een open pad naartoe loopt.'); };
    opKnoop($('[data-g]', el), q => { if (q === nu.x || nu.w.includes(q)) { open = null; return teken('', q === nu.x ? 'Dit is de start.' : 'Deze knoop zit in de evidence.'); } const P = paden(DS, nu.x, q); if (nu.s.includes(q)) { ok.add(q); open = null; teken('', `${q} is d-separated. ${padUitleg(DS, P[0], nu.w)}`); } else { mis.add(q); open = P.find(p => !blokkade(DS, p, nu.w)); teken('laat', `Er is een open pad: ${L7(padTekst(DS, open))}. ${open.length > 2 ? padUitleg(DS, open, nu.w) : 'De knopen zijn rechtstreeks verbonden.'}`); } });
    $('.spelvoet', el).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.hasAttribute('data-nieuw')) { let n; do n = alle[Math.floor(Math.random() * alle.length)]; while (n === nu); nu = n; begin(); } else if (b.hasAttribute('data-los')) { ok = new Set(nu.s); mis = new Set(); open = null; teken('goed', ''); } else begin(); }); begin();
    tekst(root, `<h2>Van independence naar een netwerk</h2>
      <p>Soms krijg je de omgekeerde vraag: teken een netwerk waarin bepaalde independences gelden. Zoek dan eerst de colliders. Zijn twee knopen independent, maar niet meer als je een derde kent, dan is die derde een collider of een afstammeling ervan. Een knoop die een weg blokkeert als je hem kent, is het midden van een fork of een chain.</p>
      ${kader('Fork en chain zeggen hetzelfde', '<p>A → C → B, A ← C ← B en A ← C → B hebben precies dezelfde independence: A ⊥ B | C. Uit data alleen kan je ze niet onderscheiden. Enkel de collider is anders.</p>')}`);
    check(root, 'Er geldt X ⊥ Y, maar niet X ⊥ Y | Z. Er geldt ook Y ⊥ W | Z. Welk netwerk past?', [
      ['X → Z ← Y, Z → W', 'Z is een collider tussen X en Y. Op het pad Y → Z → W blokkeert Z zodra je het kent.'], ['X → Z → Y, Z → W', 'Hier zijn X en Y niet independent.'], ['X → Z ← Y, Y → W', 'Hier zijn Y en W rechtstreeks verbonden.'],
    ], 0);
    return stop;
  },
});

deel(7, 10, 'blanket', 'Ouders en Markov blanket', {
  lead: 'Twee vuistregels zeggen meteen welke knopen je mag vergeten, zonder alle paden af te gaan.',
  bron: 'Russell &amp; Norvig §13.2 · Slides 07 · Formularium 11',
  bouw(root) {
    tekst(root, `<h2>Regel 1: ken de ouders</h2>
      <p>Een knoop is conditionally independent van al zijn <b>niet-afstammelingen</b>, gegeven zijn <b>ouders</b>. Weet je dat er een storing is, dan leer je uit het internet of de kabel niets meer over de melding.</p>
      <h2>Regel 2: ken de Markov blanket</h2>
      ${kader('Markov blanket', '<p>De Markov blanket van een knoop bestaat uit zijn ouders, zijn kinderen, en de andere ouders van zijn kinderen. Ken je die allemaal, dan is de knoop conditionally independent van <b>alle</b> andere knopen.</p>')}
      <p>De andere ouders van de kinderen horen erbij door explaining away. Ken je een kind, dan is dat een bekende collider, en laat het pad naar de andere ouder door.</p>
      <p>Klik op een knoop.</p>`);
    const el = add(root, '<section class="vak"><h2>Wat moet je kennen?</h2><div data-k></div><div data-g style="margin-top:12px"></div><div class="bericht" role="status" style="margin-top:12px"></div></section>'); let x = 'C', m = 'ouders';
    const teken = () => { const { o, k, m: an } = deken(DS, x), af = afstammelingen(DS, x), weet = m === 'ouders' ? o : [...o, ...k, ...an], vrij = DSK.filter(q => q !== x && !weet.includes(q) && (m !== 'ouders' || !af.has(q))), T = l => l.length ? [...l].sort().join(', ') : 'geen'; $('[data-g]', el).innerHTML = netSvg(DS, { klik: 1, schaal: 1.2, punt: q => q === x ? 'nu' : weet.includes(q) ? 'weet' : vrij.includes(q) ? 'ok' : 'dof' }); $('.bericht', el).innerHTML = `<div>${m === 'ouders' ? `<b>Ouders van ${x}:</b> ${T(o)}` : `<b>Markov blanket van ${x}:</b> ${T(weet)}<br>Ouders: ${T(o)}. Kinderen: ${T(k)}. Andere ouders: ${T(an)}.`}<br><b>Dan independent van ${x}</b> (groen): ${T(vrij)}</div>`; };
    opKnoop($('[data-g]', el), q => { x = q; teken(); }); keuze($('[data-k]', el), 'Regel', [['ouders', 'Ken de ouders'], ['deken', 'Ken de Markov blanket']], 'ouders', v => { m = v; teken(); });
    tekst(root, `<p>In dit netwerk is B een ouder van zowel C als D. De Markov blanket van B bevat daarom ook A en F, de andere ouders van C en D.</p>`);
    check(root, 'Wat is de Markov blanket van Storing in het netwerk van deel 4?', [
      ['Melding en Geen internet', 'Je vergeet de andere ouder van Geen internet.'], ['Melding, Geen internet en Kabel los', 'Storing heeft geen ouders. De kinderen zijn Melding en Geen internet, en Kabel los is de andere ouder van Geen internet.'], ['Alle andere knopen', 'Lou belt hoort er niet bij. Geen internet blokkeert dat pad.'],
    ], 1);
  },
});

deel(7, 11, 'bewijzen', 'Independence bewijzen', {
  lead: 'Met d-separation lees je independence af. Je kan ze ook bewijzen, met enkel de factorization van het netwerk.',
  bron: 'Slides 07',
  bouw(root) {
    tekst(root, `<h2>Zonder evidence</h2>
      <p>We bewijzen S ⊥ K in het netwerk van deel 4. Volgens de definitie moet je tonen dat P(S,K) = P(S) P(K). Begin links, voer de andere variabelen in, en vul de factorization in.</p>`);
    add(root, `<section class="vak">${afleiding7([['P(S,K)', 'wat we willen kennen'], [`${SOM('g')}${SOM('m')}${SOM('l')}P(S,K,g,m,l)`, 'de andere variabelen uitsommeren'], [`${SOM('g')}${SOM('m')}${SOM('l')}P(S) P(K) P(g | S,K) P(m | S) P(l | g)`, 'factorization van het netwerk'], [`P(S) P(K) ${SOM('g')}P(g | S,K) ${SOM('m')}P(m | S) ${SOM('l')}P(l | g)`, 'elke factor zo ver mogelijk naar voren'], ['P(S) P(K) · 1 · 1 · 1', 'elke som is 1, te beginnen met de laatste'], ['P(S) P(K)', 'wat we moesten bewijzen']])}</section>`);
    tekst(root, `${kader('Twee trucs', `<ol><li>Een factor waarin de sommatievariabele niet voorkomt, mag je voor de som zetten.</li><li>${L7(`${SOM('l')}P(l | g) = 1`)}, want de kansen van alle waarden van L zijn samen 1. Dat werkt enkel als L <b>voor</b> de streep staat. ${L7(`${SOM('g')}P(l | g)`)} is niet 1.</li></ol>`, 'let')}
      <h2>Met evidence</h2><p>Voor A ⊥ B | C moet je tonen dat P(A,B | C) = P(A | C) P(B | C). Begin met de definitie van conditional probability. Voor een <b>fork</b> A ← C → B:</p>`);
    add(root, `<section class="vak">${afleiding7([['P(A,B | C)', 'wat we willen kennen'], ['P(A,B,C) / P(C)', 'definitie'], ['P(C) P(A | C) P(B | C) / P(C)', 'factorization van de fork'], ['P(A | C) P(B | C)', 'P(C) valt weg']])}</section>`);
    tekst(root, '<p>Voor een <b>chain</b> A → C → B gebruik je onderweg de product rule:</p>');
    add(root, `<section class="vak">${afleiding7([['P(A,B | C)', 'wat we willen kennen'], ['P(A,B,C) / P(C)', 'definitie'], ['P(A) P(C | A) P(B | C) / P(C)', 'factorization van de chain'], ['P(A,C) P(B | C) / P(C)', 'product rule: P(A) P(C | A) = P(A,C)'], ['P(A | C) P(B | C)', 'definitie: P(A,C) / P(C) = P(A | C)']])}</section>`);
    tekst(root, `<p>Bij een <b>collider</b> A → C ← B lukt dat niet. Je krijgt P(A) P(B) P(C | A,B) / P(C), en P(C | A,B) kan je meestal niet splitsen in een deel met A en een deel met B.</p>
      ${kader('Kunnen de getallen toch independence geven?', '<p>Ja. Staan er toevallig gelijke getallen in een tabel, dan kan er independence zijn die je niet in de pijlen ziet. D-separation garandeert dus independence. Zijn twee knopen d-connected, dan zijn ze meestal afhankelijk, maar het hoeft niet.</p>')}`);
    quiz(root, 'Welke som is 1?', [
      { v: L7(`${SOM('b')}P(b | A,C)`), juist: 0, uitleg: 'B staat voor de streep, en je telt op over alle waarden van B.', opties: [['Altijd 1'], ['Niet altijd 1']] },
      { v: L7(`${SOM('a')}P(B | a)`), juist: 1, uitleg: 'Je telt kansen op uit verschillende rijen van de tabel. Die zijn samen niet altijd 1.', opties: [['Altijd 1'], ['Niet altijd 1']] },
      { v: L7(`${SOM('a')}P(B | a) P(a)`), juist: 1, uitleg: 'Dit is P(B), want P(B | a) P(a) = P(B,a).', opties: [['Altijd 1'], ['Niet altijd 1']] },
    ]);
  },
});

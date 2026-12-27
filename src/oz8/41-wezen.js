/* Opgave 4 · Een wezen in een grot */
(() => {
  const W = { '3,3': 3, '4,3': -10, '5,3': 10, '3,2': -10, '4,2': -10 }, NAAM = { '3,3': 'ijzer', '4,3': 'lava', '5,3': 'diamant', '3,2': 'lava', '4,2': 'lava' };
  const A = [[0, 1], [1, 0], [0, -1], [-1, 0]], PIJL = '↑→↓←', ANAAM = ['Noord', 'Oost', 'Zuid', 'West'];
  const ALLE = [3, 2, 1].flatMap(y => [1, 2, 3, 4, 5].map(x => `${x},${y}`)), VRIJ = ALLE.filter(s => !(s in W));
  const naar = (s, a) => { const [x, y] = s.split(',').map(Number); return `${Math.max(1, Math.min(5, x + A[a][0]))},${Math.max(1, Math.min(3, y + A[a][1]))}`; };
  const gevolg = (s, a, p = .8) => { const m = {}; for (const [b, q] of [[a, p], [(a + 3) % 4, (1 - p) / 2], [(a + 1) % 4, (1 - p) / 2]]) m[naar(s, b)] = (m[naar(s, b)] || 0) + q; return m; };
  const Q = (U, s, a, g, p) => g * Object.entries(gevolg(s, a, p)).reduce((t, [q, k]) => t + k * U[q], 0);
  const start = () => Object.fromEntries(ALLE.map(s => [s, W[s] ?? 0]));
  const beste = (U, s, g, p) => { const v = [0, 1, 2, 3].map(a => Q(U, s, a, g, p)), m = Math.max(...v); return [v.findIndex(x => x > m - 1e-9), m]; };
  const PI0 = { '1,3': 0, '2,3': 1, '1,2': 2, '2,2': 1, '5,2': 0, '1,1': 1, '2,1': 0, '3,1': 0, '4,1': 3, '5,1': 0 };
  const VEILIG = { '1,3': 2, '2,3': 3, '1,2': 2, '2,2': 3, '5,2': 1, '1,1': 1, '2,1': 1, '3,1': 2, '4,1': 2, '5,1': 0 };
  function grot({ pi, U, klas = () => '', extra = () => '', klik, pad, n = 2 }) {
    const M = s => { const [x, y] = s.split(',').map(Number); return [x * 92 - 43, (3 - y) * 72 + 39]; };
    return `<div class="schuif"><svg class="beeld grot" style="max-width:560px;min-width:320px" viewBox="0 0 466 222" role="img" aria-label="De grot, 5 op 3 vakjes">${ALLE.map(s => { const [cx, cy] = M(s), [x, y] = [cx - 46, cy - 36], t = extra(s) || (s in W ? '' : U ? komma(U[s], n) : ''); return `<g class="${NAAM[s] || 'leeg'} ${klas(s)} ${klik && !(s in W) ? 'klik' : ''}" ${klik && !(s in W) ? `role="button" tabindex="0" data-x="${s}" aria-label="vakje ${s}"` : ''} transform="translate(${x},${y})"><rect width="92" height="72"/>${s in W ? `<text x="46" y="28" style="font-weight:600">${NAAM[s]}</text><text x="46" y="50">${extra(s) || komma(W[s])}</text>` : `${pi ? `<text x="46" y="${t ? 26 : 36}" style="font-size:24px">${PIJL[pi[s]]}</text>` : ''}${t ? `<text x="46" y="${pi ? 54 : 36}">${t}</text>` : ''}`}${s === '1,1' ? '<circle cx="12" cy="60" r="6" class="wezen"/>' : ''}</g>`; }).join('')}${pad ? `<polyline class="curve" points="${pad.map((s, i) => { const [x, y] = M(s); return `${x + 18 + (i % 5) * 3},${y + (i % 4) * 3}`; }).join(' ')}"/>` : ''}</svg></div>`;
  }
  const sleutel = '<p class="zacht" style="margin-top:8px">Het blauwe bolletje is de start van het wezen.</p>';

  function model(root) {
    let s = '2,2', a = 1;
    vak(root, '1. Toestanden, acties en overgangen', '<p>De grot is 5 vakjes breed en 3 hoog. Het wezen is onhandig: met kans <b>0,8</b> gaat het de gekozen kant op, met kans <b>0,1</b> naar links daarvan en met kans <b>0,1</b> naar rechts. Tegen een muur blijft het staan.</p><ul><li><b>Toestanden:</b> de 15 vakjes (1,1) tot (5,3).</li><li><b>Acties:</b> Noord, Oost, Zuid, West.</li><li><b>Overgangen</b> P(s′ | s, a): de kans om in s′ te komen als je in s actie a kiest.</li></ul>');
    const k = vak(root, '', '<p style="margin-bottom:8px">Klik op een leeg vakje en kies een actie.</p>'), z = add(root, '<div class="zoek beeldeerst"><section class="vak"></section><section class="vak stapkaart"></section></div>');
    const teken = () => { const m = gevolg(s, a); toonBoom(z.children[0], grot({ klik: 1, klas: q => q === s ? 'hier' : m[q] ? 'mogelijk' : '', extra: q => m[q] ? `kans ${komma(m[q])}` : '' })); z.children[1].innerHTML = `<h2 style="margin:0;font-size:var(--t-kop)">Van (${s}) naar ${ANAAM[a]}</h2>${tabel(['Volgend vakje s′', 'P(s′ | s, a)'], Object.entries(m).sort((x, y) => y[1] - x[1]).map(([q, p]) => [`(${q})${q === s ? ', blijft staan' : NAAM[q] ? `, ${NAAM[q]}` : ''}`, `<b>${komma(p)}</b>`]), { cls: 'smal' })}`; };
    keuze(k, 'Actie', ANAAM.map((t, i) => [i, `${PIJL[i]} ${t}`]), 1, v => { a = +v; teken(); });
    opKnoop(z.children[0], q => { s = q; teken(); });
  }
  function beloning(root) {
    quiz(root, '2. Een zinnige beloning', [
      { v: 'Je hebt de waarden 10, 3, −3 en −10. Welke krijgt lava?', juist: 3, opties: [['10'], ['3'], ['−3', 'Dat past bij de put: die beschadigt het wezen enkel.'], ['−10', 'Lava vernietigt het wezen. Dat is het ergste.']] },
      { v: 'Welke waarde krijgen ijzer en hout?', juist: 1, opties: [['10', 'Dat past bij de zeldzame diamant.'], ['3', 'Allebei zijn ze gewoon, dus ze krijgen dezelfde waarde. Diamant krijgt 10 en gewone vakjes 0.'], ['−3']] }]);
    const k = vak(root, '3. Gokken of zeker spelen?', '<p>Het wezen kan zeker <b>hout</b> halen (3). Of het gaat voor de <b>diamant</b> (10), maar valt met kans 1 − p in een <b>put</b> (−3). Voor welke p maakt het niet uit?</p>'), u = add(k, '<div></div>');
    const toon = ({ p }) => { const v = 10 * p - 3 * (1 - p), d = Math.abs(v - 3) < .07; u.innerHTML = `<div class="bericht ${d ? 'goed' : ''}" style="margin-top:10px"><div>Diamant proberen is gemiddeld <code>${komma(p, 2)} · 10 + ${komma(1 - p, 2)} · (−3) = <b>${komma(v, 2)}</b></code>. Hout is 3. ${d ? '<b>Even goed.</b>' : v > 3 ? 'Ga voor de diamant.' : 'Neem het hout.'}</div></div>`; };
    toon(regelaars(k, [['p', 'p, kans op de diamant', 0, 1, .01, .3]], toon).v); k.append(u);
    add(k, '<p style="margin-top:12px">Exact: 10p − 3(1 − p) = 3, dus 13p = 6 en <b>p = 6/13 ≈ 0,46</b>.</p>');
    vragen(root, 'Bij welke axioma’s hoort dit?', [['Waarom bestaat er zeker zo’n p?', 'Dat zegt het <b>continuïteitsaxioma</b>. Hout zit tussen de put en de diamant in. Dan is er altijd een gok tussen die twee die even goed is als hout.'], ['Wat als er ijzer lag in plaats van hout?', 'Dan is p dezelfde. IJzer en hout zijn even veel waard, en volgens het <b>substitutie-axioma</b> mag je ze dan verwisselen.']], '');
    vak(root, '4. Welke γ kies je?', `<p>γ (gamma) zegt hoeveel een latere beloning nog waard is. We willen dat het wezen liever snel iets gewoons haalt dan lang naar iets zeldzaams te zoeken.</p>${tabel(['γ', 'Wat doet het wezen?'], [['1,5', 'Onzin: hoe later, hoe beter. Het maakt eindeloze omwegen.'], ['1', 'De afstand maakt niets uit.'], [['<b>0,9</b>', 'ok'], '<b>Elke extra stap kost iets.</b> IJzer dichtbij wint van een diamant ver weg.'], ['0', 'Enkel het huidige vakje telt. Overal elders is alles 0.'], ['−0,5', 'Onzin: de beloning wisselt van teken bij elke stap.']], { cls: 'smal' })}`);
  }
  function iteratie(root) {
    vak(root, '5b en c. Policy iteration', '<p>We starten met een willekeurig beleid π₀ en met waarde 0 in elk gewoon vakje. γ = 0,9. In elke ronde:</p><ol><li><b>Evaluatie:</b> bereken elke waarde opnieuw uit de vorige waarden: 0,9 · (0,8 · bedoeld + 0,1 · links + 0,1 · rechts).</li><li><b>Verbetering:</b> kies in elk vakje de beste richting.</li></ol>');
    const st = []; let U = start(), P = { ...PI0 };
    st.push({ t: 'Het startbeleid π₀. Een diamant geeft 10, ijzer 3 en lava −10.', fig: grot({ pi: P, U }) + sleutel });
    for (let i = 1; i <= 9; i++) {
      const V = { ...U }; VRIJ.forEach(s => { V[s] = Q(U, s, P[s], .9, .8); }); U = V;
      if (i === 1) st.push({ t: '<b>Ronde 1, evaluatie.</b> Zo vul je de drie vraagtekens uit de opgave in.', fig: grot({ pi: P, U, klas: s => ['1,1', '3,1', '4,1'].includes(s) ? 'hier' : '' }), rest: tabel(['Vakje', 'Berekening', 'Waarde'], [['(1,1)', '<code>0,9 · (0,8·0 + 0,1·0 + 0,1·0)</code>', '0'], ['(3,1)', '<code>0,9 · (0,8·−10 + 0,1·0 + 0,1·0)</code>', '−7,2'], ['(4,1)', '<code>0,9 · (0,8·0 + 0,1·0 + 0,1·−10)</code>', '−0,9']], { cls: 'smal' }) });
      const nw = {}; let ch = [];
      VRIJ.forEach(s => { const [b, m] = beste(U, s, .9, .8); nw[s] = m > Q(U, s, P[s], .9, .8) + 1e-9 ? b : P[s]; if (nw[s] !== P[s]) ch.push(s); }); P = nw;
      const pi = { ...P }, UU = { ...U };
      if (i === 1 || ch.length || i === 9) st.push({ t: i === 9 ? '<b>Ronde 9.</b> Het beleid verandert niet meer. Het wezen gaat naar <b>Noord</b>, naar het ijzer. De diamant is te ver en te gevaarlijk.' : `<b>Ronde ${i}, verbetering.</b> ${ch.length} vakje${ch.length > 1 ? 's krijgen' : ' krijgt'} een betere richting (blauw).`, soort: i === 9 ? 'goed' : '', fig: grot({ pi, U: UU, klas: s => ch.includes(s) ? 'mogelijk' : '' }) });
    }
    st.push({ t: '<b>Controle van de twee vraagtekens in 5c</b>, met de waarden uit de opgave. In (2,2) wint West: zo loop je zeker niet in de lava ernaast. In (1,1) wint Noord.', fig: grot({ pi: P, U, klas: s => ['2,2', '1,1'].includes(s) ? 'hier' : '' }), rest: (() => { const G = { ...start(), '1,3': 2.17, '2,3': 2.53, '1,2': 1.86, '2,2': 1.63, '5,2': 6.92, '1,1': 1.54, '2,1': 1.5, '3,1': 1.84, '4,1': 3.61, '5,1': 5.83 }; return tabel(['Richting', '(2,2)', '(1,1)'], [0, 1, 2, 3].map(a => [`${PIJL[a]} ${ANAAM[a]}`, ...['2,2', '1,1'].map(s => [komma(Q(G, s, a, .9, .8)), beste(G, s, .9, .8)[0] === a ? 'ok' : ''])]), { cls: 'smal' }); })() });
    return stapblad(root, st, { min: 100 });
  }
  function optimaal(root) {
    const k = vak(root, '5a en d. Het beste beleid', '<p>Teken eerst zelf in gedachten pijlen. Verander dan hoe handig het wezen is, en hoe zwaar tijd telt.</p>'), z = add(root, '<div class="zoek beeldeerst"><section class="vak"></section><section class="vak stapkaart"><div class="bericht" aria-live="polite"></div></section></div>');
    const toon = ({ p, g }) => {
      let U = start(); for (let i = 0; i < 400; i++) { const V = { ...U }; VRIJ.forEach(s => { V[s] = beste(U, s, g, p)[1]; }); U = V; }
      const pi = Object.fromEntries(VRIJ.map(s => [s, beste(U, s, g, p)[0]]));
      let s = '1,1', n = 0; while (!(s in W) && n++ < 30) s = naar(s, pi[s]);
      toonBoom(z.children[0], grot({ pi, U }) + sleutel);
      $('.bericht', z).innerHTML = `<div>Vanaf de start mikt het wezen op: <b>${NAAM[s] || 'niets in het bijzonder'}</b>.<br>${p === 1 ? 'Het zet nooit een verkeerde stap. Lava is dus geen risico meer, en de langere weg naar de diamant loont.' : s === '3,3' ? 'De weg naar de diamant loopt twee vakjes langs de lava. Dat risico is te groot.' : s === '5,3' ? 'Het risico op lava is hier kleiner dan de winst van de diamant.' : ''}</div>`;
    };
    const r = regelaars(k, [['p', 'kans op de juiste richting', .4, 1, .05, .8], ['g', 'γ', .5, .99, .01, .9]], toon); toon(r.v);
    const b = add(k, '<div class="rij" style="margin-top:10px"><button type="button" data-p=".8">Onhandig (0,8)</button><button type="button" data-p="1">Vraag d: nooit fout (1)</button></div>'); b.addEventListener('click', e => { const p = e.target.closest('[data-p]')?.dataset.p; if (p) r.zet({ p: +p, g: .9 }); });
  }
  function veilig(root) {
    let P = VEILIG, pad = null, stat = null;
    let O; { let U = start(); for (let i = 0; i < 400; i++) { const V = { ...U }; VRIJ.forEach(s => { V[s] = beste(U, s, .9, .8)[1]; }); U = V; } O = Object.fromEntries(VRIJ.map(s => [s, beste(U, s, .9, .8)[0]])); }
    const k = vak(root, '5e en f. Een veilig pad', '<p>Het wezen gaat nooit <b>tegengesteld</b> aan de gekozen richting. Naast lava kies je dus de richting <b>weg van de lava</b>, desnoods tegen de muur. Het schuift dan vanzelf af en toe opzij. Zo komt het nooit in de lava.</p>'), z = add(root, '<div class="zoek beeldeerst"><section class="vak"></section><section class="vak stapkaart"><div class="rij"><button type="button" class="p" data-a="1">Laat het wezen lopen</button><button type="button" data-a="n">1000 keer</button></div><div class="bericht" role="status"></div></section></div>');
    const loop = () => { let s = '1,1'; const r = [s]; while (!(s in W) && r.length < 5000) { let t = Math.random(); for (const [q, p] of Object.entries(gevolg(s, P[s]))) if ((t -= p) < 0) { s = q; break; } r.push(s); } return r; };
    const teken = () => { toonBoom(z.children[0], grot({ pi: P, pad: pad && pad.length < 80 ? pad : null })); $('.bericht', z).innerHTML = `<div>${stat || (pad ? `Aangekomen bij <b>${NAAM[pad.at(-1)]}</b> na ${pad.length - 1} stappen.` : 'Druk op de knop.')}</div>`; };
    keuze(k, 'Beleid', [['v', 'Veilig beleid'], ['o', 'Beste beleid met γ = 0,9']], 'v', v => { P = v === 'v' ? VEILIG : O; pad = stat = null; teken(); });
    z.addEventListener('click', e => { const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return; stat = null; if (a === '1') pad = loop(); else { const L = [...Array(1000)].map(loop), t = n => L.filter(l => NAAM[l.at(-1)] === n).length; pad = null; stat = `Van de 1000 keer: diamant <b>${t('diamant')}</b>, ijzer <b>${t('ijzer')}</b>, lava <b>${t('lava')}</b>.<br>Gemiddeld ${komma(L.reduce((s, l) => s + l.length - 1, 0) / 1000, 1)} stappen.`; } teken(); });
    vragen(root, 'Wanneer is dit veilige pad het beste beleid?', [['Welke parameter moet je veranderen?', 'Zet <b>γ op 1</b> en geef het wezen onbeperkt veel tijd. Dan kost wachten niets. Het veilige beleid eindigt altijd bij de diamant, dus elk vakje is 10 waard. Meer kan niet.'], ['En met γ = 0,9?', 'Dan is het geen goed beleid: het duurt lang, en elke stap kost 10 % van de waarde.']], '');
  }
  function uitbreiden(root) {
    vragen(root, 'De laatste twee vragen', [
      ['6. De wereld buiten de grot is oneindig groot. Hoe pas je het algoritme aan?', 'Geef het wezen een <b>eindige horizon</b>: het mag hoogstens N stappen doen. Wat daarna komt, telt niet meer. Dan zijn maar eindig veel vakjes bereikbaar.'],
      ['7. Het wezen kan zweven en dalen. Wat verandert er aan de toestanden?', 'Voeg een derde getal toe voor de hoogte: (x, y, z).'],
      ['En aan de acties?', 'Er komen er twee bij: <b>Omhoog</b> en <b>Omlaag</b>.'],
      ['En aan de overgangen?', 'De vier oude acties blijven zoals ze zijn. Voor Omhoog en Omlaag is “links en rechts” niet duidelijk. We nemen aan: 0,8 in de juiste richting, en 0,05 voor elk van de vier vakjes ernaast.']]);
  }
  registerOpgave({ id: 'oz8-wezen', zitting: 8, nr: '4', titel: 'Een wezen in een grot', tabs: [{ id: 'model', titel: '1. Model', bouw: model }, { id: 'beloning', titel: '2–4. Beloning en γ', bouw: beloning }, { id: 'optimaal', titel: '5a, d. Beste beleid', bouw: optimaal }, { id: 'iteratie', titel: '5b, c. Policy iteration', bouw: iteratie }, { id: 'veilig', titel: '5e, f. Veilig pad', bouw: veilig }, { id: 'uitbreiden', titel: '6–7. Uitbreiden', bouw: uitbreiden }] });
})();

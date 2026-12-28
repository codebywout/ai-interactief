/* Zelfstudie · deel 6: expectiminimax, met pruning */
const GOK = x => ({ v: 'max', k: [{ v: 'kans', p: [.5, .5], k: [3, 2] }, { v: 'kans', p: [.7, .2, .1], k: [6, 1, x] }] });
const MENGEL = { v: 'max', k: [{ v: 'min', k: [6, 8] }, { v: 'kans', p: [.5, .5], k: [{ v: 'min', k: [4, 9] }, { v: 'min', k: [10, 12] }] }, { v: 'min', k: [5, 11] }] };
const NAAM = { max: 'MAX', min: 'MIN', kans: 'De chance node' }, haak = v => v < 0 ? `(${getal(v)})` : getal(v);
const som = (p, w) => p.map((q, i) => `${getal(q)} · ${haak(w[i])}`).join(' + ');

/* Alpha-beta met chance nodes: grenzen van boven een chance node gelden eronder niet */
function kansPruning(N) {
  const w = {}, t = {}, weg = new Set(), st = [{ w: {}, t: {}, weg: new Set(), s: 'Werk depth-first, van links naar rechts. Driehoek omhoog is MAX, driehoek omlaag is MIN, een cirkel is een chance node.' }];
  const zet = (id, s, soort = '') => st.push({ id, s, soort, w: { ...w }, t: { ...t }, weg: new Set(weg) });
  const ga = id => {
    const n = N.get(id), max = n.v === 'max';
    if (n.v === 'kans') { n.kids.forEach(ga); w[id] = n.p.reduce((s, p, i) => s + p * w[n.kids[i]], 0); return zet(id, `Alle kinderen van de <b>chance node</b> zijn gekend. Neem het gemiddelde: ${som(n.p, n.kids.map(k => w[k]))} = <b>${getal(w[id])}</b>.`); }
    for (const [i, k] of n.kids.entries()) {
      const laatste = i === n.kids.length - 1; if (N.get(k).kids) ga(k); else w[k] = N.get(k).blad;
      w[id] = w[id] === undefined ? w[k] : Math[n.v](w[id], w[k]); t[id] = laatste ? '' : max ? '≥' : '≤';
      zet(id, `${N.get(k).kids ? `Deze tak is ${getal(w[k])} waard` : `Bekijk blad ${getal(w[k])}`}. ${NAAM[n.v]} heeft nu <b>${t[id]}${getal(w[id])}</b>.`);
      if (laatste) break;
      const boven = [...Array(id.length)].map((_, d) => id.slice(0, d)), kans = boven.findLast(q => N.get(q).v === 'kans');
      const g = boven.find(q => N.get(q).v !== n.v && N.get(q).v !== 'kans' && w[q] !== undefined && (max ? w[id] >= w[q] : w[id] <= w[q])); if (g === undefined) continue;
      if (kans !== undefined && g.length < kans.length) zet(id, `α is ${getal(w[g])} en deze MIN-knoop is hoogstens ${getal(w[id])}. <b>Toch mag je niet snoeien.</b> Het gemiddelde kan nog hoger uitkomen dan ${getal(w[g])}, dankzij de andere tak van de chance node. Je hebt dus de juiste waarde nodig.`, 'laat');
      else { n.kids.slice(i + 1).forEach(q => weg.add(q)); zet(id, `<b>Snoei.</b> MAX heeft al ${getal(w[g])}, en deze MIN-knoop is hoogstens ${getal(w[id])}. Er zit geen chance node tussen.`, 'laat'); break; }
    }
  };
  ga(''); st.at(-1).soort = 'goed'; st.at(-1).s += ' MAX kiest de middelste tak, de chance node.'; return st;
}
deel('games', 6, 'kans', 'Spelen met toeval: expectiminimax', {
  lead: 'Bij een spel met dobbelstenen of kaarten beslist soms niemand. Voor die momenten krijgt de game tree een derde soort knoop.',
  bron: `${AVI} · Russell &amp; Norvig §5.5`,
  bouw(root) {
    tekst(root, `<h2>De chance node</h2>
      <p>MAX kiest tussen een veilige zet en een gok. Na de zet beslist het toeval. Op elke lijn onder een cirkel staat de <b>kans</b> dat je die tak krijgt.</p>
      ${kader('Chance node', '<p>Een knoop waar het toeval beslist. Zijn waarde is het gemiddelde van de kinderen, gewogen met hun kansen. Dat gemiddelde heet de <b>expected value</b>: wat je gemiddeld krijgt als je dit heel vaak speelt.</p>')}
      <p>In het voorbeeldexamen staan de knopen getekend zoals hier: een driehoek naar boven is MAX, een driehoek naar beneden is MIN en een cirkel is een chance node.</p>`);
    const V = kansVlak(GOK(-5)), w = [2.5, 0.7 * 6 + 0.2 - 0.5];
    const fig = (gek, pad, nu) => kansFig(V, (id, n) => ({ cls: id === nu ? (pad ? 'doel' : 'nu') : nu && id.length === nu.length + 1 && id.startsWith(nu) ? 'wacht' : '', tekst: n.kids ? id === '' ? (pad ? getal(Math.max(...w)) : '') : gek > +id ? getal(w[+id]) : '' : undefined, lijn: pad && id === '1' ? 'pad' : '' }));
    const a = stapblad(root, [
      { t: 'De scores van de bladeren zijn gegeven.', fig: fig(0) },
      { t: `<b>De veilige zet.</b> ${som([.5, .5], [3, 2])} = <b>2,5</b>.`, fig: fig(1, false, '0') },
      { t: `<b>De gok.</b> ${som([.7, .2, .1], [6, 1, -5])} = <b>${getal(w[1])}</b>.`, fig: fig(2, false, '1') },
      { t: `MAX kiest het grootste van 2,5 en ${getal(w[1])}. MAX neemt dus de <b>gok</b>.`, soort: 'goed', fig: fig(2, true, '') },
    ], { min: 110, breed: 'breed' });
    tekst(root, `${kader('Expectiminimax', '<p>Minimax met chance nodes erbij: MAX neemt het grootste, MIN het kleinste, en een chance node neemt het gewogen gemiddelde.</p>')}
      <p>Zijn alle uitkomsten even waarschijnlijk, zoals bij een dobbelsteen, dan is dat het gewone gemiddelde.</p>
      <h2>Nu tellen de getallen zelf</h2>
      <p>Maak het slechtste blad van de gok slechter. De volgorde van de bladeren blijft dezelfde: het was al het laagste blad.</p>`);
    const z = demo(root, 'Hoe erg mag de pech zijn?'), u = add(z, '<div></div>');
    const g = regelaars(z, [['x', 'Slechtste blad', -40, 0, 1, -5]], ({ x }) => { const e = 4.4 + 0.1 * x, F = kansVlak(GOK(x)), k = Math.abs(e - 2.5) < 1e-9 ? '' : e > 2.5 ? '1' : '0'; u.innerHTML = `${kansFig(F, (id, n) => ({ cls: id && id === k ? 'doel' : '', tekst: n.kids ? getal(id === '' ? Math.max(e, 2.5) : id === '0' ? 2.5 : e) : undefined, lijn: id && id === k ? 'pad' : '' }))}<div class="bericht" style="margin-top:12px"><div>De gok is <b>${getal(e)}</b> waard. ${k === '' ? 'Beide zetten zijn nu even goed.' : `MAX kiest ${k === '1' ? 'de <b>gok</b>' : 'de <b>veilige zet</b>'}.`}</div></div>`; }, 0); g.zet({}); z.append(u);
    tekst(root, `<p>Bij gewone minimax maakt zo’n verandering niets uit, omdat de volgorde gelijk blijft. Hier verandert de keuze wel, omdat je de getallen met kansen vermenigvuldigt en daarna optelt. De scores van je evaluation function moeten dus <b>in verhouding</b> staan tot de kans om te winnen.</p>
      <h2>Pruning met chance nodes</h2>
      <p>MAX- en MIN-knopen snoei je zoals in deel 4. Maar voor een gemiddelde heb je de <b>juiste</b> waarde van <b>alle</b> kinderen nodig. Daaruit volgen twee regels, als je niet weet hoe hoog of laag de scores kunnen zijn:</p>
      <ul><li>Sla nooit een kind van een chance node over.</li><li>Een α of β van <b>boven</b> een chance node mag je <b>eronder</b> niet gebruiken.</li></ul>
      <p>In dit voorbeeld heeft elke tak van de chance node kans 0,5.</p>`);
    const M = kansVlak(MENGEL), st = kansPruning(M.N);
    const b = stapblad(root, st.map((s, i) => ({ t: s.s, soort: s.soort, fig: kansFig(M, (id, n) => ({ cls: s.weg.has(id) ? 'afgekeurd' : id === s.id ? (i === st.length - 1 ? 'doel' : 'nu') : s.w[id] !== undefined ? 'wacht' : '', lijn: s.weg.has(id) ? 'stippel' : i === st.length - 1 && id === '1' ? 'pad' : '', tekst: n.kids ? s.w[id] === undefined ? '' : (s.t[id] || '') + getal(s.w[id]) : undefined }), 320) })), { min: 160, breed: 'breed' });
    tekst(root, `<p>Weet je vooraf tussen welke grenzen alle scores liggen, dan kan je soms toch snoeien. Stel dat geen enkel blad hoger is dan 10. Is de eerste tak van een chance node 0 waard, met kans 0,5, dan is het gemiddelde hoogstens 0,5 · 0 + 0,5 · 10 = 5. Heeft MAX al 6, dan hoef je de tweede tak niet te bekijken.</p>`);
    check(root, 'Een chance node heeft drie kinderen met waarden 2, 4 en 9, die even waarschijnlijk zijn. Wat is zijn waarde?', [
      ['9', 'Dat is wat een MAX-knoop zou nemen. Bij een chance node kiest niemand.'], ['15', 'Je moet de som nog delen door 3, want elke kans is 1/3.'], ['5', '(2 + 4 + 9) / 3 = 5.'],
    ], 2);
    tekst(root, '<p>Meer oefenen kan met <a href="#oz3-expectiminimax">expectiminimax in oefenzitting 3</a>.</p>');
    return [a, b];
  },
});

/* Opgave 1 · Bayesiaanse netwerken leren uit data */
(() => {
  const V = ['B', 'E', 'A', 'J', 'M'], NET = { punten: { B: [80, 30], E: [250, 30], A: [165, 105], J: [80, 180], M: [250, 180] }, namen: { B: 'Inbraak', E: 'Aardbeving', A: 'Alarm', J: 'John belt', M: 'Mary belt' }, pijlen: ['B>A', 'E>A', 'A>J', 'A>M'], kans: { B: () => .01, E: () => .02, A: w => w.B ? w.E ? .95 : .94 : w.E ? .29 : .001, J: w => w.A ? .9 : .05, M: w => w.A ? .7 : .01 } };
  const trek = n => { const c = new Float64Array(32); for (let i = 0; i < n; i++) { const w = {}; let m = 0; V.forEach((v, j) => { w[v] = Math.random() < NET.kans[v](w); if (w[v]) m |= 1 << j; }); c[m]++; } return c; };
  const tel = (c, vast) => { let s = 0; for (let m = 0; m < 32; m++) if (Object.entries(vast).every(([v, w]) => !!(m >> V.indexOf(v) & 1) === w)) s += c[m]; return s; };
  const NT = n => n.toString().replace(/\B(?=(\d{3})+$)/g, ' ');
  function intro(root) {
    const bew = new Set('E');
    vak(root, 'Het netwerk “earthquake”', '<p>Een alarm kan afgaan door een inbraak of een aardbeving. John en Mary bellen als ze het horen, en soms ook zomaar. Hoe groot is de kans dat Mary belt?</p>');
    const z = add(root, `<div class="twee"><section class="vak spel"><h2 style="margin:0">Klik op wat je weet</h2><div data-g></div>${spelvoet({ terug: false, los: false })}</section><section class="vak"></section></div>`);
    const teken = () => {
      const w = Object.fromEntries([...bew].map(x => [x, true])), p = kans(NET, { M: true }, w), s = [...bew].sort().join('');
      $('[data-g]', z).innerHTML = netSvg(NET, { klik: 1, punt: x => x === 'M' ? 'nu' : w[x] ? 'weet' : '', schaal: 1.2 });
      $('[data-opnieuw]', z).disabled = !bew.size;
      z.children[1].innerHTML = `<h2>P(Mary belt) = ${komma(p, 4)}</h2>${kansbalken([['belt', p, null, 'goed'], ['belt niet', 1 - p, null, 'dof']])}<p style="margin-top:12px">${!s ? 'Een alarm is zeldzaam, dus Mary belt bijna nooit.' : w.A ? 'Weet je dat het alarm afging, dan doet de rest er niet meer toe. Dit is P(M | a) uit de tabel.' : w.B ? 'Bij een inbraak gaat het alarm bijna zeker af (minstens 94 %).' : w.J ? 'John belt: dat maakt een alarm waarschijnlijker, en dus ook dat Mary belt.' : 'Een aardbeving laat het alarm maar in ongeveer 29 % van de gevallen afgaan.'}</p><p class="zacht">Geel is gekend.</p>`;
    };
    opKnoop($('[data-g]', z), x => { if (x === 'M') return; if (!bew.delete(x)) bew.add(x); teken(); });
    $('[data-opnieuw]', z).addEventListener('click', () => { bew.clear(); teken(); });
    const los = ['', 'E', 'B', 'J', 'A']; let was; Vast.plan({ anker: z, n: los.length, doe: k => { was ??= [...bew]; bew.clear(); [...los[k]].forEach(x => bew.add(x)); teken(); }, herstel: () => { bew.clear(); was.forEach(x => bew.add(x)); was = null; teken(); } });
    teken();
    vak(root, '1. Aantal parameters: 10', tabel(['Knoop', 'Kans op “waar”', 'Parameters'], [['Inbraak', '0,01', 1], ['Aardbeving', '0,02', 1], ['Alarm, bij (inbraak, aardbeving)', 'ja, ja: 0,95 · ja, nee: 0,94<br>nee, ja: 0,29 · nee, nee: 0,001', 4], ['John belt, bij alarm', 'ja: 0,9 · nee: 0,05', 2], ['Mary belt, bij alarm', 'ja: 0,7 · nee: 0,01', 2]]));
    vragen(root, '2. Vergelijk met “cancer”', [['Wat is hetzelfde en wat niet?', 'De <b>structuur</b> is dezelfde: twee oorzaken, één knoop in het midden, twee gevolgen. De namen en de <b>getallen</b> verschillen. In andere netwerken kan ook het aantal waarden per variabele verschillen.']]);
  }
  const P6 = [['P(b)', 'B', {}], ['P(e)', 'E', {}], ['P(a | b, e)', 'A', { B: true, E: true }], ['P(a | b, ¬e)', 'A', { B: true, E: false }], ['P(a | ¬b, e)', 'A', { B: false, E: true }], ['P(a | ¬b, ¬e)', 'A', { B: false, E: false }], ['P(j | a)', 'J', { A: true }], ['P(j | ¬a)', 'J', { A: false }], ['P(m | a)', 'M', { A: true }], ['P(m | ¬a)', 'M', { A: false }]];
  function mle(root) {
    let N = 100; const k = vak(root, '1.2 Leren door te tellen', '<p>Trek voorbeelden uit het echte netwerk en doe alsof je de getallen niet kent. <b>Maximum likelihood</b> schat elke kans als een verhouding: van alle keren dat het alarm afging, hoe vaak belde Mary?</p><p class="kopje">Aantal voorbeelden</p>'), z = add(root, '<div class="blad"></div>');
    const doe = () => {
      const c = trek(N), S = P6.map(([l, v, w]) => { const n = tel(c, w); return [l, NET.kans[v](w), n, n ? tel(c, { ...w, [v]: true }) / n : null]; }), g = i => S[i][3] ?? .5, leeg = !tel(c, { E: true });
      const net = { ...NET, kans: { B: () => g(0), E: () => g(1), A: w => g(w.B ? w.E ? 2 : 3 : w.E ? 4 : 5), J: w => g(w.A ? 6 : 7), M: w => g(w.A ? 8 : 9) } }, q = leeg ? 0 : kans(net, { M: true }, { E: true });
      z.innerHTML = `<section class="vak"><h2>Geschatte kansen</h2>${tabel(['Kans', 'Echt', 'Geschat', 'Fout', 'Voorbeelden'], S.map(([l, p, n, s]) => [`<span style="white-space:nowrap">${l}</span>`, komma(p), s === null ? ['geen data', 'mis'] : `<b>${komma(s)}</b>`, s === null ? '–' : [komma(Math.abs(s - p)), Math.abs(s - p) > .05 ? 'mis' : Math.abs(s - p) < .005 ? 'ok' : ''], NT(n)]))}</section><section class="vak"><h2>3. Kans dat Mary belt bij een aardbeving</h2><div class="bericht ${leeg ? 'laat' : ''}" style="min-height:0"><div>${leeg ? '<b>KeyError.</b> In deze voorbeelden was er nooit een aardbeving. De geschatte kans daarop is 0, en delen door 0 kan niet.' : `Echt: <b>0,215</b>. Geschat: <b>${komma(q)}</b>. ${S.some(s => s[3] === null) ? 'Voor kansen zonder data is 0,5 genomen.' : ''}`}</div></div></section>`;
    };
    keuze(k, 'Aantal', [10, 100, 1000, 10000, 100000, 1000000].map(n => [n, NT(n)]), 100, v => { N = +v; doe(); });
    add(k, '<div class="rij" style="margin-top:10px"><button type="button">Trek nieuwe voorbeelden</button></div>').addEventListener('click', ev => { if (ev.target.closest('button')) doe(); });
    vragen(root, 'De vragen', [['1. Hoe groot is de fout voor inbraak en aardbeving?', 'Klein, want élk voorbeeld telt mee. Er is een fout omdat je maar een toevallige steekproef ziet.'], ['2. Is de fout voor “Mary belt” groter of kleiner?', 'Voor “geen alarm” klein, voor “alarm” <b>groot</b>. Het alarm gaat maar in 1,6 % van de gevallen af. Van 100 voorbeelden blijven er dan één of twee over.'], ['3. En de fout op “Mary belt bij een aardbeving”?', 'Die gebruikt net de slecht geschatte kansen. De fouten geven zich door.'], ['4. Wat doen 10 en 1000 voorbeelden?', 'Met 10 krijg je bijna altijd een KeyError. Met 1000 worden ook de zeldzame gevallen beter geschat.'], ['5. Wanneer kloppen twee cijfers na de komma?', 'De slides geven geen getal. Voor P(b) volstaan enkele duizenden voorbeelden. Voor P(m | a) moet het alarm tienduizenden keren afgaan: dat vraagt ongeveer <b>2 miljoen</b> voorbeelden. Voor P(a | b, e) is het nog veel meer, want beide samen gebeurt maar 2 keer op 10 000.']]);
  }
  const NB = { ...NET, punten: { M: [225, 30], B: [50, 130], E: [160, 130], J: [280, 130], A: [390, 130] }, pijlen: ['M>B', 'M>E', 'M>J', 'M>A'] };
  function naief(root) {
    const w = { A: '1', J: '1', E: '', B: '' }, k = vak(root, '1.3 Naive Bayes', '<p>Zet nu “Mary belt” bovenaan en doe alsof de andere vier independent zijn zodra je dat weet. Hoe goed voorspelt dat? Hier rekenen we met <b>perfect geschatte</b> kansen, dus elke fout komt van de structuur zelf.</p>'), z = add(root, '<div class="twee"><section class="vak"></section><section class="vak"></section></div>');
    let klaar = false; const toon = () => {
      if (!klaar) return; const b = Object.fromEntries(Object.entries(w).filter(x => x[1]).map(([a, c]) => [a, c === '1'])), echt = kans(NET, { M: true }, b), s = m => Object.entries(b).reduce((p, [x, v]) => p * kans(NET, { [x]: v }, { M: m }), kans(NET, { M: m })), nb = s(true) / (s(true) + s(false));
      z.children[0].innerHTML = netSvg(NB, { punt: x => x === 'M' ? 'nu' : x in b ? 'weet' : '', schaal: 1.1 });
      z.children[1].innerHTML = `<h2>Kans dat Mary belt</h2>${kansbalken([['Echt', echt, null, 'goed'], ['Naive Bayes', nb]])}<p style="margin-top:12px">${Math.abs(echt - nb) < .02 ? 'Hier zit naive Bayes er dicht bij.' : b.A && b.J ? 'Het alarm zegt alles al: dat John ook belt, verandert niets meer. Naive Bayes telt het als <b>extra bewijs</b>, en is dus te zeker.' : 'Naive Bayes telt afhankelijke informatie dubbel.'}</p>`;
    };
    for (const x of ['A', 'J', 'E', 'B']) { const r = add(k, `<div class="rij" style="margin-top:8px"><span style="min-width:90px">${NET.namen[x]}</span></div>`); keuze(r, NET.namen[x], [['', 'onbekend'], ['1', 'ja'], ['0', 'nee']], w[x], v => { w[x] = v; toon(); }); }
    klaar = true; toon();
    vragen(root, 'De vragen', [['1–2. Waarom is de fout groter dan met de juiste structuur?', 'De aanname klopt niet: John en Mary bellen allebei door <b>hetzelfde</b> alarm. Meer data lost dat niet op, want de structuur blijft fout.'], ['3. Waarom zou je het toch gebruiken?', 'De echte structuur ken je vaak niet, en ze zoeken is duur. Naive Bayes heeft weinig parameters, en elke kans hangt maar van één ouder af. Zo heb je per kans meer voorbeelden. Het rekent snel, en de <b>juiste klasse</b> wint vaak toch, ook als de kans zelf niet klopt.']]);
  }
  /* score van een knoop met gegeven ouders: hoe goed past het bij de data, min een straf per parameter */
  function leer(c, N) {
    const mem = {}, sc = (x, o) => mem[x * 32 + o] ??= (() => { const g = {}; for (let m = 0; m < 32; m++) if (c[m]) (g[m & o] ??= [0, 0])[m >> x & 1] += c[m]; let s = 0, n = 0; for (let i = 0; i < 5; i++) n += o >> i & 1; for (const [a, b] of Object.values(g)) for (const q of [a, b]) if (q) s += q * Math.log(q / (a + b)); return s - .5 * Math.log(N) * 2 ** n; })();
    const kring = o => { let r = 31, w = true; while (w) { w = false; for (let x = 0; x < 5; x++) if (r >> x & 1 && !(o[x] & r)) { r &= ~(1 << x); w = true; } } return r !== 0; }, tot = o => o.reduce((s, q, x) => s + sc(x, q), 0);
    const paren = []; for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) paren.push([i, j]);
    let t = performance.now(), best = -Infinity, bo, n = 0;
    for (let q = 0; q < 59049; q++) { const o = [0, 0, 0, 0, 0]; let r = q; for (const [i, j] of paren) { const d = r % 3; r = (r - d) / 3; if (d === 1) o[j] |= 1 << i; if (d === 2) o[i] |= 1 << j; } if (kring(o)) continue; n++; const s = tot(o); if (s > best + 1e-9) { best = s; bo = o; } }
    const A = { o: bo, s: best, n, t: performance.now() - t }; t = performance.now();
    let o = [0, 0, 0, 0, 0], s = tot(o), stap = 0; n = 1;
    for (;;) { let b = null, bs = s + 1e-9; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) if (i !== j) { const op = []; const p = [...o]; if (o[j] >> i & 1) { p[j] &= ~(1 << i); op.push(p); const k = [...p]; k[i] |= 1 << j; op.push(k); } else if (!(o[i] >> j & 1)) { p[j] |= 1 << i; op.push(p); } for (const k of op) if (!kring(k)) { n++; const v = tot(k); if (v > bs) { bs = v; b = k; } } } if (!b) break; o = b; s = bs; stap++; }
    return [A, { o, s: tot(o), n, stap, t: performance.now() - t }];
  }
  const naarNet = o => ({ ...NET, pijlen: o.flatMap((q, x) => V.filter((_, i) => q >> i & 1).map(a => `${a}>${V[x]}`)) });
  function structuur(root) {
    let N = 1000; const k = vak(root, '1.4 Ook de pijlen leren', '<p>Nu ken je zelfs de structuur niet. Geef elke structuur een score: hoe goed past ze bij de data, min een straf voor elke extra parameter. Zoek dan de beste.</p><ul><li><b>Exhaustive search</b> bekijkt alle structuren.</li><li><b>Hill climbing</b> begint zonder pijlen. Het voegt telkens de beste pijl toe, haalt er een weg of draait er een om, tot niets nog helpt.</li></ul><p class="kopje">Aantal voorbeelden</p>'), z = add(root, '<div class="twee"><section class="vak"></section><section class="vak"></section></div>'), u = add(root, '<section class="vak"></section>');
    const doe = () => {
      const [a, h] = leer(trek(N), N), f = r => `<p>${NT(r.n)} structuren bekeken in <b>${r.t < 1 ? 'minder dan 1' : komma(r.t, 0)} ms</b>.</p>${netSvg(naarNet(r.o), { schaal: 1.15, pijl: p => NET.pijlen.includes(p) ? 'goed' : '' })}`, w = o => naarNet(o).pijlen.map(p => p.split('>').sort().join('')).sort().join(), zelfde = w(NET.pijlen.reduce((o, p) => { const [x, y] = p.split('>').map(v => V.indexOf(v)); o[y] |= 1 << x; return o; }, [0, 0, 0, 0, 0]));
      z.children[0].innerHTML = `<h2>Exhaustive search</h2>${f(a)}`; z.children[1].innerHTML = `<h2>Hill climbing</h2>${f(h)}`;
      u.innerHTML = `<h2>Resultaat</h2><p>${Math.abs(a.s - h.s) < 1e-6 ? 'Beide vinden een structuur met <b>dezelfde</b> score.' : 'Hill climbing vindt een structuur met een <b>lagere</b> score: het zit vast in een local maximum.'} ${w(a.o) === zelfde ? 'Exhaustive search vindt precies de verbanden van het echte netwerk.' : 'Zelfs de beste score is niet het echte netwerk: er is te weinig data over zeldzame gebeurtenissen.'} Groene pijlen staan ook in het echte netwerk.</p><p>Staat een pijl <b>omgekeerd</b>? Dat is niet altijd fout. A → J en J → A beschrijven soms precies dezelfde kansen, en dan kan data ze niet uit elkaar houden.</p>`;
    };
    keuze(k, 'Aantal', [10, 100, 1000, 10000, 100000].map(n => [n, NT(n)]), 1000, v => { N = +v; doe(); });
    add(k, '<div class="rij" style="margin-top:10px"><button type="button">Trek nieuwe voorbeelden</button></div>').addEventListener('click', ev => { if (ev.target.closest('button')) doe(); });
    const G = [1, 3, 25, 543, 29281, 3781503, 1138779265, 783702329343], tijd = s => s < 1 ? 'minder dan 1 s' : s < 120 ? `${Math.round(s)} s` : s < 172800 ? `${komma(s / 3600, 1)} uur` : s < 3.2e7 ? `${Math.round(s / 86400)} dagen` : `${Math.round(s / 3.156e7)} jaar`;
    vak(root, '4. Werkt dat ook voor “asia”?', `<p>Asia heeft 8 variabelen. De tijd is omgerekend vanaf de 42 seconden die het notebook in de slides nodig had voor 5 variabelen.</p>${tabel(['Variabelen', 'Mogelijke structuren', 'Tijd om alles te bekijken'], G.map((g, i) => [i + 1, NT(g), tijd(g / 29281 * 41.58)]), { cls: 'smal', rij: i => i === 4 || i === 7 ? 'hier' : '' })}<p style="margin-top:10px">Exhaustive search is dus <b>onbegonnen werk</b>. Hill climbing werkt nog wel: in de slides duurt het minder dan een seconde.</p>`);
    vragen(root, '1–3. De vragen', [['Welke is het snelst?', 'Hill climbing. In de slides 0,15 tegenover 41,58 seconden, met 100 voorbeelden.'], ['Welke vindt de zinnigste structuur?', 'Exhaustive search. Die vindt altijd de hoogste score. Met weinig data hoeft dat nog niet het echte netwerk te zijn.'], ['Verklaart de methode dat?', 'Ja. Exhaustive search bekijkt alles: traag maar zeker. Hill climbing volgt één pad omhoog: snel, maar het kan stranden op een local maximum.']]);
  }
  registerOpgave({ id: 'oz12-netwerken', zitting: 12, nr: '1', titel: 'Netwerken leren', tabs: [{ id: 'intro', titel: '1.1 Het netwerk', bouw: intro }, { id: 'mle', titel: '1.2 Kansen leren', bouw: mle }, { id: 'naief', titel: '1.3 Naive Bayes', bouw: naief }, { id: 'structuur', titel: '1.4 Structuur', bouw: structuur }] });
  registerOpgave({ id: 'oz12-speeltuin', zitting: 12, nr: '2', titel: 'Neural network', tabs: [{ id: 'speeltuin', titel: 'Speeltuin', bouw: speeltuin }] });
})();

/* Doolhof waarin je een zoekalgoritme stap voor stap volgt, zelf tekent en de volgende stap voorspelt. Gedeeld door les 2 en 3.
   kaart = rijen tekst: # muur, " gras, ~ water, S start, G doel. Alle strategieën stoppen laat en houden één pad per vakje bij. */
const TERREIN = { ' ': [1, 'leeg'], '"': [4, 'gras'], '~': [10, 'water'] };
const RICHTING = [[1, 0], [0, 1], [-1, 0], [0, -1]];
/* naam, letter van het getal waarop je sorteert (leeg: plaats in de rij), regel, hint bij een foute voorspelling */
const DWAAL = {
  bfs: ['Breadth-first', '', 'Nieuwe paden sluiten <b>achteraan</b> aan.', 'Breadth-first neemt het pad dat het <b>langst</b> wacht.'],
  dfs: ['Depth-first', '', 'Nieuwe paden komen <b>vooraan</b>, in de volgorde rechts, omlaag, links, omhoog.', 'Depth-first neemt het <b>nieuwste</b> pad. Volgorde: rechts, omlaag, links, omhoog.'],
  ucs: ['Uniform cost', 'g', 'Het getal is <b>g</b>: de kost tot daar.', 'Er is een vakje met een lagere g.'],
  gretig: ['Greedy', 'h', 'Het getal is <b>h</b>: de Manhattan distance tot G.', 'Er is een vakje met een lagere h.'],
  ster: ['A*', 'f', 'Het getal is <b>f = g + h</b>, met h de Manhattan distance tot G.', 'Er is een vakje met een lagere f.'],
};
const PARK = ['             ', '    """"     ', '   "~~~~"    ', '   "~~~~"    ', 'S  "~~~~"  #G', '   "~~~~"  # ', '   "~~~~"  # ', '    """"     ', '             '];
function dwaal(vakken, B, soort) {
  const S = vakken.indexOf('S'), D = vakken.indexOf('G'), H = vakken.length / B, prijs = i => TERREIN[vakken[i]]?.[0] ?? 1;
  const h = i => Math.abs(i % B - D % B) + Math.abs((i / B | 0) - (D / B | 0)), g = new Map([[S, 0]]), van = new Map(), klaar = new Set(), st = [];
  const w = { ucs: i => g.get(i), gretig: h, ster: i => g.get(i) + h(i) }[soort], pad = i => { const p = [i]; while (van.has(p[0])) p.unshift(van.get(p[0])); return p; };
  let rij = [S];
  while (rij.length) {
    const nu = rij.shift(), nieuw = [], x = nu % B, y = nu / B | 0, getal = w?.(nu);
    if (nu === D) { st.push({ nu, getal, pad: pad(nu), g: g.get(nu), rij: rij.map(i => [i, w?.(i)]), nieuw, klaar: [...klaar], raak: true }); break; }
    klaar.add(nu);
    for (const [dx, dy] of RICHTING) {
      const a = x + dx, b = y + dy, n = b * B + a; if (a < 0 || b < 0 || a >= B || b >= H || vakken[n] === '#' || klaar.has(n)) continue;
      const k = g.get(nu) + prijs(n), wacht = rij.includes(n); if (wacht && (soort === 'bfs' || (w && k >= g.get(n)))) continue;
      if (wacht) rij = rij.filter(i => i !== n);
      g.set(n, k); van.set(n, nu); nieuw.push(n);
    }
    rij = soort === 'dfs' ? [...nieuw, ...rij] : [...rij, ...nieuw]; if (w) rij.sort((p, q) => w(p) - w(q) || h(p) - h(q));
    st.push({ nu, getal, pad: pad(nu), g: g.get(nu), rij: rij.map(i => [i, w?.(i)]), nieuw, klaar: [...klaar] });
  }
  return st;
}
function doolhof(root, { kaart, soorten, begin = soorten[0], terrein = false }) {
  const B = kaart[0].length, H = kaart.length, C = 28, MAAK = () => [...kaart.join('')];
  const kop = add(root, `<section class="vak doolkop"><div><span class="zacht">Strategie</span><div data-s></div></div><div><span class="zacht">Klikken in het doolhof</span><div class="rij"><div data-w></div><button type="button" data-opnieuw>Herstel</button></div></div></section>`);
  const balk = add(root, '<div></div>'), z = add(root, `<section class="vak doolvak"><svg class="beeld dool" tabindex="0" role="application" aria-label="Doolhof. Pijltjes verplaatsen, spatie klikt op een vakje." viewBox="0 0 ${B * C} ${H * C}"></svg><div class="doolstand"><dl class="stand bogen"></dl><div class="bericht" role="status"></div><div data-t></div></div></section>`);
  const svg = $('svg', z), bericht = $('.bericht', z);
  let vakken = MAAK(), soort = begin, actie = '#', st, i = 0, stop, plek = vakken.indexOf('S'), toets = false, verf = null, melding = null;
  const naam = () => DWAAL[soort];
  const teken = n => {
    if (n !== i) { if (melding !== 'blijf') melding = null; i = n; }
    const s = st[n], gok = actie === '?', wie = new Map(s.rij.map(([v, w], k) => [v, [k, w]])), klaar = new Set(s.klaar), m = v => [(v % B + .5) * C, ((v / B | 0) + .5) * C];
    let u = '';
    vakken.forEach((t, v) => {
      const x = v % B * C, y = (v / B | 0) * C, [a, b] = m(v);
      u += `<rect class="grond ${{ '#': 'steen', '"': 'gras', '~': 'water' }[t] || ''}" data-i="${v}" x="${x + .5}" y="${y + .5}" width="${C - 1}" height="${C - 1}" rx="3"/>`;
      if (t === '#') return;
      if (klaar.has(v) && v !== s.nu) u += `<circle class="was" cx="${a}" cy="${b}" r="4"/>`;
    });
    u += `<path class="spoorpad ${s.raak ? 'raak' : ''}" d="M${s.pad.map(v => m(v).join(' ')).join('L')}"/>`;
    const blok = (v, cls, t) => { const [a, b] = m(v); u += `<g class="${cls}"><rect x="${a - 11.5}" y="${b - 11.5}" width="23" height="23" rx="5"/><text x="${a}" y="${b + .5}">${t}</text></g>`; };
    wie.forEach(([k, w], v) => blok(v, `${s.nieuw.includes(v) ? 'nieuw' : 'wacht'}${!gok && !k && !s.raak ? ' straks' : ''}`, w ?? (gok ? '' : k + 1)));
    ['S', 'G'].forEach(t => { const v = vakken.indexOf(t); if (!wie.has(v) || t === 'G') blok(v, t === 'S' ? 'begin' : s.raak ? 'eind raak' : wie.has(v) ? `eind ${s.nieuw.includes(v) ? 'nieuw' : 'wacht'}` : 'eind', t); });
    if (!s.raak && vakken[s.nu] !== 'S') blok(s.nu, 'nu', s.getal ?? '');
    if (toets) u += `<rect class="wijzer" x="${plek % B * C + 1.5}" y="${(plek / B | 0) * C + 1.5}" width="${C - 3}" height="${C - 3}" rx="3"/>`;
    svg.innerHTML = u;
    $('.stand', z).innerHTML = standHtml([['Pad nu', [], `<b>${s.pad.length - 1}</b> ${s.pad.length === 2 ? 'stap' : 'stappen'}${terrein ? `, kost <b>${s.g}</b>` : ''}`], ['Frontier', [], `<b>${s.rij.length}</b> ${s.rij.length === 1 ? 'pad' : 'paden'}`], ['Uitgewerkt', [], `<b>${s.klaar.length}</b> ${s.klaar.length === 1 ? 'vakje' : 'vakjes'}`]]);
    zeg();
  };
  const zeg = () => {
    const s = st[i], [c, t] = Array.isArray(melding) ? melding
      : s.raak ? ['goed', `G is bereikt: <b>${s.pad.length - 1} stappen</b>${terrein ? `, kost <b>${s.g}</b>` : ''}.`]
        : !s.rij.length ? ['laat', 'De frontier is leeg: er is geen pad naar G.']
          : actie === '?' ? ['', 'Klik op het vakje dat nu aan de beurt is.']
            : ['', `${naam()[2]} ${naam()[1] ? 'Het laagste komt eerst.' : 'Het getal is de plaats in de rij: 1 komt eerst.'}`];
    bericht.className = `bericht ${c}`; bericht.innerHTML = `<div>${t}</div>`;
  };
  const maak = (naar = 0) => {
    const eind = st && i === st.length - 1; st = dwaal(vakken, B, soort); melding = null;
    const uit = soorten.map(k => [k, k === soort ? st : dwaal(vakken, B, k)]).map(([k, q]) => [k, q.at(-1)]), min = f => Math.min(...uit.filter(([, e]) => e.raak).map(([, e]) => f(e))), kort = min(e => e.pad.length), goedkoop = min(e => e.g);
    $('[data-t]', z).innerHTML = tabel(['', 'Uitgewerkt', 'Stappen', ...(terrein ? ['Kost'] : [])], uit.map(([k, e]) => [`<b>${DWAAL[k][0]}</b>`, e.klaar.length, ...(e.raak ? [[e.pad.length - 1, e.pad.length === kort ? 'ok' : ''], ...(terrein ? [[e.g, e.g === goedkoop ? 'ok' : '']] : [])] : ['geen pad', ...(terrein ? ['–'] : [])])]), { cls: 'smal', rij: r => uit[r][0] === soort ? 'hier' : '' });
    stop?.(); balk.innerHTML = ''; i = 0; stop = speler(balk, st.length, teken, 220, 1);
    const n = eind && naar === null ? st.length - 1 : Math.min(naar ?? 0, st.length - 1); if (n) stop.naar(n);
  };
  const gok = v => {
    const s = st[i], q = st[i + 1]; if (!q) return;
    const k = s.rij.find(r => r[0] === v), eerst = s.rij[0];
    if (!k) melding = ['', 'Dat vakje zit niet in de frontier. Kies een blauw of groen vakje.'];
    else if (v === eerst[0] || (naam()[1] && k[1] === eerst[1])) {
      melding = 'blijf'; stop.naar(i + 1); if (!q.raak) melding = ['goed', v === eerst[0] ? '<b>Juist.</b> Welk vakje komt daarna?' : '<b>Juist.</b> Er was een gelijke stand. Hier ging een ander vakje met hetzelfde getal eerst.']; else melding = null;
    } else melding = ['laat', `<b>Nog niet.</b> ${naam()[3]}`];
    zeg();
  };
  const zet = (v, eerste) => {
    if (v === null || v === undefined || 'SG'.includes(vakken[v])) return;
    if (eerste) verf = vakken[v] === actie ? ' ' : actie;
    if (vakken[v] === verf) return;
    vakken[v] = verf; $(`[data-i="${v}"]`, svg).setAttribute('class', `grond ${{ '#': 'steen', '"': 'gras', '~': 'water' }[verf] || ''}`); vuil = true;
  };
  let vuil = false;
  const los = () => { verf = null; if (vuil) { vuil = false; maak(null); } };
  /* Het vakje onder de vinger volgt uit de plaats, want knopen en paden liggen boven de grond */
  const vakje = e => { const r = svg.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * B), y = Math.floor((e.clientY - r.top) / r.height * H); return x < 0 || y < 0 || x >= B || y >= H ? null : y * B + x; };
  /* Met de muis teken je door te slepen. Op een aanraakscherm tik je, zodat vegen gewoon scrolt. */
  svg.addEventListener('pointerdown', e => { toets = false; if (!e.button && e.pointerType !== 'touch' && actie !== '?') zet(vakje(e), true); });
  svg.addEventListener('click', e => { if (actie === '?') gok(vakje(e)); else if (e.pointerType === 'touch') { zet(vakje(e), true); los(); } });
  svg.addEventListener('pointermove', e => { if (e.buttons && verf !== null) zet(vakje(e)); });
  addEventListener('pointerup', los); addEventListener('pointercancel', los);
  svg.addEventListener('keydown', e => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (d) plek = Math.max(0, Math.min(H - 1, (plek / B | 0) + d[1])) * B + Math.max(0, Math.min(B - 1, plek % B + d[0]));
    else if (e.key === ' ' || e.key === 'Enter') { if (actie === '?') gok(plek); else { zet(plek, true); los(); } } else return;
    e.preventDefault(); e.stopPropagation(); toets = true; teken(i);
  });
  svg.addEventListener('blur', () => { if (toets) { toets = false; teken(i); } });
  const kiezer = (el, label, opties, nu, kies) => { const g = add(el, `<div class="seg" role="group" aria-label="${label}">${opties.map(([v, t]) => `<button type="button" data-v='${v}'>${t}</button>`).join('')}</div>`), druk = v => g.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); g.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { druk(b.dataset.v); kies(b.dataset.v); } }); druk(nu); };
  kiezer($('[data-s]', kop), 'Strategie', soorten.map(k => [k, DWAAL[k][0]]), soort, k => { soort = k; maak(null); });
  kiezer($('[data-w]', kop), 'Klikken in het doolhof', [['#', 'Muur'], ...(terrein ? [['"', 'Gras (4)'], ['~', 'Water (10)']] : []), ['?', 'Voorspel']], actie, k => { actie = k; melding = null; svg.classList.toggle('gok', k === '?'); if (k === '?' && i === st.length - 1) stop.naar(0); else teken(i); });
  $('[data-opnieuw]', kop).addEventListener('click', () => { vakken = MAAK(); maak(null); });
  maak();
  return () => { stop?.(); removeEventListener('pointerup', los); removeEventListener('pointercancel', los); };
}

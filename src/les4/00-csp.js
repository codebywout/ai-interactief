/* Les 4 · Constraint satisfaction problems: rekenwerk.
   csp = { vars, dom: { WA: ['R', …] }, randen: [['WA', 'NT'], …], ok(x, a, y, b) }; ok geldt in beide richtingen */
const buurVan = (csp, x) => csp.randen.flatMap(([a, b]) => a === x ? [b] : b === x ? [a] : []);
const verschillend = (x, a, y, b) => a !== b;
/* Waarden van x zonder enkele passende waarde in y */
const zonderSteun = (csp, D, x, y) => D[x].filter(a => !D[y].some(b => csp.ok(x, a, y, b)));
/* Arc consistency vanaf de bogen in rij; geeft { D, leeg }. log: lijst waarin elke verandering komt */
function maakAC(csp, D, rij, log) {
  D = { ...D }; rij = [...rij];
  while (rij.length) {
    const [x, y] = rij.shift(), uit = zonderSteun(csp, D, x, y); if (!uit.length) continue;
    D = { ...D, [x]: D[x].filter(a => !uit.includes(a)) }; log?.push({ x, y, uit, D }); if (!D[x].length) return { D, leeg: x };
    for (const z of buurVan(csp, x)) if (z !== y && !rij.some(r => r[0] === z && r[1] === x)) rij.push([z, x]);
  }
  return { D };
}
/* Filteren na x = a: enkel de vrije buren (fc), of alles doorrekenen (ac) */
function filterNa(csp, D, toe, x, hoe) {
  const na = { ...D, [x]: [toe[x]] };
  if (hoe === 'geen') return { D: na };
  const vrij = buurVan(csp, x).filter(y => !(y in toe));
  if (hoe === 'ac') return maakAC(csp, na, vrij.map(y => [y, x]));
  let leeg; for (const y of vrij) { na[y] = na[y].filter(b => csp.ok(x, toe[x], y, b)); if (!na[y].length) leeg ??= y; }
  return { D: na, leeg };
}
/* Backtracking. o: { filter: 'geen' | 'fc' | 'ac', mrv, graad, lcv, max, log }.
   Geeft { st, n, toe }: de stappen, het aantal geprobeerde waarden en de oplossing. */
function zoekCsp(csp, { filter = 'geen', mrv, graad, lcv, max = 3e5, log = true } = {}) {
  const st = [], toe = {}; let n = 0, vol = false;
  const past = (x, a) => nb[x].every(y => !(y in toe) || csp.ok(x, a, y, toe[y]));
  const nb = Object.fromEntries(csp.vars.map(x => [x, buurVan(csp, x)]));
  const kies = D => {
    const vrij = csp.vars.filter(x => !(x in toe)); if (!mrv) return vrij[0];
    const r = x => filter === 'geen' ? D[x].filter(a => past(x, a)).length : D[x].length, g = x => graad ? nb[x].filter(y => !(y in toe)).length : 0;
    return vrij.map(x => [x, r(x), g(x)]).sort((p, q) => p[1] - q[1] || q[2] - p[2])[0][0];
  };
  const volgorde = (x, D) => { if (!lcv) return D[x]; const v = a => nb[x].reduce((s, y) => s + (y in toe ? 0 : D[y].filter(b => !csp.ok(x, a, y, b)).length), 0); return [...D[x]].sort((a, b) => v(a) - v(b)); };
  const ga = (D, pad) => {
    if (Object.keys(toe).length === csp.vars.length) { if (log) st.push({ soort: 'klaar', id: pad, toe: { ...toe }, D }); return true; }
    const x = kies(D);
    for (const a of volgorde(x, D)) {
      if (++n > max) { vol = true; return true; }
      const id = `${pad}/${x}${a}`, basis = { id, ouder: pad, x, a, toe: { ...toe, [x]: a } }, botst = nb[x].filter(y => y in toe && !csp.ok(x, a, y, toe[y]));
      if (botst.length) { if (log) st.push({ ...basis, soort: 'botst', botst, D }); continue; }
      toe[x] = a; const r = filterNa(csp, D, toe, x, filter);
      if (log) st.push({ ...basis, soort: r.leeg ? 'leeg' : 'goed', leeg: r.leeg, D: r.D, voor: D });
      if (!r.leeg && ga(r.D, id)) return true;
      delete toe[x];
    }
    if (log && pad !== 'start') st.push({ soort: 'terug', id: pad, x, toe: { ...toe }, D });
    return false;
  };
  const gelukt = ga(csp.dom, 'start') && !vol;
  return { st, n, vol, toe: gelukt ? toe : null };
}

/* ---- Australië ---- */
const KLEUR = { R: 'rood', G: 'groen', B: 'blauw' };
const LANDEN = { WA: 'Western Australia', NT: 'Northern Territory', SA: 'South Australia', Q: 'Queensland', NSW: 'New South Wales', V: 'Victoria', T: 'Tasmanië' };
const GRENZEN = ['WA NT', 'WA SA', 'NT SA', 'NT Q', 'SA Q', 'SA NSW', 'SA V', 'Q NSW', 'NSW V'].map(t => t.split(' '));
const australie = (vars = Object.keys(LANDEN), kl = ['R', 'G', 'B']) => ({ vars, dom: Object.fromEntries(vars.map(v => [v, kl])), randen: GRENZEN, ok: verschillend });
const VORM = {
  WA: ['10,96 56,52 120,20 120,200 62,222 22,204', 68, 130], NT: ['120,20 158,8 210,22 210,120 120,120', 165, 70], SA: ['120,120 250,120 250,236 214,226 188,204 120,200', 184, 162],
  Q: ['210,22 232,42 250,6 286,72 336,132 341,165 250,165 250,120 210,120', 278, 118], NSW: ['250,165 341,165 327,214 312,240 250,200', 294, 188], V: ['250,200 312,240 286,262 250,250', 270, 233], T: ['262,284 302,284 292,312 270,310', 282, 296],
};
/* toe: kleuren; o.nu, o.fout (lijst), o.klik, o.kan (lijst) */
const kaartAU = (toe, { nu, fout = [], klik, breed = 400 } = {}) => `<svg class="beeld land" style="max-width:${breed}px" viewBox="0 0 352 320" role="${klik ? 'group' : 'img'}" aria-label="Kaart van Australië. ${Object.entries(toe).map(([v, k]) => `${v} is ${KLEUR[k]}`).join(', ') || 'Nog niets gekleurd'}">${Object.entries(VORM).map(([v, [p, x, y]]) => `<g class="${toe[v] ? `kl-${toe[v]}` : ''}${v === nu ? ' nu' : ''}${fout.includes(v) ? ' fout' : ''}${klik ? ' klik' : ''}" ${klik ? `role="button" tabindex="0" data-x="${v}" aria-label="${LANDEN[v]}: ${KLEUR[toe[v]] || 'geen kleur'}"` : ''}><polygon points="${p}"/><text x="${x}" y="${y - (v === 'V' || v === 'T' || !toe[v] ? 0 : 8)}">${v}</text>${toe[v] && v !== 'V' && v !== 'T' ? `<text class="kl" x="${x}" y="${y + 10}">${KLEUR[toe[v]]}</text>` : ''}</g>`).join('')}</svg>`;
/* Domein als blokjes; weg: waarden die net verdwenen zijn; alle: het volledige domein, zodat blokjes op hun plaats blijven */
const blokjes = (dom, weg = [], alle = null) => `<span class="blokjes">${(alle || [...dom, ...weg]).map(a => dom.includes(a) ? `<i class="kl-${a}">${a}</i>` : weg.includes(a) ? `<i class="kl-${a} weg">${a}</i>` : '<i class="leeg"></i>').join('') || '∅'}</span>`;
/* Constraintgraaf. P: { naam: [x, y] }, E: [[x, y, label]]. o.punt(x) geeft een klasse, o.rand(x, y) ook, o.onder(x) geeft { dom, weg }, o.boog = [x, y] tekent een pijl */
function netCsp(P, E, { punt = () => '', rand = () => '', onder, boog, klik, breed = 1 } = {}) {
  const xs = Object.values(P).map(p => p[0]), ys = Object.values(P).map(p => p[1]), b = Math.max(...xs) + 46, h = Math.max(...ys) + (onder ? 52 : 28);
  const l = E.map(([x, y, t]) => { const [a, c] = [P[x], P[y]]; return `<line class="rand ${rand(x, y)}" x1="${a[0]}" y1="${a[1]}" x2="${c[0]}" y2="${c[1]}"/>${t ? `<text class="gewicht" x="${(a[0] + c[0]) / 2}" y="${(a[1] + c[1]) / 2}">${t}</text>` : ''}`; }).join('');
  let pijl = '';
  if (boog) { const [ax, ay] = P[boog[0]], [cx, cy] = P[boog[1]], d = Math.hypot(cx - ax, cy - ay), ux = (cx - ax) / d, uy = (cy - ay) / d, px = cx - ux * 19, py = cy - uy * 19; pijl = `<path class="boog dik" d="M${ax + ux * 18} ${ay + uy * 18}L${px - ux * 7} ${py - uy * 7}"/><path class="pijl dik" d="M${px} ${py}L${px - ux * 11 - uy * 6} ${py - uy * 11 + ux * 6}L${px - ux * 11 + uy * 6} ${py - uy * 11 - ux * 6}Z"/>`; }
  const k = Object.keys(P).map(x => { const o = onder?.(x), alle = o ? [...o.dom, ...(o.weg || [])].sort() : []; return `<g class="punt ${punt(x)}${klik ? ' klik' : ''}" ${klik ? `role="button" tabindex="0" data-x="${x}" aria-label="Variabele ${x}"` : ''} transform="translate(${P[x]})"><circle r="17"/><text style="font-size:${x.length > 2 ? 11 : 13}px">${x}</text></g>${o ? `<g transform="translate(${P[x][0]},${P[x][1] + 34})">${alle.length ? alle.map((a, i) => `<g class="chip kl-${a}${o.dom.includes(a) ? '' : ' weg'}" transform="translate(${(i - (alle.length - 1) / 2) * 22},0)"><rect x="-10" y="-10" width="20" height="20" rx="3"/><text>${a}</text>${o.dom.includes(a) ? '' : '<path d="M-8 8L8-8"/>'}</g>`).join('') : '<text>∅</text>'}</g>` : ''}`; }).join('');
  return `<svg class="beeld gewogen netje" style="max-width:${b * breed}px" viewBox="0 0 ${b} ${h}" role="${klik ? 'group' : 'img'}" aria-label="Constraintgraaf">${l}${pijl}${k}</svg>`;
}
const PLEK = { WA: [40, 90], NT: [140, 36], SA: [160, 130], Q: [250, 60], NSW: [290, 140], V: [230, 200], T: [320, 220] };

/* Backtracking op Australië, stap voor stap: zoekboom, kaart en domeinen */
function zoekKaart(root, vars, o) {
  const csp = australie(vars), { st } = zoekCsp(csp, o), ouders = new Map([['start', null]]);
  st.forEach(s => s.ouder && ouders.set(s.id, s.ouder));
  const pl = plan(ouders, 52, 8, 50), balk = add(root, '<div></div>'), nb = x => buurVan(csp, x);
  const z = add(root, `<div class="kaartzoek"><section class="vak twee stapkaart"><div><div class="bericht" aria-live="polite" style="min-height:76px"></div>${o.filter === 'geen' ? '' : '<div data-d></div>'}</div><div data-k></div></section><section class="vak"><ul class="sleutel"><li><i class="nu"></i>nu</li><li><i class="wacht"></i>in de assignment</li><li><i class="wegk"></i>loopt dood</li></ul><div data-b></div></section></div>`);
  return speler(balk, st.length, i => {
    const s = st[i], kn = new Map([['start', { cls: 'klaar', tekst: ['{ }'] }]]), dood = new Set();
    st.slice(0, i + 1).forEach(t => { if (t.soort === 'botst' || t.soort === 'leeg' || t.soort === 'terug') dood.add(t.id); });
    st.slice(0, i + 1).forEach(t => { if (t.ouder) kn.set(t.id, { cls: t.id === s.id ? (dood.has(t.id) ? 'nu weg' : 'nu') : dood.has(t.id) ? 'weg' : s.id.startsWith(`${t.id}/`) ? 'wacht' : 'klaar', tekst: [`${t.x}=${t.a}`], lijn: s.id.startsWith(t.id) && !dood.has(t.id) ? 'pad' : '' }); });
    if (s.soort === 'klaar') kn.get(s.id).cls = 'doel';
    toonBoom($('[data-b]', z), boomSvg(pl, kn, { hk: 28, schaal: 1.25, min: Math.min(pl.breed * 1.25, 640) }));
    const toe = s.toe; $('[data-k]', z).innerHTML = kaartAU(toe, { nu: s.x, fout: s.soort === 'botst' ? [s.x, ...s.botst] : s.leeg ? [s.leeg] : [], breed: 250 });
    if (o.filter !== 'geen') $('[data-d]', z).innerHTML = `<div class="domlijst">${vars.map(v => `<span><b>${v}</b>${blokjes(s.D[v], (s.voor?.[v] || s.D[v]).filter(a => !s.D[v].includes(a) && v !== s.x), ['R', 'G', 'B'])}</span>`).join('')}</div>`;
    const wat = `${s.x} = ${KLEUR[s.a]}`;
    const b = $('.bericht', z); b.className = `bericht ${s.soort === 'klaar' ? 'goed' : s.soort === 'goed' ? '' : 'laat'}`;
    b.innerHTML = `<div>${s.soort === 'klaar' ? '<b>Opgelost.</b> Alle gebieden hebben een kleur en geen enkele constraint is geschonden.' : s.soort === 'botst' ? `Probeer <b>${wat}</b>. Dat mag niet: ${lijst(s.botst)} ${s.botst.length > 1 ? 'hebben' : 'heeft'} die kleur al en ${s.botst.length > 1 ? 'zijn buren' : 'is een buur'}.` : s.soort === 'leeg' ? `Probeer <b>${wat}</b>. Dan blijft er voor <b>${s.leeg}</b> geen kleur over, dus deze keuze kan niet lukken.` : s.soort === 'terug' ? `Alle waarden voor ${s.x} zijn geprobeerd. <b>Keer terug</b> naar de vorige keuze.` : `Probeer <b>${wat}</b>. ${nb(s.x).some(y => y in toe) ? 'Dat past bij de buren.' : 'Er zijn nog geen gekleurde buren.'}`}</div>`;
  }, 1800);
}
/* Volgorde waarin gewone backtracking vastloopt */
const LASTIG = ['NT', 'V', 'Q', 'NSW', 'SA', 'WA', 'T'];

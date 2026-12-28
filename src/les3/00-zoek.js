/* Les 3 · Zoeken op g, h of f = g + h, stap voor stap, op een gerichte graaf of op de kaart. */
const opKaart = g => !!g.randen;
const volgers = (g, x) => opKaart(g) ? buren(g, x) : uitgaand(g, x);
const kostVan = (g, p) => [...p].slice(1).reduce((s, x, i) => s + volgers(g, p[i]).find(b => b[0] === x)[1], 0);
const KORT = { ...STAD, R: 'Rimnicu V.' };
const naamVan = (g, x) => opKaart(g) ? KORT[x] : x;
/* Echte laagste kost van elke toestand tot het doel */
function echteKost(g, doel) {
  const d = Object.fromEntries(Object.keys(g.punten).map(x => [x, x === doel ? 0 : Infinity]));
  for (const _ in g.punten) for (const x in g.punten) for (const [y, c] of volgers(g, x)) d[x] = Math.min(d[x], c + d[y]);
  return d;
}
const WAARDE = { g: (g, p) => kostVan(g, p), h: (g, p) => g.h[p.at(-1)], f: (g, p) => kostVan(g, p) + g.h[p.at(-1)] };
/* waarde: 'g', 'h' of 'f'. closed: werk geen toestand twee keer uit. verwijder: schrap duurdere paden uit de frontier.
   Een stap toont de frontier voor het uitwerken; nieuw en weg zijn wat er daarna verandert. */
function zoekPaden(g, { waarde = 'f', laat = true, closed = false, verwijder = false, start = 'S', doel = 'G' } = {}) {
  const v = p => WAARDE[waarde](g, p), st = [], klaar = new Set(); let frontier = [start];
  while (frontier.length && st.length < 60) {
    const [pad, ...rest] = frontier, x = pad.at(-1);
    if (laat && x === doel) { st.push({ frontier, pad, kids: [], weg: [], klaar: pad }); break; }
    if (closed && klaar.has(x)) { st.push({ frontier, pad, kids: [], weg: [pad], dubbel: true, na: rest }); frontier = rest; continue; }
    klaar.add(x);
    const kids = volgers(g, x).map(([y]) => pad + y), raak = !laat && kids.find(p => p.at(-1) === doel);
    let alle = [...rest, ...kids]; const weg = [];
    if (verwijder) for (const p of [...alle]) {
      const beter = alle.find(q => q !== p && !weg.includes(q) && p.indexOf(q.at(-1)) > 0 && !p.startsWith(q) && kostVan(g, p.slice(0, p.indexOf(q.at(-1)) + 1)) >= kostVan(g, q));
      if (beter) { weg.push(p); alle = alle.filter(q => q !== p); }
    }
    const na = alle.map((p, i) => [p, i]).sort((a, b) => v(a[0]) - v(b[0]) || a[1] - b[1]).map(a => a[0]);
    st.push({ frontier, na, pad, kids, weg, klaar: raak, klaarMet: [...klaar] });
    if (raak) break;
    frontier = na;
  }
  return st;
}
const gevonden = (g, o) => zoekPaden(g, o).at(-1)?.klaar || '';

/* Tekst in een knoop van de zoekboom */
const knoopTekst = (g, p, waarde) => waarde === 'f' ? `${kostVan(g, p)}+${g.h[p.at(-1)]}=${WAARDE.f(g, p)}` : `${WAARDE[waarde](g, p)}`;
/* Zet een blokje achter de naam van elke stad met klasse vol. De breedte hangt van het lettertype af, dus meten we ze. */
function naamblokjes(el) {
  [...el.querySelectorAll('.vol .stadnaam')].map(t => [t, t.getBBox()]).forEach(([t, r]) => {
    const v = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    Object.entries({ class: 'blokje', x: r.x - 4, y: r.y - 1, width: r.width + 8, height: r.height + 2, rx: 4 }).forEach(([k, w]) => v.setAttribute(k, w));
    t.before(v);
  });
}
/* Speelbare zoekdemo. o: opties van zoekPaden. Geeft een stopfunctie terug. */
function zoekVenster(root, g, o = {}) {
  const { waarde = 'f', start = 'S', doel = 'G' } = o, kaart = opKaart(g), v = p => WAARDE[waarde](g, p), best = echteKost(g, doel)[start], st = zoekPaden(g, o);
  const ouders = new Map([[start, null]]); st.forEach(s => s.kids.forEach(k => ouders.set(k, s.pad)));
  const pl = plan(ouders, kaart ? 82 : waarde === 'f' ? 58 : 44, kaart ? 5 : 10, 62);
  const b = zoekblad(root, kaart ? { graaf: 'Kaart', boom: 'Search tree' } : { graaf: 'Graaf', boom: 'Search tree' }, { vorm: kaart ? 'stapel' : 'rij' });
  const blok = (p, cls) => [`${kaart ? KORT[p.at(-1)] : p} ${v(p)}`, cls];
  const rijen = i => {
    const s = st[i], k = s.klaar && kostVan(g, s.klaar);
    if (s.klaar) return [['Nu', [blok(s.pad, 'doel')]], ['Klaar', [], `${kaart ? [...s.klaar].map(x => KORT[x]).join(' → ') : s.klaar}, kost <b>${k}</b>${k > best ? `. Het goedkoopste pad kost ${best}` : ', het goedkoopste pad'}`]];
    if (s.dubbel) return [['Nu', [blok(s.pad, 'weg')], `${s.pad.at(-1)} staat al in closed: sla over`], ['Frontier', s.na.map(p => blok(p))]];
    return [['Nu', [blok(s.pad, 'nu')], s.kids.length ? '' : 'geen successors'],
      ...(s.weg.length ? [['Weg', s.weg.map(p => blok(p, 'weg')), 'er is een goedkopere weg']] : []),
      ['Frontier', s.na.map(p => blok(p, s.kids.includes(p) ? 'nieuw' : '')), !s.na.length ? 'leeg' : '']];
  };
  return speler(b.balk, st.length, i => {
    const s = st[i], nu = s.klaar || s.pad, kn = new Map();
    const zet = (p, cls) => kn.set(p, { cls, tekst: [naamVan(g, p.at(-1)), knoopTekst(g, p, waarde)], lijn: nu.startsWith(p) ? 'pad' : '' });
    st.slice(0, i).forEach(t => { if (!kn.has(t.pad)) zet(t.pad, 'klaar'); t.kids.forEach(p => zet(p, 'klaar')); });
    s.frontier.forEach(p => zet(p, 'wacht')); s.kids.forEach(p => zet(p, 'nieuw')); zet(s.pad, 'nu');
    st.slice(0, i + 1).forEach(t => t.weg.forEach(p => zet(p, t.dubbel && t === s ? 'nu weg' : 'weg')));
    if (s.klaar) zet(s.klaar, 'doel');
    toonBoom(b.beeld('boom'), boomSvg(pl, kn, { min: kaart ? Math.min(pl.breed, 700) : 0, schaal: 1.35 }));
    const punt = x => x === nu.at(-1) ? (s.klaar ? 'doel nu' : 'nu') : nu.includes(x) ? 'op' : '';
    /* Op de kaart krijgt elke stad in de frontier de kleur en het getal uit de regel Frontier. Leiden er meer paden naartoe, dan telt het beste. */
    const wacht = {}; (s.klaar ? s.frontier.filter(p => p !== s.pad) : s.na).forEach(p => { const x = p.at(-1); if (!(x in wacht) || v(p) < v(wacht[x])) wacht[x] = p; });
    const stad = x => x === nu.at(-1) ? `${punt(x)} vol` : wacht[x] ? `vol ${s.kids.includes(wacht[x]) ? 'nieuw' : 'kan'}` : punt(x), getal = x => x === nu.at(-1) ? v(nu) : wacht[x] ? v(wacht[x]) : waarde === 'g' ? '' : `h=${g.h[x]}`;
    if (kaart) toonBoom(b.beeld('graaf'), kaartSvg(g, { pad: nu, punt: stad, bij: getal })), naamblokjes(b.beeld('graaf')); else b.beeld('graaf').innerHTML = gerichteGraaf(g, { pad: nu, punt, h: waarde === 'g' ? null : g.h });
    b.zet(rijen(i));
  }, 2600);
}

/* Kies h(x), voer A* uit en vergelijk alle waarden. kolommen: [[kop, (h, graaf, echt) => ja of nee, slecht]]; slecht = "ja" is hier het foute antwoord */
function perH(root, { g, x, waarden, begin, opties = {}, titel, kop: over, kolommen, uitleg }) {
  const echt = echteKost(g, 'G'), met = h => ({ ...g, h: { ...g.h, [x]: h } }), kl = (t, v) => [t, v ? 'ja' : 'nee'];
  const vak = demo(root, titel), w = wissel(add(root, '<div class="blad"></div>')), tab = add(root, `<section class="vak"><h2>${over}</h2><div></div></section>`).lastElementChild;
  const uit = waarden.map(h => { const q = met(h), p = gevonden(q, opties), k = kostVan(q, p); return [`<b>${h}</b>`, ...kolommen.map(([, f, slecht]) => { const j = f(h, q, echt); return kl(j ? 'ja' : 'nee', j !== !!slecht); }), `<code>${p}</code>`, kl(k === echt.S ? `${k}, het goedkoopste` : `${k}, maar ${echt.S} kan`, k === echt.S)]; });
  const t = add(vak, '<p style="margin-top:10px" aria-live="polite"></p>');
  keuze(vak, `Waarde van h(${x})`, waarden.map(h => [h, `h(${x}) = ${h}`]), begin, v => {
    const h = +v; t.innerHTML = uitleg(h);
    tab.innerHTML = tabel([`h(${x})`, ...kolommen.map(k => k[0]), 'Gevonden pad', 'Kost'], uit, { cls: 'smal', rij: i => waarden[i] === h ? 'hier' : '' });
    w.zet(y => zoekVenster(y, met(h), { waarde: 'f', ...opties }));
  });
  vak.append(t);
  return w.stop;
}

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
/* Speelbare zoekdemo. o: opties van zoekPaden. Geeft een stopfunctie terug. */
function zoekVenster(root, g, o = {}) {
  const { waarde = 'f', start = 'S', doel = 'G' } = o, kaart = opKaart(g), v = p => WAARDE[waarde](g, p), best = Math.min(echteKost(g, doel)[start]);
  const balk = add(root, '<div></div>');
  const uitleg = '<div class="bericht" aria-live="polite" style="min-height:76px"></div><div><h3 class="kopje">Frontier voor deze stap</h3><div class="bogen" data-f></div></div><div data-n><h3 class="kopje">Frontier erna</h3><div class="bogen"></div></div>';
  const boomvak = `<h2>Search tree</h2>${SLEUTEL}<div data-b></div>`;
  const z = add(root, kaart ? `<div class="blad"><section class="vak stapkaart">${uitleg}</section><section class="vak">${boomvak}</section><section class="vak"><div data-g></div></section></div>` : `<div class="zoek"><section class="vak">${boomvak}</section><section class="vak stapkaart">${uitleg}<div data-g></div></section></div>`);
  let st, pl;
  const reken = laat => {
    st = zoekPaden(g, { ...o, laat });
    const ouders = new Map([[start, null]]); st.forEach(s => s.kids.forEach(k => ouders.set(k, s.pad)));
    pl = plan(ouders, kaart ? 82 : waarde === 'f' ? 58 : 44, kaart ? 5 : 10, 62); return st.length;
  };
  const naam = p => kaart ? STAD[p.at(-1)] : `<code>${p}</code>`;
  const toon = i => {
    const s = st[i], nu = s.klaar || s.pad, kn = new Map();
    const zet = (p, cls) => kn.set(p, { cls, tekst: [naamVan(g, p.at(-1)), knoopTekst(g, p, waarde)], lijn: nu.startsWith(p) ? 'pad' : '' });
    st.slice(0, i).forEach(t => { if (!kn.has(t.pad)) zet(t.pad, 'klaar'); t.kids.forEach(p => zet(p, 'klaar')); });
    s.frontier.forEach(p => zet(p, 'wacht')); s.kids.forEach(p => zet(p, 'nieuw')); zet(s.pad, 'nu');
    st.slice(0, i + 1).forEach(t => t.weg.forEach(p => zet(p, t.dubbel && t === s ? 'nu weg' : 'weg')));
    if (s.klaar) zet(s.klaar, 'doel');
    toonBoom($('[data-b]', z), boomSvg(pl, kn, { min: kaart ? Math.min(pl.breed, 700) : 0, schaal: 1.35 }));
    const punt = x => x === nu.at(-1) ? (s.klaar ? 'doel nu' : 'nu') : nu.includes(x) ? 'op' : '';
    if (kaart) toonBoom($('[data-g]', z), kaartSvg(g, { pad: nu, punt, bij: x => waarde === 'g' ? '' : g.h[x] })); else $('[data-g]', z).innerHTML = gerichteGraaf(g, { pad: nu, punt, h: waarde === 'g' ? null : g.h });
    $('[data-f]', z).innerHTML = s.frontier.map((p, k) => `<span class="${k ? '' : 'nu'}">${kaart ? KORT[p.at(-1)] : p} ${v(p)}</span>`).join('');
    const na = $('[data-n]', z); na.style.visibility = s.na ? '' : 'hidden'; $('.bogen', na).innerHTML = (s.na || []).map(p => `<span class="${s.kids.includes(p) ? 'nieuw' : ''}">${kaart ? KORT[p.at(-1)] : p} ${v(p)}</span>`).join('') || '<span class="klaar">leeg</span>';
    const k = s.klaar && kostVan(g, s.klaar);
    let t;
    if (s.klaar) t = `Het doel staat vooraan, dus we stoppen. Gevonden: ${kaart ? [...s.klaar].map(x => STAD[x]).join(' → ') : `<code>${s.klaar}</code>`}, met kost <b>${k}</b>.${k > best ? ` Het goedkoopste pad kost ${best}.` : ' Dat is het goedkoopste pad.'}`;
    else if (s.dubbel) t = `${s.pad.at(-1)} is al uitgewerkt. Sla <code>${s.pad}</code> over.`;
    else {
      t = `${naam(s.pad)} heeft de laagste ${waarde}: ${knoopTekst(g, s.pad, waarde)}. ${s.kids.length ? `Nieuw: ${lijst(s.kids.map(p => `${naam(p)} (${v(p)})`))}.` : 'Er zijn geen successors.'}`;
      if (s.weg.length) t += ` Er is nu een goedkopere weg. Verwijder ${lijst(s.weg.map(p => `<code>${p}</code>`))}.`;
      if (s.kids.some(p => p.at(-1) === doel)) t += ' Het doel zit in de frontier. We stoppen pas als het vooraan staat.';
    }
    const b = $('.bericht', z); b.className = `bericht ${s.klaar ? (k > best ? 'laat' : 'goed') : ''}`; b.innerHTML = `<div>${t}</div>`;
  };
  return speler(balk, reken(true), toon, 2600);
}

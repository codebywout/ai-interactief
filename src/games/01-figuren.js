/* Zelfstudie · gedeelde figuren */
const BASIS = [[5, 9, 7], [2, 8, 6], [4, 3, 10]]; // de boom van deel 2 en 5
const AVI = '<a href="https://ai.kuleuven.be/aivooriedereen/spelbomen">AI voor Iedereen</a>', WIE = ['Blauw', 'Rood'];
const getal = v => komma(v, 2), oneindig = v => v === Infinity ? '∞' : v === -Infinity ? '−∞' : getal(v);

/* Volledige game tree van het lucifersspel. toon(id) geeft { cls, onder, lijn } */
function luciferBoom(n, toon) {
  const ouders = new Map(), ga = id => { ouders.set(id, id ? id.slice(0, -1) : null); zettenVan(over(n, id)).forEach(z => ga(id + z)); };
  ga('');
  const kn = new Map([...ouders.keys()].map(id => { const t = toon(id); return [id, { cls: t.cls || '', lijn: t.lijn || '', tekst: [over(n, id), t.onder ?? ''] }]; }));
  return boomSvg(plan(ouders, 44, 10, 66), kn, { hk: 40, min: 300, schaal: 1.25, marge: 48, rijen: ['MAX', 'MIN', 'MAX', 'MIN'], tak: id => id.at(-1) || '', aria: `Game tree van het lucifersspel met ${n} lucifers` });
}
/* Boom met de regels van Spel, als stappen met de uitleg ernaast */
const RIJNAMEN = ['MAX', 'MIN', 'MAX', 'MIN'];
const spelFig = (pl, kn, diep) => boomSvg(pl, kn, { hk: 28, schaal: 1.25, min: 290, marge: 48, rijen: RIJNAMEN.slice(0, diep), aria: 'Game tree' });
const diepte = N => Math.max(...[...N.keys()].map(id => id.length));
function minimaxDemo(root, T, slot) {
  const { N, pl } = Spel.vlak(T, 34, 8), { st, pad } = Spel.minimax(N);
  Object.assign(st.at(-1), { pad, soort: 'goed' }); st.at(-1).t += ` ${slot}`;
  return stapblad(root, st.map(s => ({ t: s.t, soort: s.soort, fig: spelFig(pl, Spel.mmKnopen(N, s), diepte(N)) })), { breed: 'breed', min: 120 });
}
function pruningDemo(root, T, slot) {
  const { N, pl } = Spel.vlak(T, 34, 8), { st } = Spel.alfabeta(N);
  return stapblad(root, st.map((s, i) => {
    const eind = i === st.length - 1, pad = [...Array(s.id.length + 1)].map((_, d) => s.id.slice(0, d)).filter(q => s.v[q] !== undefined);
    const a = Math.max(...pad.filter(Spel.isMax).map(q => s.v[q])), b = Math.min(...pad.filter(q => !Spel.isMax(q)).map(q => s.v[q]));
    const af = N.get(s.id).kids.every(k => s.gezien.has(k));
    return { t: s.tekst + (eind ? ` ${slot}` : ''), soort: eind ? 'goed' : s.snoei ? 'laat' : '', fig: spelFig(pl, Spel.abKnopen(N, s, eind), diepte(N)), rest: tabel(null, [['<b>α</b> van MAX', oneindig(a)], ['<b>β</b> van MIN', oneindig(b)], ['α ≥ β?', a >= b ? af ? 'Ja, maar deze knoop is al klaar' : '<b>Ja, dus snoeien</b>' : eind ? 'Nee, en alles is klaar' : 'Nee, zoek verder']]) };
  }), { breed: 'breed', min: 120 });
}

/* Boom met chance nodes: een getal, of { v: 'max' | 'min' | 'kans', k: kinderen, p: kansen } */
function kansVlak(T, b = 34) {
  const N = new Map(), ouders = new Map();
  const ga = (t, id) => { ouders.set(id, id ? id.slice(0, -1) : null); if (typeof t === 'number') N.set(id, { blad: t }); else { N.set(id, { v: t.v, p: t.p, kids: t.k.map((_, i) => id + i) }); t.k.forEach((k, i) => ga(k, id + i)); } };
  ga(T, ''); return { N, pl: plan(ouders, b, 12, 66) };
}
const kansFig = ({ N, pl }, toon, min = 280) => boomSvg(pl, new Map([...N].map(([id, n]) => { const t = toon(id, n); return [id, { cls: t.cls || '', lijn: t.lijn || '', tekst: [t.tekst ?? (n.kids ? '' : getal(n.blad))] }]; })), { hk: 34, schaal: 1.3, min, vorm: id => N.get(id).v || '', tak: id => { const o = id && N.get(id.slice(0, -1)); return o && o.p ? getal(o.p[+id.at(-1)]) : ''; }, aria: 'Game tree met chance nodes' });

/* ---- Vier op een rij ---- */
function vierSvg(b, { waarden, kies, laatst, lijn, lijnen = lijn ? [lijn] : [], klik } = {}) {
  const M = 44, X = i => (i % 7) * M + M / 2, Y = i => Math.floor(i / 7) * M + M / 2;
  const gaten = b.map((v, i) => `<circle class="gat ${v === 1 ? 'blauw' : v === -1 ? 'rood' : ''}" cx="${X(i)}" cy="${Y(i)}" r="17"/>`).join('');
  return `<svg class="vier" viewBox="-2 -2 ${7 * M + 4} ${6 * M + 28}" role="${klik ? 'group' : 'img'}" aria-label="Bord van Vier op een rij"><rect class="plank" width="${7 * M}" height="${6 * M}" rx="8"/>${gaten}${laatst >= 0 ? `<circle class="laatst" cx="${X(laatst)}" cy="${Y(laatst)}" r="9"/>` : ''}${lijnen.map(l => `<path class="rij4" d="M${X(l[0])} ${Y(l[0])}L${X(l[3])} ${Y(l[3])}"/>`).join('')}${[0, 1, 2, 3, 4, 5, 6].map(k => `<text class="${k === kies ? 'kies' : ''}" x="${k * M + M / 2}" y="${6 * M + 18}">${waarden ? waarden[k] === undefined ? '' : getal(waarden[k]) : k + 1}</text>`).join('')}${klik ? [0, 1, 2, 3, 4, 5, 6].filter(k => vrijeRij(b, k) >= 0).map(k => `<g class="kan" data-x="${k}" role="button" tabindex="0" aria-label="Kolom ${k + 1}"><rect class="kolom" x="${k * M + 1}" y="1" width="${M - 2}" height="${6 * M - 2}" rx="6"/></g>`).join('') : ''}</svg>`;
}

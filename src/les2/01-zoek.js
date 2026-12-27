/* Les 2 · Depth-first, breadth-first, uniform cost en iterative deepening, stap voor stap. */
/* laat: test het doel pas als het pad uit de frontier komt */
function zoek(g, soort, laat) {
  let frontier = ['S']; const st = [];
  while (frontier.length) {
    const [pad, ...rest] = frontier;
    if (laat && pad.at(-1) === 'G') { st.push({ frontier, pad, kids: [], klaar: pad }); break; }
    const kids = uitgaand(g, pad.at(-1)).map(([x]) => pad + x), klaar = !laat && kids.find(p => p.at(-1) === 'G');
    const na = soort === 'dfs' ? [...kids, ...rest] : [...rest, ...kids];
    if (soort === 'ucs') na.sort((a, b) => padKost(g, a) - padKost(g, b));
    st.push({ frontier, na, pad, kids, klaar });
    if (klaar) break;
    frontier = na;
  }
  return st;
}
/* Depth-first met een dieptegrens die telkens 1 groter wordt */
function iteratief(g) {
  const st = [];
  for (let grens = 1; ; grens++) {
    let frontier = ['S'];
    while (frontier.length) {
      const [pad, ...rest] = frontier;
      if (pad.at(-1) === 'G') { st.push({ grens, frontier, pad, kids: [], klaar: pad }); return st; }
      const kids = pad.length - 1 < grens ? uitgaand(g, pad.at(-1)).map(([x]) => pad + x) : [];
      frontier = [...kids, ...rest];
      st.push({ grens, frontier: [pad, ...rest], na: frontier, pad, kids, einde: !frontier.length });
    }
  }
}
/* Speelbare zoekdemo op de graaf uit de les. Geeft een stopfunctie terug. Breadth-first en depth-first stoppen early, de andere late. */
function zoekDemo(root, soort) {
  const g = GRAAF, ucs = soort === 'ucs', laat = ucs || soort === 'id', st = soort === 'id' ? iteratief(g) : zoek(g, soort, laat), best = zoek(g, 'ucs', true).at(-1).klaar, pl = volledigeBoom(g);
  const b = zoekblad(root, { graaf: 'Graaf', boom: 'Search tree' }), blok = (p, cls) => [ucs ? `${p} ${padKost(g, p)}` : p, cls];
  const rijen = i => {
    const s = st[i], k = s.klaar && padKost(g, s.klaar);
    const klaar = s.klaar && ['Klaar', [], `${s.klaar.length - 1} stappen, kost <b>${k}</b>${k > padKost(g, best) ? `. Het goedkoopste pad is ${best}, met kost ${padKost(g, best)}` : ', het goedkoopste pad'}`];
    if (s.klaar && laat) return [['Nu', [blok(s.pad, 'doel')], 'eindigt in G: stop'], klaar];
    const grens = s.grens && s.pad.length - 1 === s.grens && uitgaand(g, s.pad.at(-1)).length;
    return [['Nu', [blok(s.pad, 'nu')], ucs ? 'het goedkoopste pad' : ''],
      ['Nieuw', s.kids.map(p => blok(p, p === s.klaar ? 'doel' : 'nieuw')), s.klaar ? `${s.klaar} eindigt in G: stop` : s.kids.length ? (laat && s.kids.some(p => p.at(-1) === 'G') ? 'G is erbij, maar nog niet aan de beurt' : '') : grens ? 'niets, de grens is bereikt' : `niets, ${s.pad.at(-1)} heeft geen successors`],
      klaar || ['Frontier', s.na.map(p => blok(p, s.kids.includes(p) ? 'nieuw' : '')), s.einde ? `leeg: begin opnieuw met grens ${s.grens + 1}` : '']];
  };
  if (soort === 'id') b.kop.innerHTML = `<div class="rij"><span class="zacht">Grens</span><div class="seg" role="group" aria-label="Spring naar een grens">${[...new Set(st.map(s => s.grens))].map(n => `<button type="button" data-n="${n}">${n}</button>`).join('')}</div></div>`;
  b.meet(st.length, rijen);
  const stop = speler(b.balk, st.length, i => {
    const s = st[i], kn = new Map(), actief = s.klaar || s.pad;
    const zet = (p, cls) => kn.set(p, { cls, tekst: ucs ? [p.at(-1), padKost(g, p)] : [p.at(-1)], lijn: actief.startsWith(p) ? 'pad' : '' });
    st.slice(0, i).filter(t => t.grens === s.grens).forEach(t => zet(t.pad, 'klaar'));
    s.frontier.forEach(p => zet(p, 'wacht')); s.kids.forEach(p => zet(p, 'nieuw')); zet(s.pad, 'nu'); if (s.klaar) zet(s.klaar, 'doel');
    toonBoom(b.beeld('boom'), boomSvg(pl, kn, { hk: ucs ? 38 : 30, min: 430 }));
    b.beeld('graaf').innerHTML = gerichteGraaf(g, { pad: actief, punt: x => x === actief.at(-1) ? (s.klaar ? 'doel' : 'nu') : actief.includes(x) ? 'op' : '' });
    b.kop.querySelectorAll('button').forEach(k => k.setAttribute('aria-pressed', +k.dataset.n === s.grens));
    b.zet(rijen(i));
  }, soort === 'id' ? 1300 : 2200);
  b.kop.addEventListener('click', e => { const k = e.target.closest('button'); if (k) stop.naar(st.findIndex(s => s.grens === +k.dataset.n)); });
  return stop;
}

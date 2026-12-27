/* Tabbladen 3 en 4: DFS en BFS stap voor stap, met zoekboom, frontier en kandidaten */
const sleutel = p => p.join();

/* Vaste plaats voor elke knoop van de volledige boom, zodat niets verspringt tijdens het stappen */
function boomPlan(stappen) {
  const kinderen = {}, plek = {};
  stappen.forEach(s => { kinderen[sleutel(s.pad)] = s.kandidaten.filter(k => !k.lus).map(k => k.pad); });
  let blad = 0;
  const leg = p => {
    const kids = kinderen[sleutel(p)] || [], xs = kids.map(leg);
    const x = xs.length ? (xs[0] + xs.at(-1)) / 2 : blad++ * (KB + 14) + KB / 2 + 2;
    plek[sleutel(p)] = { p, x, y: (p.length - 1) * 54 + KH / 2 + 2 };
    return x;
  };
  leg([1]);
  const ps = Object.values(plek);
  return { plek, b: blad * (KB + 14) - 10, h: Math.max(...ps.map(q => q.y)) + KH / 2 + 2 };
}

function boom(plan, stappen, i) {
  const s = stappen[i], soort = {};
  stappen.slice(0, i).forEach(t => { soort[sleutel(t.pad)] = 'klaar'; });
  s.frontier.forEach(p => { soort[sleutel(p)] = 'wacht'; });
  s.kandidaten.filter(k => !k.lus).forEach(k => { soort[sleutel(k.pad)] = 'nieuw'; });
  soort[sleutel(s.pad)] = 'nu';
  if (s.klaar) soort[sleutel(s.klaar)] = 'doel';
  const actief = s.klaar || s.pad;
  let lijnen = '', dik = '', knopen = '';
  for (const k in soort) {
    const { p, x, y } = plan.plek[k];
    if (p.length > 1) {
      const o = plan.plek[sleutel(p.slice(0, -1))], y1 = o.y + KH / 2, y2 = y - KH / 2, m = (y1 + y2) / 2;
      const op = sleutel(actief.slice(0, p.length)) === k;
      const lijn = `<path class="lijn${op ? ' pad' : ''}" d="M${o.x} ${y1}C${o.x} ${m} ${x} ${m} ${x} ${y2}"/>`;
      if (op) dik += lijn; else lijnen += lijn;
    }
    knopen += kaartje(p.at(-1), x, y, soort[k]);
  }
  return `<svg class="boom" style="max-width:${plan.b}px" viewBox="0 0 ${plan.b} ${plan.h}" role="img" aria-label="Zoekboom na stap ${i + 1}, ${Object.keys(soort).length} knopen">${lijnen}${dik}${knopen}</svg>`;
}

function bouwZoeken(soort) {
  return root => {
    const dfs = soort === 'dfs';
    let laat, stappen, plan;
    const kop = add(root, `<section class="vak"><h2>${dfs ? 'Depth-first search' : 'Breadth-first search'}</h2><p>${dfs
      ? 'Nieuwe paden komen <b>vooraan</b> in de frontier: DFS gaat eerst de diepte in.'
      : 'Nieuwe paden komen <b>achteraan</b> in de frontier: BFS werkt de boom laag per laag af.'}</p></section>`);
    const b = zoekblad(root, { rivier: 'Toestand', boom: 'Search tree' }), r = rivier(b.beeld('rivier')), blok = (p, cls) => [padTekst(p), cls];
    const rijen = i => {
      const s = stappen[i], nieuw = s.kandidaten.filter(k => !k.lus).map(k => k.pad), lus = s.kandidaten.filter(k => k.lus), rest = s.frontier.slice(1);
      const klaar = ['Klaar', [], `${(s.klaar || s.pad).length - 1} overtochten`];
      if (laat && s.klaar) return [['Nu', [blok(s.pad, 'doel')], `eindigt in toestand ${DOEL}, het doel: stop`], klaar];
      return [['Nu', [blok(s.pad, 'nu')]],
        ['Nieuw', nieuw.map(p => blok(p, p === s.klaar ? 'doel' : 'nieuw')), s.klaar ? `toestand ${DOEL} is het doel: stop` : !nieuw.length ? 'niets, dit pad loopt dood' : nieuw.some(p => p.at(-1) === DOEL) ? 'het doel is erbij, maar nog niet aan de beurt' : ''],
        ['Lus', lus.map(k => blok(k.pad, 'weg')), lus.length ? '' : 'geen'],
        s.klaar ? klaar : ['Frontier', (dfs ? [...nieuw, ...rest] : [...rest, ...nieuw]).map(p => blok(p, nieuw.includes(p) ? 'nieuw' : '')), rest.length + nieuw.length ? '' : 'leeg']];
    };
    const stop = stopSpeler(kop, b.balk, dfs ? 'laat' : 'vroeg', l => {
      laat = l; stappen = zoek(soort, laat); plan = boomPlan(stappen); b.meet(stappen.length, rijen);
      return stappen.length;
    }, i => { const s = stappen[i]; b.beeld('boom').innerHTML = boom(plan, stappen, i); b.zet(rijen(i)); r.zet(LINKS[(s.klaar || s.pad).at(-1)]); });
    return () => { stop(); r.stop(); };
  };
}

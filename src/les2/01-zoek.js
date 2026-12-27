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
const INFO = {
  dfs: ['Depth-first search', 'De frontier is een <b>stack</b> (LIFO): nieuwe paden komen <b>vooraan</b>. Je gaat dus eerst de diepte in, van links naar rechts.'],
  bfs: ['Breadth-first search', 'De frontier is een <b>queue</b> (FIFO): nieuwe paden komen <b>achteraan</b>. Je werkt de boom laag per laag af.'],
  ucs: ['Uniform cost search', 'De frontier is <b>gesorteerd op kost</b>: het goedkoopste pad gaat eerst. Het getal in elke knoop is de kost van het pad.'],
  id: ['Iterative deepening', 'Doe depth-first met dieptegrens 1. Geen oplossing? Begin opnieuw met grens 2, dan 3, enzovoort.'],
};
/* Speelbare zoekdemo op de graaf uit de les. Geeft een stopfunctie terug. */
function zoekDemo(root, soort) {
  const kop = vak(root, INFO[soort][0], `<p>${INFO[soort][1]}</p>${soort === 'ucs' ? '<div data-graaf style="margin-bottom:8px"></div>' : ''}<div data-stop></div>`);
  const w = wissel(add(root, '<div class="blad"></div>'));
  const start = g => w.zet(v => {
    const pl = volledigeBoom(g), balk = add(v, '<div></div>'), best = zoek(g, 'ucs', true).at(-1).klaar;
    const z = add(v, `<div class="zoek"><section class="vak"><h2>Search tree</h2>${SLEUTEL}<div data-b></div></section><section class="vak stapkaart"><div class="bericht" style="min-height:100px" aria-live="polite"></div><div data-g></div><div><h3 class="kopje">Frontier voor deze stap</h3><div class="bogen" data-f></div></div><div data-n><h3 class="kopje">Frontier erna</h3><div class="bogen"></div></div></section></div>`);
    let st, laat;
    const eind = p => `<code>${p}</code>: ${aantal(p.length - 1, 'stap', 'stappen')}, kost ${padKost(g, p)}.${padKost(g, p) > padKost(g, best) ? ` Het goedkoopste pad is <code>${best}</code>, met kost ${padKost(g, best)}.` : ' Dat is het goedkoopste pad.'}`;
    const toon = i => {
      const s = st[i], kn = new Map(), actief = s.klaar || s.pad;
      const zet = (p, cls) => kn.set(p, { cls, tekst: soort === 'ucs' ? [p.at(-1), padKost(g, p)] : [p.at(-1)], lijn: actief.startsWith(p) ? 'pad' : '' });
      st.slice(0, i).filter(t => t.grens === s.grens).forEach(t => zet(t.pad, 'klaar'));
      s.frontier.forEach(p => zet(p, 'wacht')); s.kids.forEach(p => zet(p, 'nieuw')); zet(s.pad, 'nu'); if (s.klaar) zet(s.klaar, 'doel');
      toonBoom($('[data-b]', z), boomSvg(pl, kn, { hk: soort === 'ucs' ? 38 : 30, min: g === KLEIN ? 0 : 430, schaal: g === KLEIN ? 1.6 : 1 }));
      $('[data-g]', z).innerHTML = gerichteGraaf(g, { pad: actief, punt: x => x === actief.at(-1) ? (s.klaar ? 'doel' : 'nu') : actief.includes(x) ? 'op' : '' });
      $('[data-f]', z).innerHTML = s.frontier.map((p, k) => `<span class="${k ? '' : 'nu'}">${p}${soort === 'ucs' ? ` ${padKost(g, p)}` : ''}</span>`).join('');
      const na = $('[data-n]', z); na.style.visibility = s.klaar ? 'hidden' : ''; $('.bogen', na).innerHTML = (s.na || []).map(p => `<span class="${s.kids.includes(p) ? 'nieuw' : ''}">${p}${soort === 'ucs' ? ` ${padKost(g, p)}` : ''}</span>`).join('') || '<span class="klaar">leeg</span>';
      let t = s.grens ? `<b>Grens ${s.grens}.</b> ` : '';
      if (s.klaar) t += laat ? `Het pad vooraan eindigt in G. Gevonden: ${eind(s.klaar)}` : `Haal <code>${s.pad}</code> vooraan uit de frontier. Het nieuwe pad <code>${s.klaar}</code> eindigt in G, dus <b>early stopping</b> stopt meteen. Gevonden: ${eind(s.klaar)}`;
      else {
        t += `Haal <code>${s.pad}</code> vooraan uit de frontier. `;
        t += s.kids.length ? `${s.kids.length === 1 ? 'Nieuw pad' : 'Nieuwe paden'}: ${lijst(s.kids.map(p => `<code>${p}</code>`))}.` : s.grens && s.pad.length - 1 === s.grens && uitgaand(g, s.pad.at(-1)).length ? 'De grens is bereikt: ga niet dieper.' : 'Er zijn geen successors.';
        if (s.einde) t += ` De frontier is leeg. Verhoog de grens naar ${s.grens + 1}.`;
        else if (s.kids.some(p => p.at(-1) === 'G')) t += ' G is erbij, maar <b>late stopping</b> stopt pas als dat pad vooraan staat.';
      }
      $('.bericht', z).className = `bericht${s.klaar ? (padKost(g, s.klaar) > padKost(g, best) && soort === 'ucs' ? ' laat' : ' goed') : ''}`; $('.bericht', z).innerHTML = `<div>${t}</div>`;
    };
    if (soort === 'id') { laat = true; st = iteratief(g); const stop = speler(balk, st.length, toon, 1300), rij = add($('[data-stop]', kop), `<div class="rij"><span class="zacht">Spring naar:</span>${[...new Set(st.map(s => s.grens))].map(n => `<button type="button" data-n="${n}">grens ${n}</button>`).join('')}</div>`); rij.addEventListener('click', e => { const b = e.target.closest('button'); if (b) stop.naar(st.findIndex(s => s.grens === +b.dataset.n)); }); return stop; }
    const stopvak = $('[data-stop]', kop); stopvak.innerHTML = '';
    return stopSpeler(stopvak, balk, soort === 'ucs' ? 'laat' : 'vroeg', l => { laat = l; return (st = zoek(g, soort, l)).length; }, toon, 2000, '');
  });
  if (soort === 'ucs') keuze($('[data-graaf]', kop), 'Graaf', [['les', 'Graaf uit de les'], ['klein', 'Waar early stopping misgaat']], 'les', k => start(k === 'les' ? GRAAF : KLEIN));
  else start(GRAAF);
  return w.stop;
}

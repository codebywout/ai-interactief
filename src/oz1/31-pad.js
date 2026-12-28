/* Opgave 3.1 · Een pad zoeken in een rooster. Vakje = rij * 8 + kolom. */
(() => {
  const KAART = ['........', '........', '..G.....', '..#####.', '.#......', '..#S..#.', '........', '........'].join('');
  const S = KAART.indexOf('S'), G = KAART.indexOf('G');
  const RICHTING = [['↑', 'omhoog', -1, 0], ['←', 'links', 0, -1], ['→', 'rechts', 0, 1], ['↓', 'omlaag', 1, 0]];
  const h = c => Math.abs((c >> 3) - (G >> 3)) + Math.abs(c % 8 - G % 8);
  /* pad = { c: vakjes, nr: volgnummers van de uitgewerkte vakjes, pijl: laatste stap }
     Gretig: nieuwe paden vooraan, dan stabiel sorteren op h. Bij gelijke h gaat het nieuwste pad dus eerst.
     laat: stop pas als G vooraan staat, anders zodra G kandidaat is. */
  function zoek(gretig, laat) {
    let frontier = [{ c: [S], nr: [], pijl: 'S' }]; const st = [];
    while (frontier.length) {
      const [pad, ...rest] = frontier, nu = pad.c.at(-1), nr = [...pad.nr, st.length || 'S'];
      if (laat && nu === G) { st.push({ frontier, pad, kand: [], klaar: pad }); break; }
      const kand = RICHTING.map(([pijl, naam, dr, dk]) => {
        const r = (nu >> 3) + dr, k = nu % 8 + dk, c = r * 8 + k;
        const mis = r < 0 || r > 7 || k < 0 || k > 7 ? 'rand' : KAART[c] === '#' ? 'muur' : pad.c.includes(c) ? 'lus' : '';
        return { c: [...pad.c, c], nr, pijl, naam, mis };
      });
      const nieuw = kand.filter(k => !k.mis), klaar = !laat && nieuw.find(k => k.c.at(-1) === G);
      st.push({ frontier, pad, kand, klaar });
      if (klaar) break;
      frontier = [...nieuw, ...rest];
      if (gretig) frontier.sort((a, b) => h(a.c.at(-1)) - h(b.c.at(-1)));
    }
    return st;
  }
  const C = 44, mx = c => (c % 8) * C + C / 2 + 1, my = c => (c >> 3) * C + C / 2 + 1;
  function rooster({ soort = {}, nrs = {}, route, metH }) {
    let uit = '';
    for (let c = 0; c < 64; c++) uit += `<rect class="cel ${KAART[c] === '#' ? 'muur' : soort[c] || ''}" x="${mx(c) - C / 2}" y="${my(c) - C / 2}" width="${C}" height="${C}"/>`;
    if (route) uit += `<polyline class="route" points="${route.map(c => `${mx(c)},${my(c)}`).join(' ')}"/>`;
    for (let c = 0; c < 64; c++) {
      if (KAART[c] === '#') continue;
      const t = c === S ? 'S' : c === G ? 'G' : (nrs[c] || []).join('/'), wit = ['nu', 'doel'].includes(soort[c]) ? ' wit' : '';
      if (metH === 'groot') uit += `<text x="${mx(c)}" y="${my(c)}"${'SG'.includes(KAART[c]) ? ' style="font-weight:700"' : ''}>${c === G ? 'G' : c === S ? 'S' : h(c)}</text>`;
      else { if (metH && c !== G) uit += `<text class="h${wit}" x="${mx(c) + 15}" y="${my(c) - 14}">${h(c)}</text>`; if (t) uit += `<text class="nr${t.length > 2 ? ' dubbel' : ''}${wit}" x="${mx(c)}" y="${my(c) + 2}">${t}</text>`; }
    }
    return `<svg class="beeld rooster" style="max-width:400px" viewBox="0 0 354 354" role="img" aria-label="Rooster van 8 op 8">${uit}</svg>`;
  }
  const naam = p => { const n = p.nr.length > 5 ? [...p.nr.slice(0, 2), '…', ...p.nr.slice(-2)] : p.nr; return p.nr.length ? `${n.join(',')} ${p.pijl}` : 'S'; };

  function opgave(root) {
    add(root, `<div class="twee"><section class="vak"><h2>Opgave</h2><p>Zoek een pad van S naar G zonder door een zwart vakje te gaan. De toegelaten stappen zijn, in deze volgorde: omhoog, links, rechts, omlaag.</p>
      <ul><li>Doe <a href="#oz1-pad/dfs">depth-first search</a>, met early stopping en loop detection.</li><li>Doe <a href="#oz1-pad/gretig">greedy search</a> met een geschikte heuristic, ook met early stopping en loop detection.</li></ul>${rooster({})}</section>
      <section class="vak"><h2>De heuristic: Manhattan distance</h2><p>Tel hoeveel rijen en kolommen je van G verwijderd bent, alsof er geen muren zijn. Voor S is dat 3 rijen en 1 kolom, dus h = ${h(S)}.</p>${rooster({ metH: 'groot' })}</section></div>`);
  }
  const bouw = gretig => root => {
    let st;
    const kop = add(root, `<section class="vak"><h2>${gretig ? 'Greedy search' : 'Depth-first search'}</h2><p>${gretig
      ? 'Na elke stap wordt de hele frontier <b>gesorteerd op h</b>. Het pad met de kleinste h staat vooraan. Bij gelijke h gaat het nieuwste pad eerst. De kleine getallen zijn de waarden van h.'
      : 'Nieuwe paden komen <b>vooraan</b> in de frontier, in de volgorde omhoog, links, rechts, omlaag.'} Het getal in een vakje zegt als hoeveelste het is uitgewerkt.</p></section>`);
    const b = zoekblad(root, { rooster: '' }, { vorm: 'naast', max: 6 }), hh = p => gretig ? ` h=${h(p.c.at(-1))}` : '';
    const rijen = i => {
      const s = st[i], nu = s.pad.c.at(-1), nieuw = s.kand.filter(k => !k.mis), mis = s.kand.filter(k => k.mis), eind = s.klaar || s.pad, rest = s.frontier.slice(1);
      const klaar = ['Klaar', s.klaar && s.klaar !== s.pad ? [[naam(s.klaar) + hh(s.klaar), 'doel']] : [], `${s.klaar && s.klaar !== s.pad ? 'G bereikt: stop. Dit is ' : ''}een pad van <b>${eind.c.length - 1} stappen</b>`], eerder = st.slice(1, i).flatMap((t, k) => t.pad.c.at(-1) === nu ? [k + 1] : []);
      if (s.klaar === s.pad) return [['Nu', [[naam(s.pad) + hh(s.pad), 'doel']], 'eindigt in G: stop'], klaar];
      const na = [...nieuw, ...rest]; if (gretig) na.sort((a, b) => h(a.c.at(-1)) - h(b.c.at(-1)));
      return [['Nu', [[naam(s.pad) + hh(s.pad), 'nu']], `${i ? `vakje ${i}` : 'de start'}${eerder.length ? `, ook al uitgewerkt als ${eerder.join(' en ')}, via een ander pad` : ''}${nieuw.length ? '' : ', dit pad loopt dood'}`],
        ['Kan niet', [], mis.map(k => `${k.naam}: ${k.mis}`).join(', ') || 'niets'],
        s.klaar ? klaar : ['Frontier', na.map(p => [naam(p) + hh(p), nieuw.includes(p) ? 'nieuw' : '']), nieuw.some(k => k.c.at(-1) === G) ? 'G is erbij, maar nog niet aan de beurt' : '']];
    };
    return stopSpeler(kop, b.balk, 'vroeg', laat => { st = zoek(gretig, laat); b.meet(st.length, rijen); return st.length; }, i => {
      const s = st[i], soort = {}, nrs = {};
      st.slice(0, i + 1).forEach((t, k) => { const c = t.pad.c.at(-1); soort[c] = 'klaar'; if (k) (nrs[c] ??= []).push(k); });
      s.frontier.slice(1).forEach(p => { soort[p.c.at(-1)] = 'wacht'; });
      s.kand.filter(k => !k.mis).forEach(k => { soort[k.c.at(-1)] = 'nieuw'; }); soort[s.pad.c.at(-1)] = 'nu'; if (s.klaar) soort[G] = 'doel';
      b.beeld('rooster').innerHTML = rooster({ soort, nrs, route: (s.klaar || s.pad).c, metH: gretig }); b.zet(rijen(i));
    }, 1500);
  };
  function vergelijk(root) {
    const kaart = (titel, gretig, uitleg) => {
      const st = zoek(gretig), e = st.at(-1), nrs = {}, soort = { [G]: 'doel' };
      st.forEach((t, k) => { const c = t.pad.c.at(-1); if (k) (nrs[c] ??= []).push(k); });
      e.klaar.c.slice(0, -1).forEach(c => { soort[c] = 'wacht'; });
      return `<section class="vak"><h2>${titel}</h2><p>Pad van <b>${e.klaar.c.length - 1} stappen</b>, na ${st.length - 1} uitgewerkte paden naast S.</p>${rooster({ soort, nrs, route: e.klaar.c })}<p style="margin-top:10px">${uitleg}</p></section>`;
    };
    add(root, `<div class="twee">${kaart('Depth-first', false, 'DFS kijkt niet waar G ligt. Omhoog en links gaan altijd voor, dus het pad loopt helemaal rond langs de bovenrand.')}
      ${kaart('Greedy', true, 'Greedy trekt meteen naar G toe en loopt vast onder de muur. Vakjes 1 tot 4 komen twee keer aan bod, omdat ze ook via het vakje rechts van S bereikt worden. Pas daarna is de weg onderaan de beste.')}</div>`);
  }
  registerOpgave({ id: 'oz1-pad', zitting: 1, nr: '3.1', titel: 'Een pad zoeken', tabs: [{ id: 'opgave', titel: 'Opgave', bouw: opgave }, { id: 'dfs', titel: 'Depth-first', bouw: bouw(false) }, { id: 'gretig', titel: 'Greedy', bouw: bouw(true) }, { id: 'vergelijken', titel: 'Vergelijken', bouw: vergelijk }] });
})();

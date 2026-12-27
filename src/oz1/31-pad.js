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
    const balk = add(root, '<div></div>');
    const z = add(root, `<div class="zoek beeldeerst"><section class="vak">${SLEUTEL}<div data-r></div></section><section class="vak stapkaart"><div class="bericht" style="min-height:100px" aria-live="polite"></div><div class="lijsten lang"><div><h3>Frontier</h3><ol data-f></ol></div><div><h3>Kandidaten</h3><ol data-k></ol></div></div></section></div>`);
    $('.lijsten', z).style.minHeight = '242px';
    return stopSpeler(kop, balk, 'vroeg', laat => (st = zoek(gretig, laat)).length, i => {
      const s = st[i], soort = {}, nrs = {}, nu = s.pad.c.at(-1);
      st.slice(0, i + 1).forEach((t, k) => { const c = t.pad.c.at(-1); soort[c] = 'klaar'; if (k) (nrs[c] ??= []).push(k); });
      s.frontier.slice(1).forEach(p => { soort[p.c.at(-1)] = 'wacht'; });
      const nieuw = s.kand.filter(k => !k.mis);
      nieuw.forEach(k => { soort[k.c.at(-1)] = 'nieuw'; }); soort[nu] = 'nu'; if (s.klaar) soort[G] = 'doel';
      $('[data-r]', z).innerHTML = rooster({ soort, nrs, route: (s.klaar || s.pad).c, metH: gretig });
      const hh = p => gretig ? `<small>h=${h(p.c.at(-1))}</small>` : '';
      $('[data-f]', z).innerHTML = s.frontier.map((p, k) => `<li class="${k ? 'wacht' : s.klaar === p ? 'doel' : 'nu'}">${hh(p)}${naam(p)}</li>`).join('');
      $('[data-k]', z).innerHTML = s.kand.map(k => `<li class="${k.mis ? 'lus' : k === s.klaar ? 'doel' : 'nieuw'}">${k.mis ? `<s>${k.pijl} ${k.naam}</s> ${k.mis}` : `${hh(k)}${k.pijl} ${k.naam}`}</li>`).join('') || '<li class="lus">geen</li>';
      const eerder = nrs[nu]?.length > 1;
      let t = i ? `Vakje <b>${i}</b> is aan de beurt${gretig ? `: h = ${h(nu)} is de kleinste in de frontier` : ''}. ` : 'Begin in S. ';
      if (eerder) t += `Dit vakje was al uitgewerkt als ${nrs[nu].slice(0, -1).join(' en ')}, maar via een ander pad. Dat is geen lus. `;
      if (s.klaar === s.pad) t = `Het pad vooraan eindigt in G${gretig ? ', met h = 0' : ''}. <b>Late stopping</b>: het algoritme stopt pas nu, met een pad van ${s.pad.c.length - 1} stappen.`;
      else if (s.klaar) t += `De stap ${s.klaar.naam} bereikt G. <b>Early stopping</b>: klaar, met een pad van ${s.klaar.c.length - 1} stappen.`;
      else if (!nieuw.length) t += `Alle richtingen vallen weg: <b>doodlopend</b>. Ga verder met het volgende pad in de frontier.`;
      else t += `${nieuw.length === 1 ? 'Eén nieuw pad' : `${nieuw.length} nieuwe paden`}: ${nieuw.map(k => k.naam).join(', ')}.${nieuw.some(k => k.c.at(-1) === G) ? ' G is bereikt, maar <b>late stopping</b> stopt pas als dat pad vooraan staat.' : ''}`;
      $('.bericht', z).className = `bericht${s.klaar ? ' goed' : ''}`; $('.bericht', z).innerHTML = `<div>${t}</div>`;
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

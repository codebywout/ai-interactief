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

function uitleg(soort, laat, stappen, i) {
  const s = stappen[i], n = s.pad.at(-1), nieuw = s.kandidaten.filter(k => !k.lus), lus = s.kandidaten.filter(k => k.lus);
  if (laat && s.klaar) return `Het pad vooraan eindigt in toestand ${DOEL}, het doel. <b>Late stopping</b>: het algoritme stopt pas nu, niet al toen dit pad in de frontier kwam.`;
  let t = `Haal ${`<code>${padTekst(s.pad)}</code>`} vooraan uit de frontier. `;
  const rest = s.frontier.length - 1;
  if (s.klaar) return t + `Een van de kandidaten eindigt in toestand ${DOEL}, het doel. <b>Early stopping</b>: het algoritme stopt meteen${rest ? `, ook al ${rest > 1 ? `staan er nog ${rest} paden` : 'staat er nog 1 pad'} in de frontier` : ''}.`;
  if (lus.length) t += `${lus.length > 1 ? 'Toestanden' : 'Toestand'} ${lus.map(k => k.pad.at(-1)).join(' en ')} ${lus.length > 1 ? 'zitten' : 'zit'} al in het pad: ${lus.length > 1 ? 'die kandidaten vallen' : 'die kandidaat valt'} weg. `;
  if (!nieuw.length) return t + `Er blijft niets over: <b>doodlopend</b>. ${soort === 'dfs' ? 'DFS keert terug naar het volgende pad in de frontier.' : ''}`;
  return t + `${nieuw.length > 1 ? `De ${nieuw.length} nieuwe paden komen` : 'Het nieuwe pad komt'} <b>${soort === 'dfs' ? 'vooraan' : 'achteraan'}</b> in de frontier.${nieuw.some(k => k.pad.at(-1) === DOEL) ? ` Toestand ${DOEL} is het doel, maar <b>late stopping</b> stopt pas als dat pad vooraan staat.` : ''}`;
}

function bouwZoeken(soort) {
  return root => {
    const dfs = soort === 'dfs';
    let laat, stappen, plan, nu = 0, stop;
    const kop = add(root, `<section class="vak"><h2>${dfs ? 'Depth-first search' : 'Breadth-first search'}</h2><p>${dfs
      ? 'Nieuwe paden komen <b>vooraan</b> in de frontier: DFS gaat eerst de diepte in.'
      : 'Nieuwe paden komen <b>achteraan</b> in de frontier: BFS werkt de boom laag per laag af.'}</p><div data-keuze></div><p data-stopt style="margin-top:8px" aria-live="polite"></p></section>`);
    const balk = add(root, '<div></div>');
    const zk = add(root, `<div class="zoek${dfs ? '' : ' breed'}"><section class="vak"><h2>Zoekboom</h2>${SLEUTEL}<div data-boom></div></section>
      <section class="vak stapkaart"><div data-rivier></div><div class="bericht" style="min-height:100px" aria-live="polite"></div><div class="lijsten"><div><h3>Frontier</h3><ol data-front></ol></div><div><h3>Kandidaten</h3><ol data-kand></ol></div></div></section></div>`);
    const r = rivier($('[data-rivier]', zk));
    const li = (p, cls, extra = '') => `<li class="${cls}">${extra ? `<s>${padTekst(p)}</s> ${extra}` : padTekst(p)}</li>`;
    const toon = i => {
      const s = stappen[nu = i];
      $('[data-boom]', zk).innerHTML = boom(plan, stappen, i);
      $('.bericht', zk).className = `bericht${s.klaar ? ' goed' : ''}`;
      $('.bericht', zk).innerHTML = `<div>${uitleg(soort, laat, stappen, i)}</div>`;
      $('[data-front]', zk).innerHTML = s.frontier.map((p, k) => li(p, k ? 'wacht' : s.klaar === p ? 'doel' : 'nu')).join('');
      $('[data-kand]', zk).innerHTML = s.kandidaten.map(k => li(k.pad, k.lus ? 'lus' : k.pad === s.klaar ? 'doel' : 'nieuw', k.lus ? 'lus' : '')).join('') || '<li class="lus">geen</li>';
      r.zet(LINKS[(s.klaar || s.pad).at(-1)]);
    };
    const optie = v => [v, `${v === 'laat' ? 'Late' : 'Early'} stopping${dfs === (v === 'laat') ? ' (opgave)' : ''}`];
    keuze($('[data-keuze]', kop), 'Wanneer stoppen', [optie('vroeg'), optie('laat')], dfs ? 'laat' : 'vroeg', v => {
      if (laat === (v === 'laat')) return;
      laat = v === 'laat'; stappen = zoek(soort, laat); plan = boomPlan(stappen);
      $('[data-stopt]', kop).innerHTML = laat ? 'Stopt pas als het doel <b>vooraan</b> in de frontier staat.' : 'Stopt zodra het doel als <b>kandidaat</b> verschijnt.';
      // even hoog bij elke stap, zodat de pagina niet verspringt
      $('.lijsten', zk).style.minHeight = `${26 + 32 * Math.max(...stappen.map(s => Math.max(s.frontier.length, s.kandidaten.length)))}px`;
      // blijf bij dezelfde stap: zo zie je wat de andere keuze verandert
      const i = nu; stop?.(); balk.innerHTML = '';
      stop = speler(balk, stappen.length, toon); stop.naar(i);
    });
    return () => { stop(); r.stop(); };
  };
}

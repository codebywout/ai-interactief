/* Opgave 1.1 · A* met path deletion, en een consistente heuristiek */
(() => {
  const OPG = {
    punten: { S: [40, 130], A: [150, 45], B: [150, 130], C: [150, 215], E: [270, 85], D: [270, 175], F: [380, 130], G: [480, 130] },
    randen: ['SA6', 'SB5', 'SC10', 'AE6', 'BE6', 'BD7', 'CD6', 'EF4', 'DF6', 'FG3'],
    h: { S: 17, A: 10, B: 13, C: 4, D: 2, E: 4, F: 1, G: 0 },
  };
  const VB = {
    punten: { S: [130, 50], A: [50, 150], B: [230, 150], C: [310, 50], G: [410, 150] },
    randen: ['SA1', 'SB1', 'AB9', 'BC6', 'BG12', 'CG5'], h: { S: 7, A: 10, B: 9, C: 5, G: 0 },
  };
  function aSter(g) {
    const f = p => kost(g, p) + g.h[p.at(-1)], st = [];
    let frontier = ['S'];
    while (frontier.length) {
      const [pad, ...rest] = frontier;
      if (pad.at(-1) === 'G') { st.push({ frontier, pad, klaar: true, na: rest, nieuw: [], weg: [] }); break; }
      const nieuw = buren(g, pad.at(-1)).map(b => b[0]).filter(x => !pad.includes(x)).map(x => pad + x);
      const alle = [...nieuw, ...rest].sort((a, b) => f(a) - f(b));
      // path deletion: p gaat weg als een ander pad in de frontier een tussenpunt of eindpunt van p minstens even goedkoop bereikt
      const weg = [];
      for (const p of alle) {
        const beter = alle.find(q => { const i = p.indexOf(q.at(-1)); return q !== p && i > 0 && p.slice(0, i + 1) !== q && kost(g, p.slice(0, i + 1)) >= kost(g, q); });
        if (beter) weg.push({ p, q: beter });
      }
      st.push({ frontier, pad, nieuw, na: alle, weg });
      frontier = alle.filter(p => !weg.some(w => w.p === p));
    }
    return st;
  }
  const som = (g, p) => { const a = kost(g, p), h = g.h[p.at(-1)]; return `${a}+${h}=${a + h}`; };

  function bouw(root) {
    add(root, `<section class="vak"><h2>A* met path deletion</h2><p>Haal telkens het pad met de kleinste <b>f = g + h</b> uit de frontier: g is de kost tot nu toe, h de geschatte rest. Staat er een goedkoper pad naar een punt X in de frontier, verwijder dan elk pad dat X duurder bereikt. De doeltest komt pas als een pad uit de frontier gehaald wordt.</p><div data-k></div></section>`);
    const vak = add(root, '<div class="blad"></div>'), w = wissel(vak);
    keuze($('[data-k]', root), 'Graaf', [['o', 'Opgave'], ['v', 'Voorbeeld uit de les']], 'o', k => w.zet(v => {
      const g = k === 'o' ? OPG : VB, st = aSter(g), ouders = new Map([['S', null]]);
      st.forEach(s => s.nieuw.forEach(p => ouders.set(p, p.slice(0, -1))));
      const pl = plan(ouders, 62, 8, 62, (a, b) => a < b ? -1 : 1), balk = add(v, '<div></div>');
      const z = add(v, `<div class="zoek breed"><section class="vak"><h2>Zoekboom</h2><ul class="sleutel"><li><i class="nu"></i>nu aan de beurt</li><li><i class="nieuw"></i>nieuw</li><li><i class="wacht"></i>in de frontier</li><li><i></i>uitgewerkt</li><li><i class="weg"></i>verwijderd</li></ul><div data-b></div><p class="zacht" style="margin-top:8px">Onder elke letter: g + h = f.</p></section>
        <section class="vak stapkaart"><div data-g></div><div class="bericht" style="min-height:122px" aria-live="polite"></div><div class="lijsten"><div><h3>Frontier</h3><ol data-f></ol></div><div><h3>Frontier na de stap</h3><ol data-n></ol></div></div></section></div>`);
      $('.lijsten', z).style.minHeight = `${26 + 32 * Math.max(...st.map(s => s.na.length))}px`;
      return speler(balk, st.length, i => {
        const s = st[i], kn = new Map([['S', { cls: 'klaar' }]]);
        st.slice(0, i).forEach(t => { kn.get(t.pad).cls = 'klaar'; t.nieuw.forEach(p => kn.set(p, { cls: 'wacht' })); t.weg.forEach(x => { kn.get(x.p).cls = 'weg'; }); });
        s.nieuw.forEach(p => kn.set(p, { cls: 'nieuw' })); s.weg.forEach(x => { kn.get(x.p).cls = 'weg'; });
        kn.get(s.pad).cls = s.klaar ? 'doel' : 'nu';
        for (const [p, n] of kn) { n.tekst = [p.at(-1), som(g, p)]; n.lijn = s.pad.startsWith(p) ? 'pad' : ''; }
        toonBoom($('[data-b]', z), boomSvg(pl, kn));
        $('[data-g]', z).innerHTML = graafSvg(g, { rand: opPad(s.pad), punt: x => x === s.pad.at(-1) ? (s.klaar ? 'doel' : 'nu') : s.pad.includes(x) ? 'op' : '' });
        const li = (p, cls) => `<li class="${cls}"><small>${som(g, p).split('=')[1]}</small>${cls === 'lus' ? `<s>${p}</s>` : p}</li>`;
        $('[data-f]', z).innerHTML = s.frontier.map((p, j) => li(p, j ? 'wacht' : s.klaar ? 'doel' : 'nu')).join('');
        $('[data-n]', z).innerHTML = s.na.map(p => li(p, s.weg.some(x => x.p === p) ? 'lus' : s.nieuw.includes(p) ? 'nieuw' : 'wacht')).join('');
        let t = `<code>${s.pad}</code> heeft de kleinste f. `;
        if (s.klaar) t += `Het eindigt in het doel: <b>klaar</b>, met kost ${kost(g, s.pad)}.`;
        else {
          t += `${s.nieuw.length > 1 ? 'Nieuwe paden' : 'Nieuw pad'}: ${lijst(s.nieuw.map(p => `<code>${p}</code>`))}. `;
          t += s.weg.map(({ p, q }) => { const x = q.at(-1), d = p.slice(0, p.indexOf(x) + 1); return `<b>${p} valt weg</b>: het bereikt ${x} met g = ${kost(g, d)}, en <code>${q}</code> doet dat met ${kost(g, q)}.`; }).join(' ');
        }
        $('.bericht', z).className = `bericht${s.klaar ? ' goed' : ''}`; $('.bericht', z).innerHTML = `<div>${t}</div>`;
      });
    }));
    return w.stop;
  }

  /* Consistentie herstellen: ga de punten af; is h(N) > c(N,P) + h(P), verhoog dan h(P) tot h(N) − c(N,P). */
  const VOLG = [...'FEDBACS'];
  function herstel() {
    const h = { ...OPG.h }, st = [];
    for (let ronde = 1; ; ronde++) {
      let gewijzigd = false; const r = [];
      for (const n of VOLG) {
        const voor = { ...h }, test = buren(OPG, n).map(([p, c]) => ({ p, c, ok: h[n] <= c + h[p], som: c + h[p], hp: h[p] }));
        test.filter(t => !t.ok).forEach(t => { h[t.p] = h[n] - t.c; t.nieuw = h[t.p]; gewijzigd = true; });
        r.push({ ronde, n, voor, na: { ...h }, test });
      }
      if (!gewijzigd) { st.push({ eind: true, ronde, na: { ...h }, voor: { ...h }, test: [] }); return st; }
      st.push(...r);
    }
  }
  function consistent(root) {
    const st = herstel();
    add(root, `<section class="vak"><h2>Is de heuristiek consistent? Nee</h2><p>Consistent betekent: voor elke rand van N naar P geldt <b>h(N) ≤ c(N,P) + h(P)</b>. Dan daalt f nooit langs een pad. Hier gaat het mis bij S en C: h(S) = 17, maar c(S,C) + h(C) = 10 + 4 = 14.</p>
      <p>Je kan elke h vervangen door de echte afstand tot G. Met minder wijzigingen kan het ook: ga alle punten af en <b>verhoog h(P)</b> waar het misgaat, tot een hele ronde niets meer wijzigt.</p></section>`);
    const balk = add(root, '<div></div>');
    const z = add(root, `<div class="twee"><section class="vak"><div data-g></div><p class="zacht" style="margin-top:8px">De getallen bij de punten zijn h, die op de lijnen de kosten.</p></section><section class="vak stapkaart"><div class="bericht" aria-live="polite"></div><div class="schuif" style="min-height:160px" data-t></div><div class="schuif"><table class="smal"><tr><th scope="row">punt</th>${Object.keys(OPG.h).sort().map(x => `<th scope="col">${x}</th>`).join('')}</tr><tr><th scope="row">h opgave</th>${Object.keys(OPG.h).sort().map(x => `<td>${OPG.h[x]}</td>`).join('')}</tr><tr data-r></tr></table></div></section></div>`);
    return speler(balk, st.length, i => {
      const s = st[i], fout = s.test.filter(t => !t.ok);
      $('[data-g]', z).innerHTML = graafSvg(OPG, { h: s.na, punt: x => x === s.n ? 'nu' : fout.some(t => t.p === x) ? 'fout' : '', rand: r => { const t = s.test.find(q => r === s.n + q.p || r === q.p + s.n); return t ? (t.ok ? 'ok' : 'fout') : ''; } });
      $('.bericht', z).className = `bericht${s.eind ? ' goed' : fout.length ? ' laat' : ''}`;
      $('.bericht', z).innerHTML = `<div>${s.eind ? `Ronde ${s.ronde} wijzigt niets meer: de heuristiek is <b>consistent</b>. A, C, D, E en F zijn aangepast. Er zijn ook andere goede antwoorden.` : `Ronde ${s.ronde}, punt <b>${s.n}</b> met h = ${s.voor[s.n]}. ${fout.length ? `Verhoog ${lijst(fout.map(t => `h(${t.p}) van ${t.hp} naar ${t.nieuw}`))}.` : 'Alles in orde.'}`}</div>`;
      $('[data-t]', z).innerHTML = s.eind ? '<p>Verhogen tot h(N) − c(N,P) is veilig: de echte afstand van P is nooit kleiner dan dat. De heuristiek blijft dus toelaatbaar. In de praktijk zou je dit niet zo doen, het is een oefening op de definitie.</p>'
        : `<table>${s.test.map(t => `<tr><td><code>${s.voor[s.n]} ≤ c(${s.n},${t.p}) + h(${t.p}) = ${t.c} + ${t.hp} = ${t.som}</code></td><td class="${t.ok ? 'ja' : 'nee'}">${t.ok ? 'ok' : 'niet ok'}</td></tr>`).join('')}</table>`;
      $('[data-r]', z).innerHTML = `<th scope="row">h nu</th>${Object.keys(OPG.h).sort().map(x => `<td${s.na[x] !== OPG.h[x] ? ' class="ja"' : ''}>${s.na[x]}</td>`).join('')}`;
    });
  }
  registerOpgave({ id: 'oz2-a-ster', zitting: 2, nr: '1.1', titel: 'A*', tabs: [{ id: 'zoeken', titel: 'A* stap voor stap', bouw }, { id: 'consistent', titel: 'Consistente heuristiek', bouw: consistent }] });
})();

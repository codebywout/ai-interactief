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
    add(root, `<section class="vak"><h2>A* met path deletion</h2><p>Haal telkens het pad met de kleinste <b>f = g + h</b> uit de frontier: g is de kost tot nu toe, h de geschatte rest. In de boom staat g + h = f. Staat er een goedkoper pad naar een punt X in de frontier, verwijder dan elk pad dat X duurder bereikt. De goal test komt pas als een pad uit de frontier gehaald wordt.</p><div data-k></div></section>`);
    const vak = add(root, '<div class="blad"></div>'), w = wissel(vak);
    keuze($('[data-k]', root), 'Graaf', [['o', 'Opgave'], ['v', 'Voorbeeld uit de les']], 'o', k => w.zet(v => {
      const g = k === 'o' ? OPG : VB, st = aSter(g), ouders = new Map([['S', null]]);
      st.forEach(s => s.nieuw.forEach(p => ouders.set(p, p.slice(0, -1))));
      const pl = plan(ouders, 62, 8, 62, (a, b) => a < b ? -1 : 1), b = zoekblad(v, { graaf: 'Graaf', boom: 'Search tree' });
      const f = p => som(g, p).split('=')[1], blok = (p, cls) => [`${p} ${f(p)}`, cls];
      const rijen = i => {
        const s = st[i]; if (s.klaar) return [['Nu', [blok(s.pad, 'doel')]], ['Klaar', [], `kost <b>${kost(g, s.pad)}</b>`]];
        return [['Nu', [blok(s.pad, 'nu')], s.nieuw.length ? '' : 'geen nieuwe paden'],
          ...s.weg.map(({ p, q }) => { const x = q.at(-1), d = p.slice(0, p.indexOf(x) + 1); return ['Weg', [blok(p, 'weg')], `bereikt ${x} met g = ${kost(g, d)}, en ${q} met ${kost(g, q)}`]; }),
          ['Frontier', s.na.filter(p => !s.weg.some(x => x.p === p)).map(p => blok(p, s.nieuw.includes(p) ? 'nieuw' : ''))]];
      };
      return speler(b.balk, st.length, i => {
        const s = st[i], kn = new Map([['S', { cls: 'klaar' }]]);
        st.slice(0, i).forEach(t => { kn.get(t.pad).cls = 'klaar'; t.nieuw.forEach(p => kn.set(p, { cls: 'wacht' })); t.weg.forEach(x => { kn.get(x.p).cls = 'weg'; }); });
        s.nieuw.forEach(p => kn.set(p, { cls: 'nieuw' })); s.weg.forEach(x => { kn.get(x.p).cls = 'weg'; });
        kn.get(s.pad).cls = s.klaar ? 'doel' : 'nu';
        for (const [p, n] of kn) { n.tekst = [p.at(-1), som(g, p)]; n.lijn = s.pad.startsWith(p) ? 'pad' : ''; }
        toonBoom(b.beeld('boom'), boomSvg(pl, kn));
        b.beeld('graaf').innerHTML = graafSvg(g, { rand: opPad(s.pad), ...zoekStand({ nu: s.pad, klaar: s.klaar, wacht: s.klaar ? [] : s.na.filter(p => !s.weg.some(x => x.p === p)), nieuw: s.nieuw, v: p => +f(p), naam: 'f', h: g.h, is: '=' }) }); naamblokjes(b.beeld('graaf'));
        b.zet(rijen(i));
      });
    }));
    return w.stop;
  }

  /* Consistentie herstellen: ga de punten af; is h(N) > c(N,P) + h(P), verhoog dan h(P) tot h(N) − c(N,P).
     Een punt waar het misgaat krijgt twee stappen: eerst controleren met de oude h, dan verhogen. Zo tonen graaf, formules en tabel altijd dezelfde h. */
  const VOLG = [...'FEDBACS'];
  function herstel() {
    const h = { ...OPG.h }, st = [];
    for (let ronde = 1; ; ronde++) {
      let gewijzigd = false; const r = [];
      for (const n of VOLG) {
        const voor = { ...h }, test = buren(OPG, n).map(([p, c]) => ({ p, c, ok: h[n] <= c + h[p], hp: h[p] }));
        test.filter(t => !t.ok).forEach(t => { h[t.p] = h[n] - t.c; t.nieuw = h[t.p]; gewijzigd = true; });
        const stap = { ronde, n, test, fout: test.filter(t => !t.ok) };
        r.push({ ...stap, h: voor }); if (stap.fout.length) r.push({ ...stap, h: { ...h }, hoger: true });
      }
      if (!gewijzigd) { st.push({ eind: true, ronde, h: { ...h }, test: [], fout: [] }); return st; }
      st.push(...r);
    }
  }
  function consistent(root) {
    const st = herstel();
    add(root, `<section class="vak"><h2>Is de heuristic consistent? Nee</h2><p>Consistent betekent: voor elke rand van N naar P geldt <b>h(N) ≤ c(N,P) + h(P)</b>. Dan daalt f nooit langs een pad. Hier gaat het mis bij S en C: h(S) = 17, maar c(S,C) + h(C) = 10 + 4 = 14.</p>
      <p>Je kan elke h vervangen door de echte afstand tot G. Met minder wijzigingen kan het ook: ga alle punten af en <b>verhoog h(P)</b> waar het misgaat, tot een hele ronde niets meer wijzigt.</p></section>`);
    const balk = add(root, '<div></div>');
    const z = add(root, `<div class="twee"><section class="vak"><div data-g></div><p class="zacht" style="margin-top:8px">De getallen bij de punten zijn h, die op de lijnen de kosten.</p></section><section class="vak stapkaart"><div class="bericht" aria-live="polite"></div><div class="schuif" style="min-height:160px" data-t></div><div class="schuif"><table class="smal"><tr><th scope="row">punt</th>${Object.keys(OPG.h).sort().map(x => `<th scope="col">${x}</th>`).join('')}</tr><tr><th scope="row">h opgave</th>${Object.keys(OPG.h).sort().map(x => `<td>${OPG.h[x]}</td>`).join('')}</tr><tr data-r></tr></table></div></section></div>`);
    return speler(balk, st.length, i => {
      const s = st[i], { h, fout, hoger } = s, mis = x => fout.find(t => t.p === x), vast = Object.fromEntries(Object.keys(h).map(x => [x, hoger && mis(x) ? `${mis(x).hp} → ${h[x]}` : h[x]]));
      $('[data-g]', z).innerHTML = graafSvg(OPG, { h: vast, punt: x => x === s.n ? 'nu' : mis(x) ? (hoger ? 'ok' : 'fout') : '', rand: r => { const t = s.test.find(q => r === s.n + q.p || r === q.p + s.n); return t ? (t.ok || hoger ? 'ok' : 'fout') : ''; } });
      $('.bericht', z).className = `bericht${s.eind || hoger ? ' goed' : fout.length ? ' laat' : ''}`;
      $('.bericht', z).innerHTML = `<div>${s.eind ? `Ronde ${s.ronde} wijzigt niets meer: de heuristic is <b>consistent</b>. A, C, D, E en F zijn aangepast. Er zijn ook andere goede antwoorden.`
        : hoger ? `<b>Verhoog</b> tot het klopt: ${lijst(fout.map(t => `h(${t.p}) = ${h[s.n]} − ${t.c} = <b>${t.nieuw}</b>`))}.`
          : `Ronde ${s.ronde}, <b>controleer</b> punt <b>${s.n}</b> met h = ${h[s.n]}. ${fout.length ? `Te laag: ${lijst(fout.map(t => `h(${t.p}) = ${t.hp}`))}.` : 'Alles in orde.'}`}</div>`;
      $('[data-t]', z).innerHTML = s.eind ? '<p>Verhogen tot h(N) − c(N,P) is veilig: de echte afstand van P is nooit kleiner dan dat. De heuristic blijft dus admissible.</p>'
        : `<table>${s.test.map(t => { const ok = h[s.n] <= t.c + h[t.p]; return `<tr><td><code>${h[s.n]} ≤ c(${s.n},${t.p}) + h(${t.p}) = ${t.c} + ${h[t.p]} = ${t.c + h[t.p]}</code></td><td class="${ok ? 'ja' : 'nee'}">${ok ? 'ok' : 'niet ok'}</td></tr>`; }).join('')}</table>`;
      $('[data-r]', z).innerHTML = `<th scope="row">h nu</th>${Object.keys(OPG.h).sort().map(x => `<td class="${hoger && mis(x) ? 'ok' : h[x] !== OPG.h[x] ? 'ja' : ''}">${h[x]}</td>`).join('')}`;
    });
  }
  registerOpgave({ id: 'oz2-a-ster', zitting: 2, nr: '1.1', titel: 'A*', tabs: [{ id: 'zoeken', titel: 'A* stap voor stap', bouw }, { id: 'consistent', titel: 'Consistente heuristic', bouw: consistent }] });
})();

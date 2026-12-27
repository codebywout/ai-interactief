/* Opgave 2.2 en 2.3 · Vier leraren in vijf lokalen */
(() => {
  const CSP = {
    vars: [...'ABCD'], dom: [1, 2, 3, 4, 5],
    unair: { A: [a => a !== 1, 'A ≠ 1'], B: [b => b !== 2, 'B ≠ 2'], C: [c => c !== 5, 'C ≠ 5'], D: [d => d >= 3, 'D ≥ 3'] },
    binair: [['A', 'B', (a, b) => a !== b, 'A ≠ B'], ['A', 'C', (a, c) => a !== c, 'A ≠ C'], ['A', 'D', (a, d) => a !== d, 'A ≠ D'], ['B', 'C', (b, c) => Math.abs(b - c) > 1, '|C−B| > 1'], ['B', 'D', (b, d) => d < b, 'D < B'], ['C', 'D', (c, d) => c !== d, 'C ≠ D']],
  };
  const toeVan = pad => Object.fromEntries(pad.map((w, i) => [CSP.vars[i], w]));
  const toeTekst = t => CSP.vars.filter(v => v in t).map(v => `${v}=${t[v]}`).join(', ');
  /* Depth-first met forward checking, vaste volgorde A, B, C, D; zoekt alle oplossingen. */
  function zoek() {
    const st = [];
    const ga = (pad, doms) => {
      const x = CSP.vars[pad.length];
      for (const w of doms[x]) {
        const p = [...pad, w], r = filter(CSP, doms, toeVan(p), x), s = { pad: p, x, w, doms: r.na, weg: r.weg, leeg: r.leeg, klaar: p.length === 4 };
        st.push(s); if (!s.klaar && !r.leeg.length) ga(p, r.na);
      }
    };
    ga([], begin(CSP)); return st;
  }
  const OPL = zoek().filter(s => s.klaar).map(s => s.pad);

  function opgave(root) {
    add(root, `<section class="vak"><h2>Opgave</h2><p>De leraren A, B, C en D geven tegelijk les, elk in een ander lokaal. Er zijn vijf lokalen, 1 tot 5.</p><ul>
      <li>A wil niet in lokaal 1 en B niet in lokaal 2.</li><li>D wil een lokaal met nummer 3 of hoger, maar lager dan dat van B.</li><li>C wil niet naast B zitten en niet in lokaal 5.</li></ul>
      <p>Schrijf dit als voorwaarden over A, B, C en D. Los het op met <a href="#oz2-leraren/fc">forward checking</a>, en daarna met een <a href="#oz2-leraren/volgorde">slimme volgorde</a> van variabelen en waarden.</p></section>`);
    const t = add(root, '<div class="twee"></div>');
    cspSpel(t, CSP, 'Kies voor elke leraar een lokaal.', () => `Dit is één van de ${OPL.length} oplossingen.`);
    add(t, `<section class="vak"><h2>Als voorwaarden</h2><div class="schuif"><table>
      <tr><th scope="row">Domein</th><td>{1,2,3,4,5} voor elke variabele</td></tr>
      <tr><th scope="row">Over één variabele</th><td>${Object.values(CSP.unair).map(u => `<code>${u[1]}</code>`).join(', ')}</td></tr>
      <tr><th scope="row">Verschillend</th><td><code>A ≠ B</code>, <code>A ≠ C</code>, <code>A ≠ D</code>, <code>C ≠ D</code></td></tr>
      <tr><th scope="row">D lager dan B</th><td><code>D &lt; B</code>, dus ook B ≠ D</td></tr>
      <tr><th scope="row">C niet naast B</th><td><code>|C−B| &gt; 1</code>, dus ook B ≠ C</td></tr></table></div>
      <p style="margin-top:8px">De voorwaarden over één variabele verwerk je vooraf in de domeinen:</p><p>${Object.entries(begin(CSP)).map(([v, d]) => `<code>${v} ∈ ${set(d)}</code>`).join('<br>')}</p></section>`);
  }
  function fc(root) {
    const st = zoek(), id = p => p.join(''), ouders = new Map([['', null]]), eerste = st.findIndex(s => s.klaar);
    st.forEach(s => ouders.set(id(s.pad), id(s.pad.slice(0, -1))));
    const pl = plan(ouders, 42, 6, 50);
    add(root, `<section class="vak"><h2>Forward checking</h2><p>Wijs toe in de volgorde A, B, C, D en probeer de kleinste waarde eerst. Schrap na elke toewijzing wat niet meer kan bij de vrije variabelen. Wordt een domein leeg, keer dan meteen terug.</p></section>`);
    const balk = add(root, '<div></div>');
    const z = add(root, `<section class="vak"><ul class="sleutel"><li><i class="nu"></i>nu toegewezen</li><li><i class="wacht"></i>huidige toewijzing</li><li><i></i>uitgewerkt</li><li><i class="weg"></i>leeg domein</li><li><i class="doel"></i>oplossing</li></ul><div data-b></div></section>`);
    const y = add(root, `<div class="twee"><section class="vak"><div data-n></div></section><section class="vak stapkaart"><div class="bericht" style="min-height:100px" aria-live="polite"></div><div><h3 style="margin:0 0 6px;font-size:var(--t-klein)" class="zacht" data-t></h3><div class="bogen" data-o></div></div></section></div>`);
    return speler(balk, st.length, i => {
      const s = st[i], kn = new Map([['', { cls: 'klaar', tekst: ['·'] }]]);
      st.slice(0, i + 1).forEach(t => { const op = id(s.pad).startsWith(id(t.pad)); kn.set(id(t.pad), { cls: t.klaar ? 'doel' : t === s && !t.leeg.length ? 'nu' : t === s ? 'nu mis' : t.leeg.length ? 'afgekeurd' : op ? 'wacht' : 'klaar', tekst: [`${t.x}=${t.w}`], lijn: op ? 'pad' : '' }); });
      toonBoom($('[data-b]', z), boomSvg(pl, kn, { hk: 26, min: 760, aria: `Zoekboom na ${i + 1} toewijzingen` }));
      $('[data-n]', y).innerHTML = netwerk(CSP, s.doms, { toe: toeVan(s.pad), weg: s.weg, punt: v => s.leeg.includes(v) ? 'fout' : v === s.x ? 'nu' : '', rand: r => Object.keys(s.weg).some(v => r.includes(v) && r.includes(s.x)) ? 'dik' : '' });
      const gev = st.slice(0, i + 1).filter(t => t.klaar);
      $('.bericht', y).className = `bericht${s.klaar ? ' goed' : s.leeg.length ? ' laat' : ''}`;
      $('.bericht', y).innerHTML = `<div>Wijs <b>${s.x} = ${s.w}</b> toe. ${s.klaar ? `<b>Oplossing gevonden.</b>${i === eerste ? ' Heb je er maar één nodig, dan stop je hier. We zoeken verder naar alle oplossingen.' : ''}` : `${Object.keys(s.weg).length ? `Schrap ${wegTekst(s.weg)}.` : 'Er valt niets te schrappen.'}${s.leeg.length ? ` Het domein van ${lijst(s.leeg)} is leeg: <b>terugkeren</b>.` : ''}`}</div><div class="zacht">Toewijzing: <code>{${toeTekst(toeVan(s.pad))}}</code></div>`;
      $('[data-t]', y).textContent = `Gevonden oplossingen (A, B, C, D): ${gev.length} van ${OPL.length}`;
      $('[data-o]', y).innerHTML = gev.map(t => `<span class="${t === s ? 'nieuw' : 'klaar'}">${t.pad.join(',')}</span>`).join('') || '<span class="klaar">nog geen</span>';
    }, 1800);
  }

  /* MRV met graad als tweede criterium, daarna least constraining value. Bij een volledig gelijke stand kiezen we zoals de modeloplossing. */
  const GELIJK = { B: 5 };
  function slim() {
    let doms = begin(CSP), toe = {}; const st = [];
    while (Object.keys(toe).length < 4) {
      const vrij = CSP.vars.filter(v => !(v in toe)), graad = v => CSP.binair.filter(b => b.includes(v) && vrij.includes(b[0]) && vrij.includes(b[1])).length;
      const rang = [...vrij].sort((a, b) => doms[a].length - doms[b].length || graad(b) - graad(a)), x = rang[0];
      st.push({ soort: 'var', x, doms, toe, vrij: vrij.map(v => ({ v, n: doms[v].length, g: graad(v) })) });
      const w = doms[x].map(v => { const r = filter(CSP, doms, { ...toe, [x]: v }, x); return { v, weg: r.weg, n: Object.values(r.weg).reduce((s, l) => s + l.length, 0) }; });
      const min = Math.min(...w.map(q => q.n)), best = w.filter(q => q.n === min), kies = best.find(q => q.v === GELIJK[x]) || best[0];
      toe = { ...toe, [x]: kies.v }; const r = filter(CSP, doms, toe, x); doms = r.na;
      st.push({ soort: 'waarde', x, w, kies, gelijk: best.length > 1, doms, weg: r.weg, toe });
    }
    return st;
  }
  function volgorde(root) {
    const st = slim();
    add(root, `<section class="vak"><h2>Slimme volgorde</h2><ul><li><b>Minimum remaining values</b>: kies de variabele met het kleinste domein.</li><li><b>Degree heuristic</b> bij gelijke stand: kies de variabele met de meeste voorwaarden met andere vrije variabelen.</li><li><b>Least constraining value</b>: kies de waarde die bij de anderen het minst schrapt.</li></ul></section>`);
    const balk = add(root, '<div></div>');
    const z = add(root, `<div class="twee"><section class="vak"><div data-n></div></section><section class="vak stapkaart"><div class="bericht" style="min-height:100px" aria-live="polite"></div><div class="schuif" data-t></div></section></div>`);
    return speler(balk, st.length, i => {
      const s = st[i], klaar = i === st.length - 1;
      $('[data-n]', z).innerHTML = netwerk(CSP, s.doms, { toe: s.toe, weg: s.weg, punt: v => v === s.x ? 'nu' : '', rand: r => s.weg && Object.keys(s.weg).some(v => r.includes(v) && r.includes(s.x)) ? 'dik' : '' });
      let t, tab;
      if (s.soort === 'var') {
        const m = s.vrij.find(q => q.v === s.x), zelfde = s.vrij.filter(q => q.n === m.n), nogGelijk = zelfde.filter(q => q.g === m.g).length > 1;
        t = `<b>Welke variabele?</b> ${s.vrij.length === 1 ? `Alleen ${s.x} is nog vrij.` : zelfde.length === 1 ? `${s.x} heeft het kleinste domein (${m.n} waarden).` : `${lijst(zelfde.map(q => q.v))} hebben allebei ${m.n} waarden${nogGelijk ? ` en evenveel voorwaarden. De keuze is vrij: neem ${s.x}.` : `, maar ${s.x} heeft meer voorwaarden.`}`}`;
        tab = `<table class="smal"><tr><th scope="col">Variabele</th><th scope="col">Domein</th><th scope="col">Aantal</th><th scope="col">Graad</th></tr>${s.vrij.map(q => `<tr class="${q.v === s.x ? 'hier' : ''}"><td>${q.v}</td><td><code>${set(s.doms[q.v])}</code></td><td>${q.n}</td><td>${q.g}</td></tr>`).join('')}</table>`;
      } else {
        t = `<b>Welke waarde voor ${s.x}?</b> ${s.x} = ${s.kies.v} schrapt ${s.kies.n === 0 ? 'niets' : `${s.kies.n} ${s.kies.n === 1 ? 'waarde' : 'waarden'}`}${s.gelijk ? '. Er is een gelijke stand; we kiezen zoals de modeloplossing.' : ', het minst van allemaal.'}${klaar ? ` <b>Opgelost zonder één keer terug te keren: ${toeTekst(s.toe)}.</b>` : ''}`;
        tab = `<table class="smal"><tr><th scope="col">Keuze</th><th scope="col">Schrapt</th><th scope="col">Aantal</th></tr>${s.w.map(q => `<tr class="${q === s.kies ? 'hier' : ''}"><td>${s.x}=${q.v}</td><td>${Object.entries(q.weg).map(([v, l]) => `<code>${v}: ${set(l)}</code>`).join(', ') || 'niets'}</td><td>${q.n}</td></tr>`).join('')}</table>`;
      }
      $('.bericht', z).className = `bericht${klaar ? ' goed' : ''}`; $('.bericht', z).innerHTML = `<div>${t}</div>`; $('[data-t]', z).innerHTML = tab;
    }, 3200);
  }
  registerOpgave({ id: 'oz2-leraren', zitting: 2, nr: '2.2', titel: 'Vier leraren', tabs: [{ id: 'opgave', titel: 'Opgave', bouw: opgave }, { id: 'fc', titel: 'Forward checking', bouw: fc }, { id: 'volgorde', titel: 'Slimme volgorde', bouw: volgorde }] });
})();

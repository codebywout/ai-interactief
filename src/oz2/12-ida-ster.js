/* Opgave 1.2 · IDA* en de variant voor reële kosten */
(() => {
  const OPG = {
    punten: { C: [50, 50], S: [170, 50], A: [290, 50], G: [50, 160], B: [170, 160], D: [290, 160] },
    randen: ['CS9', 'SA10', 'CG5', 'SB8', 'AD1', 'GB5', 'BD4'], h: { S: 0, A: 0, B: 4, C: 3, D: 0, G: 0 },
  };
  /* B-D is 1,20 en niet 1,22 zoals op de dia: enkel dan kloppen de grenzen 1,47 en 2,22 die er staan. */
  const REEEL = {
    punten: { A: [40, 90], B: [130, 160], C: [190, 45], D: [310, 160], E: [380, 45], G: [490, 105] },
    randen: ['AC0.53', 'AB0.27', 'CE1.34', 'CD1.02', 'BD1.2', 'DE0.75', 'DG1.66', 'EG0.67'],
  };
  const rond = v => Math.round(v * 1e6) / 1e6;
  /* Geeft per iteratie { grens, stappen, nieuw, klaar }. Elke stap werkt één pad uit (depth-first, late doeltest). */
  function ida(g, start, delta = 0) {
    const f = p => rond(kost(g, p) + (g.h ? g.h[p.at(-1)] : 0)), its = [];
    let grens = f(start);
    for (;;) {
      const it = { grens, stappen: [], nieuw: Infinity }; its.push(it);
      let stapel = [start];
      while (stapel.length) {
        const [p, ...rest] = stapel;
        if (p.at(-1) === 'G') { it.klaar = p; it.stappen.push({ p, kids: [], nieuw: it.nieuw }); return its; }
        const kids = buren(g, p.at(-1)).map(b => b[0]).filter(x => !p.includes(x)).map(x => ({ p: p + x, f: f(p + x), ok: f(p + x) <= grens }));
        kids.filter(k => !k.ok).forEach(k => { it.nieuw = Math.min(it.nieuw, k.f); });
        stapel = [...kids.filter(k => k.ok).map(k => k.p), ...rest];
        it.stappen.push({ p, kids, nieuw: it.nieuw, laatste: !stapel.length });
      }
      if (it.nieuw === Infinity) return its;
      grens = rond(Math.max(grens + delta, it.nieuw));
    }
  }
  const oneindig = v => v === Infinity ? '∞' : twee(v);

  function bouw(root) {
    const its = ida(OPG, 'S'), st = its.flatMap((it, n) => it.stappen.map((s, k) => ({ ...s, it, n, k }))), ouders = new Map([['S', null]]);
    st.forEach(s => s.kids.forEach(k => ouders.set(k.p, s.p)));
    const pl = plan(ouders, 66, 14, 66, (a, b) => a < b ? -1 : 1);
    add(root, `<section class="vak"><h2>IDA* stap voor stap</h2><p>Zoek depth-first, maar enkel langs paden met <b>f ≤ grens</b>. Onthoud de kleinste f die je afwijst: dat is <b>f-nieuw</b>, de grens van de volgende ronde. Daarna begin je helemaal opnieuw vanaf S.</p></section>`);
    const balk = add(root, '<div></div>');
    const z = add(root, `<div class="zoek"><section class="vak"><h2 data-h></h2><ul class="sleutel"><li><i class="nu"></i>nu aan de beurt</li><li><i class="wacht"></i>f ≤ grens</li><li><i class="streep"></i>afgewezen</li><li><i></i>uitgewerkt</li></ul><div data-b></div></section>
      <section class="vak stapkaart"><div data-g></div><div class="bericht" style="min-height:100px" aria-live="polite"></div><div class="schuif"><table class="smal"><tr><th scope="col">Ronde</th><th scope="col">Grens</th><th scope="col">f-nieuw</th></tr>${its.map((_, n) => `<tr data-n="${n}"></tr>`).join('')}</table></div></section></div>`);
    return speler(balk, st.length, i => {
      const s = st[i], kn = new Map([['S', { cls: 'klaar' }]]), klaar = s.it.klaar === s.p;
      s.it.stappen.slice(0, s.k + 1).forEach(t => { kn.get(t.p).cls = 'klaar'; t.kids.forEach(k => kn.set(k.p, { cls: k.ok ? 'wacht' : 'streep', lijn: k.ok ? '' : 'stippel' })); });
      kn.get(s.p).cls = klaar ? 'doel' : 'nu';
      for (const [p, n] of kn) { const a = kost(OPG, p), h = OPG.h[p.at(-1)]; n.tekst = [p.at(-1), `${a}+${h}=${a + h}`]; if (s.p.startsWith(p)) n.lijn = 'pad'; }
      $('[data-h]', z).textContent = `Ronde ${s.n + 1}: grens = ${s.it.grens}`;
      toonBoom($('[data-b]', z), boomSvg(pl, kn, { schaal: 1.25 }));
      $('[data-g]', z).innerHTML = graafSvg(OPG, { rand: opPad(s.p), punt: x => x === s.p.at(-1) ? (klaar ? 'doel' : 'nu') : s.p.includes(x) ? 'op' : '' });
      its.forEach((it, n) => { const r = $(`[data-n="${n}"]`, z); r.className = n === s.n ? 'hier' : ''; r.innerHTML = n > s.n ? `<td>${n + 1}</td><td></td><td></td>` : `<td>${n + 1}</td><td>${it.grens}</td><td>${n < s.n ? it.nieuw : oneindig(s.nieuw)}</td>`; });
      const ja = s.kids.filter(k => k.ok), nee = s.kids.filter(k => !k.ok);
      let t = s.k ? `Werk <code>${s.p}</code> uit. ` : `Begin ronde ${s.n + 1} vanaf S met grens ${s.it.grens}. `;
      if (klaar) t = `<code>${s.p}</code> is aan de beurt en eindigt in G: <b>klaar</b>, met kost ${kost(OPG, s.p)}.`;
      else {
        if (!s.kids.length) t += 'Er zijn geen kinderen zonder lus. ';
        if (ja.length) t += `Binnen de grens: ${lijst(ja.map(k => `${k.p.at(-1)} (${k.f})`))}. `;
        if (nee.length) t += `Afgewezen: ${lijst(nee.map(k => `${k.p.at(-1)} (${k.f})`))}. `;
        if (s.laatste) t += `De ronde is klaar. De volgende grens is <b>${s.it.nieuw}</b>.`;
      }
      $('.bericht', z).className = `bericht${klaar ? ' goed' : ''}`; $('.bericht', z).innerHTML = `<div>${t}</div>`;
    }, 2200);
  }

  function reeel(root) {
    add(root, `<section class="vak"><h2>Wat als alle kosten verschillende reële getallen zijn?</h2><p><b>Probleem.</b> Bijna elk pad heeft dan een andere f. In het slechtste geval laat elke nieuwe grens maar één extra pad toe, en begin je telkens opnieuw.</p>
      <p><b>Oplossing.</b> Verhoog de grens telkens met minstens een vaste kost δ:</p><p><code style="white-space:normal">f-nieuw = max(grens + δ, kleinste afgewezen f)</code></p>
      <p><b>Gevolg.</b> Het gevonden pad is niet meer gegarandeerd optimaal, maar kost hoogstens δ meer dan het optimale.</p></section>`);
    const t = add(root, `<div class="twee"><section class="vak"><h2>Probeer δ</h2><div class="regelaars"><label for="delta">δ</label><input type="range" id="delta" min="0" max="10" value="0"><output for="delta"></output></div><div data-g style="margin:8px 0"></div><p class="zacht">Van A naar G, met h = 0 voor elk punt.</p><div class="bericht" role="status"></div></section><section class="vak"><h2>De rondes</h2><div class="schuif" data-t></div></section></div>`);
    const best = ida(REEEL, 'A').at(-1).klaar, opt = kost(REEEL, best);
    const teken = () => {
      const d = +$('#delta', t).value / 10, its = ida(REEEL, 'A', d), pad = its.at(-1).klaar, k = kost(REEEL, pad), tot = its.reduce((s, it) => s + it.stappen.length, 0), duurder = k - opt > 1e-9;
      $('output', t).textContent = twee(d);
      $('[data-g]', t).innerHTML = graafSvg(REEEL, { rand: opPad(pad), punt: x => x === 'G' ? 'doel' : pad.includes(x) ? 'op' : '' });
      $('.bericht', t).className = `bericht${duurder ? ' laat' : ' goed'}`;
      $('.bericht', t).innerHTML = `<div>${its.length} rondes en ${tot} uitgewerkte paden. Gevonden: <code>${pad}</code> met kost ${twee(k)}${duurder ? `. Dat is ${twee(k - opt)} meer dan het optimale <code>${best}</code> (${twee(opt)}), en niet meer dan δ = ${twee(d)}.` : ', het optimale pad.'}</div>`;
      $('[data-t]', t).innerHTML = `<table class="smal"><tr><th scope="col">Ronde</th><th scope="col">Grens</th><th scope="col">Uitgewerkte paden</th></tr>${its.map((it, n) => `<tr><td>${n + 1}</td><td>${twee(it.grens)}</td><td>${it.stappen.length}</td></tr>`).join('')}</table>`;
    };
    t.addEventListener('input', teken); teken();
  }
  registerOpgave({ id: 'oz2-ida-ster', zitting: 2, nr: '1.2', titel: 'IDA*', tabs: [{ id: 'zoeken', titel: 'IDA* stap voor stap', bouw }, { id: 'reeel', titel: 'Reële kosten', bouw: reeel }] });
})();

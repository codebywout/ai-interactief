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
    add(root, `<section class="vak"><h2>IDA* stap voor stap</h2><p>Voor elk pad is <b>f</b> de kost tot nu toe plus de heuristic h van het laatste punt. IDA* zoekt depth-first, maar enkel langs paden met <b>f ≤ grens</b>. De kleinste f van alle paden die te duur zijn, heet <b>f-nieuw</b>. Heb je het doel in deze ronde niet gevonden, dan wordt f-nieuw de grens van de volgende ronde en begin je opnieuw vanaf S.</p></section>`);
    const b = zoekblad(root, { graaf: 'Graaf', boom: 'Search tree' }), f = p => kost(OPG, p) + OPG.h[p.at(-1)], blok = (p, cls) => [`${p} ${f(p)}`, cls];
    const rijen = i => {
      const s = st[i], ja = s.kids.filter(k => k.ok), nee = s.kids.filter(k => !k.ok), grens = ['Grens', [], `<b>${s.it.grens}</b> (ronde ${s.n + 1})`];
      if (s.it.klaar === s.p) return [grens, ['Nu', [blok(s.p, 'doel')]], ['Klaar', [], `kost <b>${kost(OPG, s.p)}</b>. De grenzen waren ${lijst(its.map(t => t.grens))}`]];
      return [grens, ['Nu', [blok(s.p, 'nu')]], ['Mag', ja.map(k => blok(k.p)), ja.length ? 'f ≤ grens' : 'niets'], ['Te duur', nee.map(k => blok(k.p, 'weg')), nee.length ? '' : 'niets'],
        ['f-nieuw', [], `<b>${oneindig(s.nieuw)}</b>${s.laatste ? '. De ronde is klaar: dit wordt de volgende grens' : ''}`]];
    };
    return speler(b.balk, st.length, i => {
      const s = st[i], kn = new Map([['S', { cls: 'klaar' }]]), klaar = s.it.klaar === s.p;
      s.it.stappen.slice(0, s.k + 1).forEach(t => { kn.get(t.p).cls = 'klaar'; t.kids.forEach(k => kn.set(k.p, { cls: k.ok ? 'wacht' : 'weg', lijn: k.ok ? '' : 'stippel' })); });
      kn.get(s.p).cls = klaar ? 'doel' : 'nu';
      for (const [p, n] of kn) { const a = kost(OPG, p), h = OPG.h[p.at(-1)]; n.tekst = [p.at(-1), `${a}+${h}=${a + h}`]; if (s.p.startsWith(p)) n.lijn = 'pad'; }
      toonBoom(b.beeld('boom'), boomSvg(pl, kn, { schaal: 1.25 }));
      b.beeld('graaf').innerHTML = graafSvg(OPG, { rand: opPad(s.p), ...zoekStand({ nu: s.p, klaar, wacht: klaar ? [] : [...kn].filter(([, n]) => n.cls === 'wacht').map(([p]) => p), weg: s.kids.filter(k => !k.ok).map(k => k.p), v: f, naam: 'f', h: OPG.h, is: '=' }) }); naamblokjes(b.beeld('graaf'));
      b.zet(rijen(i));
    }, 2200);
  }

  function reeel(root) {
    add(root, `<section class="vak"><h2>Wat als alle kosten verschillende reële getallen zijn?</h2><p><b>Probleem.</b> Bijna elk pad heeft dan een andere f. IDA* zoekt in rondes, en de nieuwe grens is telkens de kleinste f die te duur was. In het slechtste geval past er per ronde dus maar één extra pad binnen de grens, terwijl je wel elke keer opnieuw begint.</p>
      <p><b>Oplossing.</b> Verhoog de grens na elke ronde met minstens een vast bedrag δ (delta):</p><p><code style="white-space:normal">f-nieuw = max(grens + δ, kleinste f die te duur was)</code></p>
      <p><b>Gevolg.</b> Er zijn meestal minder rondes. Het gevonden pad is niet altijd het goedkoopste, maar kost hoogstens δ meer.</p></section>`);
    const t = add(root, `<div class="twee"><section class="vak"><h2>Probeer δ</h2><div class="regelaars"><label for="delta">δ</label><input type="range" id="delta" min="0" max="10" value="0"><output for="delta"></output></div><div data-g style="margin:8px 0"></div><p class="zacht">We zoeken een pad van A naar G. Voor elk punt is h = 0, dus f is gewoon de kost van het pad.</p><div class="bericht" role="status"></div></section><section class="vak"><h2>De rondes</h2><div class="schuif" data-t></div></section></div>`);
    const best = ida(REEEL, 'A').at(-1).klaar, opt = kost(REEEL, best), f = p => rond(kost(REEEL, p)), blok = (p, cls) => [`${p} ${twee(f(p))}`, cls];
    /* Alle paden zonder lus: zo houdt elk pad in elke ronde en bij elke δ dezelfde plaats in de boom */
    const ouders = new Map(), ga = (p, o) => { ouders.set(p, o); if (p.at(-1) !== 'G') buren(REEEL, p.at(-1)).forEach(([x]) => { if (!p.includes(x)) ga(p + x, p); }); };
    ga('A', null);
    const pl = plan(ouders, 50, 12, 62), b = zoekblad(root, { boom: 'Search tree van deze ronde' }, { vorm: 'stapel', max: 12 });
    b.kop.outerHTML = '<h2>Uitwerking per ronde</h2><p style="margin:0">Een pad <b>uitwerken</b> betekent: alle paden maken die één punt langer zijn. Is de f van zo’n nieuw pad hoger dan de grens, dan is het te duur en werk je het in deze ronde niet uit.</p>';
    let stop;
    /* Eén stap is één ronde */
    const ronde = (its, d, n) => {
      const it = its[n], kn = new Map([['A', { cls: 'wacht' }]]), op = it.stappen.map(q => q.p), duur = it.stappen.flatMap(q => q.kids.filter(k => !k.ok).map(k => k.p));
      it.stappen.forEach(q => { kn.get(q.p).cls = q.p === it.klaar ? 'doel' : 'klaar'; q.kids.forEach(k => kn.set(k.p, { cls: k.ok ? 'wacht' : 'weg', lijn: k.ok ? '' : 'stippel' })); });
      for (const [p, k] of kn) { k.tekst = [p.at(-1), twee(f(p))]; if (it.klaar?.startsWith(p)) k.lijn = 'pad'; }
      toonBoom(b.beeld('boom'), boomSvg(pl, kn, { schaal: 1.25, min: 560 }));
      b.zet([['Grens', [], `<b>${twee(it.grens)}</b> (ronde ${n + 1})`], ['Uitgewerkt', op.map(p => blok(p, p === it.klaar ? 'doel' : 'klaar')), 'in deze volgorde'],
        ...(it.klaar ? [['Klaar', [], `<b>${it.klaar}</b> eindigt in G: stop.${it.klaar !== best ? ` <b>${best}</b> (${twee(opt)}) past ook binnen de grens, maar komt later aan de beurt` : ''}`]]
          : [['Te duur', duur.map(p => blok(p, 'weg')), 'f &gt; grens'], ['f-nieuw', [], `max(${twee(it.grens)} + ${twee(d)}; ${twee(it.nieuw)}) = max(${twee(rond(it.grens + d))}; ${twee(it.nieuw)}) = <b>${twee(its[n + 1].grens)}</b>`]])]);
      t.querySelectorAll('[data-t] tr').forEach((rij, k) => rij.querySelectorAll('td').forEach(c => { c.className = k === n + 1 ? 'ok' : ''; }));
    };
    const teken = () => {
      const d = +$('#delta', t).value / 10, its = ida(REEEL, 'A', d), pad = its.at(-1).klaar, k = kost(REEEL, pad), tot = its.reduce((s, it) => s + it.stappen.length, 0), duurder = k - opt > 1e-9;
      $('output', t).textContent = twee(d);
      $('[data-g]', t).innerHTML = graafSvg(REEEL, { rand: opPad(pad), punt: x => x === 'G' ? 'doel' : pad.includes(x) ? 'op' : '' });
      $('.bericht', t).className = `bericht${duurder ? ' laat' : ' goed'}`;
      $('.bericht', t).innerHTML = `<div>${its.length} rondes en ${tot} uitgewerkte paden. Gevonden: <code>${pad}</code> met kost ${twee(k)}${duurder ? `. Dat is ${twee(k - opt)} meer dan het optimale <code>${best}</code> (${twee(opt)}), en niet meer dan δ = ${twee(d)}.` : ', het optimale pad.'}</div>`;
      $('[data-t]', t).innerHTML = `<table class="smal"><tr><th scope="col">Ronde</th><th scope="col">Grens</th><th scope="col">Uitgewerkte paden</th></tr>${its.map((it, n) => `<tr><td>${n + 1}</td><td>${twee(it.grens)}</td><td>${it.stappen.length}</td></tr>`).join('')}</table>`;
      stop?.(); b.balk.innerHTML = ''; stop = speler(b.balk, its.length, n => ronde(its, d, n));
    };
    t.addEventListener('input', teken); teken();
    /* Als keuze gemeld, want elke δ maakt een nieuwe speler die zelf ook gemeten wordt */
    const veld = $('#delta', t); let was;
    Vast.plan({ anker: veld, keuze: true, n: +veld.max + 1, doe: k => { was ??= veld.value; veld.value = k; teken(); }, herstel: () => { veld.value = was; was = null; teken(); } });
    return () => stop();
  }
  registerOpgave({ id: 'oz2-ida-ster', zitting: 2, nr: '1.2', titel: 'IDA*', tabs: [{ id: 'zoeken', titel: 'IDA* stap voor stap', bouw }, { id: 'reeel', titel: 'Reële kosten', bouw: reeel }] });
})();

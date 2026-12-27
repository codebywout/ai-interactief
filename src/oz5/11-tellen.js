/* Opgave 1 · Modellen tellen (#SAT) en gewogen tellen (WMC) */
(() => {
  const F = [['¬A', '¬B', '¬C'], ['¬A', '¬B', 'C', 'D'], ['¬A', 'B', 'C', 'D'], ['¬A', '¬B', 'C', '¬D']], V = ['A', 'B', 'C', 'D'];
  const zet = (f, x, w) => f.filter(c => !c.includes(w ? x : `¬${x}`)).map(c => c.filter(l => l !== (w ? `¬${x}` : x)));
  const toon = f => f.length ? `<div class="clauses">${f.map(c => `<span class="${c.length ? '' : 'mis'}">${c.join(' ∨ ') || 'leeg'}</span>`).join('')}</div>` : '<p class="zacht" style="margin:0">Geen clauses meer over.</p>';
  /* DPLL zonder zuivere letters: enkel splitsen en unit-propagatie */
  function loop() {
    const st = [], ouders = new Map(), tel = {}, blad = [];
    const ga = (id, o, f, vrij, pad) => {
      ouders.set(id, o); const S = (t, soort) => st.push({ id, f, t, soort, tel: { ...tel }, er: [...ouders.keys()], pad });
      const klaar = n => { tel[id] = n; return n; };
      if (f.some(c => !c.length)) { klaar(0); S('Er is een lege clause: hier is geen enkel model. <b>Tel 0.</b>', 'laat'); return 0; }
      if (!f.length) { const n = 2 ** vrij.length; klaar(n); blad.push({ pad, vrij }); S(`Alle clauses zijn waar. ${vrij.length ? `${lijst(vrij)} ${vrij.length > 1 ? 'mogen' : 'mag'} nog vrij gekozen worden` : 'Er is geen vrije letter meer'}: <b>2${'⁰¹²³'[vrij.length]} = ${n} model${n > 1 ? 'len' : ''}</b>.`, 'goed'); return n; }
      const u = f.find(c => c.length === 1);
      if (u) { const x = u[0].at(-1), w = +(u[0][0] !== '¬'); S(`De clause <code>${u[0]}</code> staat alleen. Dan moet ${x} = ${w}.`); const n = klaar(ga(`${id}${x}${w}`, id, zet(f, x, w), vrij.filter(y => y !== x), [...pad, [x, w, true]])); S(`Deze knoop heeft één kind, dus ook hier <b>${n}</b>.`); return n; }
      const x = vrij[0]; S(`Geen clause staat alleen. Splits op de volgende letter: <b>${x}</b>.`);
      const [a, b] = [1, 0].map(w => ga(`${id}${x}${w}`, id, zet(f, x, w), vrij.filter(y => y !== x), [...pad, [x, w]]));
      klaar(a + b); S(`Tel de twee takken op: ${a} + ${b} = <b>${a + b}</b>.${id === 'r' ? ` De formule heeft dus <b>${a + b} modellen</b> van de 16.` : ''}`, id === 'r' ? 'goed' : ''); return a + b;
    };
    ga('r', null, F, V, []); return { st, ouders, blad };
  }
  const L = loop(), P = plan(L.ouders, 78, 16, 74);
  const naam = id => id === 'r' ? 'start' : `${id.at(-2)} = ${id.at(-1)}`;
  function boom(s) {
    const k = new Map();
    for (const id of s.er) k.set(id, { cls: id === s.id ? (s.soort === 'goed' ? 'doel' : s.soort === 'laat' ? 'nu mis' : 'nu') : s.id.startsWith(id) ? 'wacht' : 'klaar', tekst: [naam(id), id in s.tel ? `${s.tel[id]} model${s.tel[id] === 1 ? '' : 'len'}` : '…'], lijn: s.id.startsWith(id) ? 'pad' : '' });
    return boomSvg(P, k, { hk: 42, schaal: 1.15, min: 380, aria: 'DPLL-boom met het aantal modellen per knoop' });
  }
  const dpllTab = root => { vak(root, 'Modellen tellen met DPLL', `<p>Een <b>model</b> is een keuze voor A, B, C en D die de formule waar maakt. <b>#SAT</b> vraagt niet óf er een model is, maar <b>hoeveel</b> er zijn.</p>${toon(F)}<p style="margin-top:8px">Je loopt dezelfde boom af als bij DPLL, met twee verschillen. Je stopt niet bij het eerste model. En je mag een zuivere letter niet zomaar invullen, want dan sla je modellen over.</p>`); return stapblad(root, L.st.map(s => ({ ...s, rest: `<p class="kopje">Clauses in deze knoop</p>${toon(s.f)}` })), { fig: (i, s) => boom(s) }); };
  function gewicht(root) {
    vak(root, 'Gewogen tellen', '<p>Nu telt niet elk model even zwaar. Elke letter heeft een kans om waar te zijn. Het gewicht van een model is het product van de kansen van zijn letters. De som van alle gewichten is <b>de kans dat de formule waar is</b> (weighted model counting, WMC).</p><p>Je hoeft de boom niet opnieuw te maken: neem de drie takken die op modellen eindigen. Een vrije letter doet niet mee, want haar twee kansen tellen op tot 1.</p>');
    const k = vak(root, 'Kies de kansen', '<div class="rij" style="margin-bottom:10px"><button type="button" data-p="1,.8,.5,.1">Waarden van de opgave</button><button type="button" data-p=".5,.5,.5,.5">Alles 0,5 (vraag 3)</button></div>');
    const uit = add(root, '<section class="vak"></section>');
    const toonW = v => {
      const w = L.blad.map(b => b.pad.map(([x, j]) => j ? v[x] : 1 - v[x])), g = w.map(q => q.reduce((a, b) => a * b, 1)), som = g.reduce((a, b) => a + b, 0), half = V.every(x => v[x] === .5);
      uit.innerHTML = `<h2>De kans dat de formule waar is: ${komma(som, 4)}</h2>${tabel(['Tak', 'Modellen', 'Gewicht'], [...L.blad.map((b, i) => [b.pad.map(([x, j]) => `${x} = ${j}`).join(', '), 2 ** b.vrij.length, `<code>${w[i].map(q => komma(q)).join(' · ')} = ${komma(g[i], 4)}</code>`]), ['<b>Samen</b>', `<b>${L.blad.reduce((a, b) => a + 2 ** b.vrij.length, 0)}</b>`, `<b><code>${komma(som, 4)}</code></b>`]])}${half ? '<p style="margin-top:8px">Alle 16 keuzes zijn nu even waarschijnlijk: elk 1/16. Er zijn 11 modellen, dus de kans is <b>11/16</b>.</p>' : v.A === 1 ? '<p style="margin-top:8px">A is zeker waar. De tak A = 0 weegt dus niets, ook al zitten er 8 modellen in.</p>' : ''}`;
    };
    const r = regelaars(k, V.map((x, i) => [x, `P(${x} = 1)`, 0, 1, .05, [1, .8, .5, .1][i]]), toonW);
    k.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) r.zet(Object.fromEntries(b.dataset.p.split(',').map((q, i) => [V[i], +q]))); });
    toonW(r.v);
  }
  registerOpgave({ id: 'oz5-tellen', zitting: 5, nr: '1', titel: 'Modellen tellen', tabs: [{ id: 'dpll', titel: '#SAT', bouw: dpllTab }, { id: 'gewicht', titel: 'Gewogen tellen', bouw: gewicht }] });
})();

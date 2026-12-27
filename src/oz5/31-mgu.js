/* Opgave 3 · Meest algemene unificator */
(() => {
  const O = [['p(f(y),w,g(z,y))', 'p(x,x,g(z,A))'], ['p(A,x,f(g(y)))', 'p(z,f(z),f(A))'], ['q(x,x)', 'q(y,f(y))'], ['f(x,g(f(a),u))', 'f(g(u,v),x)']];
  const G = ['Variabele rechts, iets anders links: draai om.', 'Twee keer dezelfde variabele: schrap.', 'De variabele zit zelf in de andere kant: stop, geen mgu.', 'Variabele links die ook elders staat: vul ze daar in.', 'Twee keer hetzelfde symbool: vergelijk de delen. Verschillend symbool: stop, geen mgu.'];
  const gevallen = n => `<p class="kopje">De vijf gevallen</p><ol class="regels gevallen">${G.map((g, i) => `<li class="${n === i + 1 ? 'nu' : ''}">${i + 1}. ${g}</li>`).join('')}</ol>`;
  const eqs = s => `<h2>Vergelijkingen</h2>${s.eq.length ? `<div class="eqs">${s.eq.map(([a, b], i) => `<div class="${i === s.straks ? 'nu' : s.stop && i === s.wie ? 'mis' : ''}"><code>${schrijfTerm(a)}</code><span>=</span><code>${schrijfTerm(b)}</code></div>`).join('')}</div>` : '<p>Geen vergelijkingen meer over.</p>'}`;
  const stappen = (a, b) => {
    const st = unificeer(a, b);
    return st.map((s, i) => ({ ...s, t: `${s.geval ? `<b>Geval ${s.geval}.</b> ` : ''}${s.t}${s.klaar ? ` <b>Klaar.</b> De mgu is <code>${schrijfMgu(s.eq)}</code>. Beide termen worden <code>${schrijfTerm(s.eq.reduce((t, [v, w]) => vervang(t, v.f, w), a))}</code>.` : ''}`, soort: s.stop ? 'laat' : s.klaar ? 'goed' : '', fig: eqs(s), rest: gevallen(s.geval) }));
  };
  function algo(root) {
    const k = vak(root, 'Wat is een mgu?', '<p>Je zoekt waarden voor de variabelen zodat twee termen <b>precies gelijk</b> worden. De mgu (most general unifier) doet dat en vult niet meer in dan nodig. Voorbeeld: <code>p(x, y)</code> en <code>p(A, z)</code> worden gelijk met <code>{x/A, y/z}</code>. Lees <code>x/A</code> als “vervang x door A”.</p><p>De letters u tot z zijn variabelen. A en a zijn vaste dingen, en f en g zijn functies.</p>');
    const w = wissel(add(root, '<div class="blad"></div>'));
    keuze(k, 'Oefening', O.map(([a, b], i) => [i, `${i + 1}`]), 0, i => w.zet(v => { vak(v, '', `<p class="som" style="margin:0">${O[i][0]} = ${O[i][1]}</p>`); return stapblad(v, stappen(...O[i].map(leesTerm)), { min: 120 }); }));
    return w.stop;
  }
  function eigen(root) {
    const k = vak(root, 'Eigen termen', '<p>Typ twee termen. De letters u tot z zijn variabelen, al de rest is een vast ding of een functie.</p><div class="twee"><label>Term 1<input type="text" id="t1" value="p(x,f(y))" autocomplete="off" spellcheck="false"></label><label>Term 2<input type="text" id="t2" value="p(g(y),f(A))" autocomplete="off" spellcheck="false"></label></div><div class="bericht" role="status" style="margin-top:12px"></div>');
    const w = wissel(add(root, '<div class="blad"></div>')), b = $('.bericht', k);
    const doe = () => {
      try { const t = [$('#t1', k).value, $('#t2', k).value].map(leesTerm), st = stappen(...t), e = st.at(-1); b.className = `bericht ${e.stop ? 'laat' : 'goed'}`; b.innerHTML = `<div>${e.stop ? 'Er is <b>geen mgu</b>. Loop de stappen door om te zien waarom.' : `De mgu is <code>${schrijfMgu(e.eq)}</code>.`}</div>`; w.zet(v => stapblad(v, st, { min: 120 })); }
      catch (f) { b.className = 'bericht laat'; b.textContent = `Ik kan dit niet lezen: ${f.message}.`; w.zet(() => 0); }
    };
    k.addEventListener('input', doe); doe(); return w.stop;
  }
  registerOpgave({ id: 'oz5-mgu', zitting: 5, nr: '3', titel: 'Meest algemene unificator', tabs: [{ id: 'algoritme', titel: 'De vier oefeningen', bouw: algo }, { id: 'eigen', titel: 'Eigen termen', bouw: eigen }] });
})();

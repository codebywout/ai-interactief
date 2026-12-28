/* Les 3 · deel 10: zoekgebied en gewogen A* op een rooster */
(() => {
  const B = 24, H = 13, START = 6 * B + 3, DOEL = 6 * B + 20, sl = (x, y) => y * B + x;
  const MUUR = () => { const m = new Set(); for (let y = 3; y <= 7; y++) m.add(sl(8, y)); for (let y = 3; y <= 10; y++) m.add(sl(17, y)); return m; };
  const man = i => Math.abs(i % B - DOEL % B) + Math.abs((i / B | 0) - (DOEL / B | 0));
  /* f = g + W·h; W = Infinity is greedy. Elke toestand houdt haar beste pad. */
  function loop(muur, W) {
    const g = new Map([[START, 0]]), van = new Map(), klaar = new Set(), open = [START], f = i => W === Infinity ? man(i) : g.get(i) + W * man(i);
    while (open.length) {
      let k = 0; for (let i = 1; i < open.length; i++) if (f(open[i]) < f(open[k]) || (f(open[i]) === f(open[k]) && man(open[i]) < man(open[k]))) k = i;
      const [x] = open.splice(k, 1); if (klaar.has(x)) continue; klaar.add(x);
      if (x === DOEL) { const pad = []; for (let y = x; y !== undefined; y = van.get(y)) pad.push(y); return { klaar, pad: pad.reverse() }; }
      for (const [dx, dy] of [[1, 0], [0, -1], [0, 1], [-1, 0]]) { const a = x % B + dx, b = (x / B | 0) + dy, y = sl(a, b); if (a < 0 || b < 0 || a >= B || b >= H || muur.has(y) || g.get(y) <= g.get(x) + 1) continue; g.set(y, g.get(x) + 1); van.set(y, x); klaar.delete(y); open.push(y); }
    }
    return { klaar, pad: [] };
  }
  const SOORT = [['0', 'Uniform cost', 0], ['1', 'A*', 1], ['2', 'Weighted A*, W = 2', 2], ['g', 'Greedy', Infinity]];
  function rooster(root) {
    const z = add(root, `<section class="vak spel">${spelkop('Zelf muren bouwen')}<p>Klik of sleep om muren te zetten of weg te halen. Met het toetsenbord: pijltjes en spatie.</p><div data-k></div><div class="schuif"><svg class="beeld doolhof" tabindex="0" role="application" aria-label="Rooster met muren. Pijltjes verplaatsen, spatie zet een muur." viewBox="0 0 ${B * 20} ${H * 20}"></svg></div><ul class="sleutel" style="margin:0"><li><i class="wacht"></i>uitgewerkt</li><li><i class="nu"></i>gevonden pad</li><li><i class="muur"></i>muur</li></ul><div data-t></div>${spelvoet({ terug: false, los: false })}</section>`);
    const svg = $('svg', z); let muur = MUUR(), nu = '1', plek = sl(12, 6), zet = null, toets = false;
    const teken = () => {
      const uit = Object.fromEntries(SOORT.map(([k, , W]) => [k, loop(muur, W)])), r = uit[nu], pad = new Set(r.pad), best = uit['0'].pad.length;
      svg.innerHTML = Array.from({ length: B * H }, (_, i) => `<rect data-i="${i}" class="${i === START ? 'start' : i === DOEL ? 'eind' : muur.has(i) ? 'muur' : pad.has(i) ? 'pad' : r.klaar.has(i) ? 'in' : ''}${toets && i === plek ? ' plek' : ''}" x="${i % B * 20 + 1}" y="${(i / B | 0) * 20 + 1}" width="18" height="18" rx="2"/>`).join('') + `<text x="${START % B * 20 + 10}" y="${6 * 20 + 11}">S</text><text x="${DOEL % B * 20 + 10}" y="${6 * 20 + 11}">G</text>`;
      $('[data-t]', z).innerHTML = tabel(['Strategie', 'Uitgewerkte vakjes', 'Lengte van het pad'], SOORT.map(([k, n]) => [n, uit[k].klaar.size, uit[k].pad.length ? [uit[k].pad.length - 1, uit[k].pad.length === best ? 'ok' : ''] : 'geen pad']), { rij: i => SOORT[i][0] === nu ? 'hier' : '' });
    };
    keuze($('[data-k]', z), 'Strategie', SOORT.map(([k, n]) => [k, n]), '1', k => { nu = k; teken(); });
    const vakje = e => { const t = document.elementFromPoint(e.clientX, e.clientY); return t?.dataset?.i && svg.contains(t) ? +t.dataset.i : null; };
    const doe = i => { if (i === null || i === START || i === DOEL || muur.has(i) === zet) return; muur[zet ? 'add' : 'delete'](i); teken(); };
    svg.addEventListener('pointerdown', e => { const i = vakje(e); toets = false; if (i === null) return; zet = !muur.has(i); doe(i); });
    svg.addEventListener('pointermove', e => { if (e.buttons && zet !== null) doe(vakje(e)); });
    const los = () => { zet = null; }; addEventListener('pointerup', los);
    svg.addEventListener('keydown', e => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], x = plek % B, y = plek / B | 0;
      if (d) plek = sl(Math.max(0, Math.min(B - 1, x + d[0])), Math.max(0, Math.min(H - 1, y + d[1])));
      else if (e.key === ' ') { zet = !muur.has(plek); doe(plek); zet = null; } else return;
      e.preventDefault(); e.stopPropagation(); toets = true; teken();
    });
    $('[data-opnieuw]', z).addEventListener('click', () => { muur = MUUR(); teken(); });
    return () => removeEventListener('pointerup', los);
  }
  deel(3, 10, 'gebied', 'Hoeveel moet A* bekijken?', {
    lead: 'Een heuristic moet werk besparen. Hoeveel precies, en kan je nog verder gaan?',
    bron: 'Russell &amp; Norvig §3.5.3–3.5.4 · Slides 03',
    bouw(root) {
      tekst(root, `<h2>Zie het verschil</h2>
        <p>Een robot wil van S naar G. Elke stap kost 1 en h is de Manhattan distance. Kies een strategie en kijk welke vakjes ze uitwerkt.</p>`);
      const C = echteKost(ROEMENIE, 'B').A, vanaf = echteKost(ROEMENIE, 'A');
      /* kortste pad van Arad naar x, terug opgebouwd vanuit x */
      const kortst = x => { let p = x; while (p[0] !== 'A') p = buren(ROEMENIE, p[0]).find(([y, c]) => vanaf[y] + c === vanaf[p[0]])[0] + p; return p; };
      const stop = rooster(root);
      tekst(root, `<p>Uniform cost breidt in alle richtingen uit. A* zoekt vooral richting het doel. In dit doolhof werkt elke volgende strategie in de tabel minder vakjes uit. Maar bij de laatste twee is het pad langer. Uniform cost en A* vinden altijd het kortste.</p>
        <h2>Welke knopen werkt A* uit?</h2>
        <p>A* neemt telkens de laagste f. Het stopt als het doel vooraan staat, en dan is f gelijk aan de kost van de beste oplossing. Die kost noemen we <b>C*</b>. Alles met een hogere f is dan nog niet aan de beurt geweest.</p>
        <p>Van Arad naar Boekarest is C* = ${C}. Dit zijn de f-waarden langs de kortste weg naar elke stad:</p>`);
      add(root, `<section class="vak">${tabel(['Stad', 'g + h = f', 'Uitgewerkt?'], [...'SRFPTZ'].map(x => { const p = kortst(x), f = WAARDE.f(ROEMENIE, p); return [STAD[x], `${kostVan(ROEMENIE, p)} + ${ROEMENIE.h[x]} = <b>${f}</b>`, f < C ? ['ja, want lager dan ' + C, 'ja'] : ['nee, want hoger dan ' + C, 'nee']]; }))}</section>`);
      tekst(root, `<p>In het algemeen, met een consistente heuristic:</p>
        <ul><li>f(n) &lt; C*: A* werkt n <b>zeker</b> uit.</li><li>f(n) = C*: <b>misschien</b>. Dat hangt af van wie bij gelijke f eerst komt.</li><li>f(n) &gt; C*: <b>nooit</b>.</li></ul>
        <p>Je kan dat tekenen zoals hoogtelijnen op een kaart: een lijn rond alle knopen met f ≤ 380, een lijn rond f ≤ 400, enzovoort. Dat zijn <b>contouren</b>. A* werkt van binnen naar buiten.</p>
        <p>Een hogere h geeft een hogere f, en dus minder knopen onder C*. Daarom is een hogere heuristic beter, zolang ze admissible blijft.</p>
        <p>Elk ander optimal algoritme dat vanaf de start zoekt met dezelfde heuristic, moet de knopen met f(n) &lt; C* ook bekijken. A* is daarom <b>optimally efficient</b>.</p>
        <h2>Goed genoeg is soms beter</h2>
        <p>Soms zijn het nog altijd te veel knopen. Neem je genoegen met een oplossing die bijna de beste is, dan kan het sneller. <b>Weighted A*</b> laat de schatting W keer zo zwaar meetellen:</p>
        <p class="formule">f(n) = g(n) + W · h(n), met W &gt; 1</p>
        <p>W · h kan te hoog schatten, dus de beste oplossing is niet meer zeker. Als h zelf admissible is, kost de oplossing wel nooit meer dan W · C*. In de praktijk zit ze er meestal veel dichter bij.</p>`);
      add(root, `<section class="vak">${tabel(['W', 'Je krijgt', 'f(n)'], [['0', 'Uniform cost', 'g(n)'], ['1', 'A*', 'g(n) + h(n)'], ['groter dan 1', 'Weighted A*', 'g(n) + W · h(n)'], ['oneindig groot', 'Greedy', 'enkel h(n) telt nog']])}</section>`);
      check(root, 'De beste oplossing kost 100. Je gebruikt weighted A* met W = 1,5 en een admissible h. Wat weet je?', [
        ['De oplossing kost precies 150', '150 is de bovengrens, geen voorspelling.'], ['De oplossing kost tussen 100 en 150', 'Hoogstens W · C* = 1,5 · 100.'], ['Niets', 'Er is wel een garantie, zolang h zelf admissible is.'],
      ], 1);
      return stop;
    },
  });
})();

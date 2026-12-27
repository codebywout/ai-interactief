/* Opgave 2.2 · Bidirectioneel zoeken. Buren in de volgorde van de modeloplossing. */
(() => {
  const G1 = {
    punten: { A: [50, 30], B: [150, 30], C: [250, 30], D: [350, 30], S: [50, 100], E: [200, 100], F: [350, 100], L: [500, 100], G: [650, 100], H: [350, 170], I: [450, 170], J: [550, 170], K: [650, 170] },
    buren: { S: 'AE', A: 'SB', B: 'AC', C: 'BD', D: 'CF', E: 'SF', F: 'DEHL', H: 'FI', I: 'HJ', J: 'KI', K: 'GJ', L: 'GF', G: 'KL' },
  };
  const G2 = {
    punten: { S: [50, 100], A: [150, 40], B: [283, 40], C: [417, 40], D: [550, 40], E: [150, 160], F: [250, 160], H: [350, 160], I: [450, 160], J: [550, 160], G: [650, 100] },
    buren: { S: 'AE', A: 'SB', B: 'AC', C: 'BD', D: 'CG', E: 'SF', F: 'EH', H: 'FI', I: 'HJ', J: 'GI', G: 'JD' },
  };
  const VARIANT = { bb: ['BFS en BFS', G1, 'bfs', 'bfs'], dd: ['DFS en DFS', G1, 'dfs', 'dfs'], bd: ['BFS en DFS', G2, 'bfs', 'dfs'] };
  const breid = (g, [p, ...rest], soort) => {
    const nieuw = [...g.buren[p.at(-1)]].filter(b => !p.includes(b)).map(b => p + b);
    return soort === 'dfs' ? [...nieuw, ...rest] : [...rest, ...nieuw];
  };
  /* Beide kanten doen telkens één stap, tot een pad van links en een van rechts in hetzelfde punt eindigen. */
  function zoekBi([, g, l, r]) {
    const st = [{ v: ['S'], a: ['G'] }], raak = s => [...'ABCDEFGHIJKLS'].find(x => s.v.some(p => p.at(-1) === x) && s.a.some(p => p.at(-1) === x));
    while (!raak(st.at(-1))) { const s = st.at(-1); st.push({ v: breid(g, s.v, l), a: breid(g, s.a, r) }); }
    const s = st.at(-1), x = raak(s);
    s.punt = x; s.pv = s.v.find(p => p.at(-1) === x); s.pa = s.a.find(p => p.at(-1) === x);
    s.pad = s.pv + [...s.pa].reverse().join('').slice(1);
    return st;
  }
  function graaf(g, st, i) {
    const s = st[i], P = g.punten, kl = {}, dik = { v: new Set(), a: new Set() };
    const lijn = (x, y) => [x, y].sort().join('');
    for (const k of ['v', 'a']) for (const t of st.slice(0, i + 1)) for (const p of t[k]) for (let j = 0; j < p.length; j++) { kl[p[j]] ??= k; if (j) dik[k].add(lijn(p[j - 1], p[j])); }
    let uit = '';
    for (const x in P) for (const y of g.buren[x]) if (x < y) {
      const k = lijn(x, y), kleur = dik.v.has(k) ? 'var(--stam)' : dik.a.has(k) ? 'var(--let)' : 'var(--veld)';
      uit += `<line x1="${P[x][0]}" y1="${P[x][1]}" x2="${P[y][0]}" y2="${P[y][1]}" stroke="${kleur}" stroke-width="${kleur === 'var(--veld)' ? 1.5 : 3.5}"/>`;
    }
    for (const x in P) {
      const v = kl[x] === 'v', a = kl[x] === 'a', d = x === s.punt;
      uit += `<rect x="${P[x][0] - 21}" y="${P[x][1] - 16}" width="42" height="32" rx="4" fill="${d ? 'var(--vast-groen)' : v ? 'var(--stam-l)' : a ? 'var(--let-l)' : 'var(--vlak)'}" stroke="${d ? 'var(--vast-groen)' : v ? 'var(--stam)' : a ? 'var(--let)' : 'var(--veld)'}" stroke-width="1.500"/><text x="${P[x][0]}" y="${P[x][1]}"${d ? ' class="wit"' : 'SG'.includes(x) ? ' style="font-weight:700"' : ''}>${x}</text>`;
    }
    return `<svg class="beeld bi" style="max-width:760px" viewBox="0 0 700 200" role="img" aria-label="Graaf met de bezochte punten van beide kanten">${uit}</svg>`;
  }

  function bouw(root) {
    add(root, `<section class="vak"><h2>Opgave</h2><p>Bidirectioneel zoeken vertrekt tegelijk van de start S en van het doel G, tot de twee elkaar raken. Welke strategieën kan je gebruiken behalve breadth-first? Kan je breadth-first vervangen door depth-first, in één richting of in allebei?</p><div data-k></div></section>`);
    const vak = add(root, '<div class="blad"></div>');
    let stop;
    keuze($('[data-k]', root), 'Strategie vooruit en achteruit', Object.entries(VARIANT).map(([k, v]) => [k, v[0]]), 'bb', k => {
      stop?.(); vak.innerHTML = '';
      const V = VARIANT[k], st = zoekBi(V), balk = add(vak, '<div></div>');
      const z = add(vak, `<section class="vak spel"><div data-g></div><div class="bericht" aria-live="polite"></div><div class="lijsten"><div><h3>Vooruit vanaf S (${V[2].toUpperCase()})</h3><ol data-v></ol></div><div><h3>Achteruit vanaf G (${V[3].toUpperCase()})</h3><ol data-a></ol></div></div></section>`);
      stop = speler(balk, st.length, i => {
        const s = st[i], li = (p, raak) => `<li class="${p === raak ? 'doel' : 'wacht'}">&lt;${p}&gt;</li>`;
        $('[data-g]', z).innerHTML = graaf(V[1], st, i);
        $('[data-v]', z).innerHTML = s.v.map(p => li(p, s.pv)).join(''); $('[data-a]', z).innerHTML = s.a.map(p => li(p, s.pa)).join('');
        $('.bericht', z).className = `bericht${s.punt ? ' goed' : ''}`;
        $('.bericht', z).innerHTML = `<div>${s.punt ? `Beide frontiers bevatten een pad naar <b>${s.punt}</b>. Plak <code>&lt;${s.pv}&gt;</code> en het omgekeerde van <code>&lt;${s.pa}&gt;</code> aan elkaar: <code>&lt;${s.pad}&gt;</code>, ${s.pad.length - 1} stappen.`
          : i ? 'Elke kant werkte het voorste pad van haar frontier uit. Geen enkel eindpunt komt aan beide kanten voor.' : 'Elke kant begint met een pad van één punt.'}</div>`;
      });
    });
    return () => stop?.();
  }
  function antwoord(root) {
    const rijen = Object.values(VARIANT).map(v => { const st = zoekBi(v), e = st.at(-1); return `<tr><td>${v[0]}</td><td>${v[1] === G1 ? 1 : 2}</td><td>${st.length - 1}</td><td><code>&lt;${e.pad}&gt;</code></td><td>${e.pad.length - 1}</td></tr>`; }).join('');
    add(root, `<section class="vak"><h2>Antwoord</h2><p><b>Ja, depth-first kan in één richting of in allebei.</b> Bidirectioneel zoeken is volledig zodra minstens één van de twee strategieën volledig is. Mogelijke combinaties:</p>
      <ul><li>2 × breadth-first</li><li>2 × depth-first</li><li>breadth-first en depth-first</li><li>elk ander volledig algoritme zonder gewichten, zoals iterative deepening</li></ul>
      <p>Niet elke combinatie heeft er voordeel bij om van twee kanten te zoeken.</p></section>
      <section class="vak"><h2>De drie voorbeelden</h2><div class="schuif"><table><tr><th scope="col">Vooruit en achteruit</th><th scope="col">Graaf</th><th scope="col">Stappen per kant</th><th scope="col">Pad</th><th scope="col">Lengte</th></tr>${rijen}</table></div>
      <p style="margin-top:8px">Op dezelfde graaf 1 raken twee keer BFS elkaar na 3 stappen, met het kortste pad. Twee keer DFS volgt langs beide kanten de lange omweg en heeft 5 stappen nodig.</p></section>`);
  }
  registerOpgave({ id: 'oz1-bidirectioneel', zitting: 1, nr: '2.2', titel: 'Bidirectioneel zoeken', tabs: [{ id: 'stappen', titel: 'Stap voor stap', bouw }, { id: 'antwoord', titel: 'Antwoord', bouw: antwoord }] });
})();

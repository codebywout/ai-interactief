/* Les 3 · deel 6: goede heuristieken bedenken, met de 8-puzzel */
(() => {
  const DOEL = '012345678';
  const manh = (b, t) => { const i = b.indexOf(t), j = DOEL.indexOf(t); return Math.abs((i / 3 | 0) - (j / 3 | 0)) + Math.abs(i % 3 - j % 3); };
  const TEGELS = [...'12345678'], h1 = b => TEGELS.filter(t => b.indexOf(t) !== DOEL.indexOf(t)).length, h2 = b => TEGELS.reduce((s, t) => s + manh(b, t), 0);
  const BORDEN = [['makkelijk', 'Makkelijk', '312604578'], ['midden', 'Gemiddeld', '152804367'], ['lang', 'Moeilijk', '724506831']];
  /* A* met emmers per f; telt elke knoop die gemaakt wordt */
  function tel(van, h) {
    const g = new Map([[van, 0]]), klaar = new Set(), emmers = []; let n = 0;
    const erbij = b => (emmers[g.get(b) + h(b)] ??= []).push(b); erbij(van);
    for (let f = 0; f < 60; f++) while (emmers[f]?.length) {
      const b = emmers[f].pop(); if (klaar.has(b)) continue; if (b === DOEL) return { n, s: g.get(b) }; klaar.add(b);
      for (let i = 0; i < 9; i++) { const y = schuif(b, i); if (!y) continue; if (g.get(y) <= g.get(b) + 1) continue; n++; g.set(y, g.get(b) + 1); erbij(y); }
    }
  }
  /* b* uit N + 1 = 1 + b* + b*² + … + b*^s */
  const effectief = (n, s) => { let a = 1, b = 5; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; let t = 0; for (let k = 0; k <= s; k++) t += m ** k; t < n + 1 ? a = m : b = m; } return a; };
  function bord(root) {
    const el = add(root, `<section class="vak spel">${spelkop('Schuif en vergelijk')}<div data-k></div><div class="rij bordrij"><div class="puzzel">${TEGELS.map(t => `<button type="button" data-t="${t}">${t}</button>`).join('')}</div><div><h3>Doel</h3>${MINI(DOEL)}</div></div><div data-h></div><div class="bericht" role="status"></div>${spelvoet({ los: false })}</section>`);
    let pad;
    const teken = (t, soort = '') => {
      const b = pad.at(-1), l = b.indexOf('0'), echt = losOp(b, DOEL).length, m = Math.max(echt, 10);
      el.querySelectorAll('[data-t]').forEach(k => { const i = b.indexOf(k.dataset.t), kan = naastElkaar(i, l); k.style.translate = `${i % 3 * 100}% ${(i / 3 | 0) * 100}%`; k.classList.toggle('kan', kan); k.setAttribute('aria-disabled', !kan); });
      $('[data-h]', el).innerHTML = kansbalken([['h₁: tegels fout', h1(b) / m, h1(b)], ['h₂: Manhattan', h2(b) / m, h2(b)], ['Echt nodig', echt / m, echt, 'ok']]);
      $('[data-terug]', el).disabled = $('[data-opnieuw]', el).disabled = pad.length < 2;
      meld(el, echt ? soort : 'goed', echt ? t || `h₂ = ${TEGELS.map(x => manh(b, x)).join(' + ')} = ${h2(b)}, voor tegel 1 tot 8.` : 'Alles ligt juist: beide schattingen zijn 0.', '', aantal(pad.length - 1, 'zet', 'zetten'));
    };
    keuze($('[data-k]', el), 'Bord', BORDEN.map(b => b.slice(0, 2)), 'lang', k => { pad = [BORDEN.find(b => b[0] === k)[2]]; teken(); });
    el.addEventListener('click', e => {
      const k = e.target.closest('button'); if (!k || k.closest('[data-k]')) return;
      if (k.dataset.t) { const n = schuif(pad.at(-1), pad.at(-1).indexOf(k.dataset.t)); if (!n) return teken('Die tegel ligt niet naast het lege vakje.', 'laat'); pad.push(n); }
      else if (k.hasAttribute('data-terug')) pad.pop(); else pad = pad.slice(0, 1);
      teken();
    });
  }
  deel(3, 6, 'bedenken', 'Een goede heuristic bedenken', {
    lead: 'Hoe weet je dat een schatting nooit te hoog is? Er is een vast recept: maak het probleem makkelijker, en los dát op.',
    bron: 'Russell &amp; Norvig §3.6.1–3.6.2 · Slides 03',
    bouw(root) {
      tekst(root, `<h2>Het recept</h2>
        <p>Een robot rijdt in een gebouw van S naar G. Er staan muren in de weg. Hoe lang de kortste weg is, weet je niet zonder te zoeken.</p>
        <p>Doe nu alsof er <b>geen muren</b> zijn. Dan is het antwoord makkelijk: de Manhattan distance. En met muren kan de weg enkel <b>even lang of langer</b> zijn. Je schatting is dus nooit te hoog: ze is admissible.</p>
        ${kader('Relaxed problem', '<p>Hetzelfde probleem, maar met minder regels. De kost van zijn <b>beste oplossing</b> is een admissible heuristic voor het echte probleem.</p>')}
        <p><b>Waarom werkt dat altijd?</b> Laat je regels weg, dan mag er meer. Elke echte oplossing blijft geldig, en misschien komt er een kortere bij. De beste oplossing wordt dus nooit duurder.</p>
        <p>Straight-line distance is hetzelfde idee: doe alsof je niet op de weg moet blijven.</p>
        <h2>Toegepast op de 8-puzzel</h2>
        <p>De regel is: een tegel mag van vakje X naar vakje Y als X <b>naast</b> Y ligt én Y <b>leeg</b> is. Laat je voorwaarden weg, dan krijg je twee heuristics:</p>`);
      add(root, `<section class="vak">${tabel(['Je laat weg', 'Dan mag een tegel', 'Aantal zetten = heuristic'], [['beide voorwaarden', 'naar elk vakje springen', '<b>h<sub>1</sub></b>: het aantal tegels dat fout ligt'], ['enkel “Y is leeg”', 'over andere tegels schuiven', '<b>h<sub>2</sub></b>: de som van de Manhattan distances van elke tegel tot zijn plaats']])}</section>`);
      tekst(root, `<p>Het lege vakje telt nooit mee. Verschuif tegels en vergelijk beide schattingen met het echte aantal zetten.</p>`);
      bord(root);
      tekst(root, `<p>Beide schattingen zijn nooit hoger dan het echte aantal.</p>
        <p>Let op: je berekent h voor <b>elke</b> knoop. Het makkelijke probleem moet je dus snel kunnen oplossen, zonder zelf te zoeken.</p>
        <h2>Welke is de beste?</h2>
        <p>De hoogste, zolang ze admissible blijft. Hoe dichter h bij de echte kost ligt, hoe beter de tip.</p>
        <p>Een foute tegel telt bij h<sub>1</sub> voor 1, en bij h<sub>2</sub> voor minstens 1. Dus is h<sub>2</sub>(n) ≥ h<sub>1</sub>(n) voor elke n. We zeggen: h<sub>2</sub> <b>domineert</b> h<sub>1</sub>. A* met h<sub>2</sub> werkt dan nooit meer knopen uit, op knopen met gelijke f na.</p>
        <h2>Hoe meet je het verschil?</h2>
        <p>Tel hoeveel knopen A* maakt. Noem dat aantal N, en s de diepte van de oplossing. Om puzzels van verschillende lengte te vergelijken, reken je dat om naar de <b>effective branching factor b*</b>: hoeveel successors zou elke knoop hebben in een regelmatige boom van diepte s met evenveel knopen?</p>
        <p class="formule">N + 1 = 1 + b* + (b*)<sup>2</sup> + … + (b*)<sup>s</sup></p>
        <p>Voorbeeld: een oplossing op diepte 5 met 52 knopen geeft b* = ${komma(effectief(52, 5), 2)}. Bij b* = 1 zou A* recht naar het doel gaan.</p>`);
      const z = demo(root, 'Tel de knopen', '<p>Je toestel lost de puzzel drie keer op. Bij h = 0 krijgt A* geen enkele tip.</p>'), u = document.createElement('div'); u.style.marginTop = '12px';
      keuze(z, 'Bord', BORDEN.map(b => b.slice(0, 2)), 'midden', k => {
        const van = BORDEN.find(b => b[0] === k)[2], uit = [['h = 0', () => 0], ['h₁', h1], ['h₂', h2]].map(([n, h]) => [n, tel(van, h)]);
        u.innerHTML = `<p>De kortste oplossing telt ${uit[0][1].s} zetten.</p>` + tabel(['Heuristic', 'Gemaakte knopen (N)', 'b*'], uit.map(([n, r]) => [n, groep(r.n), komma(effectief(r.n, r.s), 2)]));
      });
      z.append(u);
      tekst(root, `<h2>Meerdere heuristics combineren</h2>
        <p>Heb je er twee, en is geen van beide altijd de beste? Neem dan telkens de hoogste:</p>
        <p class="formule">h(n) = max(h<sub>1</sub>(n), h<sub>2</sub>(n))</p>
        <p>Zijn beide nooit te hoog, dan is de hoogste van de twee dat ook niet. En ze domineert ze allebei.</p>
        <p>De <b>som</b> mag niet zomaar. Ligt er maar één tegel fout, op één zet van zijn plaats, dan is h<sub>1</sub> = 1 en h<sub>2</sub> = 1. De som is 2, maar er is maar 1 zet nodig.</p>`);
      check(root, 'Een ridder springt op een schaakbord naar een doel. Welke heuristic volgt uit een relaxed problem?', [
        ['Het aantal sprongen van de beste oplossing met minder verboden velden', 'Minder verboden velden betekent minder beperkingen. Die oplossing is nooit langer dan de echte.'],
        ['Het aantal sprongen van de beste oplossing met meer verboden velden', 'Dat maakt het moeilijker. De schatting kan dan te hoog zijn.'],
        ['Het aantal sprongen van een willekeurige oplossing', 'Je hebt de beste oplossing van het makkelijke probleem nodig.'],
      ], 0);
    },
  });
})();

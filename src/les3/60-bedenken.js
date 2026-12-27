/* Les 3 · deel 10: goede heuristieken bedenken, met de 8-puzzel */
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
  deel(3, 10, 'bedenken', 'Een goede heuristiek bedenken', {
    lead: 'Een toelaatbare heuristiek hoef je niet te raden. Er is een recept: maak het probleem makkelijker, en los dát op.',
    bron: 'Russell &amp; Norvig §3.6.1–3.6.2 · Slides 03',
    bouw(root) {
      tekst(root, `<h2>Twee heuristieken voor de 8-puzzel</h2>
        <ul><li><b>h<sub>1</sub></b>: het aantal tegels dat fout ligt. Het lege vakje telt niet mee.</li><li><b>h<sub>2</sub></b>: de som van de Manhattan-afstanden van elke tegel tot zijn plaats.</li></ul>
        <p>Beide zijn toelaatbaar. Elke foute tegel moet minstens één keer schuiven, dus h<sub>1</sub> is nooit te hoog. En elke zet brengt één tegel hoogstens één vakje dichter, dus h<sub>2</sub> ook niet.</p>`);
      bord(root);
      tekst(root, `<h2>Het recept: maak het makkelijker</h2>
        <p>De echte regel van de puzzel is: een tegel mag van vakje X naar vakje Y als X naast Y ligt <b>én</b> Y leeg is. Laat nu voorwaarden weg:</p>`);
      add(root, `<section class="vak">${tabel(['Welke regel blijft over?', 'Hoeveel zetten kost dat?'], [['X ligt naast Y (tegels mogen over elkaar)', 'De Manhattan-afstand van elke tegel: <b>h<sub>2</sub></b>'], ['Geen enkele (tegels mogen springen)', 'Eén zet per foute tegel: <b>h<sub>1</sub></b>']])}</section>`);
      tekst(root, `${kader('Versoepeld probleem (relaxed problem)', '<p>Hetzelfde probleem met minder beperkingen. De kost van zijn <b>beste oplossing</b> is een toelaatbare heuristiek voor het echte probleem. Ze is ook consistent.</p>')}
        <p><b>Waarom toelaatbaar?</b> Er komen enkel acties bij. Elke oplossing van het echte probleem werkt dus ook in het makkelijke. De beste oplossing daar is even goed of beter, maar nooit slechter.</p>
        <p>Vogelvlucht is hetzelfde idee: doe alsof je niet aan de wegen gebonden bent.</p>
        <p>Let wel op: het versoepelde probleem moet je snel kunnen oplossen, zonder zelf te zoeken. Je doet het voor elke knoop.</p>
        <h2>Welke is de beste?</h2>
        <p>Een foute tegel telt bij h<sub>1</sub> voor 1, en bij h<sub>2</sub> voor minstens 1. Dus is h<sub>2</sub>(n) ≥ h<sub>1</sub>(n) voor elke n. We zeggen: h<sub>2</sub> <b>domineert</b> h<sub>1</sub>. A* met h<sub>2</sub> werkt nooit meer knopen uit, op knopen met gelijke f na.</p>
        <p>Een maat voor de kwaliteit is de <b>effectieve vertakking b*</b>. Stel dat A* N knopen maakt en de oplossing op diepte s vindt. Dan is b* de vertakking van een regelmatige boom die er even groot is:</p>
        <p class="formule">N + 1 = 1 + b* + (b*)<sup>2</sup> + … + (b*)<sup>s</sup></p>
        <p>Hoe dichter b* bij 1, hoe gerichter het zoeken.</p>`);
      const z = demo(root, 'Tel de knopen', '<p>Je toestel lost de puzzel drie keer op. Bij h = 0 krijgt A* geen enkele tip.</p>'), u = document.createElement('div'); u.style.marginTop = '12px';
      keuze(z, 'Bord', BORDEN.map(b => b.slice(0, 2)), 'midden', k => {
        const van = BORDEN.find(b => b[0] === k)[2], uit = [['h = 0', () => 0], ['h₁', h1], ['h₂', h2]].map(([n, h]) => [n, tel(van, h)]);
        u.innerHTML = `<p>De kortste oplossing telt ${uit[0][1].s} zetten.</p>` + tabel(['Heuristiek', 'Gemaakte knopen (N)', 'b*'], uit.map(([n, r]) => [n, groep(r.n), komma(effectief(r.n, r.s), 2)]));
      });
      z.append(u);
      tekst(root, `<h2>Meerdere heuristieken combineren</h2>
        <p>Heb je er twee, en is geen van beide altijd de beste? Neem dan telkens de hoogste:</p>
        <p class="formule">h(n) = max(h<sub>1</sub>(n), h<sub>2</sub>(n))</p>
        <p>Zijn h<sub>1</sub> en h<sub>2</sub> toelaatbaar, dan is het maximum dat ook. En het domineert ze allebei. De <b>som</b> nemen mag niet zomaar: die kan te hoog zijn.</p>`);
      check(root, 'Een ridder springt op een schaakbord naar een doel. Welke heuristiek volgt uit een versoepeld probleem?', [
        ['Het aantal sprongen van de beste oplossing met minder verboden velden', 'Minder verboden velden betekent minder beperkingen. Die oplossing is nooit langer dan de echte.'],
        ['Het aantal sprongen van de beste oplossing met meer verboden velden', 'Dat maakt het moeilijker. De schatting kan dan te hoog zijn.'],
        ['Het aantal sprongen van een willekeurige oplossing', 'Je hebt de beste oplossing van het makkelijke probleem nodig.'],
      ], 0);
    },
  });
})();

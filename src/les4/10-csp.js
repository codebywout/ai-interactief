/* Les 4 · deel 1 tot 3: wat is een CSP, welke soorten zijn er, en hoe formuleer je er een */
deel(4, 1, 'csp', 'Van zoeken naar constraints', {
  lead: 'Tot nu toe was een toestand een zwarte doos: je kon enkel vragen of ze een doel was. Nu kijken we erin. Dan zie je veel vroeger dat iets niet kan lukken.',
  bron: 'Russell &amp; Norvig §6.1 · Slides 04',
  bouw(root) {
    tekst(root, `<h2>Voorbeeld: kleur Australië</h2>
      <p>Geef elk gebied een kleur: rood, groen of blauw. Buren mogen nooit dezelfde kleur hebben. Klik op een gebied om van kleur te wisselen.</p>`);
    const el = add(root, `<section class="vak spel">${spelkop('Kleur de kaart')}<div data-k></div><div class="bericht" role="status"></div>${spelvoet({ terug: false })}</section>`), csp = australie(); let toe = {};
    const teken = () => {
      const fout = GRENZEN.filter(([a, b]) => toe[a] && toe[a] === toe[b]), n = Object.keys(toe).length, klaar = n === 7 && !fout.length;
      $('[data-k]', el).innerHTML = kaartAU(toe, { klik: 1, fout: fout.flat() }); $('[data-opnieuw]', el).disabled = !n; $('[data-los]', el).disabled = klaar; losKnop(el);
      meld(el, fout.length ? 'laat' : klaar ? 'goed' : '', fout.length ? `Zelfde kleur bij buren: ${lijst(fout.map(f => `<b>${f.join(' en ')}</b>`))}.` : klaar ? 'Dit is een oplossing.' : n ? 'Tot nu toe klopt alles.' : 'Nog geen enkel gebied heeft een kleur.', '', `${n} van 7`);
    };
    opKnoop($('[data-k]', el), v => { const k = [undefined, 'R', 'G', 'B'], n = k[(k.indexOf(toe[v]) + 1) % 4]; if (n) toe[v] = n; else delete toe[v]; teken(); });
    $('.spelvoet', el).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; toe = b.hasAttribute('data-los') ? zoekCsp(csp).toe : {}; teken(); });
    teken();
    tekst(root, `<h2>Drie onderdelen</h2>
      ${kader('Constraint satisfaction problem (CSP)', '<p>Een CSP bestaat uit <b>variabelen</b>, een <b>domein</b> per variabele (de mogelijke waarden), en <b>constraints</b> (voorwaarden: welke combinaties mogen).</p>')}`);
    add(root, `<section class="vak">${tabel(['Onderdeel', 'In het voorbeeld'], [['<b>Variabelen</b>', `De zeven gebieden: ${Object.entries(LANDEN).map(([k, n]) => `${k} (${n})`).join(', ')}`], ['<b>Domein</b>', '{rood, groen, blauw}, voor elk gebied hetzelfde'], ['<b>Constraints</b>', 'Voor elk paar buren: WA ≠ NT, WA ≠ SA, enzovoort. Dat zijn er negen.']])}</section>`);
    tekst(root, `<p>Je kan een constraint op twee manieren schrijven. <b>Impliciet</b>: WA ≠ NT. Of <b>expliciet</b>, met alle toegelaten paren: (rood, groen), (rood, blauw), (groen, rood), enzovoort.</p>
      <h2>Toewijzingen</h2>
      <p>Een <b>toewijzing</b> geeft een waarde aan een of meer variabelen, zoals {WA = rood, NT = groen}.</p>
      <ul><li><b>Consistent</b>: ze schendt geen enkele constraint.</li><li><b>Volledig</b>: elke variabele heeft een waarde. Anders is ze <b>gedeeltelijk</b>.</li></ul>
      <p>Een <b>oplossing</b> is een toewijzing die volledig én consistent is.</p>
      <h2>Wat is er anders dan bij zoeken?</h2>`);
    add(root, `<section class="vak">${tabel(['', 'Zoeken (les 2 en 3)', 'CSP'], [['<b>Wat zoek je?</b>', 'De weg naar het doel', 'Het doel zelf. De volgorde maakt niet uit.'], ['<b>Toestand</b>', 'Een zwarte doos', 'Waarden voor variabelen'], ['<b>Doeltest</b>', 'Ja of nee, achteraf', 'Een lijst constraints, die je onderweg al kan controleren'], ['<b>Hulp</b>', 'Een heuristiek per probleem', 'Algemene technieken voor elke CSP']])}</section>`);
    tekst(root, `<p>Kies je bijvoorbeeld SA = blauw, dan mag geen van de vijf buren nog blauw zijn. Voor die vijf blijven er 2<sup>5</sup> = 32 combinaties over in plaats van 3<sup>5</sup> = 243. Zonder iets te proberen is 87 % van het werk weg.</p>`);
    check(root, 'Welke toewijzing is consistent, maar niet volledig?', [
      ['{WA = rood, NT = rood}', 'Niet consistent: WA en NT zijn buren.'], ['{WA = rood, V = rood}', 'WA en V zijn geen buren, en vijf gebieden hebben nog geen kleur.'], ['Geen van beide', 'Een van de twee schendt geen enkele constraint.'],
    ], 1);
  },
});

deel(4, 2, 'soorten', 'Soorten variabelen en constraints', {
  lead: 'Niet elke CSP is even eenvoudig. Het soort domein en het soort constraint bepalen welke technieken werken.',
  bron: 'Russell &amp; Norvig §6.1.3 · Slides 04',
  bouw(root) {
    tekst(root, `<h2>De constraintgraaf</h2><p>Teken een punt voor elke variabele, en een lijn tussen twee variabelen die samen in een constraint zitten.</p>`);
    add(root, `<section class="vak">${netCsp(PLEK, GRENZEN, { breed: 1.2 })}</section>`);
    tekst(root, `<p>Je ziet meteen dat T (Tasmanië) nergens aan vasthangt. Je kan het apart oplossen. En SA heeft de meeste buren. De algoritmes van deze les gebruiken zulke dingen.</p>
      <h2>Hoeveel variabelen per constraint?</h2>`);
    add(root, `<section class="vak">${tabel(['Soort', 'Variabelen', 'Voorbeeld'], [['<b>Unair</b>', '1', 'SA ≠ groen. Je kan groen gewoon uit het domein van SA halen.'], ['<b>Binair</b>', '2', 'SA ≠ WA. Dit is een lijn in de graaf.'], ['<b>Hogere orde</b>', '3 of meer', 'Y ligt tussen X en Z'], ['<b>Globaal</b>', 'eender hoeveel', '<b>Alldiff</b>(A, B, C, D): alle waarden zijn verschillend']])}</section>`);
    tekst(root, `<p>Een <b>binaire CSP</b> heeft enkel unaire en binaire constraints. Enkel die kan je als gewone graaf tekenen. Met genoeg hulpvariabelen kan je elke CSP met eindige domeinen binair maken. Daarom gaan de meeste algoritmes over binaire CSP’s.</p>
      <p>Toch is een globale constraint vaak beter. Alldiff over 9 variabelen is korter dan 36 keer ≠, en er bestaan snellere algoritmes voor.</p>
      <h2>Welke domeinen?</h2>`);
    add(root, `<section class="vak">${tabel(['Domein', 'Voorbeeld', 'Oplosbaar?'], [['<b>Discreet en eindig</b>', 'Kleuren. Bij n variabelen met d waarden zijn er d<sup>n</sup> volledige toewijzingen.', 'Ja, maar in het slechtste geval exponentieel'], ['<b>Discreet en oneindig</b>', 'Begintijd van een taak, zonder einddatum', 'Lineaire constraints wel, voor niet-lineaire bestaat er geen algemeen algoritme'], ['<b>Continu</b>', 'Waarnemingen van een ruimtetelescoop plannen', 'Lineaire constraints snel, met lineair programmeren']])}</section>`);
    tekst(root, `<h2>Voorkeuren</h2>
      <p>Alle constraints tot nu toe zijn <b>hard</b>: ze moeten kloppen. Een <b>voorkeur</b> (zachte constraint) mag je schenden, tegen een kost. “Prof. R geeft liever les in de voormiddag” is zo’n voorkeur. Dan zoek je de oplossing met de laagste kost.</p>
      <h2>Waar gebruik je dit?</h2>
      <p>Uurroosters, verplegers verdelen over diensten, treinen en fabrieken plannen, chips ontwerpen, fouten opsporen in toestellen.</p>`);
    quiz(root, 'Welke soort constraint?', [
      { v: 'De vergadering begint niet voor 9 uur.', juist: 0, uitleg: 'Eén variabele: het beginuur.', opties: [['Unair'], ['Binair'], ['Hogere orde']] },
      { v: 'Het wiel moet erop voor de wieldop.', juist: 1, uitleg: 'Twee begintijden: wiel + duur ≤ wieldop.', opties: [['Unair'], ['Binair'], ['Hogere orde']] },
      { v: 'Vier ploegen tellen samen hoogstens 10 mensen.', juist: 2, uitleg: 'Vier variabelen in één constraint.', opties: [['Unair'], ['Binair'], ['Hogere orde']] },
    ]);
  },
});

/* Damebord: q[r] = kolom van de dame in rij r, of null */
const bordDames = (q, { klik, fout = [] } = {}) => `<div class="damebord" style="--n:${q.length}">${q.flatMap((k, r) => q.map((_, c) => `<${klik ? 'button type="button"' : 'span'} class="${(r + c) % 2 ? 'donker' : ''}${k === c && fout.includes(r) ? ' fout' : ''}" ${klik ? `data-r="${r}" data-c="${c}" aria-label="Rij ${r + 1}, kolom ${c + 1}${k === c ? ', dame' : ''}"` : ''}>${k === c ? '♛' : ''}</${klik ? 'button' : 'span'}>`)).join('')}</div>`;
const damesFout = q => [...new Set(q.flatMap((a, i) => q.flatMap((b, j) => i < j && a !== null && b !== null && (a === b || Math.abs(a - b) === j - i) ? [i, j] : [])))];
deel(4, 3, 'formuleren', 'Een CSP formuleren', {
  lead: 'Hetzelfde probleem kan je op verschillende manieren opschrijven. Goede variabelen maken het soms duizenden keren makkelijker.',
  bron: 'Russell &amp; Norvig §6.1.2–6.1.3 · Slides 04',
  bouw(root) {
    tekst(root, `<h2>Voorbeeld 1: dames op een schaakbord</h2>
      <p>Zet 4 dames op een bord van 4 bij 4, zodat geen enkele een andere aanvalt. Een dame valt aan langs haar rij, haar kolom en haar diagonalen.</p>`);
    const el = add(root, `<section class="vak spel">${spelkop('Vier dames')}<div data-b></div><div class="bericht" role="status"></div>${spelvoet({ terug: false })}</section>`); let q = [null, null, null, null];
    const teken = () => { const f = damesFout(q), n = q.filter(x => x !== null).length, klaar = n === 4 && !f.length; $('[data-b]', el).innerHTML = bordDames(q, { klik: 1, fout: f }); $('[data-opnieuw]', el).disabled = !n; $('[data-los]', el).disabled = klaar; losKnop(el); meld(el, f.length ? 'laat' : klaar ? 'goed' : '', f.length ? `De dames in rij ${lijst(f.map(r => r + 1).sort())} vallen elkaar aan.` : klaar ? 'Gelukt.' : 'Klik op een vakje om een dame te zetten. Elke rij krijgt er één.', '', `${n} van 4`); };
    el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const { r, c } = b.dataset; if (r) q[r] = q[r] === +c ? null : +c; else q = b.hasAttribute('data-los') ? [1, 3, 0, 2] : [null, null, null, null]; teken(); if (r) $(`[data-r="${r}"][data-c="${c}"]`, el).focus({ preventScroll: true }); });
    teken();
    tekst(root, '<p>Je kan dit op twee manieren opschrijven, voor een bord van n bij n:</p>');
    add(root, `<section class="vak">${tabel(['', 'Manier 1', 'Manier 2'], [['<b>Variabelen</b>', 'X<sub>i,j</sub> voor elk vakje', 'Q<sub>i</sub> voor elke rij'], ['<b>Domein</b>', '{0, 1}: staat er een dame?', '{1, …, n}: in welke kolom staat de dame?'], ['<b>Constraints</b>', 'Nooit twee dames op een lijn, en samen n dames', 'Q<sub>i</sub> ≠ Q<sub>j</sub> en |Q<sub>i</sub> − Q<sub>j</sub>| ≠ |i − j|'], ['<b>Toewijzingen bij n = 4</b>', '2<sup>16</sup> = 65 536', ['4<sup>4</sup> = 256', 'ok']]])}</section>`);
    tekst(root, `<p>In manier 2 zit de regel “één dame per rij” al in de variabelen. De tweede constraint gaat over de diagonalen: twee dames staan op dezelfde diagonaal als ze evenveel kolommen als rijen uit elkaar staan.</p>
      <h2>Voorbeeld 2: rekenen met letters</h2>
      <p>Elke letter is een ander cijfer, en de som moet kloppen. T en F zijn niet 0.</p>`);
    const L = [...'TWOFUR'], z = add(root, `<section class="vak spel">${spelkop('TWO + TWO = FOUR')}<div class="letterkies">${L.map(l => `<label>${l}<select data-l="${l}"><option value="">?</option>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<option>${i}</option>`).join('')}</select></label>`).join('')}</div><pre class="codeblok" data-som style="margin:0"></pre><div data-t></div><div class="bericht" role="status"></div>${spelvoet({ terug: false })}</section>`);
    const reken = () => {
      const v = Object.fromEntries(L.map(l => [l, $(`[data-l=${l}]`, z).value])), h = (...l) => l.every(x => v[x] !== ''), g = l => +v[l], s = l => v[l] || l, vol = h(...L);
      const dub = L.filter((l, i) => v[l] !== '' && L.some((m, j) => i !== j && v[m] === v[l])), c1 = h('O') ? Math.floor(2 * g('O') / 10) : null, c2 = c1 !== null && h('W') ? Math.floor((2 * g('W') + c1) / 10) : null, c3 = c2 !== null && h('T') ? Math.floor((2 * g('T') + c2) / 10) : null;
      const C = [['Alldiff(T, W, O, F, U, R)', dub.length ? false : vol ? true : null], ['T ≠ 0 en F ≠ 0', (h('T') && !g('T')) || (h('F') && !g('F')) ? false : h('T', 'F') ? true : null], ['O + O = R + 10 · C₁', h('O', 'R') ? 2 * g('O') === g('R') + 10 * c1 : null], ['C₁ + W + W = U + 10 · C₂', h('O', 'W', 'U') ? c1 + 2 * g('W') === g('U') + 10 * c2 : null], ['C₂ + T + T = O + 10 · C₃', h('O', 'W', 'T') ? c2 + 2 * g('T') === g('O') + 10 * c3 : null], ['C₃ = F', h('F') && c3 !== null ? c3 === g('F') : null]];
      $('[data-som]', z).textContent = `   ${s('T')} ${s('W')} ${s('O')}\n+  ${s('T')} ${s('W')} ${s('O')}\n---------\n ${s('F')} ${s('O')} ${s('U')} ${s('R')}`;
      $('[data-t]', z).innerHTML = tabel(['Constraint', ''], C.map(([n, ok]) => [n, [ok === null ? 'nog open' : ok ? 'klopt' : 'klopt niet', ok === null ? 'zacht' : ok ? 'ja' : 'nee']]));
      const klaar = C.every(c => c[1]), fout = C.some(c => c[1] === false);
      losKnop(z); $('[data-los]', z).disabled = klaar; $('[data-opnieuw]', z).disabled = L.every(l => v[l] === '');
      meld(z, klaar ? 'goed' : fout ? 'laat' : '', klaar ? 'De som klopt.' : fout ? 'Er is een constraint geschonden.' : 'Tip: F is wat je overdraagt uit de laatste kolom. Wat kan dat enkel zijn?');
    };
    z.addEventListener('change', reken); $('.spelvoet', z).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; L.forEach((l, i) => { $(`[data-l=${l}]`, z).value = b.hasAttribute('data-los') ? '734168'[i] : ''; }); reken(); }); reken();
    tekst(root, `<p>C<sub>1</sub>, C<sub>2</sub> en C<sub>3</sub> zijn <b>hulpvariabelen</b>: wat je overdraagt naar de volgende kolom. Zo krijg je per kolom één kleine constraint in plaats van één grote.</p>
      <h2>Voorbeeld 3: een auto monteren</h2>
      <p>De variabelen zijn de begintijden van de taken, in minuten. Een as plaatsen duurt 10 minuten en moet voor het wiel:</p>
      <p class="formule">As<sub>voor</sub> + 10 ≤ Wiel<sub>voor</sub></p>
      <p>Is er maar één toestel om assen te plaatsen, dan mogen de twee assen niet tegelijk:</p>
      <p class="formule">As<sub>voor</sub> + 10 ≤ As<sub>achter</sub> <b>of</b> As<sub>achter</sub> + 10 ≤ As<sub>voor</sub></p>
      <p>Moet alles klaar zijn in 30 minuten, dan is het domein {0, 1, …, 30}.</p>
      <h2>Voorbeeld 4: sudoku</h2>
      <p>De variabelen zijn de 81 vakjes, met domein {1, …, 9}. De constraints zijn 27 keer Alldiff: voor elke rij, elke kolom en elk blok.</p>`);
    check(root, 'Zes studenten kiezen elk een van vier thesisonderwerpen. Elk onderwerp mag hoogstens twee keer. Wat zijn goede variabelen?', [
      ['De zes studenten, met de onderwerpen als domein', 'Elke student krijgt dan vanzelf precies één onderwerp.'], ['De vier onderwerpen, met de studenten als domein', 'Een variabele heeft maar één waarde, maar een onderwerp kan twee studenten hebben.'], ['Eén variabele met alle verdelingen', 'Dan ben je de structuur kwijt en kan je niets vroeg controleren.'],
    ], 0);
  },
});

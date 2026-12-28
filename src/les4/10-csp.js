/* Les 4 · deel 1 tot 3: wat is een CSP, welke soorten zijn er, en hoe formuleer je er een */
deel(4, 1, 'csp', 'Van zoeken naar constraints', {
  lead: 'In les 2 en 3 kon je over een toestand enkel vragen of ze het doel was. Nu bestaat een toestand uit onderdelen die je apart kan controleren. Daardoor merk je vroeger dat een keuze niet kan lukken.',
  bron: 'Russell &amp; Norvig §6.1 · Slides 04',
  bouw(root) {
    tekst(root, `<h2>Voorbeeld: kleur Australië</h2>
      <p>Geef elk gebied een kleur: rood, groen of blauw. Twee gebieden die aan elkaar grenzen, noemen we <b>buren</b>. Buren mogen nooit dezelfde kleur hebben. Klik op een gebied om van kleur te wisselen.</p>`);
    const el = add(root, `<section class="vak spel">${spelkop('Kleur de kaart')}<div data-k></div><div class="bericht" role="status"></div>${spelvoet({ terug: false })}</section>`), csp = australie(); let toe = {};
    const teken = () => {
      const fout = GRENZEN.filter(([a, b]) => toe[a] && toe[a] === toe[b]), n = Object.keys(toe).length, klaar = n === 7 && !fout.length;
      $('[data-k]', el).innerHTML = kaartAU(toe, { klik: 1, fout: fout.flat() }); $('[data-opnieuw]', el).disabled = !n; $('[data-los]', el).disabled = klaar; losKnop(el);
      meld(el, fout.length ? 'laat' : klaar ? 'goed' : '', fout.length ? `Zelfde kleur bij buren: ${lijst(fout.map(f => `<b>${f.join(' en ')}</b>`))}.` : klaar ? 'Dit is een oplossing.' : n ? 'Er zijn nog geen buren met dezelfde kleur.' : 'Nog geen enkel gebied heeft een kleur.', '', `${n} van 7`);
    };
    opKnoop($('[data-k]', el), v => { const k = [undefined, 'R', 'G', 'B'], n = k[(k.indexOf(toe[v]) + 1) % 4]; if (n) toe[v] = n; else delete toe[v]; teken(); });
    $('.spelvoet', el).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; toe = b.hasAttribute('data-los') ? zoekCsp(csp).toe : {}; teken(); });
    teken();
    tekst(root, `<h2>Drie onderdelen</h2>
      <p>Bij het kleuren moest je zeven dingen kiezen, had je telkens drie mogelijkheden, en golden er voorwaarden. Een probleem met die drie onderdelen heet een CSP.</p>
      ${kader('Constraint satisfaction problem (CSP)', '<p>Een CSP bestaat uit <b>variabelen</b> (wat je moet kiezen), een <b>domain</b> per variabele (de waarden waaruit je kan kiezen) en <b>constraints</b> (voorwaarden die zeggen welke waarden samen mogen).</p>')}`);
    add(root, `<section class="vak">${tabel(['Onderdeel', 'In het voorbeeld'], [['<b>Variabelen</b>', `De zeven gebieden: ${Object.entries(LANDEN).map(([k, n]) => `${k} (${n})`).join(', ')}`], ['<b>Domain</b>', '{rood, groen, blauw}, voor elk gebied hetzelfde'], ['<b>Constraints</b>', 'Voor elk paar buren: WA ≠ NT, WA ≠ SA, enzovoort. Dat zijn er negen.']])}</section>`);
    tekst(root, `<p>Het teken ≠ betekent “is verschillend van”. Je kan een constraint op twee manieren schrijven. <b>Impliciet</b> geef je een regel, zoals WA ≠ NT. <b>Expliciet</b> som je alle toegelaten paren op: (rood, groen), (rood, blauw), (groen, rood), enzovoort.</p>
      <h2>Assignments</h2>
      <p>Een <b>assignment</b> geeft een waarde aan een of meer variabelen, zoals {WA = rood, NT = groen}.</p>
      <ul><li>Een assignment is <b>consistent</b> als ze geen enkele constraint schendt.</li><li>Een assignment is <b>complete</b> als elke variabele een waarde heeft. Heeft nog niet elke variabele een waarde, dan is de assignment <b>partial</b>.</li></ul>
      <p>Een <b>oplossing</b> is een assignment die complete én consistent is.</p>
      <h2>Wat is er anders dan bij zoeken?</h2>`);
    add(root, `<section class="vak">${tabel(['', 'Zoeken (les 2 en 3)', 'CSP'], [['<b>Wat zoek je?</b>', 'De weg naar het doel', 'Het doel zelf. In welke volgorde je de waarden kiest, maakt niet uit.'], ['<b>Toestand</b>', 'Eén geheel, waar je niet in kan kijken', 'Een assignment: waarden voor variabelen'], ['<b>Goal test</b>', 'Geeft enkel ja of nee', 'Een lijst constraints, die je ook bij een partial assignment al kan controleren'], ['<b>Hulp</b>', 'Een heuristic die je per probleem bedenkt', 'Technieken die voor elke CSP werken']])}</section>`);
    tekst(root, `<p>Kies je bijvoorbeeld SA = blauw, dan mag geen van de vijf buren nog blauw zijn. Voor die vijf blijven er 2<sup>5</sup> = 32 combinaties over in plaats van 3<sup>5</sup> = 243. Door die ene constraint te gebruiken valt dus 87 % van de combinaties weg, zonder dat je ze moet proberen.</p>`);
    check(root, 'Welke assignment is consistent, maar niet complete?', [
      ['{WA = rood, NT = rood}', 'Niet consistent: WA en NT zijn buren.'], ['{WA = rood, V = rood}', 'WA en V zijn geen buren, en vijf gebieden hebben nog geen kleur.'], ['Geen van beide', 'Een van de twee schendt geen enkele constraint.'],
    ], 1);
  },
});

deel(4, 2, 'soorten', 'Soorten variabelen en constraints', {
  lead: 'Niet elke CSP is even eenvoudig. Welke technieken je kan gebruiken, hangt af van het soort domain en het soort constraint.',
  bron: 'Russell &amp; Norvig §6.1.3 · Slides 04',
  bouw(root) {
    tekst(root, `<h2>De constraint graph</h2><p>Teken een punt voor elke variabele, en een lijn tussen twee variabelen die samen in een constraint zitten.</p>`);
    add(root, `<section class="vak">${netCsp(PLEK, GRENZEN, { breed: 1.2 })}</section>`);
    tekst(root, `<p>In de graaf zie je twee dingen. T (Tasmanië) heeft geen lijnen, dus je kan de kleur van T kiezen zonder naar de andere gebieden te kijken. SA heeft de meeste lijnen, dus de kleur van SA beperkt de meeste andere gebieden. De algoritmes van deze les gebruiken zulke informatie.</p>
      <h2>Hoeveel variabelen per constraint?</h2>`);
    add(root, `<section class="vak">${tabel(['Soort', 'Variabelen', 'Voorbeeld'], [['<b>Unary</b>', '1', 'SA ≠ groen. Je kan groen gewoon uit het domain van SA halen.'], ['<b>Binary</b>', '2', 'SA ≠ WA. Dit is een lijn in de graaf.'], ['<b>Higher-order</b>', '3 of meer', 'Y ligt tussen X en Z'], ['<b>Global</b>', 'eender hoeveel', '<b>Alldiff</b>(A, B, C, D): alle waarden zijn verschillend']])}</section>`);
    tekst(root, `<p>Een <b>binary CSP</b> heeft enkel unary en binary constraints. Enkel zo’n CSP kan je als gewone graaf tekenen, want een lijn verbindt precies twee variabelen. Je kan elke CSP met eindige domains omzetten naar een binary CSP door extra variabelen toe te voegen. Zulke hulpvariabelen heten <b>auxiliary variables</b>. Daarom volstaat het dat de meeste algoritmes enkel met binary CSP’s werken.</p>
      <p>Toch is een global constraint vaak beter. Eén Alldiff over 9 variabelen vervangt 36 constraints met ≠, één voor elk paar. Bovendien bestaan er voor Alldiff aparte, snellere algoritmes.</p>
      <h2>Welke domains?</h2>`);
    add(root, `<section class="vak">${tabel(['Domain', 'Voorbeeld', 'Oplosbaar?'], [['<b>Discrete en eindig</b>', 'Kleuren. Bij n variabelen met d waarden zijn er d<sup>n</sup> complete assignments.', 'Ja, maar in het slechtste geval groeit de rekentijd exponentieel met n'], ['<b>Discrete en oneindig</b>', 'Begintijd van een taak, zonder einddatum', 'Ja bij lineaire constraints, zoals X + 5 ≤ Y. Voor niet-lineaire constraints bestaat er geen algemeen algoritme.'], ['<b>Continuous</b> (alle reële getallen in een interval)', 'De begintijden van waarnemingen met een ruimtetelescoop', 'Ja, en snel bij lineaire constraints. Die techniek heet linear programming.']])}</section>`);
    tekst(root, `<h2>Preferences</h2>
      <p>Alle constraints tot nu toe zijn <b>hard</b>: een oplossing mag ze niet schenden. Een <b>preference</b> (of soft constraint) mag je wel schenden, maar dat heeft een kost. “Prof. R geeft liever les in de voormiddag” is zo’n preference. Je zoekt dan de oplossing met de laagste totale kost.</p>
      <h2>Waar gebruik je dit?</h2>
      <p>Voorbeelden zijn uurroosters maken, verplegers verdelen over diensten, treinen en fabrieken plannen, chips ontwerpen en fouten opsporen in toestellen.</p>`);
    quiz(root, 'Welke soort constraint?', [
      { v: 'De vergadering begint niet voor 9 uur.', juist: 0, uitleg: 'Eén variabele: het beginuur.', opties: [['Unary'], ['Binary'], ['Higher-order']] },
      { v: 'Het wiel moet erop voor de wieldop.', juist: 1, uitleg: 'Twee begintijden: wiel + duur ≤ wieldop.', opties: [['Unary'], ['Binary'], ['Higher-order']] },
      { v: 'Vier ploegen tellen samen hoogstens 10 mensen.', juist: 2, uitleg: 'Vier variabelen in één constraint.', opties: [['Unary'], ['Binary'], ['Higher-order']] },
    ]);
  },
});

const damesFout = q => [...new Set(q.flatMap((a, i) => q.flatMap((b, j) => i < j && a !== null && b !== null && (a === b || Math.abs(a - b) === j - i) ? [i, j] : [])))];
deel(4, 3, 'formuleren', 'Een CSP formuleren', {
  lead: 'Hetzelfde probleem kan je op verschillende manieren opschrijven. Met goed gekozen variabelen moet je veel minder assignments bekijken.',
  bron: 'Russell &amp; Norvig §6.1.2–6.1.3 · Slides 04',
  bouw(root) {
    tekst(root, `<h2>Voorbeeld 1: dames op een schaakbord</h2>
      <p>Zet 4 dames op een bord van 4 bij 4, zodat geen enkele een andere aanvalt. Een dame valt aan langs haar rij, haar kolom en haar diagonalen.</p>`);
    const el = add(root, `<section class="vak spel">${spelkop('Vier dames')}<div data-b></div><div class="bericht" role="status"></div>${spelvoet({ terug: false })}</section>`); let q = [null, null, null, null];
    const teken = () => { const f = damesFout(q), n = q.filter(x => x !== null).length, klaar = n === 4 && !f.length; $('[data-b]', el).innerHTML = bordDames(q, { klik: 1, fout: f }); $('[data-opnieuw]', el).disabled = !n; $('[data-los]', el).disabled = klaar; losKnop(el); meld(el, f.length ? 'laat' : klaar ? 'goed' : '', f.length ? `De dames in rij ${lijst(f.map(r => r + 1).sort())} vallen elkaar aan.` : klaar ? 'Geen enkele dame valt een andere aan.' : 'Klik op een vakje om een dame te zetten. Elke rij krijgt er één.', '', `${n} van 4`); };
    el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const { r, c } = b.dataset; if (r) q[r] = q[r] === +c ? null : +c; else q = b.hasAttribute('data-los') ? [1, 3, 0, 2] : [null, null, null, null]; teken(); if (r) $(`[data-r="${r}"][data-c="${c}"]`, el).focus({ preventScroll: true }); });
    teken();
    tekst(root, '<p>Je kan dit op twee manieren opschrijven, voor een bord van n bij n:</p>');
    add(root, `<section class="vak">${tabel(['', 'Manier 1', 'Manier 2'], [['<b>Variabelen</b>', 'X<sub>i,j</sub> voor elk vakje', 'Q<sub>i</sub> voor elke rij'], ['<b>Domain</b>', '{0, 1}: staat er een dame?', '{1, …, n}: in welke kolom staat de dame?'], ['<b>Constraints</b>', 'Nooit twee dames op dezelfde rij, kolom of diagonaal, en samen precies n dames', 'Q<sub>i</sub> ≠ Q<sub>j</sub> en |Q<sub>i</sub> − Q<sub>j</sub>| ≠ |i − j|'], ['<b>Assignments bij n = 4</b>', '2<sup>16</sup> = 65 536', ['4<sup>4</sup> = 256', 'ok']]])}</section>`);
    tekst(root, `<p>In manier 2 heeft elke rij één variabele, en die krijgt één waarde. Daardoor staat er vanzelf precies één dame in elke rij. De eerste constraint verbiedt twee dames in dezelfde kolom. De tweede gaat over de diagonalen: twee dames staan op dezelfde diagonaal als ze evenveel kolommen als rijen uit elkaar staan.</p>
      <h2>Voorbeeld 2: rekenen met letters</h2>
      <p>Elke letter is een ander cijfer, en de som moet kloppen. T en F zijn niet 0.</p>`);
    const L = [...'TWOFUR'], z = add(root, `<section class="vak spel">${spelkop('TWO + TWO = FOUR')}<div class="letterkies">${L.map(l => `<label>${l}<select data-l="${l}"><option value="">?</option>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<option>${i}</option>`).join('')}</select></label>`).join('')}</div><pre class="codeblok" data-som style="margin:0"></pre><div data-t></div><div class="bericht" role="status"></div>${spelvoet({ terug: false })}</section>`);
    const reken = () => {
      const v = Object.fromEntries(L.map(l => [l, $(`[data-l=${l}]`, z).value])), h = (...l) => l.every(x => v[x] !== ''), g = l => +v[l], s = l => v[l] || l, vol = h(...L);
      const dub = L.filter((l, i) => v[l] !== '' && L.some((m, j) => i !== j && v[m] === v[l])), c1 = h('O') ? Math.floor(2 * g('O') / 10) : null, c2 = c1 !== null && h('W') ? Math.floor((2 * g('W') + c1) / 10) : null, c3 = c2 !== null && h('T') ? Math.floor((2 * g('T') + c2) / 10) : null;
      const C = [['Alldiff(T, W, O, F, U, R)', dub.length ? false : vol ? true : null], ['T ≠ 0 en F ≠ 0', (h('T') && !g('T')) || (h('F') && !g('F')) ? false : h('T', 'F') ? true : null], ['O + O = R + 10 · C₁', h('O', 'R') ? 2 * g('O') === g('R') + 10 * c1 : null], ['C₁ + W + W = U + 10 · C₂', h('O', 'W', 'U') ? c1 + 2 * g('W') === g('U') + 10 * c2 : null], ['C₂ + T + T = O + 10 · C₃', h('O', 'W', 'T') ? c2 + 2 * g('T') === g('O') + 10 * c3 : null], ['C₃ = F', h('F') && c3 !== null ? c3 === g('F') : null]];
      $('[data-som]', z).textContent = `   ${s('T')} ${s('W')} ${s('O')}\n+  ${s('T')} ${s('W')} ${s('O')}\n---------\n ${s('F')} ${s('O')} ${s('U')} ${s('R')}`;
      $('[data-t]', z).innerHTML = tabel(['Constraint', ''], C.map(([n, ok]) => [n, [ok === null ? 'nog open' : ok ? 'klopt' : 'klopt niet', ok === null ? 'zacht' : ok ? 'ja' : 'nee']]), { cls: 'vast breed1' });
      const klaar = C.every(c => c[1]), fout = C.some(c => c[1] === false);
      losKnop(z); $('[data-los]', z).disabled = klaar; $('[data-opnieuw]', z).disabled = L.every(l => v[l] === '');
      meld(z, klaar ? 'goed' : fout ? 'laat' : '', klaar ? 'De som klopt.' : fout ? 'Er is een constraint geschonden.' : 'Tip: F is het cijfer dat je overdraagt uit de kolom T + T. Welke waarde kan dat zijn als F niet 0 is?');
    };
    z.addEventListener('change', reken); $('.spelvoet', z).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; L.forEach((l, i) => { $(`[data-l=${l}]`, z).value = b.hasAttribute('data-los') ? '734168'[i] : ''; }); reken(); }); reken();
    tekst(root, `<p>C<sub>1</sub>, C<sub>2</sub> en C<sub>3</sub> zijn auxiliary variables: de cijfers die je overdraagt naar de volgende kolom. Dankzij die hulpvariabelen kan je de som opsplitsen in één kleine constraint per kolom.</p>
      <h2>Voorbeeld 3: een auto monteren</h2>
      <p>De variabelen zijn de begintijden van de taken, in minuten. Een as plaatsen duurt 10 minuten, en pas daarna kan het wiel erop:</p>
      <p class="formule">As<sub>voor</sub> + 10 ≤ Wiel<sub>voor</sub></p>
      <p>Is er maar één toestel om assen te plaatsen, dan kan je de twee assen niet tegelijk plaatsen. De ene moet klaar zijn voor de andere begint:</p>
      <p class="formule">As<sub>voor</sub> + 10 ≤ As<sub>achter</sub> <b>of</b> As<sub>achter</sub> + 10 ≤ As<sub>voor</sub></p>
      <p>Moeten alle taken binnen 30 minuten beginnen, dan heeft elke variabele het domain {0, 1, …, 30}.</p>
      <h2>Voorbeeld 4: sudoku</h2>
      <p>De variabelen zijn de 81 vakjes, met domain {1, …, 9}. De constraints zijn 27 keer Alldiff: voor elke rij, elke kolom en elk blok.</p>`);
    check(root, 'Zes studenten kiezen elk een van vier thesisonderwerpen. Elk onderwerp mag hoogstens twee keer. Wat zijn goede variabelen?', [
      ['De zes studenten, met de onderwerpen als domain', 'Elke student krijgt dan vanzelf precies één onderwerp.'], ['De vier onderwerpen, met de studenten als domain', 'Een variabele heeft maar één waarde, maar een onderwerp kan twee studenten hebben.'], ['Eén variabele met alle verdelingen', 'Dan bestaat de assignment uit één keuze, en kan je geen partial assignment controleren.'],
    ], 0);
  },
});

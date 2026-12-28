/* Les 4 · deel 8 en 9: volgorde, en alles samen */
deel(4, 8, 'volgorde', 'De juiste volgorde', {
  lead: 'Backtracking moet telkens kiezen welke variabele aan de beurt is en welke waarde het eerst probeert. Drie eenvoudige regels helpen om dat goed te kiezen, zodat je veel minder waarden moet proberen.',
  bron: 'Russell &amp; Norvig §6.3.1 · Slides 04',
  bouw(root) {
    tekst(root, `<h2>Welke variabele?</h2>
      ${kader('Minimum remaining values (MRV)', '<p>Kies de vrije variabele met de <b>minste</b> waarden in haar domain.</p>')}
      <p>Je kiest dus eerst de moeilijkste variabele. Die moet je toch ooit een waarde geven. Is er voor die variabele geen goede waarde, dan ontdek je dat beter meteen dan na tien andere keuzes. Dat principe heet <b>fail first</b>.</p>
      ${kader('Degree heuristic', '<p>Hebben meerdere variabelen even weinig waarden, kies dan de variabele met de meeste vrije buren. Het aantal vrije buren heet de <b>degree</b>.</p>')}
      <p>In het begin hebben alle gebieden nog drie kleuren, dus MRV kan niet kiezen. De degree kan dat wel: SA heeft vijf vrije buren, meer dan elk ander gebied.</p>
      <h2>Oefen</h2>
      <p>Klik telkens op het gebied dat MRV kiest. Hebben meerdere gebieden even weinig kleuren, gebruik dan de degree. De kleur wordt automatisch gekozen.</p>`);
    const el = add(root, `<section class="vak spel">${spelkop('Welk gebied is aan de beurt?')}<div class="twee"><div data-k></div><div data-d></div></div><div class="bericht" role="status"></div>${spelvoet({ terug: false })}</section>`), csp = australie(); let toe, D, rij;
    const vrij = () => csp.vars.filter(v => !(v in toe)), graad = v => buurVan(csp, v).filter(y => !(y in toe)).length;
    const beste = () => { const m = Math.min(...vrij().map(v => D[v].length)), k = vrij().filter(v => D[v].length === m), g = Math.max(...k.map(graad)); return { m, k, g, ok: k.filter(v => graad(v) === g) }; };
    const teken = (t, soort = '') => {
      const n = 7 - vrij().length; $('[data-k]', el).innerHTML = kaartAU(toe, { klik: 1, nu: rij.at(-1) });
      $('[data-d]', el).innerHTML = tabel(['Gebied', 'Domain', 'Degree'], csp.vars.map(v => [v, v in toe ? `${KLEUR[toe[v]]}` : blokjes(D[v], [], ['R', 'G', 'B']), v in toe ? '' : graad(v)]), { cls: 'smal vast' });
      $('[data-opnieuw]', el).disabled = !n; $('[data-los]', el).disabled = n === 7; losKnop(el);
      meld(el, n === 7 ? 'goed' : soort, n === 7 ? 'Alle gebieden hebben een kleur, en je moest nooit terugkeren.' : t || 'Welk gebied nu?', rij.join(', '), `${n} van 7`);
    };
    const zet = v => { const w = D[v][0]; toe[v] = w; rij.push(v); D = filterNa(csp, D, toe, v, 'fc').D; };
    const opnieuw = () => { toe = {}; D = csp.dom; rij = []; teken('De degree staat in de tabel: het aantal vrije buren.'); };
    opKnoop($('[data-k]', el), v => {
      if (v in toe) return; const b = beste();
      if (b.ok.includes(v)) { const w = `${v} heeft ${aantal(b.m, 'waarde', 'waarden')} over${b.k.length > 1 ? ` en degree ${b.g}` : ', het minst van allemaal'}.`; zet(v); return teken(`Juist. ${w} Welk gebied nu?`); }
      teken(b.k.includes(v) ? `${v} heeft even weinig waarden over, maar een ander gebied heeft een hogere degree.` : `Een ander gebied heeft minder waarden over dan ${v}.`, 'laat');
    });
    $('.spelvoet', el).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.hasAttribute('data-opnieuw')) return opnieuw(); while (vrij().length) zet(beste().ok[0]); teken(); }); opnieuw();
    tekst(root, `<h2>Welke waarde?</h2>
      ${kader('Least constraining value (LCV)', '<p>Probeer eerst de waarde die bij de vrije buren de <b>minste</b> waarden schrapt.</p>')}
      <p>Je laat dus zo veel mogelijk keuzes open voor de buren. Stel dat WA = rood en NT = groen, en dat Q nu aan de beurt is.</p>`);
    const T = { WA: 'R', NT: 'G' }, DD = filterNa(csp, filterNa(csp, csp.dom, { WA: 'R' }, 'WA', 'fc').D, T, 'NT', 'fc').D, z = demo(root, 'Welke kleur voor Q?'), u = add(z, '<div class="twee" style="margin-top:12px"></div>');
    keuze(z, 'Kleur van Q', DD.Q.map(k => [k, KLEUR[k]]), 'B', k => { const f = filterNa(csp, DD, { ...T, Q: k }, 'Q', 'fc'); u.innerHTML = `<div>${kaartAU({ ...T, Q: k }, { nu: 'Q', fout: f.leeg ? [f.leeg] : [], breed: 300 })}</div><div>${tabel(['Vrije buur', 'Blijft over'], ['SA', 'NSW'].map(v => [v, blokjes(f.D[v], DD[v].filter(a => !f.D[v].includes(a)), ['R', 'G', 'B'])]))}<p style="margin-top:10px">${f.leeg ? 'Het domain van SA is leeg, dus met Q = blauw is er geen oplossing meer.' : 'SA houdt blauw over en NSW houdt twee kleuren over. LCV probeert dus eerst Q = rood.'}</p></div>`; });
    z.append(u);
    tekst(root, `<h2>Waarom kies je omgekeerd?</h2>
      <p>Je kiest de moeilijkste variabele, maar de makkelijkste waarde. Daar is een goede reden voor:</p>
      <ul><li>Elke <b>variabele</b> moet een waarde krijgen. Je kan de moeilijkste dus niet vermijden.</li><li>Van de <b>waarden</b> van een variabele heb je er maar één nodig. Begin dus met de waarde die de meeste kans geeft op een oplossing.</li></ul>
      <p>Wil je <b>alle</b> oplossingen, dan maakt de volgorde van de waarden niet uit: je moet ze toch allemaal proberen.</p>`);
    check(root, 'X heeft nog 2 waarden en 5 vrije buren. Y heeft nog 1 waarde en 1 vrije buur. Welke kiest MRV met de degree?', [
      ['X', 'De degree telt enkel bij gelijke stand.'], ['Y', '1 waarde is minder dan 2. De degree heb je dan niet nodig.'], ['Eender welke', 'Er is geen gelijke stand.'],
    ], 1);
  },
});

const dames = n => { const vars = Array.from({ length: n }, (_, i) => `Q${i}`), dom = Array.from({ length: n }, (_, i) => i); return { vars, dom: Object.fromEntries(vars.map(v => [v, dom])), randen: vars.flatMap((a, i) => vars.slice(i + 1).map(b => [a, b])), ok: (x, a, y, b) => a !== b && Math.abs(a - b) !== Math.abs(x.slice(1) - y.slice(1)) }; };
deel(4, 9, 'samen', 'Alles samen', {
  lead: 'Je kan backtracking, filteren en een goede volgorde combineren. Na elke keuze filter je eerst de domains, en pas daarna kies je de volgende variabele.',
  bron: 'Russell &amp; Norvig §6.3.2 · Slides 04',
  bouw(root) {
    tekst(root, `<h2>Het volledige algoritme</h2>
      <pre class="codeblok">los op(assignment):
    alles ingevuld? → klaar
    X = kies een vrije variabele          MRV, dan degree
    voor elke waarde v van X:             LCV
        schendt X = v een constraint? → volgende waarde
        zet X = v
        filter de domains                forward checking of AC
        geen leeg domain en los op(…) lukt? → klaar
        maak X = v en het filteren ongedaan
    geen enkele waarde lukt: keer terug</pre>
      <p>Hier staat AC voor arc consistency. Maak je de CSP na elke keuze opnieuw arc consistent, dan heet dat <b>MAC</b> (maintaining arc consistency). Na een keuze voor X zet je enkel de bogen Y → X van de vrije buren Y in de queue, want enkel het domain van X is veranderd. MAC schrapt altijd minstens evenveel waarden als forward checking.</p>
      <h2>Vergelijk op Australië</h2>
      <p>De vaste volgorde is dezelfde als in deel 4: ${LASTIG.join(', ')}. Kies welke technieken je gebruikt en kijk hoe groot de search tree wordt.</p>`);
    const kop = demo(root, 'Bouw je eigen oplosser'), w = wissel(add(root, '<div class="blad"></div>')), o = { filter: 'geen', mrv: 'nee', lcv: 'nee' }; let klaar = false;
    const her = () => klaar && w.zet(v => zoekKaart(v, LASTIG, { filter: o.filter, mrv: o.mrv === 'ja', graad: true, lcv: o.lcv === 'ja' })), rij = add(kop, '<div class="rij" style="gap:12px"></div>');
    keuze(rij, 'Filteren', [['geen', 'Niet filteren'], ['fc', 'Forward checking'], ['ac', 'Arc consistency']], 'geen', v => { o.filter = v; her(); });
    keuze(rij, 'Variabele', [['nee', 'Vaste volgorde'], ['ja', 'MRV + degree']], 'nee', v => { o.mrv = v; her(); });
    keuze(rij, 'Waarde', [['nee', 'Rood, groen, blauw'], ['ja', 'LCV']], 'nee', v => { o.lcv = v; her(); }); klaar = true; her();
    tekst(root, `<p>Met de vaste volgorde helpt arc consistency hier niet meer dan forward checking. Na NT = rood en V = rood hebben Q, NSW en SA elk nog groen en blauw, en ze zijn alle drie buren van elkaar. Dat is de driehoek met twee kleuren uit deel 6: elke boog is consistent, maar er is geen oplossing.</p>
      <h2>Op grotere problemen</h2>
      <p>Bij een groter probleem wordt het verschil duidelijker. Hier plaatsen we n dames op een bord van n bij n, zoals in deel 3. We tellen hoeveel waarden je moet proberen voor je de eerste oplossing vindt.</p>`);
    const z = demo(root, 'n dames'), u = add(z, '<div class="twee" style="margin-top:12px"></div>');
    const r = regelaars(z, [['n', 'n (dames)', 4, 16, 1, 8]], ({ n }) => {
      const csp = dames(n), V = [['Backtracking', {}], ['+ forward checking', { filter: 'fc' }], ['+ MRV', { filter: 'fc', mrv: true }], ['Arc consistency + MRV', { filter: 'ac', mrv: true }]].map(([t, q]) => [t, zoekCsp(csp, { ...q, log: false })]), opl = V.at(-1)[1].toe, m = Math.min(...V.map(x => x[1].n));
      u.innerHTML = `<div>${tabel(['Methode', 'Geprobeerde waarden'], V.map(([t, x]) => [t, [groep(x.n), x.n === m ? 'ok' : '']]))}</div><div>${bordDames(csp.vars.map(v => opl[v]))}</div>`;
    }, 0); r.zet({}); z.append(u);
    tekst(root, `<p>Minder waarden proberen is niet altijd sneller, want arc consistency kost na elke keuze meer werk dan forward checking. Volgens de slides kan gewone backtracking tot ongeveer 25 dames plaatsen. Met filteren en een goede volgorde lukt het met 1000 dames.</p>`);
    check(root, 'Waarom passen MRV en forward checking zo goed samen?', [
      ['Forward checking houdt bij welke waarden er over zijn, en MRV heeft dat aantal nodig', 'Je hoeft enkel naar de grootte van de domains te kijken.'], ['Ze kiezen allebei de beste waarde', 'Geen van beide kiest een waarde. Dat doet LCV.'], ['MRV maakt forward checking overbodig', 'Zonder filteren moet MRV zelf uitrekenen wat er nog kan.'],
    ], 0);
    return w.stop;
  },
});

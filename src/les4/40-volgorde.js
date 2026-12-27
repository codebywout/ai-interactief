/* Les 4 · deel 8 en 9: volgorde, en alles samen */
deel(4, 8, 'volgorde', 'De juiste volgorde', {
  lead: 'Backtracking moet telkens kiezen: welke variabele nu, en welke waarde eerst? Drie eenvoudige regels schelen vaak een factor duizend.',
  bron: 'Russell &amp; Norvig §6.3.1 · Slides 04',
  bouw(root) {
    tekst(root, `<h2>Welke variabele?</h2>
      ${kader('Minimum remaining values (MRV)', '<p>Kies de variabele met de <b>minste</b> waarden over.</p>')}
      <p>Dat lijkt vreemd: waarom de moeilijkste eerst? Omdat je ze toch ooit moet invullen. Loopt het fout, dan weet je dat liever nu dan na tien andere keuzes. Dit heet <b>fail first</b>.</p>
      ${kader('Degree heuristic', '<p>Bij gelijke stand: kies de variabele met de <b>meeste</b> constraints op nog vrije variabelen.</p>')}
      <p>In het begin hebben alle gebieden drie kleuren, dus MRV helpt niet. De degree wel: SA heeft vijf buren.</p>
      <h2>Oefen</h2>
      <p>Klik telkens op het gebied dat MRV kiest. Gebruik de degree bij gelijke stand. De kleur wordt voor jou gekozen.</p>`);
    const el = add(root, `<section class="vak spel">${spelkop('Welk gebied is aan de beurt?')}<div class="twee"><div data-k></div><div data-d></div></div><div class="bericht" role="status"></div>${spelvoet({ terug: false })}</section>`), csp = australie(); let toe, D, rij;
    const vrij = () => csp.vars.filter(v => !(v in toe)), graad = v => buurVan(csp, v).filter(y => !(y in toe)).length;
    const beste = () => { const m = Math.min(...vrij().map(v => D[v].length)), k = vrij().filter(v => D[v].length === m), g = Math.max(...k.map(graad)); return { m, k, g, ok: k.filter(v => graad(v) === g) }; };
    const teken = (t, soort = '') => {
      const n = 7 - vrij().length; $('[data-k]', el).innerHTML = kaartAU(toe, { klik: 1, nu: rij.at(-1) });
      $('[data-d]', el).innerHTML = tabel(['Gebied', 'Domain', 'Degree'], csp.vars.map(v => [v, v in toe ? `${KLEUR[toe[v]]}` : blokjes(D[v], [], ['R', 'G', 'B']), v in toe ? '' : graad(v)]), { cls: 'smal' });
      $('[data-opnieuw]', el).disabled = !n; $('[data-los]', el).disabled = n === 7; losKnop(el);
      meld(el, n === 7 ? 'goed' : soort, n === 7 ? 'Klaar, zonder één keer terug te keren.' : t || 'Welk gebied nu?', rij.join(', '), `${n} van 7`);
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
      <p>Stel WA = rood en NT = groen. Nu is Q aan de beurt.</p>`);
    const T = { WA: 'R', NT: 'G' }, DD = filterNa(csp, filterNa(csp, csp.dom, { WA: 'R' }, 'WA', 'fc').D, T, 'NT', 'fc').D, z = demo(root, 'Welke kleur voor Q?'), u = add(z, '<div class="twee" style="margin-top:12px"></div>');
    keuze(z, 'Kleur van Q', DD.Q.map(k => [k, KLEUR[k]]), 'B', k => { const f = filterNa(csp, DD, { ...T, Q: k }, 'Q', 'fc'); u.innerHTML = `<div>${kaartAU({ ...T, Q: k }, { nu: 'Q', fout: f.leeg ? [f.leeg] : [], breed: 300 })}</div><div>${tabel(['Vrije buur', 'Blijft over'], ['SA', 'NSW'].map(v => [v, blokjes(f.D[v], DD[v].filter(a => !f.D[v].includes(a)), ['R', 'G', 'B'])]))}<p style="margin-top:10px">${f.leeg ? 'SA heeft niets meer over. Blauw is een slechte keuze.' : 'SA houdt blauw en NSW houdt twee kleuren. LCV kiest rood.'}</p></div>`; });
    z.append(u);
    tekst(root, `<h2>Waarom het omgekeerde?</h2>
      <p>Bij de variabele kies je de moeilijkste, bij de waarde de makkelijkste. Dat is geen tegenspraak:</p>
      <ul><li>Elke <b>variabele</b> moet een waarde krijgen. De moeilijkste vermijden kan niet.</li><li>Van de <b>waarden</b> heb je er maar één nodig. Begin dus met de meest belovende.</li></ul>
      <p>Wil je <b>alle</b> oplossingen, dan maakt de volgorde van de waarden niet uit: je moet ze toch allemaal proberen.</p>`);
    check(root, 'X heeft nog 2 waarden en 5 vrije buren. Y heeft nog 1 waarde en 1 vrije buur. Welke kiest MRV met de degree?', [
      ['X', 'De degree telt enkel bij gelijke stand.'], ['Y', '1 waarde is minder dan 2. De degree komt niet aan bod.'], ['Eender welke', 'Er is geen gelijke stand.'],
    ], 1);
  },
});

const dames = n => { const vars = Array.from({ length: n }, (_, i) => `Q${i}`), dom = Array.from({ length: n }, (_, i) => i); return { vars, dom: Object.fromEntries(vars.map(v => [v, dom])), randen: vars.flatMap((a, i) => vars.slice(i + 1).map(b => [a, b])), ok: (x, a, y, b) => a !== b && Math.abs(a - b) !== Math.abs(x.slice(1) - y.slice(1)) }; };
deel(4, 9, 'samen', 'Alles samen', {
  lead: 'Zoeken en filteren wissel je af: kies een waarde, trek de gevolgen door, en kies dan pas verder.',
  bron: 'Russell &amp; Norvig §6.3.2 · Slides 04',
  bouw(root) {
    tekst(root, `<h2>Het volledige algoritme</h2>
      <pre class="codeblok">los op(assignment):
    alles ingevuld? → klaar
    X = kies een vrije variabele          MRV, dan degree
    voor elke waarde v van X:             LCV
        botst v met de assignment? → volgende waarde
        zet X = v
        filter de domains                forward checking of AC
        geen leeg domain en los op(…) lukt? → klaar
        maak X = v en het filteren ongedaan
    geef op: keer terug</pre>
      <p>Doe je na elke keuze arc consistency, dan heet dat <b>MAC</b> (maintaining arc consistency). Je begint dan enkel met de bogen Y → X van de vrije buren Y. MAC ziet altijd minstens evenveel als forward checking.</p>
      <h2>Op de moeilijke volgorde</h2>
      <p>Kies zelf wat je aanzet en kijk hoe groot de search tree wordt.</p>`);
    const kop = demo(root, 'Bouw je eigen oplosser'), w = wissel(add(root, '<div class="blad"></div>')), o = { filter: 'geen', mrv: 'nee', lcv: 'nee' }; let klaar = false;
    const her = () => klaar && w.zet(v => zoekKaart(v, LASTIG, { filter: o.filter, mrv: o.mrv === 'ja', graad: true, lcv: o.lcv === 'ja' })), rij = add(kop, '<div class="rij" style="gap:12px"></div>');
    keuze(rij, 'Filteren', [['geen', 'Niet filteren'], ['fc', 'Forward checking'], ['ac', 'Arc consistency']], 'geen', v => { o.filter = v; her(); });
    keuze(rij, 'Variabele', [['nee', 'Vaste volgorde'], ['ja', 'MRV + degree']], 'nee', v => { o.mrv = v; her(); });
    keuze(rij, 'Waarde', [['nee', 'Rood, groen, blauw'], ['ja', 'LCV']], 'nee', v => { o.lcv = v; her(); }); klaar = true; her();
    tekst(root, `<p>Zie je dat arc consistency hier niet verder komt dan forward checking? Na NT = rood en V = rood hebben Q, NSW en SA elk nog groen en blauw. Dat is de driehoek met twee kleuren: elke boog is consistent.</p>
      <h2>Op grotere problemen</h2>
      <p>Bij het probleem met n dames zie je het echte verschil. We tellen hoeveel waarden je moet proberen tot de eerste oplossing.</p>`);
    const z = demo(root, 'n dames'), u = add(z, '<div class="twee" style="margin-top:12px"></div>');
    const r = regelaars(z, [['n', 'n (dames)', 4, 16, 1, 8]], ({ n }) => {
      const csp = dames(n), V = [['Backtracking', {}], ['+ forward checking', { filter: 'fc' }], ['+ MRV', { filter: 'fc', mrv: true }], ['Arc consistency + MRV', { filter: 'ac', mrv: true }]].map(([t, q]) => [t, zoekCsp(csp, { ...q, log: false })]), opl = V.at(-1)[1].toe, m = Math.min(...V.map(x => x[1].n));
      u.innerHTML = `<div>${tabel(['Methode', 'Geprobeerde waarden'], V.map(([t, x]) => [t, [groep(x.n), x.n === m ? 'ok' : '']]))}</div><div>${bordDames(csp.vars.map(v => opl[v]))}</div>`;
    }, 0); r.zet({}); z.append(u);
    tekst(root, `<p>Minder proberen is niet altijd sneller: arc consistency kost per stap meer werk dan forward checking. Volgens de slides geraakt gewone backtracking tot ongeveer 25 dames. Met filteren en een goede volgorde lukken er 1000.</p>`);
    check(root, 'Waarom passen MRV en forward checking zo goed samen?', [
      ['Forward checking houdt net bij wat MRV nodig heeft: hoeveel waarden er over zijn', 'Je hoeft enkel naar de grootte van de domains te kijken.'], ['Ze kiezen allebei de beste waarde', 'Geen van beide kiest een waarde. Dat doet LCV.'], ['MRV maakt forward checking overbodig', 'Zonder filteren moet MRV zelf uitrekenen wat er nog kan.'],
    ], 0);
    return w.stop;
  },
});

/* Les 4 · deel 4 en 5: backtracking en forward checking */
deel(4, 4, 'backtracking', 'Backtracking', {
  lead: 'Je kan een CSP oplossen met depth-first search. Met twee kleine ideeën erbij wordt dat het basisalgoritme voor alle CSP’s.',
  bron: 'Russell &amp; Norvig §6.3 · Slides 04',
  bouw(root) {
    tekst(root, `<h2>Eerst gewoon zoeken</h2>
      <p>Maak er een zoekprobleem van zoals in les 2:</p>
      <ul><li>toestand: een partial assignment;</li><li>initial state: { };</li><li>actie: geef een vrije variabele een waarde;</li><li>goal test: complete, en geen constraint geschonden.</li></ul>
      <p>Alle oplossingen liggen even diep, namelijk op diepte n: het aantal variabelen. Breadth-first moet dus bijna de hele boom maken. Depth-first past beter. Maar er zijn nog twee problemen.</p>
      <h2>Idee 1: één variabele per keer</h2>
      <p>Eerst WA = rood en dan NT = groen, of omgekeerd: het resultaat is hetzelfde. De volgorde maakt niet uit. Kies dus per laag <b>één</b> variabele, en probeer enkel haar waarden. Doe je dat niet, dan maakt de boom elke assignment in alle n! volgordes.</p>`);
    const z = demo(root, 'Hoeveel bladeren heeft de boom?', '<p>n is het aantal variabelen en d het aantal waarden per variabele.</p>'), u = add(z, '<div style="margin-top:12px"></div>');
    const r = regelaars(z, [['n', 'n', 2, 15, 1, 7], ['d', 'd', 2, 9, 1, 3]], ({ n, d }) => { let f = 1; for (let i = 2; i <= n; i++) f *= i; u.innerHTML = tabel(['Eender welke variabele: n! · d<sup>n</sup>', 'Eén variabele per laag: d<sup>n</sup>'], [[`<b>${groot(f * d ** n)}</b>`, `<b>${groot(d ** n)}</b>`]]); }, 0); r.zet({}); z.append(u);
    tekst(root, `<h2>Idee 2: controleer meteen</h2>
      <p>Wacht niet tot alles ingevuld is. Botst een waarde met wat je al koos, sla ze dan over. Alles eronder valt weg.</p>
      ${kader('Backtracking search', '<p>Depth-first search met één variabele per laag, die stopt zodra een constraint geschonden is. Heeft een variabele geen waarde meer, dan keer je terug naar de vorige keuze.</p>')}
      <h2>Stap voor stap</h2>
      <p>De volgorde ligt hier vast: ${LASTIG.join(', ')}. De waarden probeer je als rood, groen, blauw. Kijk waar het vastloopt.</p>`);
    const stop = zoekKaart(root, LASTIG, { filter: 'geen' });
    tekst(root, `<p>Al na NT = rood en V = rood was er geen oplossing meer. Toch probeerde het algoritme eerst alles met Q en NSW. De volgende delen maken het slimmer, met drie vragen:</p>
      <ol><li><b>Filteren</b>: kunnen we vroeger zien dat het fout loopt?</li><li><b>Volgorde</b>: welke variabele eerst, en welke waarde eerst?</li><li><b>Structuur</b>: helpt de vorm van de graaf?</li></ol>
      <p>Dit zijn algemene ideeën. Ze werken voor elke CSP, zonder dat je iets over kaarten of dames hoeft te weten.</p>`);
    check(root, 'Waarom mag je per laag van de boom één variabele kiezen, zonder oplossingen te missen?', [
      ['Omdat elke oplossing elke variabele toch een waarde geeft', 'De volgorde waarin je dat doet, verandert de oplossing niet.'], ['Omdat er maar één oplossing is', 'Er kunnen er meerdere zijn, zoals bij Australië.'], ['Dat mag niet, je mist er soms', 'Je probeert voor die variabele nog altijd alle waarden.'],
    ], 0);
    return stop;
  },
});

/* Klassieke volgorde uit het boek: domeinen na elke keuze */
const KLASSIEK = [['WA', 'R'], ['Q', 'G'], ['V', 'B']];
function domeinDemo(root, hoe) {
  const csp = australie(['WA', 'NT', 'Q', 'NSW', 'V', 'SA', 'T']), toe = {}, st = [{ toe: {}, D: csp.dom, t: 'Elk gebied kan nog alle kleuren krijgen.' }]; let D = csp.dom;
  for (const [x, a] of KLASSIEK) {
    toe[x] = a; const f = filterNa(csp, D, toe, x, 'fc'), weg = csp.vars.filter(v => v !== x).map(v => [v, D[v].filter(k => !f.D[v].includes(k))]).filter(w => w[1].length);
    st.push({ toe: { ...toe }, D: f.D, voor: D, x, leeg: f.leeg, soort: f.leeg ? 'laat' : '', t: `<b>${x} = ${KLEUR[a]}.</b> ${lijst(weg.map(([v, k]) => `${v} verliest ${lijst(k.map(c => KLEUR[c]))}`))}.${f.leeg ? ` <b>${f.leeg} heeft niets meer over.</b> Keer terug.` : ''}` });
    D = f.D; if (f.leeg) break;
    if (hoe !== 'ac') continue;
    const log = [], r = maakAC(csp, D, weg.flatMap(([v]) => buurVan(csp, v).filter(z => z !== x).map(z => [z, v])), log);
    for (const l of log) { const k = lijst(l.uit.map(c => KLEUR[c])), leeg = !l.D[l.x].length; st.push({ toe: { ...toe }, D: l.D, voor: D, kop: `${l.x} → ${l.y}`, leeg: leeg && l.x, soort: leeg ? 'laat' : '', t: `<b>Boog ${l.x} → ${l.y}.</b> ${l.y} kan enkel nog ${lijst(D[l.y].map(c => KLEUR[c]))} zijn. ${l.x} grenst eraan en mag dus niet ${k} zijn. Schrap ${k} uit ${l.x}.${leeg ? ` <b>${l.x} heeft niets meer over.</b> Keer terug.` : ''}` }); D = l.D; }
    if (r.leeg) break;
  }
  return stapblad(root, st.map((s, i) => ({ t: s.t, soort: s.soort, fig: `<h2>Domains</h2>${tabel(['', ...st.map((q, j) => j > i ? '' : q.kop || (q.x ? `${q.x} = ${q.toe[q.x]}` : 'Begin'))], csp.vars.map(v => [`<b>${v}</b>`, ...st.map((q, j) => j > i ? '' : q.leeg === v ? [blokjes([], q.voor[v], ['R', 'G', 'B']), 'fout'] : blokjes(q.D[v], q.voor && v !== q.x ? q.voor[v].filter(a => !q.D[v].includes(a)) : [], ['R', 'G', 'B']))]), { cls: 'domeinen' })}`, rest: kaartAU(s.toe, { nu: s.x, fout: s.leeg ? [s.leeg] : [], breed: 260 }) })), { min: 90, breed: 'breed' });
}
deel(4, 5, 'forward', 'Forward checking', {
  lead: 'Elke keuze heeft gevolgen voor de buren. Schrap die meteen uit hun domains, en je ziet problemen eerder aankomen.',
  bron: 'Russell &amp; Norvig §6.3.2 · Slides 04',
  bouw(root) {
    tekst(root, `<h2>Het idee</h2>
      <p>Hou voor elke vrije variabele bij welke waarden nog kunnen. Dat heet <b>filteren</b>.</p>
      ${kader('Forward checking', '<p>Geef je X een waarde, schrap dan bij elke vrije buur de waarden die daar niet meer bij passen. Wordt een domain leeg, dan keer je meteen terug.</p>')}
      <h2>Voorbeeld</h2><p>Na elke keuze komt er een kolom bij. Rood omrand is net geschrapt.</p>`);
    const a = domeinDemo(root, 'fc');
    tekst(root, `<p>Na drie keuzes heeft SA niets meer over. We hoeven SA dus niet eens te proberen.</p>
      <h2>In de search tree</h2><p>Dezelfde moeilijke volgorde als in het vorige deel, nu met forward checking.</p>`);
    const b = zoekKaart(root, LASTIG, { filter: 'fc' }), T = h => zoekCsp(australie(LASTIG), { filter: h, log: false }).n;
    tekst(root, `<p>Je probeert nu ${T('fc')} waarden in plaats van ${T('geen')}. Waarden die toch niet kunnen, staan niet meer in het domain.</p>
      <h2>Wat forward checking niet ziet</h2>
      <p>Kijk nog eens naar het eerste voorbeeld, na WA = rood en Q = groen. NT en SA hebben allebei enkel nog <b>blauw</b>. Maar ze zijn buren, dus dat kan nooit lukken.</p>
      <p>Forward checking merkt dat niet. Het kijkt enkel van een <b>ingevulde</b> variabele naar haar buren, en niet van een vrije variabele naar een andere vrije. Dat doet het volgende deel wel.</p>`);
    check(root, 'X, Y en Z hebben domain {1, 2, 3}, met X < Y en Y < Z. Je kiest X = 2. Wat schrapt forward checking?', [
      ['1 en 2 uit Y', 'Y is de enige buur van X. Dat Z nu ook niet meer kan, ziet het nog niet.'], ['1 en 2 uit Y, en alles uit Z', 'Zo ver denkt forward checking niet door: Z is geen buur van X.'], ['Niets', 'Y = 1 en Y = 2 passen niet bij X = 2.'],
    ], 0);
    return [a, b];
  },
});

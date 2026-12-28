/* Les 4 · deel 4 en 5: backtracking en forward checking */
deel(4, 4, 'backtracking', 'Backtracking', {
  lead: 'Je kan een CSP oplossen met depth-first search uit les 2. Met twee aanpassingen krijg je backtracking, het basisalgoritme voor CSP’s.',
  bron: 'Russell &amp; Norvig §6.3 · Slides 04',
  bouw(root) {
    tekst(root, `<h2>Eerst gewoon zoeken</h2>
      <p>Je kan een CSP schrijven als een zoekprobleem zoals in les 2. Een variabele die nog geen waarde heeft, noemen we een <b>vrije variabele</b>.</p>
      <ul><li>Een toestand is een assignment.</li><li>De initial state is de lege assignment, { }.</li><li>Een actie geeft één vrije variabele een waarde.</li><li>De goal test controleert of de assignment complete en consistent is.</li></ul>
      <p>Elke actie vult één variabele in. Bij n variabelen liggen alle oplossingen dus op diepte n, helemaal onderaan in de search tree. Breadth-first search werkt laag per laag en moet eerst bijna de hele boom maken. Depth-first search gaat meteen naar beneden en past dus beter. Toch doet ook depth-first search nog op twee manieren te veel werk.</p>
      <h2>Idee 1: één variabele per keer</h2>
      <p>Kies je eerst WA = rood en dan NT = groen, dan krijg je dezelfde assignment als in de omgekeerde volgorde. Het is dus niet nodig om beide volgordes te proberen. Kies per laag van de search tree <b>één</b> variabele, en probeer enkel de waarden van die variabele. Doe je dat niet, dan komt elke complete assignment n! keer voor in de boom, één keer voor elke volgorde.</p>`);
    const z = demo(root, 'Hoeveel bladeren heeft de boom?', '<p>Een blad is een knoop helemaal onderaan, hier een complete assignment. n is het aantal variabelen en d het aantal waarden per variabele.</p>'), u = add(z, '<div style="margin-top:12px"></div>');
    const r = regelaars(z, [['n', 'n', 2, 15, 1, 7], ['d', 'd', 2, 9, 1, 3]], ({ n, d }) => { let f = 1; for (let i = 2; i <= n; i++) f *= i; u.innerHTML = tabel(['Eender welke variabele: n! · d<sup>n</sup>', 'Eén variabele per laag: d<sup>n</sup>'], [[`<b>${groot(f * d ** n)}</b>`, `<b>${groot(d ** n)}</b>`]]); }, 0); r.zet({}); z.append(u);
    tekst(root, `<h2>Idee 2: controleer meteen</h2>
      <p>Wacht niet met controleren tot de assignment complete is. Schendt een waarde nu al een constraint, dan kan je dat later niet meer herstellen. Sla die waarde dus over. Het hele deel van de boom eronder hoef je dan niet te maken.</p>
      ${kader('Backtracking search', '<p>Backtracking is depth-first search met één variabele per laag, waarbij je een waarde overslaat zodra ze een constraint schendt. Heb je alle waarden van een variabele geprobeerd, dan keer je terug naar de vorige keuze en probeer je daar de volgende waarde.</p>')}
      <h2>Stap voor stap</h2>
      <p>De variabelen komen hier in een vaste volgorde: ${LASTIG.join(', ')}. Voor elke variabele proberen we eerst rood, dan groen en dan blauw. Let op wat er gebeurt als SA aan de beurt is.</p>`);
    const stop = zoekKaart(root, LASTIG, { filter: 'geen' });
    tekst(root, `<p>Al na NT = rood en V = rood was er geen oplossing meer. Toch probeerde het algoritme eerst nog alle waarden van Q en NSW. De volgende delen verbeteren backtracking met drie vragen:</p>
      <ol><li><b>Filteren</b>: kunnen we vroeger zien dat een keuze niet kan lukken?</li><li><b>Volgorde</b>: welke variabele kiezen we eerst, en welke waarde proberen we eerst?</li><li><b>Structuur</b>: kunnen we de vorm van de constraint graph gebruiken?</li></ol>
      <p>Deze verbeteringen werken voor elke CSP, of het nu over kaarten of over dames gaat.</p>`);
    check(root, 'Waarom mag je per laag van de boom één variabele kiezen, zonder oplossingen te missen?', [
      ['Omdat elke oplossing elke variabele toch een waarde geeft', 'De volgorde waarin je dat doet, verandert de oplossing niet.'], ['Omdat er maar één oplossing is', 'Er kunnen er meerdere zijn, zoals bij Australië.'], ['Dat mag niet, want je mist soms oplossingen', 'Je probeert voor die variabele nog altijd alle waarden.'],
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
    st.push({ toe: { ...toe }, D: f.D, voor: D, x, leeg: f.leeg, soort: f.leeg ? 'laat' : '', t: `<b>${x} = ${KLEUR[a]}.</b> ${lijst(weg.map(([v, k]) => `${v} verliest ${lijst(k.map(c => KLEUR[c]))}`))}.${f.leeg ? ` <b>Het domain van ${f.leeg} is leeg.</b> Keer terug.` : ''}` });
    D = f.D; if (f.leeg) break;
    if (hoe !== 'ac') continue;
    const log = [], r = maakAC(csp, D, weg.flatMap(([v]) => buurVan(csp, v).filter(z => z !== x).map(z => [z, v])), log);
    for (const l of log) { const k = lijst(l.uit.map(c => KLEUR[c])), leeg = !l.D[l.x].length; st.push({ toe: { ...toe }, D: l.D, voor: D, kop: `${l.x} → ${l.y}`, leeg: leeg && l.x, soort: leeg ? 'laat' : '', t: `<b>Boog ${l.x} → ${l.y}.</b> ${l.y} kan enkel nog ${lijst(D[l.y].map(c => KLEUR[c]))} zijn. ${l.x} is een buur en kan dus niet ${k} zijn. Schrap ${k} uit het domain van ${l.x}.${leeg ? ` <b>Het domain van ${l.x} is leeg.</b> Keer terug.` : ''}` }); D = l.D; }
    if (r.leeg) break;
  }
  return stapblad(root, st.map((s, i) => ({ t: s.t, soort: s.soort, fig: `<h2>Domains</h2>${tabel(['', ...st.map((q, j) => j > i ? '' : q.kop || (q.x ? `${q.x} = ${q.toe[q.x]}` : 'Begin'))], csp.vars.map(v => [`<b>${v}</b>`, ...st.map((q, j) => j > i ? '' : q.leeg === v ? [blokjes([], q.voor[v], ['R', 'G', 'B']), 'fout'] : blokjes(q.D[v], q.voor && v !== q.x ? q.voor[v].filter(a => !q.D[v].includes(a)) : [], ['R', 'G', 'B']))]), { cls: 'domeinen' })}`, rest: kaartAU(s.toe, { nu: s.x, fout: s.leeg ? [s.leeg] : [], breed: 260 }) })), { min: 90, breed: 'breed' });
}
deel(4, 5, 'forward', 'Forward checking', {
  lead: 'Als je een variabele een waarde geeft, kunnen haar buren sommige waarden niet meer krijgen. Schrap je die waarden meteen, dan merk je vroeger dat een keuze niet kan lukken.',
  bron: 'Russell &amp; Norvig §6.3.2 · Slides 04',
  bouw(root) {
    tekst(root, `<h2>Het idee</h2>
      <p>Kies je WA = rood, dan kan buur NT niet meer rood worden. Je schrapt rood dus uit het domain van NT. Waarden schrappen die niet meer kunnen, heet <b>filteren</b>. Twee variabelen zijn <b>buren</b> als ze samen in een constraint zitten.</p>
      ${kader('Forward checking', '<p>Geef je variabele X een waarde, schrap dan uit het domain van elke vrije buur de waarden die niet bij de waarde van X passen. Is een domain daarna leeg, dan kan die buur geen waarde meer krijgen en keer je meteen terug.</p>')}
      <h2>Voorbeeld</h2><p>Na elke keuze komt er een kolom met de nieuwe domains bij. Een doorstreepte waarde is net geschrapt.</p>`);
    const a = domeinDemo(root, 'fc');
    tekst(root, `<p>Na drie keuzes is het domain van SA leeg. We weten dus al dat dit niet lukt voordat SA aan de beurt is.</p>
      <h2>In de search tree</h2><p>Hier is dezelfde volgorde als in het vorige deel, nu met forward checking.</p>`);
    const b = zoekKaart(root, LASTIG, { filter: 'fc' }), T = h => zoekCsp(australie(LASTIG), { filter: h, log: false }).n;
    tekst(root, `<p>Je probeert nu ${T('fc')} waarden in plaats van ${T('geen')}, omdat waarden die een constraint schenden al uit het domain geschrapt zijn.</p>
      <h2>Wat forward checking niet ziet</h2>
      <p>Kijk nog eens naar het eerste voorbeeld, na WA = rood en Q = groen. NT en SA hebben allebei enkel nog <b>blauw</b> in hun domain. Ze zijn buren en mogen dus niet allebei blauw zijn. Deze keuzes kunnen dus niet meer tot een oplossing leiden.</p>
      <p>Forward checking merkt dat niet. Het controleert enkel de constraints tussen de variabele die je <b>net invulde</b> en haar vrije buren. De constraint tussen de twee vrije variabelen NT en SA controleert het niet. Arc consistency, uit het volgende deel, doet dat wel.</p>`);
    check(root, 'X, Y en Z hebben domain {1, 2, 3}, met X < Y en Y < Z. Je kiest X = 2. Wat schrapt forward checking?', [
      ['1 en 2 uit Y', 'Y is de enige buur van X. Y moet nu 3 zijn, en dan is er geen waarde meer voor Z. Dat merkt forward checking nog niet.'], ['1 en 2 uit Y, en alles uit Z', 'Forward checking filtert enkel de buren van X, en Z is geen buur van X.'], ['Niets', 'Y = 1 en Y = 2 passen niet bij X = 2.'],
    ], 0);
    return [a, b];
  },
});

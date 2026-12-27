/* Les 4 · deel 6 en 7: arc consistency, sterkere consistentie en globale constraints */
/* AC-3 stap voor stap, met een wachtrij zonder dubbels */
function ac3Stappen(csp) {
  let D = csp.dom, rij = csp.vars.flatMap(x => csp.vars.filter(y => buurVan(csp, x).includes(y)).map(y => [x, y]));
  const st = [{ D, rij, t: 'Zet alle bogen in de queue. Elke constraint geeft er twee, één in elke richting.' }];
  while (rij.length) {
    const [[x, y], ...rest] = rij, uit = zonderSteun(csp, D, x, y); let erbij = [];
    const voor = D; if (uit.length) { D = { ...D, [x]: D[x].filter(a => !uit.includes(a)) }; erbij = csp.vars.filter(z => z !== y && buurVan(csp, z).includes(x) && !rest.some(r => r[0] === z && r[1] === x)).map(z => [z, x]); }
    const regel = csp.randen.find(r => r.includes(x) && r.includes(y))[2].replace(/(.)(.)(.)/, '$1 $2 $3'), andere = csp.vars.filter(z => z !== y && buurVan(csp, z).includes(x));
    rij = [...rest, ...erbij];
    st.push({ boog: [x, y], D, voor, uit, rij, erbij, t: `<b>${x} → ${y}.</b> ${uit.length ? `Voor ${x} = ${lijst(uit).replace(/ en (?=[^ ]*$)/, ' of ')} is er geen ${y} met ${regel}. Schrap ${uit.length > 1 ? 'die waarden' : 'die waarde'} uit ${x}. ${!D[x].length ? '' : erbij.length ? `${x} is veranderd, dus ${lijst(erbij.map(b => b.join(' → ')))} moet opnieuw in de queue.` : andere.length ? `${lijst(andere.map(z => `${z} → ${x}`))} staat nog in de queue, dus er komt niets bij.` : `${x} heeft geen andere buren, dus er komt niets bij in de queue.`}` : `Bij elke waarde van ${x} is er een ${y} met ${regel}. Er verandert niets.`}` });
    if (!D[x].length) { st.at(-1).soort = 'laat'; st.at(-1).t += ` ${x} is leeg: er is geen oplossing.`; break; }
  }
  if (!st.at(-1).soort) st.push({ D, rij: [], soort: 'goed', t: `De queue is leeg. Alles is arc consistent${csp.vars.every(v => D[v].length === 1) ? ', en het probleem is meteen opgelost' : ''}.` });
  return st;
}
const REL = { '≠': (a, b) => a !== b, '<': (a, b) => a < b, '>': (a, b) => a > b };
/* regels: ['A≠B', …] op variabelen van één letter */
const kleinCsp = (vars, dom, regels) => ({ vars, dom: Object.fromEntries(vars.map(v => [v, dom])), randen: regels.map(r => [r[0], r[2], r]), ok: (x, a, y, b) => { const r = regels.find(q => (q[0] === x && q[2] === y) || (q[0] === y && q[2] === x)); return r[0] === x ? REL[r[1]](a, b) : REL[r[1]](b, a); } });
const DRIEHOEK = { A: [190, 34], B: [70, 150], C: [310, 150] };
const AC_VB = { keten: ['A < B < C', kleinCsp([...'ABC'], [1, 2, 3], ['A<B', 'B<C'])], mix: ['A ≠ B, A ≠ C, B > C', kleinCsp([...'ABC'], [1, 2, 3], ['A≠B', 'A≠C', 'B>C'])], leeg: ['A < B, B < C, C < A', kleinCsp([...'ABC'], [1, 2, 3], ['A<B', 'B<C', 'C<A'])] };
deel(4, 6, 'arc', 'Arc consistency', {
  lead: 'Laat de gevolgen van een keuze doorlopen van buur naar buur, tot er niets meer verandert.',
  bron: 'Russell &amp; Norvig §6.2.1–6.2.2 · Slides 04',
  bouw(root) {
    tekst(root, `<h2>Eén boog</h2>
      <p>Een lijn in de constraint graph bekijken we in twee richtingen: X → Y en Y → X. Zo’n richting heet een <b>boog</b> (arc). X is de <b>tail</b> en Y de <b>head</b>.</p>
      ${kader('Een consistente boog X → Y', '<p>Voor <b>elke</b> waarde in de tail X is er <b>minstens één</b> waarde in de head Y die erbij past.</p>')}
      <p>Is er een waarde in X zonder passende waarde in Y? Schrap ze dan. Je schrapt altijd <b>in de tail</b>.</p>
      <p>Voorbeeld: Y = X<sup>2</sup>, met domain {0, …, 9} voor beide. Van X = 4 zou Y 16 zijn, en dat kan niet. Voor X blijft {0, 1, 2, 3} over. In de andere richting blijft voor Y enkel {0, 1, 4, 9} over.</p>
      <h2>Alle bogen: AC-3</h2>
      <p>Heeft X een waarde verloren, dan kan een buur Z zijn steun kwijt zijn. Controleer dan Z → X opnieuw. Het algoritme <b>AC-3</b> doet dat met een queue:</p>
      <ol><li>Zet alle bogen in de queue.</li><li>Neem de eerste boog X → Y. Schrap in X wat geen steun heeft in Y.</li><li>Is er iets geschrapt? Zet dan elke boog Z → X terug in de rij, voor de andere buren Z van X. Staat hij er al in, dan hoeft het niet.</li><li>Stop als de rij leeg is, of als een domain leeg is.</li></ol>
      <h2>Stap voor stap</h2>`);
    const kop = demo(root, 'Kies een voorbeeld', '<p>Alle domains zijn {1, 2, 3}. Bij de start staan de bogen in alfabetische volgorde.</p>'), w = wissel(add(root, '<div class="blad"></div>'));
    keuze(kop, 'Constraints', Object.entries(AC_VB).map(([k, v]) => [k, v[0]]), 'keten', k => w.zet(v => {
      const csp = AC_VB[k][1], pl = csp.randen.length === 2 ? { A: [60, 60], B: [190, 60], C: [320, 60] } : DRIEHOEK;
      return stapblad(v, ac3Stappen(csp).map(s => ({ t: s.t, soort: s.soort, fig: netCsp(pl, csp.randen.map(([x, y, l]) => [x, y, s.boog && s.boog.includes(x) && s.boog.includes(y) ? '' : l.replace(/(.)(.)(.)/, '$1 $2 $3')]), { boog: s.boog, punt: x => x === s.boog?.[0] ? 'nu' : x === s.boog?.[1] ? 'op' : '', onder: x => ({ dom: s.D[x], weg: s.boog?.[0] === x ? s.uit : [] }) }), rest: `<h3 class="kopje">Queue</h3><div class="bogen">${s.rij.map(b => `<span class="${s.erbij?.includes(b) ? 'erbij' : ''}">${b.join(' → ')}</span>`).join('') || '<span>leeg</span>'}</div>` })), { min: 90, tempo: 2600 });
    }));
    tekst(root, `<h2>Meer dan forward checking</h2>
      <p>Hier is het voorbeeld van het vorige deel opnieuw. Forward checking had drie keuzes nodig om te zien dat het fout liep. Nu lopen de gevolgen door na elke keuze. Bogen die niets veranderen, tonen we niet.</p>`);
    const b = domeinDemo(root, 'ac');
    tekst(root, `<p>Na Q = groen hebben NT en SA enkel nog blauw. Boog SA → NT schrapt die laatste blauwe, en we weten het al na <b>twee</b> keuzes.</p>
      <h2>Hoeveel werk?</h2>
      <p>Neem n variabelen met elk hoogstens d waarden. Er zijn hoogstens ongeveer n<sup>2</sup> bogen. Elke boog komt hoogstens d keer in de rij, want een domain kan maar d keer kleiner worden. Een boog controleren kost d<sup>2</sup>. Samen: <b>O(n<sup>2</sup>d<sup>3</sup>)</b>. Met een slimmer algoritme kan het in O(n<sup>2</sup>d<sup>2</sup>).</p>
      <h2>De grenzen</h2>
      <p>Neem drie gebieden die allemaal aan elkaar grenzen, en maar twee kleuren. Elke boog is consistent: bij rood past blauw, en omgekeerd. Toch is er geen oplossing.</p>`);
    add(root, `<section class="vak">${netCsp(DRIEHOEK, [['A', 'B', '≠'], ['A', 'C', '≠'], ['B', 'C', '≠']], { onder: () => ({ dom: ['B', 'R'] }) })}</section>`);
    tekst(root, `<p>Na arc consistency kan je dus nog altijd één oplossing hebben, meerdere, of geen enkele. Je moet meestal nog zoeken.</p>`);
    check(root, 'X heeft domain {1, 2, 3} en Y heeft {2, 3}. De constraint is X > Y. Wat gebeurt er met de boog X → Y?', [
      ['1 en 2 verdwijnen uit X', 'Enkel X = 3 heeft een passende waarde: Y = 2.'], ['3 verdwijnt uit Y', 'Je schrapt in de tail, en dat is X. Voor 3 uit Y heb je de boog Y → X nodig.'], ['Er verdwijnt niets', 'Voor X = 1 is er geen kleinere Y.'],
    ], 0);
    return [w.stop, b];
  },
});

/* Kleine sudoku die je enkel met domeinen oplost. GEGEVEN: plaatsen die al ingevuld zijn */
const MINISUDOKU = { opl: '1234341221434321', gegeven: [3, 4, 6, 8, 9] };
const peers = i => [...Array(16).keys()].filter(j => j !== i && ((j >> 2) === (i >> 2) || j % 4 === i % 4 || ((j >> 3) === (i >> 3) && (j % 4 >> 1) === (i % 4 >> 1))));
function sudokuStappen() {
  let D = [...Array(16).keys()].map(i => MINISUDOKU.gegeven.includes(i) ? [+MINISUDOKU.opl[i]] : [1, 2, 3, 4]); const klaar = new Set(), st = [{ D, t: 'In elk leeg vakje staan alle mogelijke cijfers.' }];
  const naam = i => `rij ${(i >> 2) + 1}, kolom ${i % 4 + 1}`;
  for (;;) {
    const i = D.findIndex((d, j) => d.length === 1 && !klaar.has(j)); if (i < 0) break; klaar.add(i);
    const a = D[i][0], raak = peers(i).filter(j => D[j].includes(a)); if (!raak.length) continue;
    const voor = D; D = D.map((d, j) => raak.includes(j) ? d.filter(b => b !== a) : d);
    st.push({ D, voor, i, raak, t: `In ${naam(i)} kan enkel <b>${a}</b>. Schrap ${a} in dezelfde rij, kolom en blok.` });
  }
  st.push({ D, soort: 'goed', t: 'Elk domain heeft één waarde: de sudoku is opgelost, zonder te zoeken.' }); return st;
}
deel(4, 7, 'sterker', 'Sterkere consistency', {
  lead: 'Arc consistency bekijkt telkens twee variabelen. Bekijk je er meer tegelijk, dan zie je meer. Maar het kost ook meer.',
  bron: 'Russell &amp; Norvig §6.2.3–6.2.6 · Slides 04',
  bouw(root) {
    tekst(root, `<h2>k-consistency</h2>`);
    add(root, `<section class="vak">${tabel(['k', 'Naam', 'Wat betekent het?'], [['1', '<b>Node consistency</b>', 'Elke waarde voldoet aan de unary constraints'], ['2', '<b>Arc consistency</b>', 'Elke waarde van één variabele kan je uitbreiden naar elke andere'], ['3', '<b>Path consistency</b>', 'Elke goede keuze voor twee variabelen kan je uitbreiden naar elke derde'], ['k', '<b>k-consistency</b>', 'Elke goede keuze voor k − 1 variabelen kan je uitbreiden naar elke k-de']])}<p class="zacht" style="margin-top:10px">Path consistency en 3-consistency zijn hetzelfde bij binary constraints.</p></section>`);
    tekst(root, `<p>Neem de driehoek met twee kleuren uit het vorige deel. Kies A = rood en B = blauw. Voor C blijft er niets over. Kies je andersom, dan ook niet. Path consistency ziet dus dat er geen oplossing is.</p>
      <p>Een CSP is <b>sterk k-consistent</b> als ze k-consistent is én (k − 1)-consistent, tot en met 1. Is ze sterk n-consistent, met n het aantal variabelen, dan los je ze op zonder ooit terug te keren. Voor elke volgende variabele is er altijd een waarde.</p>
      <p>Maar niets is gratis: dat bereiken kost in het slechtste geval exponentieel veel tijd en geheugen. In de praktijk gebruik je meestal 2, soms 3.</p>
      <h2>Global constraints</h2>
      <p>Voor <b>Alldiff</b> bestaat een eenvoudige controle: zijn er meer variabelen dan verschillende waarden, dan kan het niet. Drie variabelen en twee kleuren: onmogelijk. Dat ziet dus in één keer wat arc consistency mist.</p>
      <p>Hoe je het gebruikt: heeft een variabele nog één waarde, schrap die dan bij alle andere. Herhaal dat. Zo los je een kleine sudoku op:</p>`);
    const stop = stapblad(root, sudokuStappen().map(s => ({ t: s.t, soort: s.soort, fig: `<div class="mini4">${s.D.map((d, i) => `<span class="${i === s.i ? 'nu' : s.raak?.includes(i) ? 'raak' : ''}">${d.length === 1 && !(s.voor && s.raak?.includes(i)) ? `<b>${d[0]}</b>` : [1, 2, 3, 4].map(a => `<small class="${s.raak?.includes(i) && !d.includes(a) && s.voor[i].includes(a) ? 'weg' : ''}">${d.includes(a) || (s.raak?.includes(i) && s.voor[i].includes(a)) ? a : ''}</small>`).join('')}</span>`).join('')}</div>` })), { min: 80, tempo: 2000 });
    tekst(root, `<p>De makkelijkste echte sudoku’s kan je ook zo oplossen. Voor moeilijkere heb je sterkere regels nodig. Voorbeeld: drie vakjes in een rij hebben samen enkel nog 1, 3 en 8. Dan gaan die cijfers zeker naar die drie vakjes, en mag je ze in de rest van de rij schrappen.</p>
      <h2>Grenzen in plaats van lijsten</h2>
      <p>Bij grote getallen hou je enkel de laagste en de hoogste waarde bij. Dat heet <b>bounds propagation</b>. Vlucht 1 heeft 165 plaatsen, vlucht 2 heeft er 385, en er moeten samen 420 mensen mee:</p>`);
    add(root, `<section class="vak">${tabel(['', 'Eerst', 'Redenering', 'Daarna'], [['<b>F<sub>1</sub></b>', '[0, 165]', 'minstens 420 − 385 = 35', '<b>[35, 165]</b>'], ['<b>F<sub>2</sub></b>', '[0, 385]', 'minstens 420 − 165 = 255', '<b>[255, 385]</b>']])}</section>`);
    tekst(root, `<p>Zo werkt ook <b>Atmost</b>: vier ploegen tellen samen hoogstens 10 mensen, en elke ploeg heeft er minstens 2. Dan heeft geen enkele ploeg er meer dan 10 − 3 · 2 = 4.</p>`);
    check(root, 'Vier variabelen moeten allemaal verschillen. Hun domains zijn {1, 2}, {1, 2}, {1, 2} en {3, 4}. Wat klopt?', [
      ['Alles is arc consistent, maar er is geen oplossing', 'De eerste drie variabelen hebben samen maar twee waarden.'], ['Alles is arc consistent, dus er is een oplossing', 'Arc consistency geeft die garantie niet.'], ['Arc consistency maakt een domain leeg', 'Bij elke waarde past bij elke buur nog iets anders.'],
    ], 0);
    return stop;
  },
});

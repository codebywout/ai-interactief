/* Les 4 · deel 6 en 7: arc consistency, sterkere consistentie en globale constraints */
/* AC-3 stap voor stap, met een wachtrij zonder dubbels */
function ac3Stappen(csp) {
  let D = csp.dom, rij = csp.vars.flatMap(x => csp.vars.filter(y => buurVan(csp, x).includes(y)).map(y => [x, y]));
  const st = [{ D, rij, t: 'Zet alle bogen in de queue. Elke constraint geeft twee bogen, één in elke richting.' }];
  while (rij.length) {
    const [[x, y], ...rest] = rij, uit = zonderSteun(csp, D, x, y); let erbij = [];
    const voor = D; if (uit.length) { D = { ...D, [x]: D[x].filter(a => !uit.includes(a)) }; erbij = csp.vars.filter(z => z !== y && buurVan(csp, z).includes(x) && !rest.some(r => r[0] === z && r[1] === x)).map(z => [z, x]); }
    const regel = csp.randen.find(r => r.includes(x) && r.includes(y))[2].replace(/(.)(.)(.)/, '$1 $2 $3'), andere = csp.vars.filter(z => z !== y && buurVan(csp, z).includes(x));
    rij = [...rest, ...erbij];
    st.push({ boog: [x, y], D, voor, uit, rij, erbij, t: `<b>${x} → ${y}.</b> ${uit.length ? `Voor ${x} = ${lijst(uit).replace(/ en (?=[^ ]*$)/, ' of ')} is er geen ${y} met ${regel}. Schrap ${uit.length > 1 ? 'die waarden' : 'die waarde'} uit ${x}. ${!D[x].length ? '' : erbij.length ? `${x} is veranderd, dus ${lijst(erbij.map(b => b.join(' → ')))} moet opnieuw in de queue.` : andere.length ? `${lijst(andere.map(z => `${z} → ${x}`))} staat nog in de queue, dus er komt niets bij.` : `${x} heeft geen andere buren, dus er komt niets bij in de queue.`}` : `Bij elke waarde van ${x} is er een ${y} met ${regel}. Er verandert niets.`}` });
    if (!D[x].length) { st.at(-1).soort = 'laat'; st.at(-1).t += ` Het domain van ${x} is leeg, dus er is geen oplossing.`; break; }
  }
  if (!st.at(-1).soort) st.push({ D, rij: [], soort: 'goed', t: `De queue is leeg, dus alle bogen zijn consistent${csp.vars.every(v => D[v].length === 1) ? ', en het probleem is meteen opgelost' : ''}.` });
  return st;
}
const REL = { '≠': (a, b) => a !== b, '<': (a, b) => a < b, '>': (a, b) => a > b };
/* regels: ['A≠B', …] op variabelen van één letter */
const kleinCsp = (vars, dom, regels) => ({ vars, dom: Object.fromEntries(vars.map(v => [v, dom])), randen: regels.map(r => [r[0], r[2], r]), ok: (x, a, y, b) => { const r = regels.find(q => (q[0] === x && q[2] === y) || (q[0] === y && q[2] === x)); return r[0] === x ? REL[r[1]](a, b) : REL[r[1]](b, a); } });
const DRIEHOEK = { A: [190, 34], B: [70, 150], C: [310, 150] };
const AC_VB = { keten: ['A < B < C', kleinCsp([...'ABC'], [1, 2, 3], ['A<B', 'B<C'])], mix: ['A ≠ B, A ≠ C, B > C', kleinCsp([...'ABC'], [1, 2, 3], ['A≠B', 'A≠C', 'B>C'])], leeg: ['A < B, B < C, C < A', kleinCsp([...'ABC'], [1, 2, 3], ['A<B', 'B<C', 'C<A'])] };
deel(4, 6, 'arc', 'Arc consistency', {
  lead: 'Schrap je een waarde bij een variabele, dan kan ook een buur van die variabele een waarde verliezen. Arc consistency blijft schrappen tot er niets meer verandert.',
  bron: 'Russell &amp; Norvig §6.2.1–6.2.2 · Slides 04',
  bouw(root) {
    tekst(root, `<h2>Eén boog</h2>
      <p>Een lijn in de constraint graph bekijken we in twee richtingen: X → Y en Y → X. Zo’n lijn met een richting heet een <b>boog</b> (arc). Bij de boog X → Y is X de <b>tail</b> (het begin) en Y de <b>head</b> (waar de pijl naar wijst).</p>
      ${kader('Een consistente boog X → Y', '<p>Voor <b>elke</b> waarde in de tail X is er <b>minstens één</b> waarde in de head Y die erbij past.</p>')}
      <p>Heeft een waarde van X geen passende waarde in Y, dan kan X die waarde nooit krijgen en schrap je ze. Je schrapt dus altijd <b>in de tail</b>. Heeft een waarde wel een passende waarde, dan zeggen we dat ze <b>steun</b> heeft.</p>
      <p>Voorbeeld: Y = X<sup>2</sup>, met domain {0, …, 9} voor beide. Bij X = 4 hoort Y = 16, en 16 zit niet in het domain van Y. Door de boog X → Y blijft voor X dus {0, 1, 2, 3} over. Door de boog Y → X blijft voor Y enkel {0, 1, 4, 9} over, de kwadraten.</p>
      <h2>Alle bogen: AC-3</h2>
      <p>Een CSP is <b>arc consistent</b> als alle bogen consistent zijn. Eén keer alle bogen controleren is niet genoeg. Schrap je een waarde uit X, dan kan een waarde van een andere buur Z daardoor haar steun verliezen, en moet je de boog Z → X opnieuw controleren. Het algoritme <b>AC-3</b> houdt in een queue (wachtrij) bij welke bogen het nog moet controleren:</p>
      <ol><li>Zet alle bogen in de queue.</li><li>Neem de eerste boog X → Y uit de queue. Schrap uit X elke waarde die geen steun heeft in Y.</li><li>Is er iets geschrapt? Zet dan voor elke andere buur Z van X de boog Z → X in de queue, als die er nog niet in staat.</li><li>Herhaal stap 2 en 3 tot de queue leeg is. Wordt een domain leeg, dan stop je meteen, want dan is er geen oplossing.</li></ol>
      <h2>Stap voor stap</h2>`);
    const kop = demo(root, 'Kies een voorbeeld', '<p>Alle domains zijn {1, 2, 3}. Bij de start staan de bogen in alfabetische volgorde.</p>'), w = wissel(add(root, '<div class="blad"></div>'));
    keuze(kop, 'Constraints', Object.entries(AC_VB).map(([k, v]) => [k, v[0]]), 'keten', k => w.zet(v => {
      const csp = AC_VB[k][1], pl = csp.randen.length === 2 ? { A: [60, 60], B: [190, 60], C: [320, 60] } : DRIEHOEK;
      return stapblad(v, ac3Stappen(csp).map(s => ({ t: s.t, soort: s.soort, fig: netCsp(pl, csp.randen.map(([x, y, l]) => [x, y, s.boog && s.boog.includes(x) && s.boog.includes(y) ? '' : l.replace(/(.)(.)(.)/, '$1 $2 $3')]), { boog: s.boog, punt: x => x === s.boog?.[0] ? 'nu' : x === s.boog?.[1] ? 'op' : '', onder: x => ({ dom: s.D[x], weg: s.boog?.[0] === x ? s.uit : [] }) }), rest: `<h3 class="kopje">Queue</h3><div class="bogen">${s.rij.map(b => `<span class="${s.erbij?.includes(b) ? 'erbij' : ''}">${b.join(' → ')}</span>`).join('') || '<span>leeg</span>'}</div>` })), { min: 90, tempo: 2600 });
    }));
    tekst(root, `<h2>Meer dan forward checking</h2>
      <p>Hier is het voorbeeld van het vorige deel opnieuw. Forward checking had drie keuzes nodig om te merken dat er geen oplossing meer was. Nu maken we na elke keuze alle bogen consistent. Bogen waarbij niets geschrapt wordt, tonen we niet.</p>`);
    const b = domeinDemo(root, 'ac');
    tekst(root, `<p>Na Q = groen hebben NT en SA enkel nog blauw. Een boog tussen die twee schrapt de laatste kleur, en dan is er een leeg domain. We weten dus al na <b>twee</b> keuzes dat we moeten terugkeren.</p>
      <h2>Hoeveel werk?</h2>
      <p>Neem n variabelen met elk hoogstens d waarden. Er zijn hoogstens ongeveer n<sup>2</sup> bogen. Een boog Z → X komt enkel terug in de queue als X een waarde verliest, en dat kan hoogstens d keer. Om een boog te controleren vergelijk je hoogstens elke waarde van X met elke waarde van Y, dus d<sup>2</sup> paren. Samen: <b>O(n<sup>2</sup>d<sup>3</sup>)</b>. Met een slimmer algoritme kan het in O(n<sup>2</sup>d<sup>2</sup>).</p>
      <h2>Wat arc consistency niet ziet</h2>
      <p>Neem drie gebieden die allemaal buren van elkaar zijn, en maar twee kleuren. Elke boog is consistent, want bij rood past blauw en bij blauw past rood. Toch is er geen oplossing, want drie buren hebben drie verschillende kleuren nodig.</p>`);
    add(root, `<section class="vak">${netCsp(DRIEHOEK, [['A', 'B', '≠'], ['A', 'C', '≠'], ['B', 'C', '≠']], { onder: () => ({ dom: ['B', 'R'] }) })}</section>`);
    tekst(root, `<p>Is een CSP arc consistent, dan weet je dus nog niet of er een oplossing is. Er kunnen er nul, één of meer zijn. Daarom moet je daarna meestal nog zoeken met backtracking.</p>`);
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
  lead: 'Arc consistency bekijkt telkens twee variabelen. Bekijk je meer variabelen tegelijk, dan kan je meer waarden schrappen, maar kost het controleren ook meer tijd.',
  bron: 'Russell &amp; Norvig §6.2.3–6.2.6 · Slides 04',
  bouw(root) {
    tekst(root, `<h2>k-consistency</h2><p>Bij <b>k-consistency</b> bekijk je telkens k variabelen samen. Arc consistency is het geval k = 2. Met “uitbreiden” bedoelen we dat je voor een extra variabele nog een waarde vindt die geen constraint schendt.</p>`);
    add(root, `<section class="vak">${tabel(['k', 'Naam', 'Wat betekent het?'], [['1', '<b>Node consistency</b>', 'Elke waarde voldoet aan de unary constraints'], ['2', '<b>Arc consistency</b>', 'Elke waarde van één variabele kan je uitbreiden naar elke andere'], ['3', '<b>Path consistency</b>', 'Elke goede keuze voor twee variabelen kan je uitbreiden naar elke derde'], ['k', '<b>k-consistency</b>', 'Elke goede keuze voor k − 1 variabelen kan je uitbreiden naar elke k-de']])}<p class="zacht" style="margin-top:10px">Path consistency en 3-consistency zijn hetzelfde bij binary constraints.</p></section>`);
    tekst(root, `<p>Neem de driehoek met twee kleuren uit het vorige deel. Kies A = rood en B = blauw, dan is er geen kleur meer voor C. Bij A = blauw en B = rood is er ook geen kleur meer voor C. Path consistency controleert drie variabelen samen en merkt dus dat er geen oplossing is.</p>
      <p>Een CSP is <b>sterk k-consistent</b> als ze k-consistent is, en ook (k − 1)-consistent, (k − 2)-consistent, enzovoort tot 1-consistent. Stel dat een CSP met n variabelen sterk n-consistent is. Dan vind je voor elke volgende variabele altijd een passende waarde, en los je de CSP op zonder ooit terug te keren.</p>
      <p>Een CSP sterk n-consistent maken kost in het slechtste geval wel exponentieel veel tijd en geheugen. In de praktijk gebruik je daarom meestal k = 2 en soms k = 3.</p>
      <h2>Global constraints</h2>
      <p>Alldiff eist dat alle variabelen een verschillende waarde krijgen. Zijn er meer variabelen dan verschillende waarden, dan is dat onmogelijk. Drie gebieden met samen maar twee kleuren kunnen dus niet. Met die ene controle vind je de fout in de driehoek, die arc consistency niet vindt.</p>
      <p>Je kan Alldiff ook gebruiken om te filteren. Heeft een variabele nog maar één waarde, schrap die waarde dan bij alle andere variabelen in dezelfde Alldiff. Herhaal dat tot er niets meer verandert. Zo los je een kleine sudoku op:</p>`);
    const stop = stapblad(root, sudokuStappen().map(s => ({ t: s.t, soort: s.soort, fig: `<div class="mini4">${s.D.map((d, i) => `<span class="${i === s.i ? 'nu' : s.raak?.includes(i) ? 'raak' : ''}">${d.length === 1 && !(s.voor && s.raak?.includes(i)) ? `<b>${d[0]}</b>` : [1, 2, 3, 4].map(a => `<small class="${s.raak?.includes(i) && !d.includes(a) && s.voor[i].includes(a) ? 'weg' : ''}">${d.includes(a) || (s.raak?.includes(i) && s.voor[i].includes(a)) ? a : ''}</small>`).join('')}</span>`).join('')}</div>` })), { min: 80, tempo: 2000 });
    tekst(root, `<p>De makkelijkste echte sudoku’s kan je ook zo oplossen. Voor moeilijkere sudoku’s heb je sterkere regels nodig. Stel dat drie vakjes in een rij samen enkel nog 1, 3 en 8 kunnen bevatten. Dan komen die drie cijfers zeker in die drie vakjes, en mag je ze schrappen in de andere vakjes van de rij.</p>
      <h2>Grenzen in plaats van lijsten</h2>
      <p>Een domain met honderden getallen is te lang om als lijst bij te houden. Je onthoudt dan enkel de laagste en de hoogste waarde, en je filtert door die grenzen aan te passen. Dat heet <b>bounds propagation</b>. Vlucht 1 heeft 165 plaatsen, vlucht 2 heeft er 385, en er moeten samen 420 mensen mee:</p>`);
    add(root, `<section class="vak">${tabel(['', 'Eerst', 'Redenering', 'Daarna'], [['<b>F<sub>1</sub></b>', '[0, 165]', 'minstens 420 − 385 = 35', '<b>[35, 165]</b>'], ['<b>F<sub>2</sub></b>', '[0, 385]', 'minstens 420 − 165 = 255', '<b>[255, 385]</b>']])}</section>`);
    tekst(root, `<p>De global constraint <b>Atmost</b> legt een maximum op aan een som, en ook daar kan je grenzen aanpassen. Vier ploegen tellen bijvoorbeeld samen hoogstens 10 mensen, en elke ploeg heeft er minstens 2. Drie ploegen hebben dan samen minstens 3 · 2 = 6 mensen, dus de vierde ploeg heeft er hoogstens 10 − 6 = 4.</p>`);
    check(root, 'Vier variabelen moeten allemaal verschillen. Hun domains zijn {1, 2}, {1, 2}, {1, 2} en {3, 4}. Wat klopt?', [
      ['Alles is arc consistent, maar er is geen oplossing', 'De eerste drie variabelen hebben samen maar twee waarden.'], ['Alles is arc consistent, dus er is een oplossing', 'Arc consistency geeft die garantie niet.'], ['Arc consistency maakt een domain leeg', 'Elke waarde heeft bij elke buur nog steun, dus er wordt niets geschrapt.'],
    ], 0);
    return stop;
  },
});

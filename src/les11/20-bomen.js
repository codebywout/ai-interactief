/* Les 11 · deel 3 tot 5: decision trees lezen, als logica, en hoe groot ze worden */
deel(11, 3, 'boom', 'Decision trees', {
  lead: 'Een <b>decision tree</b> stelt vragen, één voor één, tot hij een antwoord kan geven.',
  bron: 'Russell &amp; Norvig §19.3 · Slides 11',
  bouw(root) {
    tekst(root, `<h2>Fiets of bus?</h2>
      <p>Iemand gaat elke dag naar de les, met de fiets of met de bus. De boom hieronder beschrijft hoe die keuze valt. Kies een situatie en volg de weg van boven naar beneden.</p>`);
    const e = { Weer: 'regen', Afstand: 'middel', Haast: 'ja', Wind: 'nee' }, d = demo(root, 'Volg de boom', '<div class="keuzes11" data-k></div>'), u = add(d, '<div></div>'); let klaar = false;
    const teken = () => { if (!klaar) return; const p = pad11(ECHT11, e); u.innerHTML = boomFig11(ECHT11, { pad: p }) + `<p>${p.slice(0, -1).map(n => `${n.a} is <b>${e[n.a]}</b>`).join(', ')}. De boom zegt: <b>${FB11(p.at(-1).klas)}</b>.</p>`; };
    for (const a of ['Weer', 'Afstand', 'Haast']) keuze(add($('[data-k]', d), `<div><p class="kopje">${a}</p></div>`), a, W11[a].map(v => [v, v]), e[a], v => { e[a] = v; teken(); });
    klaar = true; teken();
    tekst(root, `${kader('Decision tree', '<ul><li>De input is een lijst <b>attributes</b> met hun waarden, zoals Weer = regen.</li><li>Elke knoop in de boom <b>test</b> één attribute. Er vertrekt een tak voor elke mogelijke waarde.</li><li>Elk <b>blad</b> geeft de output.</li></ul>')}
      <p>De bovenste knoop heet de <b>wortel</b>. Je stelt enkel de vragen die je nodig hebt. Als de zon schijnt, doen de afstand en de haast er niet toe.</p>
      <h2>Welke output?</h2>
      <p>De output kan een klasse zijn (classification) of een getal (regression). Wij werken met twee klassen. Dat heet <b>Boolean classification</b>: een voorbeeld is <b>positief</b> (hier: fiets) of <b>negatief</b> (hier: bus).</p>
      <p>Ook een attribute kan een getal zijn, bijvoorbeeld de afstand in kilometer. Je test dan of het getal groter is dan een grens, zoals “Afstand &gt; 6 km”.</p>`);
    check(root, 'De zon schijnt, de afstand is lang en er is haast. Hoeveel tests doet de boom?', [['1', 'Bij zon kom je meteen in een blad.'], ['2'], ['3', 'De andere attributes heb je niet nodig.']], 0);
  },
});

const ZIN11 = { 'Weer = zon': 'de zon schijnt', 'Weer = wolken': 'het bewolkt is', 'Weer = regen': 'het regent', 'Afstand = kort': 'de afstand kort is', 'Afstand = middel': 'de afstand gemiddeld is', 'Haast = ja': 'je haast hebt' };
deel(11, 4, 'logica', 'Een boom als logische formule', {
  lead: 'Elke weg naar een positief blad is een regel. Alle regels samen vormen één logische formule.',
  bron: 'Russell &amp; Norvig §19.3.1 · Slides 11',
  bouw(root) {
    const wegen = []; (function loop(b, p, t) { if (!b.a) { if (b.klas) wegen.push([[...p, b], t]); return; } b.k.forEach(([v, c]) => loop(c, [...p, b], [...t, `${b.a} = ${v}`])); })(ECHT11, [], []);
    tekst(root, `<h2>Van weg naar regel</h2><p>Op een weg moeten <b>alle</b> tests kloppen. Je verbindt ze dus met ∧ (en). Je neemt de fiets als <b>één</b> van de wegen klopt. Die verbind je met ∨ (of).</p>`);
    const stop = stapblad(root, wegen.map(([p, t], i) => ({ t: `<b>Regel ${i + 1}.</b> Neem de fiets als ${t.map(x => ZIN11[x]).join(' en ')}.`, soort: i === wegen.length - 1 ? 'goed' : '', fig: boomFig11(ECHT11, { pad: p }), rest: `<p class="kopje">Fiets ⇔</p>${regels11(wegen.slice(0, i + 1).map(([, q], j) => `${j ? '∨ ' : ''}(${q.join(' ∧ ')})`))}` })), { min: 70 });
    tekst(root, `${kader('Disjunctive normal form', '<p>Een decision tree met twee klassen komt overeen met:</p><p class="formule">Output ⇔ P₁ ∨ P₂ ∨ … ∨ P<sub>n</sub></p><p>Elke P<sub>i</sub> is de conjunctie van de tests op één weg naar een positief blad.</p>')}
      <p>Een disjunctie van conjuncties heet <b>disjunctive normal form</b> (DNF). In <a href="#les5-cnf">les 5</a> gebruikte je het omgekeerde: CNF is een conjunctie van disjuncties.</p>
      <h2>Wat kan een boom uitdrukken?</h2>
      <p>Met Boolean attributes kan een decision tree <b>elke</b> Boolean functie voorstellen. Je kan immers voor elke rij van de truth table een aparte weg maken.</p>
      <p>Er is wel een grens. Een test gaat altijd over één voorbeeld en één van zijn attributes. De regel “neem de bus als er een vriend bestaat die ook de bus neemt” praat over een ander object en gebruikt ∃. Dat is first-order logic. Een gewone decision tree kent enkel <b>propositional logic</b>. Je zou een extra attribute kunnen toevoegen, zoals VriendNeemtBus, maar als je dat voor elke mogelijke vraag doet, krijg je er veel te veel.</p>`);
    check(root, 'Een boom heeft 3 positieve en 4 negatieve bladeren. Uit hoeveel conjuncties bestaat de formule voor de positieve klasse?', [['3', 'Eén per positief blad.'], ['4', 'Die beschrijven de negatieve klasse.'], ['7']], 0);
    return stop;
  },
});

const cmb11 = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
deel(11, 5, 'grootte', 'Hoe groot wordt een boom?', {
  lead: 'Elke Boolean functie past in een boom, maar voor sommige functies is die boom enorm.',
  bron: 'Russell &amp; Norvig §19.3.1 · Slides 11',
  bouw(root) {
    const maak = (t, n, x = 1) => t.length === n ? { klas: t.filter(v => v).length % 2 === 0 } : { a: 'ABC'[t.length], nr: x, k: [['0', maak([...t, 0], n)], ['1', maak([...t, 1], n)]] };
    tekst(root, `<h2>Is het aantal enen even?</h2><p>De <b>parity function</b> geeft ja als een even aantal attributes 1 is. Hier is de boom voor drie attributes A, B en C.</p>`);
    add(root, `<section class="vak">${boomFig11(maak([], 3), { breedte: 60, naam: k => k ? 'ja' : 'nee', aria: 'Boom voor parity met drie attributes' })}</section>`);
    tekst(root, '<p>Je moet altijd alle attributes bekijken. Zolang je er één niet kent, kan het antwoord nog omslaan. Elke rij van de truth table krijgt dus een eigen blad, en dat zijn er 2<sup>n</sup>.</p>');
    const d = demo(root, 'Aantal bladeren', '<p>De boom test de n attributes één voor één en stopt zodra het antwoord vastligt.</p>'), u = add(d, '<div></div>');
    const toon = ({ na }) => { u.innerHTML = tabel(['Functie', 'Bladeren'], [['Zijn ze <b>allemaal</b> 1?', na + 1], ['<b>Majority</b>: is meer dan de helft 1?', cmb11(na + 1, Math.floor(na / 2) + 1)], ['<b>Parity</b>: is een even aantal 1?', 2 ** na]].map(([a, b]) => [a, `<b>${groot9(b)}</b>`]), { cls: 'gelijk10' }); };
    toon(regelaars(d, [['na', 'Aantal attributes n', 2, 20, 1, 5]], toon, 0).v);
    tekst(root, `<p>Voor “allemaal 1” is de boom klein: bij de eerste 0 weet je het antwoord al. Voor majority en parity groeit de boom exponentieel.</p>
      <h2>Bestaat er een voorstelling die altijd klein is?</h2>
      <p>Nee. Een truth table met n attributes heeft 2<sup>n</sup> rijen, en elke rij kan ja of nee zijn. Er zijn dus 2<sup>2<sup>n</sup></sup> verschillende Boolean functies. Met n = 6 zijn dat er al meer dan 10<sup>19</sup>. Je kan ze niet allemaal een korte beschrijving geven, want er zijn te weinig korte beschrijvingen.</p>
      <p>Gelukkig hebben echte problemen meestal een patroon. Dan bestaat er wel een kleine boom.</p>`);
    check(root, 'Hoeveel Boolean functies zijn er met 2 attributes?', [['4', 'Dat is het aantal rijen van de truth table.'], ['8'], ['16', '2² = 4 rijen, en elke rij is ja of nee: 2⁴ = 16.']], 2);
  },
});

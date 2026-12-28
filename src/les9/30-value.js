/* Les 9 · deel 11 tot 13: value iteration */
const VI9 = '§17.2.1 · Slides 09', sub9 = n => String(n).replace(/\d/g, c => '₀₁₂₃₄₅₆₇₈₉'[c]);
deel(9, 11, 'valueiteration', 'Value iteration', {
  lead: '<b>Value iteration</b> begint met een gok voor alle utilities en past de Bellman equation toe tot er bijna niets meer verandert.',
  bron: `Russell &amp; Norvig ${VI9}`,
  bouw(root) {
    tekst(root, `<h2>Van vergelijking naar update</h2>
      <p>De Bellman equation kan je niet rechtstreeks oplossen door het maximum. Maar je kan ze wel gebruiken als rekenregel: vul rechts je huidige schatting in, en je krijgt links een betere.</p>
      ${kader('Bellman update', '<p class="formule">U<sub>i+1</sub>(s) ← max<sub>a</sub> Σ<sub>s′</sub> P(s′ | s, a) [R(s, a, s′) + γ U<sub>i</sub>(s′)]</p><p>U<sub>i</sub> is de schatting na i rondes. In elke ronde doe je dit voor <b>alle</b> toestanden, telkens met de waarden van de vorige ronde. Je begint meestal met U₀(s) = 0.</p>')}
      <h2>De student, met de hand</h2><p>γ = 0,5.</p>`);
    const reken = (s, a, U) => STU.P(s, a).map(([t, p, r]) => p === 1 ? `${komma(r)} + 0,5 · ${komma(U[t], 4)}` : `${komma(p)} · (${komma(r)} + 0,5 · ${komma(U[t], 4)})`).join(' + ');
    const L = [nul9(STU)]; for (let i = 0; i < 12; i++) L.push(ronde9(STU, L[i], GS)); const bol = U => ({ Fris: komma(U.Fris), Moe: komma(U.Moe) });
    const som = i => tabel([`Ronde ${i}`, 'Berekening', ''], STU.S.flatMap(s => STU.A().map(a => { const v = q9(STU, s, a, L[i - 1], GS); return [`<b>${s}</b>, ${a}`, reken(s, a, L[i - 1]), [`<b>${komma(v, 4)}</b>`, Math.abs(v - L[i][s]) < 1e-9 ? 'ok' : '']]; })), { cls: 'smal gelijk9' });
    const stop = stapblad(root, [
      { t: 'We beginnen met 0 voor elke toestand.', fig: stud9({ U: bol(L[0]) }), rest: '' },
      { t: '<b>Ronde 1.</b> Overal staat nog 0, dus enkel de reward van deze stap telt. In Moe lijkt Werken nu het best.', fig: stud9({ U: bol(L[1]) }), rest: som(1) },
      { t: '<b>Ronde 2.</b> Fris is nu 4 waard. Daardoor wordt Rusten in Moe interessant: het levert niets op, maar het maakt je fris.', fig: stud9({ U: bol(L[2]) }), rest: som(2) },
      { t: '<b>Ronde 3.</b> De beste acties blijven dezelfde. De waarden stijgen nog, maar steeds minder.', fig: stud9({ U: bol(L[3]) }), rest: som(3) },
      { t: `<b>Na 12 rondes</b> zijn de waarden bijna gelijk aan de oplossing uit deel 8: ${komma(US9.Fris)} en ${komma(US9.Moe)}.`, soort: 'goed', fig: stud9({ U: bol(L[12]) }), rest: tabel(['Ronde', 'U(Fris)', 'U(Moe)'], [0, 1, 2, 3, 6, 12].map(i => [`${i}`, komma(L[i].Fris, 4), komma(L[i].Moe, 4)]), { cls: 'smal gelijk9' }) }], { min: 90 });
    tekst(root, `<p>U<sub>i</sub>(s) heeft een mooie betekenis als je met nullen begint: het is de beste utility als je nog maar <b>i stappen</b> te gaan hebt. Value iteration kijkt in elke ronde dus één stap verder vooruit.</p>
      <h2>Waarom mag je per stap werken?</h2>
      <p>De utility van een history splitst in de eerste reward en de utility van de rest:</p>
      <p class="formule">U<sub>h</sub>([s₀, a₀, s₁, a₁, …]) = R(s₀, a₀, s₁) + γ U<sub>h</sub>([s₁, a₁, …])</p>
      <p>Zo’n utility function heet <b>separable</b>. Dankzij die eigenschap herleid je een probleem met n stappen tot een probleem met n − 1 stappen. Je hoeft nooit alle histories op te sommen, ook al zijn er door lussen oneindig veel.</p>
      ${kader('Het algoritme', `<pre class="code9">value-iteration(mdp, ε)
  U′(s) ← 0 voor elke s
  herhaal
    U ← U′ ;  δ ← 0
    voor elke toestand s
      U′(s) ← max<sub>a</sub> Q-value(mdp, s, a, U)
      δ ← max(δ, |U′(s) − U(s)|)
  tot δ ≤ ε (1 − γ) / γ
  geef U′ terug</pre><p>Q-value berekent Σ<sub>s′</sub> P(s′ | s, a) [R(s, a, s′) + γ U(s′)]. δ (delta) is de grootste verandering in deze ronde. ε (epsilon) is de fout die je toelaat. De stopregel komt in deel 13.</p>`)}
      <p>Op het einde haal je de policy uit U met de argmax, zoals in deel 8.</p>`);
    check(root, 'In ronde 2 bereken je eerst U₂(Fris) = 5,25. Welke waarde van Fris gebruik je daarna voor U₂(Moe)?', [['4, de waarde van ronde 1', 'Alle berekeningen van ronde 2 gebruiken de waarden van ronde 1. Daarom houdt het algoritme U en U′ apart bij.'], ['5,25, de nieuwste waarde', 'De update gebruikt rechts U₁, niet U₂.']], 0);
    return stop;
  },
});

const LR9 = [nul9(WANDEL9)]; for (let i = 0; i < 60; i++) LR9.push(ronde9(WANDEL9, LR9[i], G9));
const PL9 = LR9.map(U => policy9(WANDEL9, U, G9)), VL9 = PL9.map(p => verschil9(evalueer9(WANDEL9, p, G9), UR9)), FO9 = LR9.map(U => verschil9(U, UR9)), OPT9 = VL9.findIndex((v, i) => VL9.slice(i).every(x => x < 1e-9));
deel(9, 12, 'rooster', 'Value iteration op het rooster', {
  lead: 'Op het rooster zie je hoe de waarde van de deur zich ronde na ronde verspreidt.',
  bron: `Russell &amp; Norvig ${VI9}`,
  bouw(root) {
    tekst(root, `<h2>Van de deur naar de start</h2><p>In elk vakje staat U<sub>i</sub>, en de pijl is de beste actie volgens die waarden. γ = 0,9.</p>`);
    const d = demo(root, 'Ronde na ronde'), u = add(d, '<div></div>');
    const zeg = i => i === 0 ? 'Alles is 0. De pijlen kijken enkel naar de reward van de volgende stap.' : i === 1 ? 'Enkel de vakjes naast de deur kennen de +1 al. De andere vakjes kennen enkel de kost van een stap.' : i < 5 ? 'Elke ronde bereikt de waarde van de deur één vakje meer. Verder weg is de som van de rewards nog negatief.' : i < 14 ? 'De pijlen zijn vanaf nu optimaal, maar de getallen veranderen nog.' : 'De getallen veranderen bijna niet meer.';
    const toon = ({ i }) => { u.innerHTML = `${veld9({ pijl: s => PIJL9[PL9[i][s]] || '', tekst: s => OPEN9.includes(s) ? k9(LR9[i][s]) : '', klas: s => LR9[i][s] > 0 ? 'warm' : '', bij: START9 })}<p style="margin-top:10px">${zeg(i)}</p>`; };
    toon(regelaars(d, [['i', 'Aantal rondes', 0, 25, 1, 1]], toon, 0).v);
    const s = '4,2', r = [1, 2];
    tekst(root, `<h2>Eén vakje narekenen</h2><p>Neem ${vak9(s)}, recht boven (4, 1). De beste actie in ronde 2 is ${NAAM9[PL9[1][s]]}:</p>`);
    add(root, `<section class="vak">${tabel(null, r.map(i => { const a = PL9[i - 1][s]; return [`U${sub9(i)}${vak9(s)}`, `${uit9(s, a, LR9[i - 1])} = <b>${k9(LR9[i][s], 3)}</b>`]; }), { cls: 'smal bel9' })}<p class="zacht" style="margin-top:8px">De tussenwaarden zijn afgerond op 2 cijfers na de komma.</p></section>`);
    tekst(root, `<p>In ronde 1 gebruik je U₀ = 0. In ronde 2 gebruik je U₁, waarin de vakjes naast de deur al veel waard zijn.</p>
      <h2>Wat valt op?</h2>
      <ul><li>Na ronde <b>${OPT9}</b> staat elke pijl juist. De grootste fout in de getallen is dan nog ${k9(FO9[OPT9])}.</li><li>Om de beste actie te kiezen, moet je enkel weten welke de beste is, niet hoeveel ze precies waard is.</li></ul>`);
    check(root, 'Waarom is U₂(1, 1) nog negatief?', [['De robot raakt in 2 stappen niet aan de deur', 'U₂ is de beste utility met nog 2 stappen te gaan. Hij kan dan enkel de kost van de stappen betalen.'], ['De start ligt naast de vijver', 'Tussen (1, 1) en de vijver ligt nog (2, 1).'], ['γ is kleiner dan 1', 'Ook met γ = 1 is de deur te ver.']], 0);
  },
});

deel(9, 13, 'convergentie', 'Wanneer mag je stoppen?', {
  lead: 'De schattingen komen steeds dichter bij de echte utilities. Je kan garanderen hoe groot de fout nog is, zonder de oplossing te kennen.',
  bron: `Russell &amp; Norvig ${VI9}`,
  bouw(root) {
    tekst(root, `<h2>Drie verschillen</h2>
      <p>Om schattingen te vergelijken, nemen we het <b>grootste</b> verschil over alle toestanden. Dat noteer je met dubbele strepen: ‖U − V‖ = max<sub>s</sub> |U(s) − V(s)|.</p>`);
    add(root, `<section class="vak">${tabel(['', 'Wat is het?', 'Ken je het?'], [['<b>δ</b> = ‖U<sub>i+1</sub> − U<sub>i</sub>‖', 'hoeveel de laatste ronde veranderde', 'ja, je berekent het'], ['<b>Fout</b> ‖U<sub>i</sub> − U‖', 'hoe ver je schatting van de echte utility ligt', 'nee, want U is onbekend'], ['<b>Policy loss</b> ‖U<sup>π<sub>i</sub></sup> − U‖', 'hoeveel de agent hoogstens verliest als hij nu al de policy uit U<sub>i</sub> volgt', 'nee']])}</section>`);
    tekst(root, `<p>π<sub>i</sub> is de policy die je uit U<sub>i</sub> haalt met de argmax. U<sup>π<sub>i</sub></sup> is wat die policy echt oplevert. De policy loss is wat je uiteindelijk klein wil krijgen.</p>
      <h2>Convergentie</h2>
      <p>In elke ronde wordt de fout minstens een factor γ kleiner. Is γ kleiner dan 1, dan <b>convergeert</b> value iteration dus: de schatting gaat naar de echte utility, waar je ook begint. Uit δ kan je dan de fout begrenzen.</p>
      ${kader('Garanties', '<ul><li>Als ‖U<sub>i+1</sub> − U<sub>i</sub>‖ &lt; ε (1 − γ) / γ, dan ‖U<sub>i+1</sub> − U‖ &lt; ε.</li><li>Als ‖U<sub>i</sub> − U‖ &lt; ε, dan ‖U<sup>π<sub>i</sub></sup> − U‖ &lt; 2 ε γ / (1 − γ).</li></ul><p>De eerste is de stopregel van het algoritme. Verandert er weinig, dan is de fout klein. De tweede zegt dat een kleine fout ook een kleine policy loss geeft.</p>')}
      <p>Het bewijs hoort niet bij de leerstof. Je moet wel de drie verschillen uit elkaar kunnen houden.</p>
      <h2>De robot</h2>`);
    const d = demo(root, 'Fout en policy loss', '<ul class="sleutel"><li><i class="nu"></i>Fout</li><li><i class="lijn8 rood8"></i>Policy loss</li></ul>'), u = add(d, '<div></div>'), N = 20;
    const toon = ({ iv: i }) => { const dl = i ? verschil9(LR9[i], LR9[i - 1]) : null; u.innerHTML = `${lijnSvg([['twee-', VL9.slice(0, N + 1).map((v, x) => [x, v])], ['', FO9.slice(0, N + 1).map((v, x) => [x, v])]], { x: [0, N], y: [0, 1.25], xt: [0, 5, 10, 15, 20], yt: [0, .5, 1], xl: 'aantal rondes', yl: 'grootste verschil', aria: 'Fout en policy loss per ronde', extra: (X, Y) => `<path class="nu8" d="M${X(i)} ${Y(1.25)}V${Y(0)}"/>` })}${tabel(null, [['Laatste verandering δ', dl === null ? '–' : `<b>${k9(dl, 3)}</b>`], ['Gegarandeerd: de fout is hoogstens δ γ / (1 − γ)', dl === null ? '–' : `<b>${k9(dl * G9 / (1 - G9), 3)}</b>`], ['Echte fout', `<b>${k9(FO9[i], 3)}</b>`], ['Echte policy loss', `<b>${k9(VL9[i], 3)}</b>`]], { cls: 'smal gelijk9 twee9' })}`; };
    toon(regelaars(d, [['iv', 'Aantal rondes', 0, N, 1, 5]], toon, 0).v);
    const stopNa = (g, e = .01) => { let U = nul9(WANDEL9); for (let i = 1; i < 5000; i++) { const V = ronde9(WANDEL9, U, g), x = verschil9(U, V); U = V; if (x <= e * (1 - g) / g) return i; } };
    tekst(root, `<p>De policy loss is al 0 na ${OPT9} rondes, lang voor de fout klein is. De garantie is voorzichtig: de echte fout is meestal veel kleiner.</p>
      <h2>De invloed van γ</h2><p>Zoveel rondes heeft de robot nodig voor een gegarandeerde fout van hoogstens ε = 0,01:</p>`);
    add(root, `<section class="vak">${tabel(['γ', 'Rondes'], [.5, .8, .9, .95, .99].map(g => [komma(g), `<b>${stopNa(g)}</b>`]), { cls: 'smal' })}</section>`);
    tekst(root, `<p>Hoe dichter γ bij 1 ligt, hoe strenger de stopregel: de factor (1 − γ) / γ gaat naar 0. In theorie krimpt de fout dan ook trager. Een kleinere ε vraagt ook meer rondes, maar dat scheelt minder, want de fout krimpt exponentieel. In <a href="#oz8-convergentie">oefenzitting 8</a> bereken je zelf hoeveel rondes zeker genoeg zijn.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'γ = 0,9 en je wil een fout kleiner dan 0,09. Bij welke δ mag je stoppen?', juist: 0, uitleg: '0,09 · 0,1 / 0,9 = 0,01.', opties: [['Onder 0,01'], ['Onder 0,09', 'δ is niet de fout. Er kunnen nog veel kleine veranderingen volgen.'], ['Onder 0,81']] },
      { v: 'De policy loss is 0. Is de fout dan ook 0?', juist: 1, uitleg: 'De policy kan al optimaal zijn terwijl de getallen nog niet kloppen.', opties: [['Ja'], ['Nee, niet noodzakelijk']] },
    ]);
  },
});

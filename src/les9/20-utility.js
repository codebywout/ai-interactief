/* Les 9 · deel 6 tot 10: discounting, utility van een toestand, Bellman, Q, twee notaties */
const GS = .5, US9 = waarden9(STU, GS), KOP9 = 'Russell &amp; Norvig §17.1';
deel(9, 6, 'discount', 'Rewards over de tijd', {
  lead: 'Een policy levert een reeks rewards op. Je maakt er één getal van door ze op te tellen, waarbij latere rewards minder tellen.',
  bron: `${KOP9}.1 · Slides 09 · Formularium 16`,
  bouw(root) {
    tekst(root, `<h2>De utility van een history</h2>
      <p>Een <b>history</b> is een reeks toestanden en acties: s₀, a₀, s₁, a₁, s₂, … De student is bijvoorbeeld Fris, werkt, wordt Moe, rust en is weer Fris. Hoe goed is zo’n history? Er zijn twee manieren om de rewards samen te nemen.</p>
      ${kader('Twee manieren', '<p><b>Additive rewards</b>: tel alles op.</p><p class="formule">U<sub>h</sub> = R(s₀, a₀, s₁) + R(s₁, a₁, s₂) + R(s₂, a₂, s₃) + …</p><p><b>Discounted rewards</b>: elke stap later telt een factor γ minder.</p><p class="formule">U<sub>h</sub> = R(s₀, a₀, s₁) + γ R(s₁, a₁, s₂) + γ² R(s₂, a₂, s₃) + …</p><p>U<sub>h</sub> is de utility van de history h. γ (gamma) heet de <b>discount factor</b> en ligt tussen 0 en 1.</p>')}
      <p>Met γ = 1 zijn de twee gelijk. Met γ = 0 telt enkel de eerste reward.</p>`);
    const d = demo(root, 'Tien uur lang reward 1'), u = add(d, '<div></div>');
    const toon = ({ gd: g }) => { const w = Array.from({ length: 10 }, (_, i) => g ** i), s = som9(w); u.innerHTML = `<div class="staven9" role="img" aria-label="Gewicht van elke reward">${w.map((x, i) => `<span><i style="height:${x * 100}%"></i><small>${i}</small></span>`).join('')}</div><p class="zacht midden9">Stap t. De hoogte is het gewicht γ<sup>t</sup>.</p>${tabel(null, [['Som van deze 10 stappen', `<b>${k9(s)}</b>`], ['Som als het eeuwig doorgaat', `<b>${g < 1 ? k9(1 / (1 - g)) : 'oneindig'}</b>`]], { cls: 'smal' })}`; };
    toon(regelaars(d, [['gd', 'γ', 0, 1, .05, .8]], toon).v);
    tekst(root, `<h2>Waarom discounten?</h2>
      <ul><li><b>De som blijft eindig.</b> Als een probleem nooit eindigt, wordt de gewone som oneindig, en dan kan je twee policies niet meer vergelijken. Is elke reward hoogstens R<sub>max</sub> en γ kleiner dan 1, dan is de som hoogstens:</li></ul>
      <p class="formule">R<sub>max</sub> + γ R<sub>max</sub> + γ² R<sub>max</sub> + … = R<sub>max</sub> / (1 − γ)</p>
      <ul><li><b>Vroeger is beter.</b> Wat je nu krijgt, is meestal meer waard dan wat je later misschien krijgt.</li></ul>
      <p>γ = 1 kan ook, als je zeker bent dat elke history eindigt in een terminal state.</p>
      <h2>Eindig of oneindig lang</h2>
      <p>Bij een <b>finite horizon</b> stopt het na een vast aantal stappen N. Wat daarna gebeurt, telt niet mee. Stel dat de student nog k uur heeft, zonder discounting. Wat is dan de beste actie?</p>`);
    const H = []; let U = nul9(STU); for (let k = 1; k <= 4; k++) { const p = policy9(STU, U, 1); U = ronde9(STU, U, 1); H.push([`${k}`, `<b>${p.Fris}</b>`, `<b>${p.Moe}</b>`, `${komma(U.Fris)}`, `${komma(U.Moe)}`]); }
    add(root, `<section class="vak">${tabel(['Uren te gaan', 'Als je Fris bent', 'Als je Moe bent', 'U(Fris)', 'U(Moe)'], H, { cls: 'smal' })}</section>`);
    tekst(root, `<p>Een moeie student met nog één uur gaat werken, want rusten levert dan niets meer op. Met meer uren te gaan, loont het om eerst te rusten. De beste actie hangt dus af van de toestand <b>en</b> van de tijd.</p>
      ${kader('Stationary en nonstationary', '<ul><li><b>Finite horizon</b>: de optimal policy hangt ook af van de resterende tijd. Ze is <b>nonstationary</b>.</li><li><b>Infinite horizon</b>: er is geen vast einde. In dezelfde toestand ligt altijd dezelfde toekomst voor je, dus de optimal policy hangt enkel af van de toestand. Ze is <b>stationary</b>.</li></ul>')}
      <p>In de rest van de les is de horizon oneindig. Dat betekent niet dat elke history oneindig is: de robot stopt aan de deur.</p>`);
    quiz(root, 'Reken zelf', [
      { v: 'De rewards zijn 2, 0 en 8, met γ = 0,5. Wat is de discounted som?', juist: 1, uitleg: '2 + 0,5 · 0 + 0,25 · 8 = 4.', opties: [['10', 'Dat is zonder discounting.'], ['4'], ['5', 'De eerste reward krijgt gewicht 1, niet γ.']] },
      { v: 'Je krijgt eeuwig 3 per stap, met γ = 0,9. Wat is de utility?', juist: 2, uitleg: '3 / (1 − 0,9) = 30.', opties: [['oneindig'], ['27'], ['30']] },
    ]);
  },
});

deel(9, 7, 'utility', 'De utility van een toestand', {
  lead: 'Hoe goed is het om in een toestand te zijn? Dat hangt af van alles wat er daarna nog volgt, en dus van je policy.',
  bron: `${KOP9}.2 · Slides 09 · Formularium 16`,
  bouw(root) {
    tekst(root, `<h2>Het gemiddelde over alle histories</h2>
      <p>De robot start op (1, 1) en volgt een policy π. Door het toeval krijg je telkens een andere history, met een andere som van rewards. De utility van de toestand is het <b>gemiddelde</b> van al die sommen.</p>
      ${kader('Utility onder een policy', '<p class="formule">U<sup>π</sup>(s) = E[ Σ<sub>t</sub> γ<sup>t</sup> R(S<sub>t</sub>, π(S<sub>t</sub>), S<sub>t+1</sub>) ]</p><p>E is de verwachte waarde: het gemiddelde met de kansen als gewicht. S<sub>t</sub> is de toestand na t stappen, S₀ = s, en t loopt van 0 tot oneindig.</p>')}
      <p>Verwar de twee begrippen niet:</p>
      <ul><li><b>R(s, a, s′)</b> is de reward van één stap, op korte termijn.</li><li><b>U(s)</b> is de verwachte som van alle rewards vanaf s, op lange termijn.</li></ul>
      <h2>De echte utility</h2>
      <p>Met een betere policy is dezelfde toestand meer waard. De <b>true utility</b> U(s) is de utility als je vanaf s de optimal policy volgt: U(s) = U<sup>π*</sup>(s). Dit zijn de waarden voor de robot, met γ = 0,9:</p>`);
    add(root, `<section class="vak">${veld9({ tekst: s => OPEN9.includes(s) ? k9(UR9[s]) : '', bij: START9 })}</section>`);
    tekst(root, `<p>Dicht bij de deur is de utility hoog, want er zijn nog weinig stappen te gaan. Een terminal state zelf heeft utility 0: daar volgt niets meer. De +1 kreeg je bij de stap <b>naar</b> de deur.</p>
      <p>Met discounting en een oneindige horizon is er een policy die voor elke starttoestand tegelijk de beste is. Je hoeft dus niet te zeggen vanwaar je vertrekt.</p>
      <h2>Maak zelf een policy</h2><p>In het begin gaat de robot overal naar rechts. Klik op een vakje om de pijl te draaien. Je ziet meteen U<sup>π</sup>. Hoe hoog krijg je de utility van de start?</p>`);
    const goed = UR9[START9], begin = () => Object.fromEntries(OPEN9.map(s => [s, 're'])); let pi = begin();
    const d = demo(root, 'Jouw policy', `<div data-f></div>${'<div data-b style="margin-top:10px"></div>'}<div class="rij" style="margin-top:12px"><button type="button" data-n="x">Opnieuw</button><button type="button" data-n="o">Toon oplossing</button></div>`), f = $('[data-f]', d);
    const teken = () => { const U = evalueer9(WANDEL9, pi, G9), v = U[START9], top = v > goed - 1e-6, alles = OPEN9.every(s => U[s] > UR9[s] - 1e-6); toonBoom(f, veld9({ klik: 1, pijl: s => PIJL9[pi[s]] || '', tekst: s => OPEN9.includes(s) ? k9(U[s]) : '', klas: s => OPEN9.includes(s) && U[s] > UR9[s] - 1e-6 ? 'goed' : '', bij: START9 })); $('[data-b]', d).innerHTML = `<div class="bericht ${top ? 'goed' : ''}"><div>Utility van de start: <b>${k9(v, 3)}</b>. Het beste is ${k9(goed, 3)}. ${alles ? '<b>Je policy is overal optimaal.</b>' : top ? 'De start is optimaal, maar nog niet elk vakje.' : 'Een groen vakje heeft al de hoogste utility.'}</div></div>`; };
    opKnoop(f, s => { pi[s] = KR9[(KR9.indexOf(pi[s]) + 1) % 4]; teken(); });
    d.addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (!b) return; pi = b.dataset.n === 'o' ? { ...PR9 } : begin(); teken(); }); teken();
    check(root, 'Kan U<sup>π</sup>(s) groter zijn dan U(s)?', [['Ja, met een goede policy'], ['Nee', 'U(s) hoort bij de optimal policy, en geen enkele policy doet het beter.'], ['Enkel in terminal states', 'Daar zijn ze allebei 0.']], 1);
  },
});

deel(9, 8, 'bellman', 'De Bellman equation', {
  lead: 'De utility van een toestand kan je uitdrukken met de utilities van haar buren. Dat is de belangrijkste vergelijking van deze les.',
  bron: `${KOP9}.2 · Slides 09 · Formularium 16`,
  bouw(root) {
    tekst(root, `<h2>Eén stap vooruitkijken</h2>
      <p>De discounted som heeft een handige eigenschap. Haal de eerste reward eruit, en wat overblijft is γ maal de som vanaf de volgende toestand:</p>
      <p class="formule">R₀ + γ R₁ + γ² R₂ + … = R₀ + γ (R₁ + γ R₂ + …)</p>
      <p>Hier is R<sub>t</sub> kort voor de reward van stap t. De utility van s bestaat dus uit de reward van de eerste stap, plus γ maal de utility van waar je terechtkomt. Je weet niet zeker waar dat is, dus neem je het gemiddelde. En je kiest de beste actie, dus neem je het maximum.</p>
      ${kader('Bellman equation', '<p class="formule">U(s) = max<sub>a</sub> Σ<sub>s′</sub> P(s′ | s, a) [R(s, a, s′) + γ U(s′)]</p><ul><li><b>max<sub>a</sub></b>: neem de beste actie a;</li><li><b>Σ<sub>s′</sub> P(s′ | s, a)</b>: neem het gemiddelde over de mogelijke volgende toestanden s′;</li><li><b>R(s, a, s′)</b>: de reward van deze stap;</li><li><b>γ U(s′)</b>: alles wat daarna nog volgt.</li></ul>')}
      <h2>Controleer het bij de student</h2>
      <p>We nemen γ = 0,5. De oplossing is U(Fris) = ${komma(US9.Fris)} en U(Moe) = ${komma(US9.Moe)}. Klopt de Bellman equation?</p>`);
    const V = { Fris: komma(US9.Fris), Moe: komma(US9.Moe) }, reken = (s, a) => STU.P(s, a).map(([t, p, r]) => `${komma(p)} · (${komma(r)} + 0,5 · ${V[t]})`).join(' + '), Q = (s, a) => komma(q9(STU, s, a, US9, GS));
    const rij = n => tabel(['', 'Berekening', ''], [['Fris', 'Werken'], ['Fris', 'Rusten'], ['Moe', 'Werken'], ['Moe', 'Rusten']].slice(0, n).map(([s, a]) => [`<b>${s}</b>, ${a}`, reken(s, a), [`<b>${Q(s, a)}</b>`, n > (s === 'Fris' ? 1 : 3) && Q(s, a) === V[s] ? 'ok' : '']]), { cls: 'smal' });
    const stop = stapblad(root, [
      { t: 'Er zijn twee toestanden met elk twee acties. We rekenen elke actie uit en vergelijken.', fig: stud9({ U: V }) },
      { t: '<b>Fris, Werken.</b> Met kans 0,5 blijf je fris en met kans 0,5 word je moe. In beide gevallen krijg je eerst 4.', fig: stud9({ U: V, nu: ['Fris', 'FrisWerken'] }), rest: rij(1) },
      { t: `<b>Fris, Rusten.</b> Je krijgt 1 en blijft fris. Dat is minder, dus het maximum is ${V.Fris}. Dat is inderdaad U(Fris).`, fig: stud9({ U: V, nu: ['Fris', 'FrisRusten'] }), rest: rij(2) },
      { t: '<b>Moe, Werken.</b> Je krijgt 1 en blijft moe.', fig: stud9({ U: V, nu: ['Moe', 'MoeWerken'] }), rest: rij(3) },
      { t: `<b>Moe, Rusten.</b> Je krijgt nu 0, maar je bent daarna fris, en dat is ${V.Fris} waard. Het maximum is ${V.Moe}. Ook dat klopt.`, soort: 'goed', fig: stud9({ U: V, nu: ['Moe', 'MoeRusten'] }), rest: rij(4) }], { min: 80 });
    tekst(root, `<h2>Eén vergelijking per toestand</h2>
      <p>Met n toestanden heb je n Bellman equations met n onbekenden: de utilities. Als γ kleiner is dan 1, hebben ze precies één oplossing. Je kan ze niet oplossen zoals een gewoon stelsel, want door het maximum zijn ze <b>niet lineair</b>. Daarvoor dienen de algoritmes vanaf deel 11.</p>
      <h2>Van utility naar policy</h2>
      <p>Ken je U, dan volgt de optimal policy vanzelf. Neem in elke toestand de actie die het maximum geeft:</p>
      <p class="formule">π*(s) = argmax<sub>a</sub> Σ<sub>s′</sub> P(s′ | s, a) [R(s, a, s′) + γ U(s′)]</p>
      <p><b>max</b> geeft het hoogste getal, zoals ${V.Moe}. <b>argmax</b> geeft de actie waarbij dat getal hoort, zoals Rusten.</p>`);
    const s = '4,3', W = KR9.map(a => q9(WANDEL9, s, a, UR9, G9)), beste = PR9[s], ver = KR9[W.indexOf(Math.min(...W))];
    tekst(root, `<h2>Een vakje van de robot</h2><p>Voor ${vak9(s)} vul je de utilities van de buren in. γ is 0,9.</p>`);
    add(root, `<section class="vak">${veld9({ tekst: q => OPEN9.includes(q) ? k9(UR9[q]) : '', klas: q => q === s ? 'hier' : KR9.some(a => naar9(s, a) === q) ? 'kan' : '' })}${tabel(['Actie', 'Berekening', ''], KR9.map((a, i) => [`<b>${PIJL9[a]}</b>`, uit9(s, a, UR9), [`<b>${k9(W[i], 3)}</b>`, a === beste ? 'ok' : '']]), { cls: 'smal bel9' })}<p style="margin-top:10px"><b>${NAAM9[beste]}</b> is het best, en U${vak9(s)} = ${k9(UR9[s], 3)}.</p></section>`);
    tekst(root, `${kader('Let op', '<p>Botst de robot, dan blijft hij staan. Zijn eigen vakje staat dan ook rechts in de vergelijking, met de kans op een botsing als gewicht. Vergeet die term niet.</p>', 'let')}`);
    check(root, 'Vanuit X is er maar één actie. Met kans 0,5 krijg je 10 en ga je naar een terminal state. Met kans 0,5 krijg je 0 en blijf je in X. γ = 1. Wat is U(X)?', [['5', 'Je vergat dat je opnieuw mag proberen als je in X blijft.'], ['10', 'U = 0,5 · (10 + 0) + 0,5 · (0 + U). Dus 0,5 U = 5 en U = 10.'], ['20']], 1);
    return stop;
  },
});

deel(9, 9, 'q', 'De Q-function', {
  lead: 'De <b>Q-function</b> zegt niet hoe goed een toestand is, maar hoe goed een <b>actie</b> in die toestand is.',
  bron: `${KOP9}.2 · Slides 09 · Formularium 16`,
  bouw(root) {
    tekst(root, `<h2>Een getal per actie</h2>
      <p>In het vorige deel berekende je voor elke actie een getal en nam je het grootste. Zo’n getal heet een Q-waarde.</p>
      ${kader('Q-function', '<p>Q(s, a) is de expected utility als je in s eerst actie a doet en <b>daarna</b> de optimal policy volgt:</p><p class="formule">Q(s, a) = Σ<sub>s′</sub> P(s′ | s, a) [R(s, a, s′) + γ U(s′)]</p>')}
      <p>Er staat geen max meer voor, want de eerste actie ligt vast. De verbanden zijn:</p>
      <p class="formule">U(s) = max<sub>a</sub> Q(s, a)</p><p class="formule">π*(s) = argmax<sub>a</sub> Q(s, a)</p>
      <p>Vervang je U(s′) door max<sub>a′</sub> Q(s′, a′), dan krijg je een Bellman equation met enkel Q. a′ is de actie die je in s′ kiest.</p>
      <p class="formule">Q(s, a) = Σ<sub>s′</sub> P(s′ | s, a) [R(s, a, s′) + γ max<sub>a′</sub> Q(s′, a′)]</p>
      <h2>Kijk rond</h2>`);
    let s = '3,2'; const d = demo(root, 'De Q-waarden van een vakje', '<p>Klik op een vakje.</p><div class="leer onder9"><div data-f></div><div data-t></div></div>'), f = $('[data-f]', d);
    const teken = () => { toonBoom(f, veld9({ klik: 1, tekst: q => OPEN9.includes(q) ? k9(UR9[q]) : '', klas: q => q === s ? 'hier' : '' })); const W = KR9.map(a => q9(WANDEL9, s, a, UR9, G9)), m = Math.max(...W); $('[data-t]', d).innerHTML = tabel([`a`, `Q(${vak9(s)}, a)`], KR9.map((a, i) => [`${PIJL9[a]} ${NAAM9[a]}`, [`<b>${k9(W[i], 3)}</b>`, W[i] > m - 1e-9 ? 'ok' : '']]), { cls: 'smal' }); };
    opKnoop(f, q => { s = q; teken(); }); teken();
    tekst(root, `<p>De hoogste Q-waarde is telkens de utility van het vakje. Op (3, 2) is Omlaag slecht: daar ligt de vijver.</p>
      <h2>Waarom Q gebruiken?</h2>
      <p>Om uit U een actie te kiezen, moet je vooruitrekenen, en daarvoor heb je P en R nodig. Uit Q lees je de beste actie meteen af. Een agent die het model niet kent, leert daarom vaak Q. Dat heet Q-learning en komt terug bij reinforcement learning.</p>`);
    quiz(root, 'Twee acties', [
      { v: 'Q(s, a) = 3 en Q(s, b) = 7. Meer acties zijn er niet. Wat is U(s)?', juist: 1, uitleg: 'U(s) is het maximum, want je kiest de beste actie.', opties: [['5', 'Dat is het gemiddelde.'], ['7'], ['10']] },
      { v: `Bij de student (γ = 0,5) is U(Fris) = ${komma(US9.Fris)}. Wat is Q(Fris, Rusten)?`, juist: 0, uitleg: `1 + 0,5 · ${komma(US9.Fris)} = ${komma(q9(STU, 'Fris', 'Rusten', US9, GS))}.`, opties: [[komma(q9(STU, 'Fris', 'Rusten', US9, GS))], [komma(US9.Fris), 'Dat is het maximum, en dat hoort bij Werken.'], ['1', 'Dat is enkel de reward van deze stap.']] },
    ]);
  },
});

/* Dezelfde robot met R(s): je krijgt de reward van het vakje waar je staat */
const RS9 = s => s === DEUR9 ? 1 : VIJ9.includes(s) ? -1 : -.04, UO9 = (() => { let U = Object.fromEntries(VRIJ9.map(s => [s, 0])); for (let i = 0; i < 900; i++) U = Object.fromEntries(VRIJ9.map(s => [s, RS9(s) + (OPEN9.includes(s) ? G9 * Math.max(...KR9.map(a => som9(WANDEL9.P(s, a).map(([t, p]) => p * U[t])))) : 0)])); return U; })();
deel(9, 10, 'notatie', 'R(s) of R(s, a, s′)', {
  lead: 'De reward kan je op twee manieren noteren. In de cursus kom je ze allebei tegen, dus je moet kunnen wisselen.',
  bron: 'Slides 09 · Formularium 16',
  bouw(root) {
    tekst(root, `<h2>Reward van een toestand of van een overgang</h2>
      <p>In de vorige delen hing de reward af van de overgang: R(s, a, s′). Er is ook een eenvoudigere vorm, R(s). Dan krijg je de reward van de toestand <b>waarin je bent</b>, welke actie je ook doet.</p>`);
    add(root, `<section class="vak">${tabel(['', 'R(s, a, s′)', 'R(s)'], [['<b>Bellman equation</b>', 'U(s) = max<sub>a</sub> Σ<sub>s′</sub> P(s′ | s, a) [R(s, a, s′) + γ U(s′)]', 'U(s) = R(s) + γ max<sub>a</sub> Σ<sub>s′</sub> P(s′ | s, a) U(s′)'], ['<b>Beste actie</b>', 'argmax<sub>a</sub> Σ<sub>s′</sub> P(s′ | s, a) [R(s, a, s′) + γ U(s′)]', 'argmax<sub>a</sub> Σ<sub>s′</sub> P(s′ | s, a) U(s′)'], ['<b>Terminal state</b>', 'U = 0', 'U = R(s)']], { cls: 'not9' })}</section>`);
    tekst(root, `<h2>Waarom is dat hetzelfde?</h2><p>R(s) is een bijzonder geval: de reward is dan gelijk voor elke a en s′. Vul R(s, a, s′) = R(s) in:</p>`);
    add(root, `<section class="vak">${afl9([['max<sub>a</sub> Σ<sub>s′</sub> P(s′ | s, a) [R(s) + γ U(s′)]', 'Bellman met R(s, a, s′) = R(s)'], ['max<sub>a</sub> [R(s) · Σ<sub>s′</sub> P(s′ | s, a) + γ Σ<sub>s′</sub> P(s′ | s, a) U(s′)]', 'R(s) hangt niet af van s′'], ['max<sub>a</sub> [R(s) + γ Σ<sub>s′</sub> P(s′ | s, a) U(s′)]', 'de kansen tellen op tot 1'], ['R(s) + γ max<sub>a</sub> Σ<sub>s′</sub> P(s′ | s, a) U(s′)', 'R(s) en γ hangen niet af van a']])}</section>`);
    const w = a => som9(STU.P('Fris', a).map(([t, p]) => p * US9[t]));
    tekst(root, `<p>Omgekeerd lukt het niet altijd. Bij de student krijg je in Fris 4 of 1, naargelang je werkt of rust. Dat kan je niet in één getal R(Fris) schrijven. R(s, a, s′) kan dus meer uitdrukken.</p>
      ${kader('Laat de reward niet zomaar weg', `<p>Met R(s) mag je bij de beste actie de reward en γ weglaten, want ze zijn voor elke actie gelijk. Met R(s, a, s′) mag dat <b>niet</b>. Bij de student zou je in Fris dan enkel dit vergelijken:</p><ul><li>Werken: 0,5 · ${komma(US9.Fris)} + 0,5 · ${komma(US9.Moe)} = ${komma(w('Werken'))}</li><li>Rusten: 1 · ${komma(US9.Fris)} = ${komma(w('Rusten'))}</li></ul><p>Je zou Rusten kiezen, terwijl Werken beter is: ${komma(US9.Fris)} tegenover ${komma(q9(STU, 'Fris', 'Rusten', US9, GS))}.</p>`, 'let')}
      <h2>De robot in de twee vormen</h2>
      <p>Geef je de vakjes zelf een reward, dus R(deur) = 1, R(vijver) = −1 en R(s) = −0,04 elders, dan krijg je bijna hetzelfde probleem. De getallen verschillen wel een beetje:</p>`);
    const T = ['4,1', '4,2', '1,1'];
    add(root, `<section class="vak">${tabel(['Vakje', 'U met R(s, a, s′)', 'U met R(s)'], [...T.map(s => [vak9(s), k9(UR9[s], 3), k9(UO9[s], 3)]), ['deur', '0', '1'], ['vijver', '0', '−1']], { cls: 'smal' })}</section>`);
    tekst(root, `<p>Met R(s) krijg je de reward pas als je op het vakje <b>staat</b>, dus één stap later. Daardoor wordt de +1 van de deur een keer extra met γ vermenigvuldigd, en betaal je ook nog 0,04 voor het vakje ervoor. Kijk dus altijd eerst welke vorm een opgave gebruikt.</p>`);
    const u = -.04 + G9 * (.8 * 1 + .1 * .5 + .1 * -1);
    quiz(root, 'Wissel van vorm', [
      { v: 'Een opgave geeft R(s) = −0,04. Een actie leidt met kans 0,8 naar U = 1, met kans 0,1 naar U = 0,5 en met kans 0,1 naar U = −1. γ = 0,9. Dit is de beste actie. Wat is U(s)?', juist: 0, uitleg: `−0,04 + 0,9 · (0,8 + 0,05 − 0,1) = −0,04 + 0,9 · 0,75 = ${k9(u, 3)}.`, opties: [[k9(u, 3)], [k9(G9 * (.75 - .04), 3), 'Met R(s) staat de reward buiten het stuk met γ.'], ['0,75', 'Dat is enkel de som met de kansen.']] },
      { v: 'De reward hangt af van de actie. Welke vorm heb je nodig?', juist: 1, uitleg: 'R(s) is voor elke actie hetzelfde.', opties: [['R(s)'], ['R(s, a, s′)']] },
    ]);
  },
});

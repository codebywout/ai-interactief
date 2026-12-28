/* Les 10 · deel 8 tot 12: Q-learning, off-policy, exploration, bandits, regret */
const QS10 = [['Kot', 'Fiets', 'Plein', -2], ['Plein', 'Lang', 'Aula', 6], ['Kot', 'Fiets', 'Plein', -2], ['Plein', 'Kort', 'Aula', 10], ['Kot', 'Fiets', 'Plein', -2], ['Plein', 'Kort', 'Werf', -1], ['Werf', 'Fiets', 'Aula', 2]];
const QN10 = [['Kot', 'Fiets'], ['Kot', 'Bus'], ['Plein', 'Kort'], ['Plein', 'Lang'], ['Werf', 'Fiets']];
const QL10 = (() => { const Q = Object.fromEntries(QN10.map(k => [k.join(), 0])), L = [{ Q: { ...Q } }]; for (const [s, a, z, r] of QS10) { const oud = Q[[s, a]], b = QN10.filter(k => k[0] === z).map(k => Q[k]), mx = b.length ? Math.max(...b) : 0, doel = r + mx; Q[[s, a]] = oud + .5 * (doel - oud); L.push({ s, a, z, r, oud, mx, b, doel, Q: { ...Q } }); } return L; })();
deel(10, 8, 'qlearning', 'Q-learning', {
  lead: '<b>Q-learning</b> leert uit samples hoe goed elke actie in elke toestand is. Zo vind je de optimal policy zonder model.',
  bron: 'Russell &amp; Norvig §22.3.3 · Slides 10 · Formularium 17',
  bouw(root) {
    const U = waarden9(STAD, 1);
    tekst(root, `<h2>De agent kiest nu zelf</h2>
      <p>Dit is <b>active reinforcement learning</b>. Op je kot kan je nu ook de bus nemen, en op het plein ook de lange weg. Je kent de gevolgen niet.</p>`);
    add(root, `<section class="vak">${stad10({ alles: true })}</section>`);
    tekst(root, `<p>In les 9 stond de Bellman equation voor Q:</p>
      <p class="formule">Q(s, a) = Σ<sub>s′</sub> T(s, a, s′) [R(s, a, s′) + γ max<sub>a′</sub> Q(s′, a′)]</p>
      <p>Gebruik dezelfde truc als bij TD. Vervang het gemiddelde over s′ door één sample, en schuif je schatting een stukje op.</p>
      ${kader('Q-learning', '<p>Doe actie a in s. Je krijgt reward r en komt in s′. Pas aan:</p><p class="formule">Q(s, a) ← Q(s, a) + α [ r + γ max<sub>a′</sub> Q(s′, a′) − Q(s, a) ]</p><p>max<sub>a′</sub> Q(s′, a′) is de waarde van de <b>beste</b> actie in s′, volgens je huidige schatting. In een terminal state is dat 0.</p>')}
      <p>De max is nieuw tegenover TD. Daardoor leer je de optimal policy, en niet de waarde van één vaste policy.</p>
      <h2>Drie ritten</h2><p>α = 0,5 en γ = 1. Elke Q-waarde begint op 0.</p>`);
    const tab = (x, n) => tabel(['s', 'a', 'Q(s, a)'], QN10.map(k => [k[0], k[1], [`<b>${komma(x.Q[k])}</b>`, n && k[0] === x.s && k[1] === x.a ? 'ok' : n && k[0] === x.z ? 'nu' : '']]), { cls: 'smal' });
    const ul = { 1: 'Op het plein staan beide acties nog op 0.', 2: 'De lange weg geeft zeker 6.', 3: 'De beste actie op het plein is nu 3 waard. Dat komt bij je kot terecht.', 4: 'Je probeert de korte weg, en die geeft 10.', 5: 'Het maximum op het plein is nu 5, van de korte weg.', 6: 'Pech: je komt in de werf. De korte weg daalt onder de lange weg.', 7: 'Vanuit de werf kom je toch aan de aula.' };
    const pijl = x => x.a === 'Lang' ? 'Lang' : x.a === 'Bus' ? 'Bus' : `${x.s}>${x.z}`;
    const stop = stapblad(root, QL10.map((x, n) => n ? { soort: n === QL10.length - 1 ? 'goed' : '', t: `<b>${x.s}, ${x.a} → ${x.z}</b>, met reward ${komma(x.r)}. ${ul[n]}`, fig: stad10({ alles: true, nu: [pijl(x)], punt: { [x.s]: 'nu' } }), rest: som10([`sample = ${komma(x.r)} + ${x.b.length > 1 ? `max(${x.b.map(v => komma(v)).join('; ')})` : komma(x.mx)} = ${komma(x.doel)}`, `Q(${x.s}, ${x.a}) = ${komma(x.oud)} + 0,5 · (${komma(x.doel)} − ${HK10(x.oud)}) = <b>${komma(x.Q[[x.s, x.a]])}</b>`]) + tab(x, 1) } : { t: 'Je weet nog niets.', fig: stad10({ alles: true }), rest: som10(['&nbsp;', '&nbsp;']) + tab(x) }), { min: 90 });
    const e = QL10.at(-1).Q;
    tekst(root, `<p class="zacht">Groen: de waarde die net veranderde. Blauw: de waarden waaruit je het maximum neemt.</p>
      <h2>Is dit al de beste policy?</h2>
      <p>Volgens de tabel is op het plein de lange weg de beste: ${komma(e['Plein,Lang'])} tegenover ${komma(e['Plein,Kort'])}. In werkelijkheid is de korte weg gemiddeld ${komma(q9(STAD, 'Plein', 'Kort', U, 1))} waard en de lange 6. Je had pech en hebt te weinig samples. De bus heb je zelfs nooit geprobeerd. Hoe je daarmee omgaat, komt in deel 10.</p>`);
    quiz(root, 'Reken zelf', [
      { v: 'Q(s, a) = 2, r = 1, γ = 0,5, α = 0,5. In s′ zijn de Q-waarden 4 en 8. Wat wordt Q(s, a)?', juist: 2, uitleg: 'De sample is 1 + 0,5 · 8 = 5. Dus 2 + 0,5 · (5 − 2) = 3,5.', opties: [['5', 'Dat is de sample.'], ['3', 'Je nam het gemiddelde van 4 en 8, maar je hebt het maximum nodig.'], ['3,5']] },
      { v: 'Wat heb je nodig om uit de geleerde Q een actie te kiezen?', juist: 0, uitleg: 'π(s) = argmax<sub>a</sub> Q(s, a).', opties: [['Enkel Q'], ['Q en T'], ['Q, T en R']] },
    ]);
    add(root, '<section class="vak"><h2>Oefen verder</h2><p>In <a href="#oz9-q">oefenzitting 9</a> doe je Q-learning met de hand.</p></section>');
    return stop;
  },
});

const PUNT10 = [0, 1, 5, 10, 20, 50, 100, 200, 500, 1000, 3000], QROB10 = laat10(() => qrobot10(PUNT10));
deel(10, 9, 'offpolicy', 'Leren van een andere policy', {
  lead: 'Q-learning vindt de optimal policy, zelfs als de agent tijdens het leren heel anders handelt.',
  bron: 'Russell &amp; Norvig §22.3.3 · Slides 10',
  bouw(root) {
    const L = QROB10(), mx = q => Math.max(...q), best = (n, s) => KR9[L[n][s].indexOf(mx(L[n][s]))];
    tekst(root, `<h2>Een robot die maar wat doet</h2><p>De robot kiest hier bij elke stap een <b>willekeurige</b> richting. Ondertussen past hij zijn Q-waarden aan. In elk vakje staat de hoogste Q-waarde, met de actie die erbij hoort. γ = 0,9.</p>`);
    let s = '4,2', i = 0; const d = demo(root, 'Q-learning met willekeurige acties', '<p>Klik op een vakje voor zijn vier Q-waarden.</p><div data-k></div><p data-n></p><div class="leer onder9"><div data-f></div><div data-t></div></div>'), f = $('[data-f]', d);
    const teken = () => { const n = PUNT10[i], Q = L[n]; $('[data-n]', d).innerHTML = `Na <b>${aantal(n, 'episode', 'episodes')}</b>`; toonBoom(f, veld9({ klik: 1, pijl: q => OPEN9.includes(q) && Q[q].some(v => v) ? PIJL9[best(n, q)] : '', tekst: q => OPEN9.includes(q) ? k9(mx(Q[q])) : '', klas: q => q === s ? 'hier' : '' })); const w = KR9.map(a => q9(WANDEL9, s, a, UR9, G9)); $('[data-t]', d).innerHTML = tabel([vak9(s), 'Geleerd', 'Juist'], KR9.map((a, j) => [PIJL9[a], [k9(Q[s][j]), Q[s][j] === mx(Q[s]) && Q[s].some(v => v) ? 'ok' : ''], k9(w[j])]), { cls: 'smal' }); };
    const R = regelaars($('[data-k]', d), [['qi', 'Meer episodes', 0, PUNT10.length - 1, 1, 8]], v => { i = v.qi; teken(); }, 0); R.el?.classList?.add('stil10'); i = R.v.qi; opKnoop(f, q => { s = q; teken(); }); teken();
    tekst(root, `<p>Na een paar honderd episodes wijzen de meeste pijlen naar de deur, al reed de robot zelf nooit doelbewust. Soms wijst een pijl nog verkeerd. Dat gebeurt waar twee acties bijna even goed zijn, zoals op (4, 3), of waar een zeldzame uitkomst veel kost, zoals op (3, 2) boven de vijver.</p>
      ${kader('Off-policy learning', '<p>Q-learning is <b>off-policy</b>: de policy die je <b>volgt</b> is een andere dan de policy die je <b>leert</b>.</p>')}
      <p>Dat komt door de max in de formule. De sample gebruikt de beste actie in s′, ook als de agent daarna iets anders doet. Een domme volgende stap verlaagt Q(s, a) dus niet.</p>
      <h2>Wat zijn de voorwaarden?</h2>
      <ul><li>Je probeert elke actie in elke toestand vaak genoeg.</li><li>De learning rate α wordt op termijn klein genoeg.</li><li>Maar α daalt niet te snel.</li></ul>
      <p>Is daaraan voldaan, dan convergeert Q-learning naar de juiste Q, hoe je de acties ook kiest.</p>
      <h2>SARSA: on-policy</h2>
      <p>Een verwant algoritme heet <b>SARSA</b>, naar state, action, reward, state, action. Het wacht tot je in s′ een actie a′ gekozen hebt, en gebruikt die:</p>
      <p class="formule">Q(s, a) ← Q(s, a) + α [ r + γ Q(s′, a′) − Q(s, a) ]</p>
      <p>Stel dat je met reward 0 in s′ komt. Daar zijn de Q-waarden 8 en 2, en je probeert voor één keer de slechte. Met γ = 1 is de sample dan:</p>`);
    add(root, `<section class="vak">${tabel(['', 'Sample', 'Leert de waarde van'], [['<b>Q-learning</b> (off-policy)', 'max(8; 2) = <b>8</b>', 'de beste policy'], ['<b>SARSA</b> (on-policy)', 'Q(s′, a′) = <b>2</b>', 'de policy die je volgt, met de probeersels erbij']])}</section>`);
    tekst(root, '<p>Kiest de agent altijd de beste actie, dan zijn de twee gelijk.</p>');
    check(root, 'Een agent met Q-learning doet in s′ een slechte keuze en krijgt een grote straf. Welke waarde daalt daardoor meteen?', [['Q(s, a) van de stap ervoor', 'Die gebruikte het maximum in s′ en trekt zich van de slechte keuze niets aan.'], ['Q(s′, a′) van de slechte keuze', 'Enkel de actie die je deed, wordt aangepast.'], ['Allebei', 'Q(s, a) gebruikte het maximum in s′ en verandert door deze keuze niet.']], 1);
  },
});

deel(10, 10, 'exploration', 'Exploration en exploitation', {
  lead: 'Doe je wat volgens jou het beste is, of probeer je iets nieuws? Een lerende agent heeft allebei nodig.',
  bron: 'Russell &amp; Norvig §22.3.1–22.3.2 · Slides 10',
  bouw(root) {
    const q = [0, 0]; q[1] = 3;
    tekst(root, `<h2>Altijd dezelfde weg</h2>
      <p>Je staat op het plein en neemt toevallig eerst de lange weg. Die geeft 6, dus Q(Plein, Lang) wordt ${q[1]} met α = 0,5. De korte weg staat nog op 0. Een <b>greedy</b> agent kiest altijd de hoogste Q-waarde. Hij neemt dus voor altijd de lange weg, en ontdekt nooit dat de korte gemiddeld 7,75 geeft.</p>
      ${kader('Exploration en exploitation', '<ul><li><b>Exploitation</b>: gebruik wat je weet en doe de actie die het beste lijkt.</li><li><b>Exploration</b>: doe iets anders om bij te leren. Dat kost misschien reward nu, maar kan later meer opleveren.</li></ul>')}
      <p>Een actie geeft dus niet enkel reward, maar ook <b>informatie</b>.</p>
      <h2>ε-greedy</h2>
      <p>De eenvoudigste oplossing is <b>ε-greedy</b>. Bij elke stap:</p>
      <ul><li>met een kleine kans ε (epsilon) kies je een willekeurige actie;</li><li>met kans 1 − ε kies je de actie met de hoogste Q-waarde.</li></ul>`);
    const d = demo(root, 'Vier acties met Q-waarden 5, 3, 3 en 1'), u = add(d, '<div></div>');
    const toon = ({ ee }) => { const b = 1 - ee + ee / 4; u.innerHTML = kansbalken([['Q = 5', b, komma(b), 'goed'], ['Q = 3', ee / 4], ['Q = 3', ee / 4], ['Q = 1', ee / 4]]) + `<p style="margin-top:10px">De beste actie kan ook toevallig gekozen worden: ${komma(1 - ee)} + ${komma(ee)} / 4 = <b>${komma(b)}</b>.</p>`; };
    toon(regelaars(d, [['ee', 'ε', 0, 1, .05, .2]], toon).v);
    tekst(root, `<p>Zo probeer je op termijn alles. Er zijn wel twee nadelen:</p>
      <ul><li>Je blijft willekeurige acties doen, ook als je al alles weet.</li><li>Een actie waarvan je zeker weet dat ze slecht is, krijgt evenveel kans als een veelbelovende.</li></ul>
      <p>Het eerste los je op door ε te laten dalen, bijvoorbeeld ε = 1/t bij stap t. Je probeert dan elke actie nog altijd onbeperkt vaak, maar je wordt steeds meer greedy. Zo’n aanpak heet <b>GLIE</b>: <i>greedy in the limit of infinite exploration</i>. Voor het tweede dient een exploration function, in <a href="#les10-regret">deel 12</a>.</p>
      ${kader('Veilig proberen', '<p>In een simulatie mag een agent alles proberen. In het echt kunnen sommige acties niet ongedaan gemaakt worden: een robotwagen die uittest wat een ravijn doet, leert daar niets meer uit. Je kan de agent dan laten starten van het gedrag van een ervaren mens, of regels opleggen waarvan hij niet mag afwijken.</p>', 'let')}`);
    quiz(root, 'Even controleren', [
      { v: 'Er zijn 5 acties en ε = 0,1. Hoe groot is de kans op de beste actie?', juist: 2, uitleg: '0,9 + 0,1 / 5 = 0,92.', opties: [['0,9', 'De willekeurige keuze kan ook op de beste actie vallen.'], ['0,1'], ['0,92']] },
      { v: 'Wat gebeurt er met ε = 0?', juist: 0, uitleg: 'Je kiest altijd wat nu het beste lijkt.', opties: [['De agent is greedy en kan vastzitten in een slechte policy'], ['De agent leert het snelst'], ['De agent kiest willekeurig']] },
    ]);
  },
});

deel(10, 11, 'bandits', 'Bandits', {
  lead: 'Een <b>bandit problem</b> is het eenvoudigste probleem waarin je moet kiezen tussen proberen en benutten.',
  bron: 'Russell &amp; Norvig §17.3',
  bouw(root) {
    tekst(root, `<h2>Drie koffiebars</h2>
      <p>Er zijn drie koffiebars in je buurt. Elke bar heeft een vaste gemiddelde kwaliteit, maar de ene dag is de koffie beter dan de andere. Je mag 20 keer koffie drinken en wil zoveel mogelijk punten.</p>`);
    let g, n, som, mis; const nieuw = () => { g = [...ARM10].sort(() => Math.random() - .5); n = [0, 0, 0]; som = [0, 0, 0]; mis = 0; }; nieuw();
    const d = demo(root, '20 koffies', '<div data-u></div><div class="rij" style="margin-top:12px"><button type="button" data-n="0">Bar A</button><button type="button" data-n="1">Bar B</button><button type="button" data-n="2">Bar C</button><button type="button" data-n="x">Opnieuw</button></div>');
    const teken = () => { const t = som9(n), k = t === 20; $('[data-u]', d).innerHTML = `${tabel(['Bar', 'Keer', 'Gemiddelde', 'Echt'], [0, 1, 2].map(i => [`<b>${'ABC'[i]}</b>`, n[i], n[i] ? komma(som[i] / n[i], 1) : '–', k ? [komma(g[i]), g[i] === 6.5 ? 'ok' : ''] : '?']), { cls: 'smal gelijk10' })}<p style="margin-top:10px;min-height:3em">${k ? `Klaar. Met altijd de beste bar had je gemiddeld ${komma(mis)} punten meer gehaald.` : `Nog ${20 - t} van de 20.`}</p>`; d.querySelectorAll('[data-n]').forEach(b => b.disabled = k && b.dataset.n !== 'x'); };
    d.addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (!b) return; if (b.dataset.n === 'x') nieuw(); else { const i = +b.dataset.n; n[i]++; som[i] += g[i] + ruis10(Math.random); mis += 6.5 - g[i]; } teken(); }); teken();
    const R = [0, 6, 0, 0], a = .5 * 6, c = 1.9 / .5, w = a + 1.9 * .25 / .5;
    tekst(root, `${kader('n-armed bandit', '<p>Er zijn n armen. Achter elke arm zit een vaste, onbekende kansverdeling van rewards. Bij elke beurt trek je aan één arm.</p>')}
      <p>De naam komt van de gokautomaat, die in het Engels <i>one-armed bandit</i> heet. Hetzelfde probleem komt terug als je moet kiezen welk geneesmiddel je test of welke advertentie je toont.</p>
      <h2>Van arm wisselen</h2>
      <p>Soms weet je de rewards vooraf, en dan nog is kiezen niet vanzelfsprekend. Neem γ = 0,5. Arm M geeft 0, 6, 0, 0, … en arm C geeft altijd 1,9.</p>`);
    add(root, `<section class="vak">${tabel(['Strategie', 'Berekening', 'Utility'], [['Altijd M', '0 + 0,5 · 6', `<b>${komma(a)}</b>`], ['Altijd C', '1,9 / (1 − 0,5)', `<b>${komma(c)}</b>`], ['Twee keer M, dan C', '0 + 0,5 · 6 + 0,25 · 3,8', [`<b>${komma(w)}</b>`, 'ok']]], { cls: 'smal' })}</section>`);
    tekst(root, `<p>M lijkt slechter, maar toch begin je er best mee. De <b>Gittins index</b> drukt dat uit in één getal per arm: de hoogste gemiddelde reward per stap die je kan halen als je op het juiste moment stopt. T is het aantal keer dat je trekt.</p>
      <p class="formule">λ = max<sub>T</sub> (Σ<sub>t&lt;T</sub> γ<sup>t</sup> R<sub>t</sub>) / (Σ<sub>t&lt;T</sub> γ<sup>t</sup>)</p>
      <p>Bij meer dan één mogelijke uitkomst neem je boven en onder de verwachte waarde. Voor M is T = 2 het best: 3 / 1,5 = <b>2</b>. Voor C is het altijd <b>1,9</b>. Trek telkens aan de arm met de hoogste index en bereken die daarna opnieuw: dat is een optimal policy.</p>
      <h2>Bijna optimaal, maar eenvoudiger</h2>
      <p>De Gittins index is vaak moeilijk te berekenen. In de praktijk gebruik je:</p>
      <ul><li><b>UCB</b> (upper confidence bound): kies de arm met het hoogste gemiddelde plus een bonus. De bonus is groot als je de arm nog maar weinig probeerde. Je kent dit van <a href="#games-ucb">MCTS</a>.</li><li><b>Thompson sampling</b>: hou per arm een verdeling bij over haar gemiddelde, zoals de Beta uit les 8. Trek uit elke verdeling één waarde en kies de arm met de hoogste.</li></ul>
      <p class="formule">UCB(M<sub>i</sub>) = μ̂<sub>i</sub> + g(N) / √N<sub>i</sub></p>
      <p>μ̂<sub>i</sub> is het gemiddelde van arm i tot nu toe, N<sub>i</sub> is hoe vaak je arm i koos, N is het totaal, en g(N) is een functie die traag stijgt.</p>`);
    check(root, 'Arm A heeft gemiddelde 5 na 100 keer. Arm B heeft gemiddelde 4,5 na 2 keer. Welke kiest UCB waarschijnlijk?', [['A, want het gemiddelde is hoger', 'UCB telt er een bonus bij voor onzekerheid.'], ['B, want daar weet je nog weinig over', 'De bonus g(N) / √2 is veel groter dan g(N) / √100.']], 1);
  },
});

const REG10 = laat10(() => Object.fromEntries(Object.keys(METH10).map(k => [k, bandiet10(METH10[k], 300, 300)])));
deel(10, 12, 'regret', 'Exploration functions en regret', {
  lead: 'Probeer niet blind, maar ga gericht naar wat je nog niet goed kent. Zo maak je onderweg minder fouten.',
  bron: 'Russell &amp; Norvig §22.3.1 · Slides 10',
  bouw(root) {
    const G = REG10();
    tekst(root, `<h2>Een bonus voor het onbekende</h2>
      <p>ε-greedy verspilt pogingen aan acties die zeker slecht zijn. Beter is om <b>optimistisch</b> te zijn over acties die je weinig deed, en dat optimisme te laten zakken als je meer weet.</p>
      ${kader('Exploration function', '<p class="formule">f(u, n) = u + k / n</p><p>u is de geschatte waarde, n is hoe vaak je de actie al deed, en k is een constante die je zelf kiest. Een nooit geprobeerde actie (n = 0) doe je eerst.</p>')}
      <p>In Q-learning gebruik je f in de sample. N(s′, a′) telt hoe vaak je a′ al deed in s′:</p>
      <p class="formule">sample = r + γ max<sub>a′</sub> f(Q(s′, a′), N(s′, a′))</p>
      <p>De bonus zit dus ook in Q(s, a). Daardoor wordt niet enkel de onbekende actie zelf aantrekkelijk, maar ook elke toestand die <b>ernaartoe leidt</b>.</p>
      <p>Het boek gebruikt een andere f: geef een vaste hoge waarde R<sup>+</sup> zolang je de actie minder dan N<sub>e</sub> keer deed, en daarna gewoon u.</p>
      <h2>Regret</h2>
      <p>Ook als je de optimal policy vindt, maakte je onderweg fouten. Die kosten iets.</p>
      ${kader('Regret', '<p>De <b>regret</b> is het verschil tussen de verwachte reward van de optimal policy vanaf het begin, en die van wat je echt deed <b>tijdens het leren</b>.</p>')}
      <p>De grafiek toont de regret bij de drie koffiebars, gemiddeld over 300 herhalingen.</p>`);
    const T = 300, kn = r => { const i = r.findIndex(v => v > 130); return (i < 0 ? r : r.slice(0, i)).map((v, t) => [t, v]); };
    add(root, `<section class="vak"><ul class="sleutel"><li><i class="lijn8 stip10b"></i>greedy</li><li><i class="lijn8 rood8"></i>ε = 0,1</li><li><i class="nu"></i>ε = 10/t</li><li><i class="lijn8 groen8"></i>f met k = 10</li></ul>${lijnSvg([['stip', kn(G.greedy)], ['twee-', kn(G.eps)], ['', kn(G.dalend)], ['drie', kn(G.bonus)]], { x: [0, T], y: [0, 135], xt: [0, 100, 200, 300], yt: [0, 50, 100], xl: 'aantal koffies', yl: 'regret', aria: 'Regret per methode' })}${tabel(['Methode', 'Regret na 300'], [['greedy', G.greedy], ['ε = 0,1', G.eps], ['ε = 10/t', G.dalend], ['f met k = 10', G.bonus]].map(([k, r]) => [k, `<b>${Math.round(r[T])}</b>`]), { cls: 'smal' })}</section>`);
    tekst(root, `<ul><li><b>Greedy</b> blijft bij de eerste bar die iets oplevert. De regret stijgt voor altijd even snel.</li><li><b>ε = 0,1</b> vindt de beste bar, maar blijft 1 keer op 10 willekeurig kiezen.</li><li><b>ε = 10/t</b> kiest de eerste 10 keer willekeurig en probeert daarna steeds minder. Met 1/t zou ε hier te snel dalen: vaak heb je de beste bar dan nog niet gevonden.</li><li>De <b>exploration function</b> probeert gericht en stopt vanzelf. Haar regret is hier het laagst.</li></ul>
      <p>Goed leren is dus meer dan uiteindelijk de juiste policy vinden. Je wil ze ook vinden met zo weinig mogelijk regret.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'k = 6. Actie A heeft Q = 5 na 6 keer. Actie B heeft Q = 3 na 1 keer. Welke heeft de hoogste f?', juist: 1, uitleg: 'f(5, 6) = 6 en f(3, 1) = 9.', opties: [['A'], ['B'], ['Ze zijn gelijk']] },
      { v: 'Twee agenten vinden allebei de optimal policy. Hebben ze dezelfde regret?', juist: 1, uitleg: 'Regret telt alle fouten tijdens het leren. De ene kan er veel meer gemaakt hebben.', opties: [['Ja'], ['Nee, niet noodzakelijk']] },
    ]);
    add(root, '<section class="vak"><h2>Oefen verder</h2><p>In <a href="#oz9-verkennen">oefenzitting 9</a> reken je met ε-greedy en een exploration function.</p></section>');
  },
});

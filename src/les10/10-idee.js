/* Les 10 · deel 1 tot 3: het probleem, model-based, model-free */
deel(10, 1, 'rl', 'Wat is reinforcement learning?', {
  lead: 'De agent zit opnieuw in een MDP, maar nu <b>kent hij het model niet</b>. Hij moet acties proberen en leren uit de rewards.',
  bron: 'Russell &amp; Norvig §22.1 · Slides 10 · Formularium 17',
  bouw(root) {
    tekst(root, `<h2>Probeer het zelf</h2><p>Je zit in kamer A of B. Er zijn twee knoppen. Niemand vertelt je wat ze doen. Probeer zoveel mogelijk reward te verzamelen.</p>`);
    let s = 'Fris', log = [], toon = false; const N = { Fris: 'A', Moe: 'B' }, d = demo(root, 'Een onbekende wereld', '<div data-u></div><div class="rij" style="margin-top:12px"><button type="button" data-n="Werken">Knop 1</button><button type="button" data-n="Rusten">Knop 2</button><button type="button" data-n="x">Opnieuw</button></div><details style="margin-top:12px"><summary>Toon het model</summary><p>Dit is de student uit les 9. Kamer A is Fris, kamer B is Moe. Knop 1 is Werken en knop 2 is Rusten.</p></details>');
    $('details', d).insertAdjacentHTML('beforeend', stud9());
    const teken = () => { const l = log.slice(-5), n = log.length; $('[data-u]', d).innerHTML = `<p>Je bent in <b>kamer ${N[s]}</b>. ${n ? `Som van de rewards: <b>${som9(log.map(x => x[3]))}</b> na ${aantal(n, 'stap', 'stappen')}, gemiddeld ${komma(som9(log.map(x => x[3])) / n, 2)}.` : 'Je deed nog niets.'}</p>${tabel(['Stap', 'Kamer', 'Knop', 'Reward', 'Volgende'], Array.from({ length: 5 }, (_, i) => l[i] ? [n - l.length + i + 1, N[l[i][0]], l[i][1] === 'Werken' ? 1 : 2, l[i][3], N[l[i][2]]] : ['–', '–', '–', '–', '–']), { cls: 'smal gelijk10' })}`; };
    d.addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (!b) return; if (b.dataset.n === 'x') { log = []; s = 'Fris'; } else { const [z, , r] = trek10(STU.P(s, b.dataset.n), Math.random); log.push([s, b.dataset.n, z, r]); s = z; } teken(); }); teken();
    tekst(root, `<p>Je deed net aan reinforcement learning. Je zag enkel overgangen met hun reward, en leidde daaruit af wat goed werkt.</p>
      ${kader('Reinforcement learning', '<p>De omgeving is een MDP met toestanden S, acties A, een transition model T(s, a, s′) en een reward function R(s, a, s′). De agent kent S en A, maar <b>niet T en R</b>.</p><p>Hij zoekt nog altijd de optimal policy. Daarvoor moet hij acties uitproberen en leren uit wat hij ziet: samples (s, a, r, s′).</p>')}
      <p>T(s, a, s′) is hetzelfde als P(s′ | s, a) uit les 9. Een <b>sample</b> is één waargenomen overgang: vanuit s deed je a, je kreeg reward r en kwam in s′.</p>
      <h2>Offline of online</h2>
      <p>In les 9 kende je het model. Je berekende de policy vooraf, zonder één stap te zetten. Dat heet <b>offline</b> planning. Bij reinforcement learning leer je <b>online</b>: elke fout kost echt iets.</p>
      <h2>Verschil met supervised learning</h2>
      <p>Bij supervised learning krijg je het juiste antwoord bij elk voorbeeld. Hier hoor je enkel hoeveel reward je kreeg, en niet welke actie de beste was. Bovendien komt de reward soms laat. Na een verloren schaakpartij weet je niet meteen welke zet de fout was.</p>
      <h2>Waar wordt het gebruikt?</h2>
      <ul><li><b>Spellen</b>: AlphaGo versloeg topspelers in go, een spel met te veel zetten om alles te doorzoeken.</li><li><b>Atari</b>: een agent leerde tientallen videospellen, met enkel het beeld en de score.</li><li><b>Taalmodellen</b>: mensen ordenen antwoorden van goed naar slecht. Daaruit leert men een reward function, en met die reward past men het taalmodel aan.</li></ul>`);
    check(root, 'Wat kent een agent bij reinforcement learning niet?', [['De toestand waarin hij is', 'Die neemt hij waar.'], ['Het transition model en de reward function', 'Daarom kan hij de Bellman equation niet zomaar oplossen.'], ['Welke acties er bestaan']], 1);
  },
});

const telt10 = (E, s, a) => E.flat().filter(x => x[0] === s && x[1] === a);
deel(10, 2, 'modelbased', 'Model-based learning', {
  lead: 'De eerste aanpak ligt voor de hand: schat het model uit je ervaring, en los het daarna op zoals in les 9.',
  bron: 'Russell &amp; Norvig §22.2.2 · Slides 10',
  bouw(root) {
    tekst(root, `<h2>Op weg naar de aula</h2>
      <p>Je fietst naar de aula. Je vertrekt op je kot of aan de bib, en je komt altijd langs het plein. Daar neem je de korte weg. Soms loop je dan vast in een werf.</p>`);
    add(root, `<section class="vak">${stad10()}</section>`);
    tekst(root, `<p>Je kent de kansen en de rewards niet, maar je hebt vier ritten achter de rug. Zo’n reeks van start tot einde heet een <b>episode</b>. Het getal voor elke pijl is de reward van die stap. γ = 1.</p>`);
    add(root, `<section class="vak">${eps10(EP10)}</section>`);
    tekst(root, `${kader('Model-based learning', '<ol><li>Tel hoe vaak je vanuit s met actie a in elke s′ kwam. Deel door het aantal keer dat je a deed in s. Dat is je schatting van T(s, a, s′).</li><li>Noteer de reward die je bij elke overgang zag. Dat is je schatting van R(s, a, s′).</li><li>Los het geschatte MDP op <b>alsof het juist is</b>, bijvoorbeeld met value iteration.</li></ol>')}
      <p>De geschatte waarden krijgen vaak een hoedje: T̂ en R̂.</p>`);
    const K = [['Kot', 'Fiets'], ['Bib', 'Fiets'], ['Plein', 'Kort'], ['Werf', 'Fiets']], R = K.flatMap(([s, a]) => { const t = telt10(EP10, s, a); return [...new Set(t.map(x => x[2]))].map(z => { const v = t.filter(x => x[2] === z); return { s, a, z, k: v.length, n: t.length, r: v[0][3] }; }); });
    const tab = (n, i) => tabel(['Overgang', 'T̂', 'R̂'], R.slice(0, n).map(x => [`${x.s} → ${x.z}`, `${x.k}/${x.n} = <b>${komma(x.k / x.n)}</b>`, `<b>${komma(x.r)}</b>`]), { cls: 'smal', rij: j => j >= i && j < n ? 'hier' : '' });
    const U = evalueer9(STAD, KORT10, 1), fg = (S, u) => stad10({ U: u, nu: R.filter(x => S.includes(x.s)).map(x => `${x.s}>${x.z}`), punt: Object.fromEntries(S.map(s => [s, 'nu'])) }) + eps10(EP10, { wie: q => S.includes(q) ? 'nu' : '' });
    const stop = stapblad(root, [
      { t: '<b>Kot en Bib.</b> Vanaf je kot kwam je 2 van de 2 keer op het plein, en vanaf de bib ook. De geschatte kans is dus telkens 1.', fig: fg(['Kot', 'Bib']), rest: tab(2, 0) },
      { t: '<b>Plein.</b> Je was vier keer op het plein. Drie keer kwam je meteen aan de aula, en één keer in de werf.', fig: fg(['Plein']), rest: tab(4, 2) },
      { t: '<b>Werf.</b> Je was daar één keer. De schatting is 1, maar ze steunt op maar één sample.', fig: fg(['Werf']), rest: tab(5, 4) },
      { t: '<b>Los het geschatte model op.</b> De policy ligt hier vast, dus policy evaluation volstaat. Begin achteraan.', soort: 'goed', fig: fg([], { Kot: komma(U.Kot), Bib: komma(U.Bib), Plein: komma(U.Plein), Werf: komma(U.Werf), Aula: '0' }), rest: som10([`U(Werf) = <b>${komma(U.Werf)}</b>`, `U(Plein) = 0,75 · 10 + 0,25 · (−1 + 2) = <b>${komma(U.Plein)}</b>`, `U(Kot) = U(Bib) = −2 + 7,75 = <b>${komma(U.Kot)}</b>`]) }], { min: 90 });
    tekst(root, `<h2>Voordelen en nadelen</h2>
      <ul><li>Je gebruikt je ervaring goed. De ritten vanaf de bib verbeteren ook de schatting voor je kot, want ze gaan allebei langs het plein.</li><li>Voor grote problemen is het zwaar. Je moet voor elke combinatie (s, a, s′) een schatting bijhouden en telkens een heel MDP oplossen.</li></ul>
      <p>Het boek noemt een agent die zo werkt een <b>adaptive dynamic programming</b> agent (ADP).</p>`);
    check(root, 'Je nam op het plein nooit de lange weg. Wat zegt je geschatte model daarover?', [['Dat de lange weg slecht is'], ['Niets', 'Zonder samples kan je niets tellen. Je moet een actie minstens één keer doen om er iets over te leren.'], ['Dat de kans 0 is', 'De kans waarop? Je hebt 0 van de 0 keer, en dat kan je niet delen.']], 1);
    return stop;
  },
});

deel(10, 3, 'modelfree', 'Leren zonder model', {
  lead: 'Je hoeft het model niet te kennen om te weten wat een toestand waard is. Je kan de waarde ook rechtstreeks schatten.',
  bron: 'Russell &amp; Norvig §22.1 · Slides 10',
  bouw(root) {
    const W = [3, 5, 5, 8, 3, 5, 10, 5], n = W.length, V = [...new Set(W)].sort((a, b) => a - b), c = v => W.filter(x => x === v).length, m = som9(W) / n;
    tekst(root, `<h2>Twee manieren om een gemiddelde te schatten</h2>
      <p>Je wil weten hoelang je gemiddeld op de bus wacht. Je hebt ${n} keer gemeten: ${lijst(W)} minuten.</p>`);
    add(root, `<div class="twee"><section class="vak"><h2>Model-based</h2><p>Schat eerst de kans op elke wachttijd. Bereken daarna het gemiddelde met die kansen.</p>${tabel(['Tijd', 'Geschatte kans', 'Product'], V.map(v => [v, `${c(v)}/${n}`, komma(v * c(v) / n)]), { cls: 'smal' })}<p style="margin-top:10px">Som: <b>${komma(m)}</b> minuten</p></section><section class="vak"><h2>Model-free</h2><p>Tel de samples op en deel door hun aantal.</p>${som10([`(${W.join(' + ')}) / ${n}`, `= ${som9(W)} / ${n} = <b>${komma(m)}</b> minuten`])}</section></div>`);
    tekst(root, `<p>Het resultaat is gelijk. Bij model-free heb je de kansen nooit opgeschreven. Dat werkt omdat waarschijnlijke uitkomsten vanzelf vaker in je samples zitten.</p>
      ${kader('Model-based en model-free', '<ul><li><b>Model-based</b>: schat T en R, en bereken daaruit de utilities of de policy.</li><li><b>Model-free</b>: schat de utilities, de Q-waarden of de policy rechtstreeks uit de samples.</li></ul>')}
      <h2>Eerst passief, dan actief</h2>
      <p>We bouwen model-free learning op in twee stappen.</p>`);
    add(root, `<section class="vak">${tabel(['', 'Passive reinforcement learning', 'Active reinforcement learning'], [['<b>Wie kiest de acties?</b>', 'een vaste policy π', 'de agent zelf'], ['<b>Wat leer je?</b>', 'U<sup>π</sup>: hoe goed is deze policy?', 'de optimal policy'], ['<b>Lijkt op (les 9)</b>', 'policy evaluation', 'value iteration'], ['<b>Methodes</b>', 'direct evaluation, TD learning', 'Q-learning']])}</section>`);
    tekst(root, '<p>Ook bij passive learning voert de agent de acties echt uit. Hij mag ze enkel niet zelf kiezen.</p>');
    quiz(root, 'Welke aanpak?', [
      { v: 'Een agent telt hoe vaak elke actie waarheen leidt, en doet daarna value iteration.', juist: 0, uitleg: 'Hij schat eerst T.', opties: [['Model-based'], ['Model-free']] },
      { v: 'Een agent volgt altijd de policy van zijn maker en leert hoeveel elke toestand waard is.', juist: 0, uitleg: 'De policy ligt vast.', opties: [['Passive'], ['Active']] },
    ]);
  },
});

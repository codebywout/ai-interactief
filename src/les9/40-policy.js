/* Les 9 · deel 14 tot 16: policy evaluation, policy iteration, oefening */
const PI9 = 'Russell &amp; Norvig §17.2.2 · Slides 09';
const zoWerk9 = { Fris: 'Werken', Moe: 'Werken' }, zoRust9 = { Fris: 'Werken', Moe: 'Rusten' }, E19 = evalueer9(STU, zoWerk9, GS), E29 = evalueer9(STU, zoRust9, GS);
deel(9, 14, 'evaluation', 'Policy evaluation', {
  lead: 'Hoeveel is een gegeven policy waard? Dat is makkelijker te berekenen dan de optimal utility, want er valt niets meer te kiezen.',
  bron: PI9,
  bouw(root) {
    tekst(root, `<h2>Het maximum valt weg</h2>
      <p>Een policy π zegt in elke toestand welke actie je doet. Vul die actie in de Bellman equation in. Je hoeft dan geen maximum meer te nemen.</p>
      ${kader('Policy evaluation', '<p class="formule">U<sup>π</sup>(s) = Σ<sub>s′</sub> P(s′ | s, π(s)) [R(s, π(s), s′) + γ U<sup>π</sup>(s′)]</p><p>Voor n toestanden zijn dat n vergelijkingen met n onbekenden. Ze zijn <b>lineair</b>, dus je lost ze op als een gewoon stelsel.</p>')}
      <h2>De student die altijd werkt</h2><p>De policy is Werken in Fris en Werken in Moe, met γ = 0,5. We schrijven F voor U<sup>π</sup>(Fris) en M voor U<sup>π</sup>(Moe).</p>`);
    const f = u => stud9({ nu: ['FrisWerken', 'MoeWerken'], U: u }), v = { Fris: komma(E19.Fris), Moe: komma(E19.Moe) };
    const regels = r => `<div class="som9">${r.map(x => `<p>${x}</p>`).join('')}</div>`;
    const stop = stapblad(root, [
      { t: 'Zoek in het diagram de acties van de policy. De andere acties tellen niet mee.', fig: f({ Fris: 'F', Moe: 'M' }) },
      { t: '<b>Schrijf per toestand een vergelijking.</b> In Fris krijg je 4 en ga je met kans 0,5 naar Fris of naar Moe. In Moe krijg je 1 en blijf je in Moe.', fig: f({ Fris: 'F', Moe: 'M' }), rest: regels(['F = 0,5 · (4 + 0,5 F) + 0,5 · (4 + 0,5 M)', 'M = 1 · (1 + 0,5 M)']) },
      { t: '<b>Begin met de makkelijkste.</b> In de tweede vergelijking staat enkel M.', fig: f({ Fris: 'F', Moe: v.Moe }), rest: regels(['M = 1 + 0,5 M', '0,5 M = 1', `<b>M = ${v.Moe}</b>`]) },
      { t: '<b>Vul M in de eerste vergelijking in.</b> Breng daarna alle termen met F naar links.', soort: 'goed', fig: f(v), rest: regels(['F = 4 + 0,25 F + 0,25 · 2', '0,75 F = 4,5', `<b>F = ${v.Fris}</b>`]) }], { min: 100 });
    const s = '4,1', a = PR9[s];
    tekst(root, `<h2>Een vergelijking voor de robot</h2>
      <p>De robot heeft ${OPEN9.length} vakjes, dus ${OPEN9.length} vergelijkingen. Voor ${vak9(s)} met actie ${NAAM9[a]} krijg je:</p>
      <p class="formule">U<sup>π</sup>(4, 1) = 0,8 · (1 + γ · 0) + 0,1 · (−0,04 + γ U<sup>π</sup>(4, 2)) + 0,1 · (−0,04 + γ U<sup>π</sup>(4, 1))</p>
      <p>Met kans 0,8 bereikt hij de deur, en daarna volgt niets meer. Glijdt hij omlaag, dan botst hij tegen de rand en blijft hij op (4, 1).</p>
      ${kader('Met R(s)', '<p>Gebruikt een opgave R(s), dan wordt het:</p><p class="formule">U<sup>π</sup>(s) = R(s) + γ Σ<sub>s′</sub> P(s′ | s, π(s)) U<sup>π</sup>(s′)</p><p>γ staat voor de <b>hele</b> som, dus bij elke term.</p>', 'let')}
      <h2>Zonder stelsel</h2>
      <p>Een stelsel met n onbekenden oplossen, kost in de orde van n³ stappen. Bij veel toestanden is dat te traag. Dan benader je U<sup>π</sup> door een aantal keer de update zonder maximum te doen, zoals in value iteration. Policy iteration met zo’n benadering heet <b>modified policy iteration</b>.</p>`);
    check(root, `De student werkt in Fris en rust in Moe, met γ = 0,5. Welke vergelijking hoort bij Moe?`, [['M = 0,5 F', 'Rusten geeft reward 0 en brengt je zeker naar Fris: M = 1 · (0 + 0,5 F).'], ['M = max(1 + 0,5 M; 0,5 F)', 'Dat is de Bellman equation. Bij een vaste policy valt het maximum weg.'], ['M = 1 + 0,5 M', 'Dat hoort bij Werken.']], 0);
    return stop;
  },
});

/* Policy iteration: lijst van { pi, U, nieuw } tot niets meer verandert */
const pit9 = (m, pi, g) => { const L = []; for (let i = 0; i < 50; i++) { const U = evalueer9(m, pi, g), nieuw = policy9(m, U, g, pi); L.push({ pi, U, nieuw }); if (Object.keys(pi).every(s => pi[s] === nieuw[s])) break; pi = nieuw; } return L; };
const ALRE9 = Object.fromEntries(OPEN9.map(s => [s, 're'])), PITR9 = pit9(WANDEL9, ALRE9, G9);
deel(9, 15, 'policyiteration', 'Policy iteration', {
  lead: '<b>Policy iteration</b> werkt niet met een schatting van de utilities, maar met een policy. Bereken wat ze waard is, verbeter ze, en herhaal.',
  bron: PI9,
  bouw(root) {
    tekst(root, `<h2>Twee stappen</h2>
      <p>Bij value iteration was de policy al optimaal terwijl de getallen nog veranderden. Policy iteration maakt daar gebruik van en stopt zodra de policy niet meer verandert.</p>
      ${kader('Policy iteration', '<p>Begin met een willekeurige policy π₀ en herhaal:</p><ol><li><b>Policy evaluation</b>: bereken U<sup>π</sup>, de utility van elke toestand onder de huidige policy.</li><li><b>Policy improvement</b>: kies in elke toestand de beste actie volgens die utilities:</li></ol><p class="formule">π<sub>i+1</sub>(s) = argmax<sub>a</sub> Σ<sub>s′</sub> P(s′ | s, a) [R(s, a, s′) + γ U<sup>π<sub>i</sub></sup>(s′)]</p><p>Verandert er geen enkele actie, dan is de policy optimaal en stop je.</p>')}
      <h2>De student</h2><p>We beginnen met “altijd werken” uit het vorige deel. γ = 0,5.</p>`);
    const T = pit9(STU, zoWerk9, GS), W = U => ({ Fris: komma(U.Fris), Moe: komma(U.Moe) }), nu = p => STU.S.map(s => s + p[s]);
    const impr = r => tabel(['', 'Berekening', ''], STU.S.flatMap(s => STU.A().map(a => { const v = q9(STU, s, a, r.U, GS); return [`<b>${s}</b>, ${a}`, STU.P(s, a).map(([t, p, w]) => p === 1 ? `${komma(w)} + 0,5 · ${komma(r.U[t])}` : `${komma(p)} · (${komma(w)} + 0,5 · ${komma(r.U[t])})`).join(' + '), [`<b>${komma(v)}</b>`, a === r.nieuw[s] ? 'ok' : '']]; })), { cls: 'smal gelijk9' });
    const stel = r => `<div class="som9">${r.map(x => `<p>${x}</p>`).join('')}</div>`;
    const stop1 = stapblad(root, [
      { t: 'π₀: in elke toestand Werken.', fig: stud9({ nu: nu(T[0].pi) }) },
      { t: `<b>Evaluation van π₀.</b> Dat deed je al: F = ${komma(T[0].U.Fris)} en M = ${komma(T[0].U.Moe)}.`, fig: stud9({ nu: nu(T[0].pi), U: W(T[0].U) }), rest: stel(['F = 4 + 0,25 F + 0,25 M', 'M = 1 + 0,5 M']) },
      { t: '<b>Improvement.</b> Bereken elke actie met deze utilities. In Moe is Rusten beter dan Werken, dus de policy verandert daar.', fig: stud9({ nu: nu(T[0].nieuw), U: W(T[0].U) }), rest: impr(T[0]) },
      { t: `<b>Evaluation van π₁.</b> De vergelijking van Moe is nu anders. Invullen geeft 0,625 F = 4, dus F = ${komma(T[1].U.Fris)} en M = ${komma(T[1].U.Moe)}.`, fig: stud9({ nu: nu(T[1].pi), U: W(T[1].U) }), rest: stel(['F = 4 + 0,25 F + 0,25 M', 'M = 0,5 F']) },
      { t: '<b>Improvement.</b> In elke toestand is de huidige actie al de beste. Er verandert niets, dus π₁ is optimaal.', soort: 'goed', fig: stud9({ nu: nu(T[1].nieuw), U: W(T[1].U) }), rest: impr(T[1]) }], { min: 90 });
    tekst(root, `<h2>De robot</h2><p>π₀ gaat overal naar rechts. Gele vakjes krijgen in de volgende policy een andere actie. γ = 0,9.</p>`);
    const n = PITR9.length, stop2 = stapblad(root, PITR9.map((r, i) => { const w = OPEN9.filter(s => r.pi[s] !== r.nieuw[s]).length, eind = i === n - 1; return { soort: eind ? 'goed' : '', t: `<b>π${sub9(i)}</b> met haar utilities. ${eind ? 'Geen enkele actie kan beter. Dit is de optimal policy.' : `In ${aantal(w, 'vakje', 'vakjes')} is een andere actie beter.`}`, fig: veld9({ pijl: s => PIJL9[r.pi[s]] || '', tekst: s => OPEN9.includes(s) ? k9(r.U[s]) : '', klas: s => r.pi[s] !== r.nieuw[s] ? 'anders' : '', bij: START9 }) }; }), { min: 60 });
    tekst(root, `<p>Na ${n - 1} verbeteringen is de policy optimaal, terwijl er ${groot9(4 ** OPEN9.length)} policies zijn.</p>
      <h2>Waarom stopt dit altijd?</h2>
      <p>Elke nieuwe policy is minstens zo goed als de vorige, en ergens beter zolang er echt iets te verbeteren valt. Er zijn maar eindig veel policies, dus het houdt op. Als er niets meer verandert, voldoen de utilities aan de Bellman equation, en dan is de policy optimaal.</p>
      ${kader('Het algoritme', `<pre class="code9">policy-iteration(mdp)
  π ← een willekeurige policy
  herhaal
    U ← policy-evaluation(π, mdp)
    onveranderd ← waar
    voor elke toestand s
      a* ← argmax<sub>a</sub> Q-value(mdp, s, a, U)
      als a* strikt beter is dan π(s)
        π(s) ← a* ;  onveranderd ← onwaar
  tot onveranderd
  geef π terug</pre><p>Je verandert een actie enkel als de nieuwe <b>strikt</b> beter is. Anders kan het algoritme blijven wisselen tussen twee even goede acties.</p>`)}
      <h2>De twee algoritmes naast elkaar</h2>`);
    add(root, `<section class="vak">${tabel(['', 'Value iteration', 'Policy iteration'], [['<b>Begint met</b>', 'willekeurige utilities, vaak 0', 'een willekeurige policy'], ['<b>Per ronde</b>', 'één Bellman update met een maximum', 'een lineair stelsel oplossen, dan de argmax'], ['<b>Stopt als</b>', 'δ klein genoeg is', 'de policy niet meer verandert'], ['<b>Resultaat</b>', 'utilities met een fout van hoogstens ε', 'de optimal policy en haar exacte utilities'], ['<b>Rondes</b>', 'veel goedkope', 'weinig dure']])}</section>`);
    quiz(root, 'Even controleren', [
      { v: 'Welke stap van policy iteration bevat een maximum over acties?', juist: 1, uitleg: 'Bij evaluation ligt de actie vast. Daarom is dat stelsel lineair.', opties: [['Policy evaluation'], ['Policy improvement'], ['Allebei']] },
      { v: 'Na een improvement is de policy in één toestand veranderd. Wat nu?', juist: 0, uitleg: 'De utilities hoorden bij de oude policy. Bereken ze opnieuw, ook voor de andere toestanden.', opties: [['Opnieuw evaluation doen'], ['Stoppen, want de rest is optimaal'], ['Enkel die toestand opnieuw berekenen', 'Andere toestanden kunnen via die toestand lopen, dus hun utility verandert mee.']] },
    ]);
    add(root, '<section class="vak"><h2>Oefen verder</h2><p>In <a href="#oz8-policy">oefenzitting 8</a> doe je één ronde policy iteration met de hand.</p></section>');
    return [stop1, stop2];
  },
});

/* De straatmuzikant */
const PLA9 = { Station: [150, 125], Markt: [150, 35], Park: [270, 80], Haven: [40, 125] }, OPB9 = { Station: 0, Markt: 7, Park: 4, Haven: 4 }, WEG9 = { Station: ['Markt', 'Park', 'Haven'], Markt: ['Station', 'Park'], Park: ['Station', 'Markt'], Haven: ['Station'] };
const MUZ = { S: [...Object.keys(PLA9), 'Einde'], A: s => s === 'Einde' ? [] : ['Spelen', ...WEG9[s]], P: (s, a) => a === 'Spelen' ? [['Einde', 1, OPB9[s]]] : [[a, .5, -1], [s, .5, -1]] };
deel(9, 16, 'oefening', 'Van tekst naar MDP', {
  lead: 'Een typische vraag: je krijgt een verhaal, stelt het MDP op en zoekt de optimal policy.',
  bron: 'Eigen oefening, zelfde soort als in Slides 09',
  bouw(root) {
    tekst(root, `<h2>De straatmuzikant</h2>
      <p>Een muzikant wil één keer optreden, op een van vier plaatsen. Er zijn twee soorten acties:</p>
      <ul><li><b>Ga(k)</b>: ga naar een aangrenzende plaats k. Door de drukte lukt dat met kans 0,5. Anders blijf je waar je bent. Elke poging kost 1, ook als ze mislukt.</li><li><b>Spelen</b>: je speelt waar je bent, krijgt de opbrengst van die plaats, en gaat daarna naar de toestand Einde.</li></ul>
      <p>In de figuur staat de opbrengst per plaats. γ = 1. Stel het model op en zoek in elke plaats de beste actie.</p>`);
    const U = waarden9(MUZ, 1), pi = policy9(MUZ, U, 1);
    const fig = (o = {}) => { const L = Object.entries(WEG9).flatMap(([a, b]) => b.filter(x => a < x).map(x => [a, x])); return `<div class="schuif"><svg class="beeld muz9" style="max-width:420px;--min:250px" viewBox="0 0 320 162" role="img" aria-label="Haven, Station, Markt en Park met hun verbindingen">${L.map(([a, b]) => `<path class="weg9" d="M${PLA9[a]}L${PLA9[b]}"/>`).join('')}${Object.entries(PLA9).map(([k, [x, y]]) => `<g class="punt ${o.nu === k ? 'nu' : o.klaar?.includes(k) ? 'ok' : ''}"><rect x="${x - 38}" y="${y - 23}" width="76" height="46" rx="4"/><text x="${x}" y="${y - 9}">${k}</text><text x="${x}" y="${y + 10}" style="font-weight:400">${o.klaar?.includes(k) ? `U = ${komma(U[k])}` : OPB9[k]}</text></g>`).join('')}</svg></div>`; };
    add(root, `<section class="vak">${fig()}</section>`);
    tekst(root, '<p>Probeer het eerst op papier. Hieronder staat de uitwerking, stap voor stap.</p>');
    const T = (s, a) => MUZ.P(s, a).map(([t, p, r]) => [`P(${t} | ${s}, ${a === 'Spelen' ? a : `Ga(${a})`})`, `<b>${komma(p)}</b>`]), regels = r => `<div class="som9">${r.map(x => `<p>${x}</p>`).join('')}</div>`, x = komma;
    const stop = stapblad(root, [
      { t: '<b>Toestanden en acties.</b> De vier plaatsen en Einde. Einde is een terminal state.', fig: fig(), rest: tabel(['Toestand', 'Acties'], Object.keys(PLA9).map(s => [s, ['Spelen', ...WEG9[s].map(k => `Ga(${k})`)].join(', ')]), { cls: 'smal' }) },
      { t: '<b>Transition model</b>, hier voor Haven. De enige buur is Station. Alle andere kansen vanuit Haven zijn 0.', fig: fig({ nu: 'Haven' }), rest: tabel(null, [...T('Haven', 'Station'), ...T('Haven', 'Spelen')], { cls: 'smal' }) },
      { t: '<b>Reward function.</b> Elke poging om te gaan kost 1, of ze nu lukt of niet. Spelen geeft de opbrengst.', fig: fig(), rest: regels(['R(s, Ga(k), s′) = −1 voor elke s, k en s′', 'R(s, Spelen, Einde) = 7 voor Markt, 4 voor Park en Haven, 0 voor Station']) },
      { t: '<b>Markt.</b> Spelen geeft 7, en nergens anders krijg je meer. Weggaan kost enkel punten.', fig: fig({ nu: 'Markt', klaar: ['Markt'] }), rest: regels([`U(Markt) = <b>${x(U.Markt)}</b>, met Spelen`]) },
      { t: '<b>Station.</b> Spelen geeft 0. Ga(Markt) lukt met kans 0,5. Lukt het niet, dan sta je weer in Station en probeer je opnieuw. Daarom staat U ook rechts.', fig: fig({ nu: 'Station', klaar: ['Markt'] }), rest: regels(['U = 0,5 · (−1 + 7) + 0,5 · (−1 + U)', '0,5 U = 2,5', `U(Station) = <b>${x(U.Station)}</b>, met Ga(Markt)`]) },
      { t: `<b>Park.</b> Via Ga(Markt) krijg je dezelfde vergelijking, dus ook ${x(U.Park)}. Dat is meer dan de 4 van Spelen.`, fig: fig({ nu: 'Park', klaar: ['Markt', 'Station'] }), rest: regels(['Spelen: 4', `Ga(Markt): <b>${x(U.Park)}</b>`]) },
      { t: '<b>Haven.</b> De opbrengst is ook 4, maar de markt is twee verplaatsingen ver. Via Station krijg je minder dan met Spelen.', fig: fig({ nu: 'Haven', klaar: ['Markt', 'Station', 'Park'] }), rest: regels([`Ga(Station): U = 0,5 · (−1 + ${x(U.Station)}) + 0,5 · (−1 + U), dus U = 3`, 'Spelen: <b>4</b>']) },
      { t: '<b>De optimal policy.</b> Controleer altijd of elke toestand een actie heeft.', soort: 'goed', fig: fig({ klaar: Object.keys(PLA9) }), rest: tabel(['Toestand', 'Beste actie', 'Utility'], Object.keys(PLA9).map(s => [s, `<b>${pi[s] === 'Spelen' ? pi[s] : `Ga(${pi[s]})`}</b>`, x(U[s])]), { cls: 'smal' }) }], { min: 80 });
    tekst(root, `${kader('Snel rekenen', '<p>Lukt een verplaatsing met kans p en kost elke poging 1, dan heb je gemiddeld 1/p pogingen nodig. Met p = 0,5 kost een verplaatsing dus gemiddeld 2, en is U(s) = U(s′) − 2. Dat geldt enkel met γ = 1 en als je bij een mislukking blijft staan.</p>', 'vb')}`);
    check(root, 'De kans dat een verplaatsing lukt, stijgt naar 1. Wat doet de muzikant dan het best in Haven?', [['Spelen', 'Dat geeft 4.'], ['Ga(Station)', 'Een verplaatsing kost nu maar 1. Via Station en Markt krijgt de muzikant 7 − 2 = 5, en dat is meer dan 4.']], 1);
    return stop;
  },
});

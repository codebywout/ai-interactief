/* Les 9 · deel 1 tot 5: beslissen, het rooster, MDP, policy, reward */
deel(9, 1, 'beslissen', 'Beslissen bij onzekerheid', {
  lead: 'Een agent weet vaak niet zeker wat zijn actie zal opleveren. Hij kiest dan de actie die <b>gemiddeld</b> het beste resultaat geeft.',
  bron: 'Russell &amp; Norvig §16.1 · Slides 09',
  bouw(root) {
    tekst(root, `<h2>Fiets of bus?</h2>
      <p>Je moet naar een examen. De bus is met kans 0,8 op tijd. Met de fiets ben je altijd op tijd, maar als het regent kom je nat aan. Welke actie kies je?</p>
      <p>Daarvoor moet je weten hoe goed elk resultaat is. Een <b>utility function</b> U geeft elke toestand een getal: hoe hoger, hoe liever de agent ze heeft. Jij kiest bijvoorbeeld:</p>`);
    add(root, `<section class="vak">${tabel(['Resultaat', 'Utility'], [['op tijd en droog', '10'], ['op tijd maar nat', '6'], ['te laat', '0']], { cls: 'smal' })}</section>`);
    tekst(root, `${kader('Expected utility', '<p>De <b>expected utility</b> (EU) van een actie is het gemiddelde van de utilities, met de kansen als gewicht:</p><p class="formule">EU(a | e) = Σ<sub>i</sub> P(resultaat<sub>i</sub> | a, e) U(resultaat<sub>i</sub>)</p><p>a is de actie, en e is de evidence: alles wat je al weet, bijvoorbeeld het weerbericht.</p>')}
      <p>De utilities zijn van jou: iemand die regen niet erg vindt, geeft “nat” een 9. De kansen komen uit je model van de wereld. Samen vormen ze <b>decision theory</b> = utility theory + probability theory.</p>`);
    const d = demo(root, 'Wat zegt het weerbericht?'), u = add(d, '<div></div>');
    const toon = ({ q }) => { const f = q * 6 + (1 - q) * 10, b = 8, z = Math.abs(f - b) < .01; u.innerHTML = `${kansbalken([['Fiets', f / 10, k9(f, 1), f >= b ? 'goed' : 'dof'], ['Bus', b / 10, k9(b, 1), b >= f || z ? 'goed' : 'dof']])}${tabel(null, [['EU(fiets)', `${komma(q)} · 6 + ${komma(1 - q)} · 10 = <b>${k9(f, 1)}</b>`], ['EU(bus)', '0,8 · 10 + 0,2 · 0 = <b>8,0</b>'], ['Beste actie', `<b>${z ? 'allebei even goed' : f > b ? 'fiets' : 'bus'}</b>`]], { cls: 'smal' })}`; };
    toon(regelaars(d, [['q', 'Kans op regen', 0, 1, .05, .3]], toon).v);
    tekst(root, `${kader('Maximum expected utility (MEU)', '<p>Een agent is <b>rational</b> als hij de actie met de hoogste expected utility kiest.</p>')}
      <h2>Wat maakt het moeilijk?</h2>
      <ul><li>Je hebt de kansen P(resultaat | a, e) nodig. Die komen uit een volledig model van de wereld, en ermee rekenen is duur. Je zag dat bij Bayesian networks.</li><li>Je hebt de utility van elke toestand nodig. Vaak hangt die af van wat er <b>daarna</b> nog kan gebeuren. De agent moet dus vooruitkijken.</li></ul>
      <p>Over dat tweede punt gaat deze les: hoe beslis je als er na je eerste actie nog vele andere volgen? In de volgende les kent de agent het model niet en moet hij het leren. Dat is reinforcement learning.</p>`);
    check(root, 'Actie A geeft zeker utility 5. Actie B geeft met kans 0,3 utility 20 en anders 0. Wat kiest een agent die MEU volgt?', [['A, want die is zeker', 'De utilities zeggen al hoe goed elk resultaat is. MEU kijkt enkel naar het gemiddelde.'], ['B', 'EU(B) = 0,3 · 20 + 0,7 · 0 = 6, en dat is meer dan 5.'], ['Ze zijn even goed']], 1);
  },
});

/* Kans dat een vaste rij acties de robot in de deur brengt */
const plan9 = (rij, m = WANDEL9) => { let b = { [START9]: 1 }; for (const a of rij) { const n = {}; for (const [s, p] of Object.entries(b)) if (!m.A(s).length) n[s] = (n[s] || 0) + p; else for (const [t, k] of m.P(s, a)) n[t] = (n[t] || 0) + p * k; b = n; } return b; };
deel(9, 2, 'robot', 'Een reeks beslissingen', {
  lead: 'Bij een <b>sequential decision problem</b> kies je stap na stap een actie. Het resultaat hangt af van de hele reeks.',
  bron: 'Russell &amp; Norvig §17.1 · Slides 09',
  bouw(root) {
    tekst(root, `<h2>Een robot op een natte binnenplaats</h2>
      <p>Een robot brengt een pakje naar de deur. Hij start links onderaan, op vakje (1, 1). We noteren een vakje als (kolom, rij), en rij 1 ligt onderaan.</p>`);
    add(root, `<section class="vak">${veld9({ bij: START9 })}</section>`);
    tekst(root, `<ul><li>Bereikt de robot de <b>deur</b>, dan krijgt hij +1 en stopt het.</li><li>Rijdt hij in de <b>vijver</b>, dan krijgt hij −1 en stopt het ook.</li><li>Elke andere stap kost 0,04. De robot treuzelt dus beter niet.</li><li>Het grijze vakje is een muur.</li></ul>
      <p>Zo’n getal dat de agent per stap krijgt, heet een <b>reward</b>. Een negatieve reward is een straf of een kost. De deur en de vijver zijn <b>terminal states</b>: toestanden waarin het probleem eindigt.</p>
      <h2>De vloer is glad</h2>
      <p>De robot kiest telkens Omhoog, Rechts, Omlaag of Links. In een <b>deterministic</b> wereld komt hij altijd terecht waar hij heen wil. Onze wereld is <b>stochastic</b>: het resultaat hangt van het toeval af.</p>
      <ul><li>Met kans <b>0,8</b> gaat hij de gekozen kant op.</li><li>Met kans <b>0,1</b> glijdt hij naar links van die richting, en met kans <b>0,1</b> naar rechts ervan. Hij glijdt nooit achteruit.</li><li>Botst hij tegen de muur of de rand, dan blijft hij staan.</li></ul>`);
    let s = '4,2', a = 'ne'; const d = demo(root, 'Waar kom je terecht?', '<p>Klik op een vakje en kies een actie. In de vakjes staat de kans om daar te eindigen.</p>'), k = add(d, '<div></div>'), z = add(d, '<div></div>'), t = add(d, '<div></div>');
    const teken = () => { const w = Object.fromEntries(WANDEL9.P(s, a).map(([q, p]) => [q, p])); toonBoom(z, veld9({ klik: 1, tekst: q => q in w ? komma(w[q]) : '', klas: q => q === s ? 'hier' : q in w ? 'kan' : '', pijl: q => q === s ? PIJL9[a] : '' })); t.innerHTML = `<p style="margin-top:10px">${s in w ? `De kans om op ${vak9(s)} te blijven, is ${komma(w[s])}. ${w[s] > .85 ? 'De robot botst bijna altijd.' : 'Dat gebeurt als hij botst.'}` : `De robot verlaat ${vak9(s)} zeker.`}</p>`; };
    keuze(k, 'Actie', KR9.map(x => [x, `${PIJL9[x]} ${NAAM9[x]}`]), a, v => { a = v; teken(); }); opKnoop(z, q => { s = q; teken(); });
    const P = ['op', 'op', 're', 're', 're', 're', 'ne', 'ne'], kans = plan9(P)[DEUR9];
    tekst(root, `<h2>Een vast plan volstaat niet</h2>
      <p>In een deterministic wereld kan je vooraf een plan maken, zoals in les 2: ${P.map(x => PIJL9[x]).join(' ')} brengt je zeker aan de deur. Hier werkt dat zelden. Voer je dat plan blindelings uit, dan sta je na 8 stappen maar met kans <b>${komma(kans, 2)}</b> aan de deur. Eén keer uitglijden en de rest van het plan klopt niet meer.</p>
      <p>De robot moet dus kunnen reageren op waar hij echt terechtkwam.</p>`);
    check(root, 'De robot staat op (4, 1) en kiest Omhoog. Wat is de kans dat hij in de vijver belandt?', [['0', 'Hij kan naar links glijden, en daar ligt de vijver op (3, 1).'], ['0,1', 'Links van Omhoog ligt (3, 1), de vijver. Rechts ligt de deur, ook met kans 0,1.'], ['0,8', 'Dat is de kans om op (4, 2) te komen.']], 1);
  },
});

deel(9, 3, 'mdp', 'Markov decision process', {
  lead: 'Een <b>Markov decision process</b> (MDP) beschrijft zo’n probleem met vier onderdelen: toestanden, acties, kansen en rewards.',
  bron: 'Russell &amp; Norvig §17.1 · Slides 09 · Formularium 16',
  bouw(root) {
    tekst(root, `<h2>Een kleiner voorbeeld</h2>
      <p>De robot heeft veel vakjes. Om mee te kunnen rekenen, nemen we er een klein probleem bij. Een student is <b>Fris</b> of <b>Moe</b>, en kiest elk uur tussen <b>Werken</b> en <b>Rusten</b>.</p>`);
    add(root, `<section class="vak">${stud9()}<p class="zacht" style="margin-top:8px">Cirkels zijn toestanden, blokjes zijn acties. Bij elke pijl staat de kans, met de reward tussen haakjes.</p></section>`);
    tekst(root, `<ul><li>Wie fris is en werkt, krijgt veel gedaan: reward 4. Met kans 0,5 is die daarna moe.</li><li>Wie fris is en rust, blijft fris. De reward is 1.</li><li>Wie moe is en werkt, krijgt weinig gedaan: reward 1. Die blijft moe.</li><li>Wie moe is en rust, krijgt niets, maar is daarna fris.</li></ul>
      ${kader('MDP', '<ul><li>een verzameling <b>toestanden</b> S;</li><li>een verzameling <b>acties</b> A;</li><li>een <b>transition model</b> P(s′ | s, a): de kans dat je in s′ komt als je in s de actie a doet;</li><li>een <b>reward function</b> R(s, a, s′): de reward voor die overgang.</li></ul><p>s′ lees je als “s accent”. Het is de volgende toestand. Het formularium schrijft T(s, a, s′) voor het transition model.</p>')}
      <p>Soms zijn niet alle acties overal mogelijk. A(s) is dan de verzameling acties in s. Vaak hoort er ook een discount factor γ bij: zie <a href="#les9-discount">deel 6</a>.</p>
      <h2>Als tabel</h2><p>Elke rij is één pijl uit het diagram. Per paar (s, a) is de som van de kansen 1.</p>`);
    const R = STU.S.flatMap(s => STU.A().flatMap(a => STU.P(s, a).map(([t, p, r]) => [s, a, t, p, r]))), F = i => stud9({ nu: i < 0 ? [] : [R[i][0] + R[i][1]] });
    const d = demo(root, 'Van diagram naar tabel', '<p>Klik op een rij om de actie in het diagram te zien.</p><div data-f></div><div data-t></div>'); let nu = 0;
    const teken = () => { $('[data-f]', d).innerHTML = F(nu); $('[data-t]', d).innerHTML = tabel(['s', 'a', 's′', 'P(s′ | s, a)', 'R(s, a, s′)'], R.map(r => [r[0], r[1], r[2], komma(r[3]), komma(r[4])]), { cls: 'smal', rij: i => i === nu ? 'hier' : '', stap: i => i }); };
    teken(); const kies = e => { const r = e.target.closest('[data-stap]'); if (!r || e.type === 'keydown' && !['Enter', ' '].includes(e.key)) return; e.preventDefault(); e.stopPropagation(); nu = +r.dataset.stap; teken(); $(`[data-stap="${nu}"]`, d)?.focus(); };
    d.addEventListener('click', kies); d.addEventListener('keydown', kies);
    tekst(root, `<h2>Waarom “Markov”?</h2>
      <p>De kans op de volgende toestand hangt enkel af van de <b>huidige</b> toestand en de actie, niet van hoe je daar kwam. Dat is de Markov assumption uit les 7. Een moeie student die rust, is daarna fris, of die nu één uur of tien uur gewerkt heeft.</p>
      <p>We nemen ook aan dat de agent altijd weet in welke toestand hij is. De omgeving is dus <b>fully observable</b>. Onzeker is enkel waar een actie hem brengt.</p>`);
    quiz(root, 'Lees het model', [
      { v: 'Wat is P(Moe | Fris, Rusten)?', juist: 0, uitleg: 'Wie fris is en rust, blijft zeker fris.', opties: [['0'], ['0,5'], ['1']] },
      { v: 'De robot staat op (4, 1) en kiest Rechts. Wat is R((4, 1), Rechts, (5, 1))?', juist: 2, uitleg: 'De overgang naar de deur geeft +1. De kost van 0,04 geldt voor stappen naar gewone vakjes.', opties: [['−0,04'], ['0,8', 'Dat is de kans op die overgang.'], ['1']] },
    ]);
  },
});

deel(9, 4, 'policy', 'Een policy', {
  lead: 'Een vast plan volstaat niet. Een <b>policy</b> zegt daarom voor <b>elke</b> toestand welke actie je moet doen.',
  bron: 'Russell &amp; Norvig §17.1 · Slides 09 · Formularium 16',
  bouw(root) {
    tekst(root, `<h2>Voor elk vakje een pijl</h2><p>Dit is een policy voor de robot. Waar hij ook terechtkomt, hij weet wat hij moet doen.</p>`);
    add(root, `<section class="vak">${veld9({ pijl: s => PIJL9[PR9[s]] || '', bij: START9 })}</section>`);
    tekst(root, `${kader('Policy', '<p>Een policy π (pi) is een functie die bij elke toestand s een actie π(s) geeft.</p><p>De <b>optimal policy</b> π* is de policy met de hoogste expected utility.</p>')}
      <p>Hierboven staat de optimal policy. Kijk naar (2, 1): daar gaat de robot naar links, weg van de vijver. Dat is de lange weg, maar bij Links kan hij niet in de vijver glijden. In <a href="#les9-valueiteration">deel 11</a> en later zie je hoe je zo’n policy berekent.</p>
      <h2>De robot aan het werk</h2>
      <p>Met een policy is de agent heel eenvoudig. Hij kijkt in welke toestand hij is, zoekt de actie op en voert ze uit. Dat is een <b>simple reflex agent</b>. Al het denkwerk zat in het berekenen van de policy.</p>`);
    let s = START9, n = 0, tot = 0, uit = 'Klik op “Volgende stap”. Het toeval beslist of de robot uitglijdt.';
    const d = demo(root, 'Volg de policy', '<div data-f></div><p data-u style="min-height:3em;margin-top:8px" role="status"></p><div class="rij"><button type="button" class="hoofd" data-n="1">Volgende stap</button><button type="button" data-n="x">Opnieuw</button></div>');
    const teken = () => { const klaar = !OPEN9.includes(s); $('[data-f]', d).innerHTML = veld9({ pijl: q => PIJL9[PR9[q]] || '', klas: q => q === s ? 'hier' : '', bij: s }); $('[data-u]', d).innerHTML = `${uit}${n ? ` ${klaar ? 'Einde na' : 'Tot nu toe'} ${aantal(n, 'stap', 'stappen')}, som van de rewards ${k9(tot)}.` : ''}`; $('[data-n="1"]', d).disabled = klaar; };
    d.addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (!b) return; if (b.dataset.n === 'x') { s = START9; n = tot = 0; uit = 'De robot staat weer op de start.'; } else { const a = PR9[s], w = WANDEL9.P(s, a); let q = Math.random(), i = 0; while (i < w.length - 1 && (q -= w[i][1]) > 0) i++; const [t, , r] = w[i], doel = naar9(s, a); uit = `${NAAM9[a]} gekozen: ${t === doel ? 'gelukt.' : t === s ? 'hij gleed opzij, botste en bleef staan.' : 'hij gleed opzij.'}`; s = t; n++; tot += r; } teken(); }); teken();
    tekst(root, `<h2>Hoeveel policies zijn er?</h2>
      <p>De student heeft 2 toestanden met elk 2 acties. Dat geeft 2 · 2 = 4 policies. De robot heeft ${OPEN9.length} vakjes met elk 4 acties: 4<sup>${OPEN9.length}</sup> = ${groot9(4 ** OPEN9.length)} policies. Ze allemaal vergelijken, is al gauw te veel werk. We hebben dus een slimmere methode nodig.</p>`);
    check(root, 'Wat is het verschil tussen een plan en een policy?', [['Een plan is een reeks acties, een policy geeft voor elke toestand een actie', 'Met een policy kan de agent dus ook verder als een actie anders uitdraait.'], ['Een policy is altijd optimaal', 'Elke keuze van acties is een policy, ook een slechte. Enkel π* is optimaal.'], ['Er is geen verschil']], 0);
  },
});

deel(9, 5, 'reward', 'De reward bepaalt het gedrag', {
  lead: 'Verander je de reward van een gewone stap, dan verandert ook de optimal policy.',
  bron: 'Russell &amp; Norvig §17.1 · Slides 09',
  bouw(root) {
    tekst(root, `<h2>Wat kost een stap?</h2><p>Tot nu toe was de reward van een gewone stap r = −0,04. De deur blijft +1 en de vijver −1. Verschuif r en kijk wat de robot dan het best doet.</p>`);
    const d = demo(root, 'De optimal policy voor elke r', '<div data-t></div>'), t = $('[data-t]', d);
    const zeg = r => r <= -.71 ? 'Een stap is duur. Op (3, 2) en (2, 1) rijdt de robot in de vijver, omdat het dan meteen voorbij is.' : r <= -.21 ? 'Een stap is nog vrij duur. Op (2, 1) kiest de robot voor de vijver: de lange weg naar de deur zou meer kosten dan de −1.' : r <= .001 ? 'Een stap kost weinig. De robot neemt overal de lange weg naar de deur.' : r < .099 ? 'Een stap levert een beetje op, maar de deur is nog altijd meer waard.' : 'Een stap levert zoveel op dat de robot liever blijft rondrijden dan het pakje af te leveren.';
    const toon = ({ r }) => { const m = robot9(r); let U = waarden9(m, G9, 400); const pi = policy9(m, U, G9); t.innerHTML = `${veld9({ pijl: s => PIJL9[pi[s]] || '', klas: s => pi[s] && pi[s] !== PR9[s] ? 'anders' : '' })}<p style="margin-top:10px">${zeg(r)}</p>`; };
    const R = regelaars(d, [['r', 'Reward van een stap, r', -2, .2, .02, -.04]], toon); d.append(t); toon(R.v);
    tekst(root, `<p class="zacht">Gele vakjes hebben een andere actie dan bij r = −0,04. We gebruiken γ = 0,9, zie het volgende deel.</p>
      ${kader('Let op wat je beloont', '<p>De agent doet precies wat de reward hem zegt, en niet wat jij bedoelde. Met r = 0,2 rijdt hij liever rond dan het pakje af te leveren. Een reward function kiezen die echt zegt wat je wil, heet het probleem van <b>value alignment</b>. Je zag het al in les 1.</p>', 'let')}`);
    check(root, 'Een poetsrobot krijgt +1 voor elk stukje vuil dat hij opzuigt. Wat kan er misgaan?', [['Niets, want dat is wat je wil'], ['Hij kan vuil uitstrooien en opnieuw opzuigen', 'Dat geeft de meeste reward. Beloon beter een propere kamer dan het opzuigen zelf.'], ['Hij stopt met zuigen', 'Dan krijgt hij geen reward meer.']], 1);
  },
});

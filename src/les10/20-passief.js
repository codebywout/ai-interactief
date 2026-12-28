/* Les 10 · deel 4 tot 7: direct evaluation, learning rate, TD learning */
deel(10, 4, 'direct', 'Direct evaluation', {
  lead: 'Volg de policy, noteer hoeveel reward er na elk bezoek aan een toestand nog kwam, en neem het gemiddelde.',
  bron: 'Russell &amp; Norvig §22.2.1 · Slides 10',
  bouw(root) {
    tekst(root, `<h2>Tel wat er nog kwam</h2><p>De utility van een toestand is de verwachte som van de rewards vanaf daar. Elke episode geeft je een sample van die som. We gebruiken dezelfde vier ritten, met γ = 1.</p>
      ${kader('Direct evaluation', '<p>Voer π uit. Bereken bij elk bezoek aan s de discounted som van alle rewards die daarna kwamen. De schatting van U<sup>π</sup>(s) is het gemiddelde van die sommen.</p>')}`);
    const S = ['Kot', 'Bib', 'Plein', 'Werf'], D = Object.fromEntries(S.map(s => [s, direct10(EP10, s)]));
    const tab = n => tabel(['Toestand', 'Som per bezoek', 'Gemiddelde'], S.slice(0, n).map(s => [s, EP10.flatMap(e => vanaf10(e, s)).map(v => komma(v)).join('; '), `<b>${komma(D[s])}</b>`]), { cls: 'smal', rij: i => i === n - 1 ? 'hier' : '' });
    const stop = stapblad(root, [
      { t: '<b>Kot.</b> In episode 1 kwam er −2 + 10 = 8. In episode 2 was het −2 − 1 + 2 = −1. Het gemiddelde is 3,5.', fig: eps10(EP10, { wie: q => q === 'Kot' ? 'nu' : '' }), rest: tab(1) },
      { t: '<b>Bib.</b> In episodes 3 en 4 kwam er telkens −2 + 10 = 8.', fig: eps10(EP10, { wie: q => q === 'Bib' ? 'nu' : '' }), rest: tab(2) },
      { t: '<b>Plein.</b> Je begint pas te tellen vanaf het plein. De −2 om er te komen, telt dus niet mee.', fig: eps10(EP10, { wie: q => q === 'Plein' ? 'nu' : '' }), rest: tab(3) },
      { t: '<b>Werf.</b> Je was er één keer, en daarna kwam er nog 2.', soort: 'goed', fig: eps10(EP10, { wie: q => q === 'Werf' ? 'nu' : '' }), rest: tab(4) }], { min: 90 });
    tekst(root, `<h2>Er klopt iets niet</h2>
      <p>Vanaf je kot en vanaf de bib doe je hetzelfde: voor −2 kom je op het plein. De twee moeten dus evenveel waard zijn. Toch schat direct evaluation ${komma(D.Kot)} voor je kot en ${komma(D.Bib)} voor de bib. Je had vanaf je kot toevallig één keer pech op het plein.</p>`);
    add(root, `<section class="vak">${tabel(['', 'Direct evaluation', 'Model-based (deel 2)'], S.map(s => [`<b>U(${s})</b>`, [komma(D[s]), D[s] !== evalueer9(STAD, KORT10, 1)[s] ? 'mis' : ''], komma(evalueer9(STAD, KORT10, 1)[s])]), { cls: 'smal' })}</section>`);
    tekst(root, `${kader('Voordelen en nadelen', '<ul><li>Het is eenvoudig, en je hebt T en R niet nodig.</li><li>Met genoeg episodes komt elk gemiddelde juist uit.</li><li>Je leert elke toestand apart en gebruikt niet hoe ze aan elkaar hangen. Daarom heb je veel episodes nodig.</li><li>Je moet wachten tot het einde van de episode.</li></ul>')}`);
    check(root, 'Een episode is A → B → B → einde, met rewards 1, 0 en 4. Welke samples krijg je voor B (γ = 1)?', [['Enkel 4', 'B is twee keer bezocht, en elk bezoek telt.'], ['4 en 4', 'Na het eerste bezoek komt nog 0 + 4, en na het tweede nog 4.'], ['5 en 4', 'De 1 kreeg je voor je in B was.']], 1);
    return stop;
  },
});

deel(10, 5, 'learningrate', 'Een gemiddelde bijhouden', {
  lead: 'Je wil niet alle samples bewaren. Je kan een gemiddelde ook na elke sample een klein beetje aanpassen.',
  bron: 'Slides 10 · Russell &amp; Norvig §22.2.3',
  bouw(root) {
    tekst(root, `<h2>Van gemiddelde naar aanpassing</h2>
      <p>Het gemiddelde van 4 samples is 10. De vijfde sample is 20. Het nieuwe gemiddelde is (4 · 10 + 20) / 5 = 12. Je kan dat ook anders schrijven: het verschil is 20 − 10 = 10, en je schuift een vijfde daarvan op.</p>
      <p class="formule">nieuw = 10 + 1/5 · (20 − 10) = 12</p>
      <p>Bij de n-de sample schuif je dus een deel 1/n op. Je hebt enkel het vorige gemiddelde nodig, niet de oude samples.</p>
      ${kader('Running average', '<p class="formule">schatting ← schatting + α (sample − schatting)</p><p>Dat is hetzelfde als:</p><p class="formule">schatting ← (1 − α) schatting + α sample</p><p>α (alfa) heet de <b>learning rate</b> en ligt tussen 0 en 1. Ze zegt hoe ver je naar de nieuwe sample opschuift.</p>')}
      <h2>Een vaste α</h2>
      <p>Met α = 1/n krijg je het gewone gemiddelde. Hou je α vast, dan wegen nieuwe samples zwaarder dan oude. Dat heet een <b>exponential moving average</b>.</p>`);
    const u = toeval10(4), X = Array.from({ length: 60 }, (_, i) => (i < 30 ? 4 : 7) + (u() + u() + u() - 1.5) * 2.4), d = demo(root, 'Een bus die trager wordt', '<p>De punten zijn wachttijden. Vanaf dag 31 rijdt de bus minder vaak.</p><ul class="sleutel"><li><i class="nu"></i>Vaste α</li><li><i class="lijn8 rood8"></i>α = 1/n</li></ul>'), v = add(d, '<div></div>');
    const loop = f => { let x = X[0]; return X.map((y, i) => { if (i) x += f(i + 1) * (y - x); return [i + 1, x]; }); };
    const toon = ({ al }) => { v.innerHTML = `${lijnSvg([['twee-', loop(n => 1 / n)], ['', loop(() => al)]], { x: [1, 60], y: [0, 10], xt: [1, 15, 30, 45, 60], yt: [0, 5, 10], xl: 'dag', yl: 'minuten', aria: 'Wachttijden en twee lopende gemiddelden', extra: (A, B) => X.map((y, i) => `<circle class="stip10" cx="${A(i + 1)}" cy="${B(y)}" r="2.5"/>`).join('') })}${tabel(['Sample', 'laatste', '1 eerder', '2 eerder', '10 eerder'], [['Gewicht', ...[0, 1, 2, 10].map(k => `<b>${komma(al * (1 - al) ** k, 3)}</b>`)]], { cls: 'smal' })}`; };
    toon(regelaars(d, [['al', 'α', .05, 1, .05, .2]], toon).v);
    tekst(root, `<p>Een sample van k stappen geleden heeft nog gewicht α (1 − α)<sup>k</sup>. Dat wordt snel klein.</p>
      <ul><li>Een <b>grote α</b> past zich snel aan, maar de schatting blijft schommelen met elke sample.</li><li>Een <b>kleine α</b> geeft een rustige lijn, maar ze reageert traag.</li></ul>
      <p>Vergeten is hier een voordeel. In het volgende deel rekenen de samples zelf met schattingen, en de oudste daarvan waren slecht.</p>
      ${kader('Een dalende α', '<p>Laat je α kleiner worden naarmate je meer samples hebt, dan stopt het schommelen en <b>convergeert</b> de schatting. Ze mag niet te snel dalen, want dan stop je met leren voor je er bent. α = 1/n voldoet.</p>')}`);
    check(root, 'De schatting is 6, de sample is 2 en α = 0,25. Wat is de nieuwe schatting?', [['3', 'Dan schuif je 0,75 van de afstand op.'], ['5', '6 + 0,25 · (2 − 6) = 5.'], ['4', 'Dat is het gewone gemiddelde van de twee, met α = 0,5.']], 1);
  },
});

/* TD over de vier episodes */
const TD10 = (() => { const U = { Kot: 0, Bib: 0, Plein: 0, Werf: 0, Aula: 0 }, L = [{ U: { ...U } }]; EP10.forEach((e, i) => e.forEach(([s, , z, r], j) => { const oud = U[s], uz = U[z], doel = r + uz; U[s] = oud + .5 * (doel - oud); L.push({ i, j, s, z, r, oud, uz, doel, U: { ...U } }); })); return L; })();
deel(10, 6, 'td', 'Temporal difference learning', {
  lead: '<b>Temporal difference learning</b> (TD) past na elke stap de utility aan, met de schatting van de volgende toestand.',
  bron: 'Russell &amp; Norvig §22.2.3 · Slides 10 · Formularium 17',
  bouw(root) {
    tekst(root, `<h2>De Bellman equation zonder kansen</h2>
      <p>Voor een vaste policy zegt de Bellman equation:</p>
      <p class="formule">U<sup>π</sup>(s) = Σ<sub>s′</sub> T(s, π(s), s′) [R(s, π(s), s′) + γ U<sup>π</sup>(s′)]</p>
      <p>Ze verbindt de toestanden met elkaar, en dat miste direct evaluation. Maar je kent T en R niet. De formule is een gemiddelde, en gemiddelden kan je schatten met samples. Doe je π(s) en kom je met reward r in s′, dan heb je één sample:</p>
      <p class="formule">sample = r + γ U<sup>π</sup>(s′)</p>
      <p>Je kan niet teruggaan om vanuit s nog tien samples te nemen, want je staat nu in s′. Daarom gebruik je het running average uit het vorige deel, en pas je de schatting meteen aan.</p>
      ${kader('TD learning', '<p>Na elke overgang van s naar s′ met reward r:</p><p class="formule">U<sup>π</sup>(s) ← U<sup>π</sup>(s) + α [ r + γ U<sup>π</sup>(s′) − U<sup>π</sup>(s) ]</p><p>Het stuk tussen de haakjes is het verschil tussen de sample en je oude schatting. Dat is de <b>TD error</b>. Enkel de toestand die je <b>verlaat</b>, verandert.</p>')}
      <h2>De vier ritten</h2><p>α = 0,5 en γ = 1. Elke schatting begint op 0. In de aula is de utility altijd 0, want daar stopt de episode.</p>`);
    const f = U => Object.fromEntries(Object.entries(U).map(([k, v]) => [k, komma(v)])), uitleg = { 1: 'Het plein staat nog op 0. Je kot krijgt dus enkel de kost van de stap mee.', 2: 'De aula geeft 10. Het plein schuift de helft op.', 3: 'Je kot profiteert nu van wat je in episode 1 over het plein leerde.', 4: 'Deze keer kwam je in de werf, en die staat nog op 0. Het plein daalt.', 5: 'Vanuit de werf kwam je toch aan de aula.', 6: 'De bib gebruikt meteen de schatting van het plein, ook al kwam die uit ritten vanaf je kot.', 7: 'Opnieuw een goede afloop.', 8: 'De bib stijgt mee met het plein.', 9: 'Na vier ritten staat het plein al dicht bij 7,75.' };
    const st = TD10.map((x, n) => n ? { soort: n === TD10.length - 1 ? 'goed' : '', t: `<b>${x.s} → ${x.z}</b>, met reward ${komma(x.r)}. ${uitleg[n]}`, fig: stad10({ U: f(x.U), nu: [`${x.s}>${x.z}`], punt: { [x.s]: 'nu' } }) + eps10(EP10, { nu: [x.i, x.j] }), rest: som10([`sample = ${komma(x.r)} + ${HK10(x.uz)} = ${komma(x.doel)}`, `U(${x.s}) = ${komma(x.oud)} + 0,5 · (${komma(x.doel)} − ${HK10(x.oud)}) = <b>${komma(x.U[x.s])}</b>`]) } : { t: 'Alle schattingen staan op 0.', fig: stad10({ U: f(x.U) }) + eps10(EP10), rest: '' });
    const stop = stapblad(root, st, { min: 90 });
    tekst(root, `<h2>Waarom werkt dat zonder kansen?</h2>
      <p>De formule kijkt telkens naar maar één s′, en niet naar alle mogelijke. Maar een waarschijnlijke s′ komt vaker voor en trekt dus vaker aan de schatting. Over veel stappen krijg je vanzelf het juiste gewogen gemiddelde.</p>
      ${kader('Let op', '<p>TD gebruikt U(s′), en dat is zelf een schatting. In het begin geef je dus ook fouten door. Laat je α dalen, dan komt het uiteindelijk goed.</p>', 'let')}`);
    quiz(root, 'Reken zelf', [
      { v: 'U(s) = 4, U(s′) = 6, r = −1, γ = 0,5 en α = 0,1. Wat is de nieuwe U(s)?', juist: 1, uitleg: 'De sample is −1 + 0,5 · 6 = 2. Dus 4 + 0,1 · (2 − 4) = 3,8.', opties: [['4,1', 'Je vergat γ.'], ['3,8'], ['2', 'Dat is de sample zelf, dus met α = 1.']] },
      { v: 'Je gaat van s naar s′. Welke schatting verandert?', juist: 0, uitleg: 'Je leerde iets over wat er na s komt. Over s′ weet je nog niets nieuws.', opties: [['U(s)'], ['U(s′)'], ['Allebei']] },
    ]);
    add(root, '<section class="vak"><h2>Oefen verder</h2><p>In oefenzitting 9: <a href="#oz9-direct">direct evaluation</a> en <a href="#oz9-td">TD learning</a>.</p></section>');
    return stop;
  },
});

const laat10 = f => { let v; return () => v ??= f(); };
const VERG10 = laat10(() => { const K = [1, 2, 5, 10, 20, 50, 100, 200], n = 12, L = Array.from({ length: n }, (_, i) => vast10(K, i + 1)); return K.map(k => ({ k, M: som9(L.map(r => rms10(r[k].M))) / n, U: som9(L.map(r => rms10(r[k].U))) / n, een: L[0][k].U })); });
deel(10, 7, 'vergelijken', 'TD op de robot', {
  lead: 'De robot van les 9 leert nu zelf wat elk vakje waard is. Zo zie je wat TD goed doet, en wat er nog ontbreekt.',
  bron: 'Russell &amp; Norvig §22.2.3 · Slides 10',
  bouw(root) {
    const V = VERG10();
    tekst(root, `<h2>De robot volgt een vaste policy</h2><p>De pijlen zijn de optimal policy uit les 9. De robot kent de kansen en de rewards niet. Hij start telkens op (1, 1) en leert met TD, met γ = 0,9 en een dalende α. In de vakjes staat zijn schatting van U<sup>π</sup>.</p>`);
    const d = demo(root, 'Meer en meer episodes'), u = add(d, '<div></div>');
    const toon = ({ ep }) => { const v = V[ep]; u.innerHTML = `<p>Na <b>${aantal(v.k, 'episode', 'episodes')}</b></p>${veld9({ pijl: s => PIJL9[PR9[s]] || '', tekst: s => OPEN9.includes(s) ? k9(v.een[s]) : '', bij: START9 })}${tabel(null, [['Schatting op de start', `<b>${k9(v.een[START9], 3)}</b>`], ['Juiste waarde', `<b>${k9(UR9[START9], 3)}</b>`]], { cls: 'smal gelijk10' })}`; };
    const R = regelaars(d, [['ep', 'Meer episodes', 0, V.length - 1, 1, 0]], toon, 0); R.el?.classList?.add('stil10'); toon(R.v);
    tekst(root, `<p>De waarde van de deur komt per episode meestal maar één vakje verder terug, want elke stap past enkel het vakje aan dat je verlaat. Vakjes die de policy zelden bezoekt, zoals (4, 1), blijven lang slecht geschat.</p>
      <h2>TD of model-based?</h2><p>De grafiek toont de gemiddelde fout over alle vakjes, voor 12 herhalingen van het experiment.</p>`);
    add(root, `<section class="vak"><ul class="sleutel"><li><i class="nu"></i>TD</li><li><i class="lijn8 rood8"></i>Model-based</li></ul>${lijnSvg([['twee-', V.map((x, i) => [i, x.M])], ['', V.map((x, i) => [i, x.U])]], { x: [0, V.length - 1], y: [0, .6], xt: [], yt: [0, .2, .4, .6], yl: 'fout', xl: '', aria: 'Fout per aantal episodes voor TD en model-based', extra: (X, Y) => V.map((x, i) => `<text class="as" x="${X(i)}" y="${Y(0) + 16}">${x.k}</text>`).join('') })}<p class="zacht midden9">Aantal episodes. De afstand op de as is niet op schaal.</p></section>`);
    tekst(root, `<p>Model-based haalt meer uit dezelfde episodes, want het verwerkt elke nieuwe sample in alle toestanden tegelijk. TD doet per stap maar één kleine berekening en hoeft geen model op te slaan.</p>`);
    add(root, `<section class="vak">${tabel(['', 'Direct evaluation', 'TD learning', 'Model-based'], [['<b>Heeft een model nodig</b>', 'nee', 'nee', 'leert het zelf'], ['<b>Gebruikt verband tussen toestanden</b>', 'nee', 'ja', 'ja'], ['<b>Past aan</b>', 'na de episode', 'na elke stap', 'na elke stap'], ['<b>Rekenwerk per stap</b>', 'weinig', 'weinig', 'veel']])}</section>`);
    tekst(root, `<h2>Wat ontbreekt er?</h2><p>Je kent nu U<sup>π</sup>, maar je wil een <b>betere</b> policy. Daarvoor heb je nodig:</p>
      <p class="formule">π(s) = argmax<sub>a</sub> Σ<sub>s′</sub> T(s, a, s′) [R(s, a, s′) + γ U(s′)]</p>
      <p>Daar staan T en R opnieuw in, en die ken je niet. Weten dat het plein 7,75 waard is, zegt niet welke actie je daarheen brengt. De oplossing: leer geen U, maar <b>Q</b>. Dan volstaat π(s) = argmax<sub>a</sub> Q(s, a).</p>`);
    check(root, 'Waarom kan je met enkel U(s) geen actie kiezen?', [['U is maar een schatting', 'Q is ook een schatting.'], ['Je weet niet welke actie naar welke toestand leidt', 'Daarvoor heb je het transition model nodig. Bij Q zit dat al in het getal verwerkt.'], ['U geldt enkel voor terminal states']], 1);
  },
});

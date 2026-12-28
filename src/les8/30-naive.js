/* Les 8 · deel 8 en 9: naive Bayes */
const SN = { punten: { S: [165, 30], G: [45, 120], K: [165, 120], E: [285, 120] }, pijlen: ['S>G', 'S>K', 'S>E'], volg: ['S', 'G', 'K', 'E'], namen: { S: 'Spam', G: 'Gratis', K: 'Klik hier', E: 'Examen' } };
const SM = rijen8('SGKE', '1110 1110 1100 1010 0001 0011 0001 0000 0010 0101'), SW = ['G', 'K', 'E'];
const telS = (x, s) => { const r = SM.filter(m => m.S === s); return [som8(r.map(m => m[x])), r.length]; };
/* Kans op het attribuut met waarde v in klasse s, met m virtuele voorbeelden */
const pS = (x, v, s, m = 0) => { const [e, n] = telS(x, s), p = (e + m * .5) / (n + m); return v ? p : 1 - p; };
const klasse8 = (w, m = 0) => { const q = [1, 0].map(s => SM.filter(r => r.S === s).length / SM.length * SW.reduce((p, x) => p * pS(x, w[x], s, m), 1)); return { q, p: q[0] / (q[0] + q[1]) }; };
const mailKies = w => `<div class="rij">${SW.map(x => `<button type="button" data-w="${x}" aria-pressed="${!!w[x]}" class="${w[x] ? 'gekozen' : ''}">${SN.namen[x]}: ${w[x] ? 'ja' : 'nee'}</button>`).join('')}</div>`;

deel(8, 8, 'naivebayes', 'Naive Bayes', {
  lead: '<b>Naive Bayes</b> voorspelt een klasse uit kenmerken. Je leert het model door één keer door de data te gaan en te tellen.',
  bron: 'Russell &amp; Norvig §20.2.2 · Slides 08 · Formularium 13',
  bouw(root) {
    tekst(root, `<h2>Spam herkennen</h2>
      <p>Je wil weten of een mail spam is. Dat is de <b>klasse</b> C. Je kijkt naar enkele kenmerken van de mail: staat het woord “gratis” erin, staat er “klik hier”, gaat het over een examen? Dat zijn de <b>attributen</b> X₁, …, X<sub>n</sub>.</p>`);
    add(root, `<section class="vak">${netSvg(SN, { punt: x => x === 'S' ? 'nu' : 'weet' })}</section>`);
    tekst(root, `${kader('Naive Bayes', '<p>De klasse is de enige ouder van elk attribuut:</p><p class="formule">P(X₁,…,X<sub>n</sub>, C) = P(C) ∏<sub>i</sub> P(X<sub>i</sub> | C)</p><p>De aanname is dat de attributen conditionally independent zijn, gegeven de klasse.</p>')}
      <p>Het model heet naïef omdat die aanname zelden helemaal klopt: “gratis” en “klik hier” staan vaak samen in dezelfde spammail. Toch werkt het vaak goed. Met n boolean attributen en twee klassen heb je maar 2n + 1 parameters.</p>
      <h2>Leren en voorspellen</h2><p>Je hebt tien mails, waarvan vier spam. Er komt een nieuwe mail binnen met “gratis” en “klik hier”, en zonder “examen”.</p>`);
    const w = { G: 1, K: 1, E: 0 }, r = klasse8(w), br = (x, s) => { const [e, n] = telS(x, s); return `${e} / ${n}`; }, f = kl => `<div class="em8">${data8(SN, SM, kl)}</div>`;
    const rij = () => [1, 0].map(s => [`<b>${s ? 'spam' : 'geen spam'}</b>`, `${SM.filter(m => m.S === s).length} / 10`, ...SW.map(x => br(x, s))]);
    const pt = tabel(['Klasse', 'P(C)', ...SW.map(x => `P(${x} | C)`)], rij(), { cls: 'smal' }), al = s => `${SM.filter(m => m.S === s).length}/10 · ${SW.map(x => { const [e, n] = telS(x, s); return `${w[x] ? e : n - e}/${n}`; }).join(' · ')}`;
    const stop = stapblad(root, [
      { t: 'De data: tien mails. S is spam, G is gratis, K is klik hier, E is examen.', fig: f(() => '') },
      { t: 'Tel eerst de klasse. Vier van de tien mails zijn spam: P(spam) = 4/10.', fig: f((m, x) => x === 'S' ? (m.S ? 'ok' : 'mis') : 'dof'), rest: tabel(['Klasse', 'P(C)'], [['<b>spam</b>', '4 / 10'], ['<b>geen spam</b>', '6 / 10']], { cls: 'smal' }) },
      { t: `Tel daarna elk attribuut binnen elke klasse. In ${telS('G', 1)[0]} van de 4 spammails staat “gratis”, en in ${telS('G', 0)[0]} van de 6 andere.`, fig: f((m, x) => x === 'S' ? 'nu' : x !== 'G' ? 'dof' : m.G ? 'ok' : 'mis'), rest: pt },
      { t: 'Vermenigvuldig nu per klasse de kansen voor de nieuwe mail. “Examen” staat er niet in, dus daar neem je 1 − P(E | C).', fig: f(() => ''), rest: tabel(['Klasse', 'Product'], [1, 0].map(s => [`<b>${s ? 'spam' : 'geen spam'}</b>`, `${al(s)} = <b>${komma(r.q[1 - s], 4)}</b>`]), { cls: 'smal' }) },
      { t: `Normaliseer. De mail is met kans <b>${pr8(r.p, 1)}</b> spam, dus je kiest voor spam.`, soort: 'goed', fig: f(() => ''), rest: kansbalken([['spam', r.p, pr8(r.p, 1)], ['geen spam', 1 - r.p, pr8(1 - r.p, 1)]]) },
    ], { min: 110 });
    tekst(root, `${kader('Een nieuw voorbeeld x indelen', '<p class="formule">P(c | x) = P(c) ∏<sub>i</sub> P(x<sub>i</sub> | c) / Σ<sub>c’</sub> P(c’) ∏<sub>i</sub> P(x<sub>i</sub> | c’)</p><p>De noemer is de som van de tellers van alle klassen. Kies de klasse met de grootste kans.</p>')}<h2>Probeer andere mails</h2>`);
    const el = demo(root, 'Een nieuwe mail', '<div data-u></div>'), nu = { G: 0, K: 1, E: 0 };
    const teken = () => { const { q, p } = klasse8(nu); $('[data-u]', el).innerHTML = `${mailKies(nu)}<div style="margin-top:12px">${tabel(['Klasse', 'P(C) · P(G) · P(K) · P(E)', 'Product'], [1, 0].map(s => [`<b>${s ? 'spam' : 'geen spam'}</b>`, [SM.filter(m => m.S === s).length / 10, ...SW.map(x => pS(x, nu[x], s))].map(v => komma(v, 2)).join(' · '), komma(q[1 - s], 4)]), { cls: 'smal' })}</div><div style="margin-top:12px">${kansbalken([['spam', p, pr8(p, 1)], ['geen spam', 1 - p, pr8(1 - p, 1)]])}</div>`; };
    el.addEventListener('click', e => { const b = e.target.closest('[data-w]'); if (!b) return; const x = b.dataset.w; nu[x] = 1 - nu[x]; teken(); $(`[data-w="${x}"]`, el).focus({ preventScroll: true }); }); teken();
    tekst(root, `<p>Zet “Examen” op ja: de kans op spam wordt meteen 0, wat er verder ook in de mail staat. Waarom dat een probleem is, lees je in het volgende deel.</p>`);
    check(root, 'Hoeveel parameters heeft een naive Bayes-model met twee klassen en 20 boolean attributen?', [['21', 'Elk attribuut heeft een kans nodig voor elke klasse.'], ['41', 'Eén voor de klasse, en 2 voor elk attribuut.'], ['2²¹ − 1', 'Zoveel heeft de volledige joint distribution.']], 1);
    return stop;
  },
});

deel(8, 9, 'nullen', 'Weinig data en generative models', {
  lead: 'Als een combinatie toevallig niet in je data zit, geeft tellen kans 0. Met enkele <b>virtuele voorbeelden</b> vermijd je dat.',
  bron: 'Russell &amp; Norvig §20.2.2–20.2.3 · Slides 08',
  bouw(root) {
    tekst(root, `<h2>Eén nul wist alles uit</h2>
      <p>In geen enkele van de vier spammails stond “examen”. Tellen geeft P(examen | spam) = 0. Bij een mail met “examen” is het hele product voor spam dan 0, ook als al de rest op spam wijst. Vier mails zijn te weinig om te besluiten dat zoiets nooit gebeurt.</p>
      ${kader('m virtuele voorbeelden', '<p class="formule">P(x | c) = (n<sub>c</sub> + m p) / (n + m)</p><ul><li>n is het aantal voorbeelden van klasse c;</li><li>n<sub>c</sub> is het aantal daarvan met x;</li><li>p is de kans die je vooraf verwacht;</li><li>m is het gewicht van die verwachting, uitgedrukt in voorbeelden.</li></ul><p>Je doet alsof je al m extra voorbeelden zag, waarvan een deel p het attribuut had.</p>')}
      <p>De nieuwe mail bevat “gratis”, “klik hier” en “examen”. We nemen p = 0,5. Verander m en kijk wat er gebeurt.</p>`);
    const w = { G: 1, K: 1, E: 1 }, d = demo(root, 'Hoe zwaar weegt de verwachting?'), u = add(d, '<div></div>');
    const toon = ({ m }) => { const { p } = klasse8(w, m), g = (x, s) => { const [e, n] = telS(x, s); return `${komma(e + m / 2, 1)} / ${n + m} = <b>${komma(pS(x, 1, s, m), 2)}</b>`; }; u.innerHTML = `${tabel(['', 'spam', 'geen spam'], SW.map(x => [`P(${SN.namen[x].toLowerCase()} | C)`, g(x, 1), g(x, 0)]), { cls: 'smal' })}<div style="margin-top:12px">${kansbalken([['spam', p, pr8(p, 1)], ['geen spam', 1 - p, pr8(1 - p, 1)]])}</div>`; };
    toon(regelaars(d, [['m', 'm', 0, 10, 1, 0]], toon, 0).v);
    tekst(root, `<p>Met m = 0 is dit gewoon maximum likelihood. Heb je veel echte data, dan is n veel groter dan m en maken de virtuele voorbeelden bijna geen verschil meer.</p>
      <h2>Attributen met meer waarden</h2>
      <p>Een attribuut kan meer dan twee waarden hebben, bijvoorbeeld de taal van de mail: Nederlands, Engels of Frans. Maak daar geen drie aparte ja-neevragen van. Is de mail Nederlands, dan is hij zeker niet Engels of Frans. Die drie attributen zijn dus niet conditionally independent, en dat is net wat naive Bayes aanneemt. Gebruik één attribuut met drie waarden.</p>
      <h2>Generative en discriminative</h2>`);
    add(root, `<section class="vak">${tabel(['', 'Wat leer je?', 'Wat kan je ermee?', 'Voorbeeld'], [['<b>Generative model</b>', 'P(klasse, attributen)', 'elke kans berekenen, in elke richting', 'naive Bayes'], ['<b>Discriminative model</b>', 'P(klasse | attributen)', 'enkel de klasse voorspellen', 'decision tree']])}</section>`);
    tekst(root, `<p>Naive Bayes leert de volledige joint distribution. Je kan er dus ook mee vragen hoe groot de kans op “klik hier” is in een mail met “gratis”, of zelf voorbeelden mee maken.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Een woord staat in 0 van 8 spammails. Wat is de schatting met m = 2 en p = 0,5?', juist: 1, uitleg: '(0 + 2 · 0,5) / (8 + 2) = 1/10.', opties: [['0'], ['1/10'], ['1/8', 'De virtuele voorbeelden tellen ook mee in de noemer.']] },
      { v: 'Je wil met één model de klasse voorspellen én een ontbrekend attribuut invullen. Wat kies je?', juist: 0, uitleg: 'Daarvoor heb je de joint distribution nodig.', opties: [['Een generative model'], ['Een discriminative model']] },
    ]);
  },
});

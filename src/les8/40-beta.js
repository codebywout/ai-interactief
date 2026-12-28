/* Les 8 · deel 10 en 11: Bayesian parameter learning */
const bet = (a, b) => `Beta(${a}, ${b})`;
deel(8, 10, 'beta', 'De Beta distribution', {
  lead: 'Je kan ook onzeker zijn over een parameter zelf. Dan leer je geen getal, maar een verdeling over alle mogelijke waarden.',
  bron: 'Russell &amp; Norvig §20.2.5 · Slides 08',
  bouw(root) {
    tekst(root, `<h2>Eén dag is geen bewijs</h2>
      <p>Je neemt voor het eerst een nieuwe bus, en ze is op tijd. Maximum likelihood zegt: 1 van de 1, dus deze bus is altijd op tijd. Dat geloof je niet. Je verwachtte vooraf al iets over bussen, en één dag verandert dat maar een beetje.</p>
      <p>Bayesian learning lost dat op met een prior. De parameter θ (theta), de kans dat de bus op tijd is, behandel je als een random variable. Voor je data ziet, geef je aan welke waarden je geloofwaardig vindt. Daarna bereken je de posterior.</p>
      ${kader('Beta distribution', `<p class="formule">${bet('a', 'b')}: P(θ) = α θ<sup>a−1</sup> (1 − θ)<sup>b−1</sup></p><p>a en b kies je zelf. Je leest ze als <b>virtual counts</b>: alsof je al a keer “op tijd” en b keer “te laat” zag. Het gemiddelde is a / (a + b).</p>`)}`);
    const d = demo(root, 'Kies een prior en verzamel data', '<p>Stippellijn: prior. Volle lijn: posterior.</p>'), k = add(d, '<div></div>'), u = add(d, '<div></div>'); let h = 1, t = 0;
    add(d, '<div class="rij" style="margin-top:12px"><button type="button" data-n="1">+ op tijd</button><button type="button" data-n="0">+ te laat</button><button type="button" data-n="x">Opnieuw</button></div>');
    const toon = ({ a, b }) => { u.innerHTML = `${lijnSvg([['stip', beta8(a, b)], ['', beta8(a + h, b + t)]], { x: [0, 1], y: [0, 1.08], xt: [0, .25, .5, .75, 1], xl: 'θ, de kans dat de bus op tijd is', aria: 'Prior en posterior' })}${tabel(['', 'Verdeling', 'Gemiddelde'], [['<b>Prior</b>', bet(a, b), komma(a / (a + b), 2)], ['<b>Data</b>', `${h} op tijd, ${t} te laat`, h + t ? `${komma(h / (h + t), 2)} (ML)` : '–'], ['<b>Posterior</b>', bet(a + h, b + t), `<b>${komma((a + h) / (a + b + h + t), 2)}</b>`]], { cls: 'smal gelijk8' })}`; };
    const r = regelaars(k, [['a', 'a', 1, 20, 1, 4], ['b', 'b', 1, 20, 1, 2]], toon, 0); toon(r.v);
    d.addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (!b) return; if (b.dataset.n === 'x') h = t = 0; else if (h + t < 200) b.dataset.n === '1' ? h++ : t++; toon(r.v); });
    tekst(root, `<p class="zacht">Elke lijn is geschaald, zodat haar top even hoog is.</p>
      <ul><li><b>Beta(1, 1)</b> is vlak: elke θ is even geloofwaardig. Dat is de uniforme prior.</li><li>Is a groter dan b, dan verwacht je een θ boven 0,5.</li><li>Hoe groter a + b, hoe smaller de piek. Je bent dan zekerder, en er is meer data nodig om je van gedacht te doen veranderen.</li></ul>
      <h2>Waarom je gewoon optelt</h2><p>Je begint met ${bet('a', 'b')} en ziet één dag op tijd. De kans daarop is θ. Pas Bayes’ rule toe:</p>`);
    add(root, `<section class="vak">${afl8([['P(θ | op tijd)', 'posterior'], ['α P(op tijd | θ) P(θ)', 'Bayes’ rule'], ['α θ · θ<sup>a−1</sup> (1 − θ)<sup>b−1</sup>', 'likelihood en prior invullen'], ['α θ<sup>a</sup> (1 − θ)<sup>b−1</sup>', 'exponenten optellen'], ['Beta(a + 1, b)', 'dat is weer de vorm van een Beta']])}<p class="zacht" style="margin-top:10px">α is op elke regel de constante die normaliseert, en kan dus veranderen.</p></section>`);
    tekst(root, `${kader('Van prior naar posterior', '<p>Zie je s keer waar en f keer onwaar, dan wordt Beta(a, b):</p><p class="formule">Beta(a + s, b + f)</p><p>De posterior is opnieuw een Beta. Daarom heet de Beta een <b>conjugate prior</b>.</p>')}
      <h2>Terug naar één getal</h2>
      <p>Wil je een getal in je tabel zetten, neem dan het gemiddelde van de posterior:</p>
      <p class="formule">${L8('θ = (a + s) / (a + b + s + f)')}</p>
      <p>Dit is dezelfde formule als bij de virtuele voorbeelden van deel 9, met a = m p en b = m (1 − p). De top van de posterior is de MAP-schatting. Die ligt meestal net ergens anders, zoals je ziet in <a href="#oz7-beta">oefenzitting 7</a>.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Je prior is Beta(3, 1). Je ziet 2 keer op tijd en 4 keer te laat. Wat is de posterior?', juist: 0, uitleg: 'Tel op: a = 3 + 2 en b = 1 + 4. Het gemiddelde is 0,5.', opties: [['Beta(5, 5)'], ['Beta(6, 4)', 'De successen horen bij a, de mislukkingen bij b.'], ['Beta(2, 4)', 'Dan vergeet je de prior.']] },
      { v: 'Welke prior past bij “ik ben vrij zeker dat θ rond 0,75 ligt”?', juist: 2, uitleg: 'Het gemiddelde is 30/40, en door de grote waarden is de piek smal.', opties: [['Beta(1, 1)', 'Die is vlak.'], ['Beta(3, 1)', 'Het gemiddelde klopt, maar de verdeling is nog heel breed.'], ['Beta(30, 10)']] },
    ]);
  },
});

deel(8, 11, 'priors', 'Een heel netwerk met priors', {
  lead: 'Geef elke parameter van het netwerk een eigen Beta. Je past ze daarna één voor één aan met de data.',
  bron: 'Russell &amp; Norvig §20.2.5 · Slides 08',
  bouw(root) {
    const N = { punten: { T: [160, 25], R1: [60, 95], R2: [160, 95], R3: [260, 95], L1: [60, 165], L2: [160, 165], L3: [260, 165], U: [110, 235], V: [210, 235] }, namen: { T: 'Θ₀', R1: 'Regen₁', R2: 'Regen₂', R3: 'Regen₃', L1: 'Laat₁', L2: 'Laat₂', L3: 'Laat₃', U: 'Θ₁', V: 'Θ₂' }, pijlen: [1, 2, 3].flatMap(i => [`T>R${i}`, `R${i}>L${i}`, `U>L${i}`, `V>L${i}`]) };
    tekst(root, `<h2>Parameters als knopen</h2>
      <p>Neem opnieuw Regen → Te laat. De drie parameters zijn nu random variables: Θ₀ voor P(R), Θ₁ voor P(L | R) en Θ₂ voor P(L | ¬R). Je kan ze in het netwerk tekenen, samen met de dagen die je zag:</p>`);
    add(root, `<section class="vak">${netSvg(N, { min: 280, punt: x => /[TUV]/.test(x) ? 'nu' : 'weet', aria: 'Parameters als knopen in het netwerk' })}<p class="zacht" style="margin-top:8px">Blauw: de parameters. Geel: de data van drie dagen.</p></section>`);
    tekst(root, `<p>Elke dag gebruikt dezelfde drie parameters: dat is parameter tying. Leren is ook hier inference, want je zoekt P(Θ₀, Θ₁, Θ₂ | data).</p>
      <p>We nemen aan dat de parameters vooraf independent zijn: P(Θ₀, Θ₁, Θ₂) = P(Θ₀) P(Θ₁) P(Θ₂). Met fully observed data blijven ze dat ook na het zien van de data. Daarom mag je elke Beta apart aanpassen.</p>
      <h2>Vier dagen</h2><p>Elke parameter krijgt de prior Beta(3, 3): je verwacht een kans rond 0,5.</p>`);
    const D = rijen8('RL', '11 11 00 10'), P = params8(RL), ml = tel8(RL, D), A = 3, nm = { R: 'Θ₀', L1: 'Θ₁', L0: 'Θ₂' };
    const c = P.map(p => { const r = D.filter(w => past8(w, p.v)), s = r.filter(w => w[p.x]).length; return { p, s, f: r.length - s }; }), fig = p => `<div class="leer">${netSvg(RL, { min: 130, punt: x => p?.x === x ? 'nu' : p && x in p.v ? 'weet' : '' })}${data8(RL, D, klas8(p))}</div>`;
    const stop = stapblad(root, [{ t: 'De prior is voor elke parameter Beta(3, 3).', fig: fig() }, ...c.map(({ p, s, f }, i) => ({ soort: i === 2 ? 'goed' : '', t: `<b>${nm[p.k]}</b>: ${['alle dagen tellen mee', 'enkel de regendagen tellen mee', 'enkel de droge dag telt mee'][i]}. Daarin staat ${s} keer een 1 en ${f} keer een 0 bij ${p.x}. Het gemiddelde van Beta(3 + ${s}, 3 + ${f}) is ${A + s} / ${2 * A + s + f}.`, fig: fig(p), rest: tabel(['', 'Posterior', 'Gemiddelde', 'ML'], c.slice(0, i + 1).map(q => [`<b>${nm[q.p.k]}</b>`, bet(A + q.s, A + q.f), `<b>${komma((A + q.s) / (2 * A + q.s + q.f), 2)}</b>`, komma(ml[q.p.k], 2)]), { cls: 'smal' }) }))], { min: 120 });
    tekst(root, `<p>Er was maar één droge dag. ML besluit daaruit dat je huisgenoot bij droog weer nooit te laat is. Met de prior blijft de schatting voorzichtig: ${komma(3 / 7, 2)}.</p>
      <h2>Wat doet veel data?</h2><p>Stel dat je dezelfde vier dagen telkens opnieuw ziet. De verhoudingen blijven gelijk, maar er is steeds meer data.</p>`);
    const d = demo(root, 'Meer data, dezelfde verhoudingen'), u = add(d, '<div></div>');
    const toon = ({ x: n }) => { u.innerHTML = `<p>${4 * n} dagen</p>${tabel(['', 'Posterior', 'Gemiddelde', 'ML'], c.map(q => [`<b>${nm[q.p.k]}</b>`, bet(A + n * q.s, A + n * q.f), `<b>${komma((A + n * q.s) / (2 * A + n * (q.s + q.f)), 3)}</b>`, komma(ml[q.p.k], 3)]), { cls: 'smal gelijk8 par8' })}`; };
    const R = regelaars(d, [['x', 'Keer herhaald', 1, 100, 1, 1]], toon, 0); toon(R.v);
    tekst(root, `${kader('Onthoud', '<p>De virtual counts a en b staan tegenover de echte aantallen. Met weinig data weegt de prior zwaar. Met heel veel data wordt Bayesian learning bijna gelijk aan maximum likelihood.</p>')}`);
    check(root, 'De prior van Θ₁ is Beta(50, 50). Je ziet 10 regendagen, en je huisgenoot was telkens te laat. Wat is het gemiddelde van de posterior?', [['1', 'Dat is de ML-schatting.'], ['60/110, ongeveer 0,55', 'De prior telt als 100 dagen en weegt dus zwaarder dan 10 echte dagen.'], ['0,5', 'De data verschuift de schatting wel een beetje.']], 1);
    return stop;
  },
});

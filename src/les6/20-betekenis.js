/* Les 6 · deel 3 tot 5: interpretations, quantifiers en hun volgorde */
deel(6, 3, 'betekenis', 'Interpretations', {
  lead: 'Een symbool zoals Rood of A betekent op zich niets. Een <b>interpretation</b> zegt over welke objecten je praat en wat elk symbool betekent.',
  bron: 'Russell &amp; Norvig §8.2.1–8.2.5 · Slides 06 · Formularium 5',
  bouw(root) {
    const W = [0, 1, 2, 2].map(i => vier[i]);
    tekst(root, `<h2>Een kleine wereld</h2><p>We nemen vier objecten: d₁, d₂, d₃ en d₄. Samen vormen ze het <b>domain</b> D. De constant A is de naam van d₁, en B die van d₂.</p>`);
    add(root, `<section class="vak">${dingen(W, { namen: ['A', 'B', '–', '–'] })}<div style="margin-top:12px">${tabel(['Symbool', 'Soort', 'Betekenis in I'], [[C6('A'), 'constant', 'het object d₁'], [C6('B'), 'constant', 'het object d₂'], [C6('Blok'), 'predicate', '{d₁, d₂}'], [C6('Rood'), 'predicate', '{d₁, d₃, d₄}']], { cls: 'smal' })}</div></section>`);
    tekst(root, `<p>Een predicate met één argument is dus de verzameling objecten waarvoor het waar is. Niet elk object heeft een naam, en twee constants mogen naar hetzelfde object wijzen.</p>
      ${kader('Interpretation', '<p>Een interpretation I bestaat uit een domain D dat niet leeg is, en een betekenis voor elk symbool:</p><ul><li>een <b>constant</b> wordt een object uit D;</li><li>een <b>function</b> met n argumenten wordt een functie die bij n objecten uit D een object uit D geeft;</li><li>een <b>predicate</b> met n argumenten wordt een verzameling rijtjes van n objecten uit D.</li></ul><p>Je schrijft Aᴵ voor de betekenis van A in I. Hier is Aᴵ = d₁.</p>')}
      <h2>Een atom uitrekenen</h2>
      <p>Neem <code>Blok(B)</code>. Zoek eerst welk object B is: dat is d₂. Kijk dan of d₂ in de verzameling van Blok zit. Dat klopt, dus I ⊨ Blok(B). Hier leest ⊨ als “maakt waar”, zoals in les 5. d₂ zit niet in de verzameling van Rood, dus <code>Rood(B)</code> is onwaar in I.</p>
      <p>Bij een function werk je van binnen naar buiten. Neem als domain de getallen 1, 2, 3, …, met Even = {2, 4, 6, …} en opv(n) = n + 1. Dan is <code>Even(opv(2))</code> onwaar: opv(2) is 3, en 3 zit niet in Even.</p>
      <h2>Een formule met ∀ of ∃ uitrekenen</h2>
      <p>Voor ∀x probeer je alle objecten voor x. Voor elk object kijk je of de rest van de formule waar is. Dat doen we hier voor ${C6(F6('∀x (Blok(x) ⇒ Rood(x))'))}.</p>`);
    const f = Fol.lees('∀x (Blok(x) ⇒ Rood(x))'), M = wereldM(W), regel = (i, nu) => tabel(['x', 'Blok(x)', 'Rood(x)', 'Blok(x) ⇒ Rood(x)'], W.map((d, j) => [`d${SUBS[j + 1]}`, ...(j <= i ? [d.blok ? 'waar' : 'onwaar', d.rood ? 'waar' : 'onwaar', `<b class="${!d.blok || d.rood ? 'ja' : 'nee'}">${!d.blok || d.rood ? 'waar' : 'onwaar'}</b>`] : ['', '', ''])]), { cls: 'smal vast3 cijfers', rij: j => j === nu ? 'hier' : '' });
    const st = stapblad(root, [
      { t: 'Er zijn vier objecten, dus we rekenen de formule vier keer uit.', fig: dingen(W), rest: regel(-1, -1) },
      ...W.map((d, i) => ({ t: `<b>x is d${SUBS[i + 1]}</b>, een ${dingNaam(d)}. ${d.blok ? d.rood ? 'Het is een blok en het is rood.' : 'Het is een blok, maar het is niet rood. De implication is dus onwaar.' : 'Het is geen blok, dus de implication zegt niets over dit object. Ze is dan waar.'}`, soort: d.blok && !d.rood ? 'laat' : '', fig: dingen(W, { nu: i }), rest: regel(i, i) })),
      { t: `De formule is niet waar voor elk object, want bij d₂ gaat het mis. Dus ∀x (Blok(x) ⇒ Rood(x)) is <b>${Fol.reken(f, M) ? 'waar' : 'onwaar'}</b> in I.`, soort: 'laat', fig: dingen(W, { nu: 1 }), rest: regel(3, 1) },
    ], { min: 110 });
    tekst(root, `${kader('De regels', '<ul><li>I ⊨ ∀x φ als φ waar is voor <b>elk</b> object d uit D dat je voor x kiest.</li><li>I ⊨ ∃x φ als φ waar is voor <b>minstens één</b> object d uit D dat je voor x kiest.</li></ul><p>In het formularium staat I[x/d] voor de interpretation I waarin x het object d is. Dat heet een <b>extended interpretation</b>.</p>')}
      <p>De connectives ∧, ∨, ¬, ⇒ en ⇔ werken net als in les 5. Ook <b>model</b>, <b>satisfiable</b>, <b>valid</b> en <b>entailment</b> betekenen hetzelfde: KB ⊨ φ als φ waar is in elk model van KB.</p>
      <h2>Waarom je geen truth table meer kan maken</h2>
      <p>In les 5 waren er met n atoms 2<sup>n</sup> interpretations. Hier mag het domain elke grootte hebben, ook oneindig. Er zijn dus oneindig veel interpretations, en je kan ze niet allemaal afgaan. Je hebt een bewijsmethode nodig. Dat wordt opnieuw resolution, vanaf deel 11.</p>`);
    check(root, 'In een domain zitten geen blokken. Is ∀x (Blok(x) ⇒ Rood(x)) dan waar?', [
      ['Ja', 'Voor elk object is Blok(x) onwaar, en dan is de implication waar.'], ['Nee', 'Dan moet er een blok zijn dat niet rood is, en er zijn geen blokken.'], ['Dat kan je niet weten', 'Je hoeft enkel te weten dat Blok(x) voor elk object onwaar is.'],
    ], 0);
    return st;
  },
});

deel(6, 4, 'quantifiers', 'Elk en minstens één', {
  lead: 'Bij ∀ hoort meestal ⇒, en bij ∃ hoort meestal ∧. Verwissel je die twee, dan staat er iets anders dan je bedoelt.',
  bron: 'Russell &amp; Norvig §8.2.6 · Slides 06',
  bouw(root) {
    tekst(root, `<h2>Vier formules die op elkaar lijken</h2>
      <p>“Elk blok is rood” schrijf je met ⇒. “Er is een rood blok” schrijf je met ∧. Verander de wereld en kijk wat er met de vier formules gebeurt.</p>`);
    wereld(root, 'Welke formules zijn waar?', [0, 1, 2, 2], W => [
      keur(W, '∀', '∀x (Blok(x) ⇒ Rood(x))', '<b>Elk blok is rood.</b> Geen enkel blok is blauw.', '<b>Niet elk blok is rood.</b>', ''),
      keur(W, '∀', '∀x (Blok(x) ∧ Rood(x))', '<b>Alles is een rood blok.</b>', '<b>Niet alles is een rood blok.</b>', ''),
      keur(W, '∃', '∃x (Blok(x) ∧ Rood(x))', '<b>Er is geen rood blok.</b>', '', '<b>Er is dus een rood blok.</b>'),
      keur(W, '∃', '∃x (Blok(x) ⇒ Rood(x))', 'Alles is een blauw blok.', '', 'Dat volstaat al om de formule waar te maken.'),
    ]);
    tekst(root, `<ul><li><b>∀ met ∧</b> zegt te veel. <code>∀x (Blok(x) ∧ Rood(x))</code> zegt dat <b>alles</b> een rood blok is, ook jij en de tafel.</li><li><b>∃ met ⇒</b> zegt te weinig. <code>∃x (Blok(x) ⇒ Rood(x))</code> is al waar zodra er iets bestaat dat geen blok is, want dan is de voorwaarde onwaar.</li></ul>
      ${kader('Vuistregel', '<p>Alle A’s zijn B: <code>∀x (A(x) ⇒ B(x))</code><br>Sommige A’s zijn B: <code>∃x (A(x) ∧ B(x))</code><br>Geen enkele A is B: <code>∀x (A(x) ⇒ ¬B(x))</code></p>', 'let')}
      <h2>¬ voor een quantifier</h2>
      <p>“Niet elk blok is rood” betekent hetzelfde als “er is een blok dat niet rood is”. En “er is geen rood ding” betekent hetzelfde als “elk ding is niet rood”. Schuif je ¬ voorbij een quantifier, dan verandert die quantifier in de andere:</p>`);
    add(root, `<section class="vak">${tabel(['Formule', 'Zelfde betekenis', 'In woorden'], [[C6('¬∀x φ'), C6('∃x ¬φ'), 'Niet alles is φ. Er is dus iets dat niet φ is.'], [C6('¬∃x φ'), C6('∀x ¬φ'), 'Niets is φ. Alles is dus niet φ.']])}</section>`);
    tekst(root, `<p>Dit is dezelfde regel als De Morgan. In een wereld met drie objecten betekent ∀x φ namelijk “φ voor d₁ <b>en</b> voor d₂ <b>en</b> voor d₃”, en ∃x φ “φ voor d₁ <b>of</b> voor d₂ <b>of</b> voor d₃”.</p>
      <p>Pas het toe op “elk blok is rood”, met een ¬ ervoor:</p>`);
    add(root, `<section class="vak">${tabel(null, [[C6('¬∀x (Blok(x) ⇒ Rood(x))'), 'start'], [C6('∃x ¬(Blok(x) ⇒ Rood(x))'), '¬ gaat voorbij ∀, en ∀ wordt ∃'], [C6('∃x (Blok(x) ∧ ¬Rood(x))'), 'een implication is enkel onwaar als de voorwaarde waar is en het besluit onwaar']])}</section>`);
    check(root, 'Hoe schrijf je “geen enkele student slaapt”?', [
      [C6('¬∀x (Student(x) ⇒ Slaapt(x))'), 'Dit zegt dat niet elke student slaapt. Er mogen er wel enkele slapen.'], [C6('∀x (Student(x) ⇒ ¬Slaapt(x))'), 'Je mag ook ¬∃x (Student(x) ∧ Slaapt(x)) schrijven. Dat betekent hetzelfde.'], [C6('∃x (Student(x) ∧ ¬Slaapt(x))'), 'Dit zegt enkel dat er één student wakker is.'],
    ], 1);
  },
});

deel(6, 5, 'volgorde', 'Meerdere quantifiers', {
  lead: 'Staan ∀ en ∃ na elkaar, dan maakt de volgorde uit. “Iedereen kent iemand” is iets anders dan “iemand kent iedereen”.',
  bron: 'Russell &amp; Norvig §8.2.6–8.2.7 · Slides 06',
  bouw(root) {
    tekst(root, `<h2>Lees van links naar rechts</h2>
      <p>In <code>∀x∃y Kent(x,y)</code> kies je eerst x, en daarna pas y. Voor elke x mag dat een <b>andere</b> y zijn. In <code>∃y∀x Kent(x,y)</code> kies je eerst één y. Die moet dan voor <b>alle</b> x tegelijk werken.</p>
      <p>In het rooster is de rij x en de kolom y. Een vinkje betekent dat x de persoon y kent. Klik op een vakje om het te veranderen.</p>`);
    const N = ['An', 'Bo', 'Cas'], el = demo(root, 'Wie kent wie?', '<div data-g></div><div data-f style="margin-top:12px"></div>'); let P = new Set(['01', '12', '20']);
    const ken = (a, b) => P.has(`${a}${b}`), I = [0, 1, 2];
    const teken = () => {
      $('[data-g]', el).innerHTML = `<table class="rooster"><tr><th>x kent y</th>${N.map(n => `<th scope="col">${n}</th>`).join('')}</tr>${N.map((n, a) => `<tr><th scope="row">${n}</th>${N.map((m, b) => `<td><button type="button" data-c="${a}${b}" aria-pressed="${ken(a, b)}" aria-label="${n} kent ${m}">${ken(a, b) ? '✓' : ''}</button></td>`).join('')}</tr>`).join('')}</table>`;
      const rijLeeg = I.find(a => !I.some(b => ken(a, b))), kolVol = I.find(b => I.every(a => ken(a, b))), rijVol = I.find(a => I.every(b => ken(a, b))), kolLeeg = I.find(b => !I.some(a => ken(a, b)));
      const M = { D: I, P: { Kent: ken } }, w = t => Fol.reken(Fol.lees(t), M), L = [['∀x∃y Kent(x,y)', 'Iedereen kent iemand.', rijLeeg === undefined ? 'In elke rij staat een vinkje.' : `De rij van ${N[rijLeeg]} is leeg.`], ['∃y∀x Kent(x,y)', 'Er is iemand die door iedereen gekend is.', kolVol === undefined ? 'Geen enkele kolom is vol.' : `De kolom van ${N[kolVol]} is vol.`], ['∃x∀y Kent(x,y)', 'Er is iemand die iedereen kent.', rijVol === undefined ? 'Geen enkele rij is vol.' : `De rij van ${N[rijVol]} is vol.`], ['∀y∃x Kent(x,y)', 'Iedereen is door iemand gekend.', kolLeeg === undefined ? 'In elke kolom staat een vinkje.' : `De kolom van ${N[kolLeeg]} is leeg.`]];
      $('[data-f]', el).innerHTML = oordelen(L.map(([f, z, u]) => [f, w(f), `<b>${z}</b> ${u}`]));
    };
    el.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; const c = b.dataset.c; if (P.has(c)) P.delete(c); else P.add(c); teken(); $(`[data-c="${c}"]`, el).focus({ preventScroll: true }); }); teken();
    let was; Vast.plan({ anker: el, n: 4, doe: k => { was ??= P; P = new Set([[], ['00', '01', '02', '10', '11', '12', '20', '21', '22'], ['00', '10', '20'], ['00', '01', '02']][k]); teken(); }, herstel: () => { P = was; was = null; teken(); } });
    tekst(root, `<p>Is <code>∃y∀x Kent(x,y)</code> waar, dan is <code>∀x∃y Kent(x,y)</code> dat ook: iedereen kent dan die ene persoon. Omgekeerd klopt dat niet. In het begin kent iedereen iemand, maar telkens iemand anders.</p>
      <p>Staan er twee dezelfde quantifiers na elkaar, dan maakt de volgorde niet uit. Je schrijft ook wel <code>∀x,y</code> in plaats van <code>∀x∀y</code>.</p>
      <h2>Tellen met =</h2>
      <p>∃ betekent “minstens één”. Wil je precies tellen, dan heb je = nodig:</p>`);
    add(root, `<section class="vak">${tabel(['Zin', 'Formule'], [['An kent minstens twee mensen.', C6(F6('∃x∃y (Kent(An,x) ∧ Kent(An,y) ∧ ¬(x = y))'))], ['An kent hoogstens één persoon.', C6(F6('∀x∀y ((Kent(An,x) ∧ Kent(An,y)) ⇒ x = y)'))], ['An kent precies één persoon.', C6(F6('∃x (Kent(An,x) ∧ ∀y (Kent(An,y) ⇒ x = y))'))]])}</section>`);
    tekst(root, `<p>Zonder ¬(x = y) zegt de eerste formule niet genoeg. Je mag dan voor x en y dezelfde persoon kiezen.</p>`);
    check(root, 'Wat betekent ∀x (Stad(x) ⇒ ∃y (Postbode(y) ∧ WoontIn(y,x)))?', [
      ['Er is een postbode die in elke stad woont', 'Dan zou ∃y vooraan staan, voor ∀x.'], ['In elke stad woont een postbode', 'Voor elke stad x mag je een andere postbode y kiezen.'], ['Elke postbode woont in een stad', 'Dan zou de formule beginnen met ∀y (Postbode(y) ⇒ …).'],
    ], 1);
  },
});

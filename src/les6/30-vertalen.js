/* Les 6 · deel 6 tot 8: vertalen, Skolemization en clausal form */
const VERHAAL = [
  ['Een student die een moeilijk vak volgt, is moe.', '∀x∀y (Student(x) ∧ Volgt(x,y) ∧ Moeilijk(y) ⇒ Moe(x))'],
  ['Elk vak dat Kim geeft, is moeilijk.', '∀x (Geeft(Kim,x) ⇒ Moeilijk(x))'],
  ['Elke student volgt een vak dat Kim geeft.', '∀x (Student(x) ⇒ ∃y (Geeft(Kim,y) ∧ Volgt(x,y)))'],
  ['Lou is een student.', 'Student(Lou)'],
];
deel(6, 6, 'vertalen', 'Zinnen vertalen', {
  lead: 'Een knowledge base begint bij gewone zinnen. Kies eerst je symbolen, en vertaal dan zin per zin.',
  bron: 'Russell &amp; Norvig §8.3–8.4 · Slides 06',
  bouw(root) {
    tekst(root, `<h2>Een voorbeeld</h2>
      <p>Dit verhaal gebruiken we in de rest van de les. De vraag is: <b>is Lou moe?</b></p>
      <ol>${VERHAAL.map(v => `<li>${v[0]}</li>`).join('')}</ol>
      <p><b>Stap 1: over welke objecten gaat het?</b> Het gaat over personen en vakken. Twee personen hebben een naam: Lou en Kim. Dat worden constants.</p>
      <p><b>Stap 2: welke predicates heb je nodig?</b> Zoek de eigenschappen en de relaties, en leg vast wat elk argument betekent. Kies je bij <code>Volgt(x,y)</code> dat x de student is en y het vak, dan moet dat overal zo zijn.</p>`);
    add(root, `<section class="vak">${tabel(['Predicate', 'Betekenis'], [[C6('Student(x)'), 'x is een student'], [C6('Moe(x)'), 'x is moe'], [C6('Moeilijk(x)'), 'x is moeilijk'], [C6('Volgt(x,y)'), 'x volgt het vak y'], [C6('Geeft(x,y)'), 'x geeft het vak y']], { cls: 'smal' })}</section>`);
    tekst(root, `<p><b>Stap 3: vertaal elke zin.</b> “Een student die …” gaat hier over alle studenten, dus je gebruikt ∀. “Een vak” in zin 3 betekent dat er minstens één bestaat, dus daar gebruik je ∃. Het woord “een” kan dus allebei betekenen.</p>`);
    add(root, `<section class="vak">${tabel(['Zin', 'Formule'], VERHAAL.map(([z, f]) => [z, C6(F6(f))]))}</section>`);
    tekst(root, `${kader('Schrijf ook op wat vanzelf spreekt', '<p>Een computer weet enkel wat in de knowledge base staat. Weet je dat Lou een persoon is en dat elke persoon een mens is, dan moet je dat ook opschrijven als je het in het bewijs nodig hebt.</p>', 'let')}
      <h2>Lastige woorden</h2>`);
    add(root, `<section class="vak">${tabel(['Zin', 'Formule', 'Let op'], [
      ['Enkel studenten zijn moe.', C6(F6('∀x (Moe(x) ⇒ Student(x))')), '“Enkel” draait de pijl om: wie moe is, is een student.'],
      ['Geen enkele student is moe.', C6(F6('∀x (Student(x) ⇒ ¬Moe(x))')), 'Of: ¬∃x (Student(x) ∧ Moe(x)).'],
      ['Een vak is moeilijk of saai, maar niet allebei.', C6(F6('∀x (Vak(x) ⇒ ((Moeilijk(x) ∨ Saai(x)) ∧ ¬(Moeilijk(x) ∧ Saai(x))))')), '∨ laat allebei toe. Dat moet je dus apart uitsluiten.'],
    ])}</section>`);
    quiz(root, 'Kies de juiste vertaling', [
      { v: 'Er is een vak dat elke student volgt.', juist: 1, uitleg: 'Eén vak y werkt voor alle studenten, dus ∃y staat vooraan.', opties: [[C6('∀x (Student(x) ⇒ ∃y (Vak(y) ∧ Volgt(x,y)))'), 'Hier mag elke student een ander vak volgen.'], [C6('∃y (Vak(y) ∧ ∀x (Student(x) ⇒ Volgt(x,y)))')]] },
      { v: 'Lou volgt elk vak dat Kim geeft.', juist: 0, uitleg: 'Bij ∀ hoort ⇒.', opties: [[C6('∀x (Geeft(Kim,x) ⇒ Volgt(Lou,x))')], [C6('∀x (Geeft(Kim,x) ∧ Volgt(Lou,x))'), 'Dit zegt dat Kim alles geeft, en dat Lou alles volgt.']] },
      { v: 'Lou volgt enkel vakken die Kim geeft.', juist: 1, uitleg: 'Volgt Lou een vak, dan geeft Kim dat vak.', opties: [[C6('∀x (Geeft(Kim,x) ⇒ Volgt(Lou,x))'), 'Dit zegt dat Lou alle vakken van Kim volgt. Lou mag dan ook andere vakken volgen.'], [C6('∀x (Volgt(Lou,x) ⇒ Geeft(Kim,x))')]] },
      { v: 'Sommige studenten volgen geen enkel vak.', juist: 0, uitleg: 'Er bestaat een student, en voor die student is er geen vak.', opties: [[C6('∃x (Student(x) ∧ ¬∃y (Vak(y) ∧ Volgt(x,y)))')], [C6('∃x (Student(x) ∧ ∃y (Vak(y) ∧ ¬Volgt(x,y)))'), 'Dit zegt dat er een vak is dat die student niet volgt. Andere vakken volgt de student misschien wel.']] },
    ]);
  },
});

deel(6, 7, 'skolem', 'Skolemization', {
  lead: 'Om resolution te gebruiken, moet je ∃ wegwerken. Dat doe je door een naam te geven aan het object dat bestaat.',
  bron: 'Russell &amp; Norvig §9.5.1 · Slides 06',
  bouw(root) {
    tekst(root, `<h2>Zonder ∀ ervoor: een constant</h2>
      <p>Neem <code>∃x Dief(x)</code>: er is een dief. Je weet niet wie het is, maar je kan die persoon wel een naam geven, bijvoorbeeld D. Je schrijft dan <code>Dief(D)</code>. De naam moet <b>nieuw</b> zijn. Neem je Lou, dan beweer je dat Lou de dief is, en dat weet je niet.</p>
      <h2>Met ∀ ervoor: een function</h2>
      <p>Neem <code>∀x∃y Moeder(y,x)</code>: iedereen heeft een moeder. Schrijf je <code>∀x Moeder(M,x)</code>, dan heeft iedereen <b>dezelfde</b> moeder M. Dat klopt niet, want y hangt af van x. Daarom gebruik je een nieuwe function: <code>∀x Moeder(f(x),x)</code>. Hier is f(x) de moeder van x.</p>
      ${kader('Skolemization', '<p>Vervang elke variabele die bij ∃ hoort door een term met een <b>nieuw</b> symbool, en schrap ∃.</p><ul><li>Staat er geen ∀ voor, dan is het een nieuwe constant: een <b>Skolem constant</b>.</li><li>Staan er wel ∀’s voor, dan is het een nieuwe function met de variabelen van <b>al die ∀’s</b> als argumenten: een <b>Skolem function</b>.</li></ul>')}
      <h2>Enkel de ∀’s ervoor tellen mee</h2>`);
    const vb = ['∃y∀x Kent(x,y)', '∀x∃y Kent(x,y)', '∀x∀y∃z R(x,y,z)', '∀x∃y∀z∃w R(x,y,z,w)'].map(t => { const r = Fol.clausaal(Fol.lees(t)); return [C6(F6(t)), C6(Fol.schrijf(r.skolem)), r.functies.map(([x, s, v]) => `Voor ∃${x} staat ${v.length ? v.map(y => `∀${y}`).join(' en ') : 'geen ∀'}: ${C6(s)}.`).join('<br>')]; });
    add(root, `<section class="vak">${tabel(['Formule', 'Na Skolemization', 'Waarom?'], vb)}</section>`);
    tekst(root, `<h2>Niet equivalent, wel goed genoeg</h2>
      <p><code>Dief(D)</code> zegt meer dan <code>∃x Dief(x)</code>. Er zijn interpretations met een dief waarin D iemand anders is. De twee formules zijn dus <b>niet equivalent</b>. Wel geldt: de ene is satisfiable precies wanneer de andere dat is. Is er een dief, dan kan je D namelijk naar die dief laten wijzen.</p>
      <p>Voor resolution volstaat dat, want daar controleer je enkel of een verzameling clauses unsatisfiable is.</p>`);
    check(root, 'Skolemize ∀x (Student(x) ⇒ ∃y Volgt(x,y)).', [
      [C6('∀x (Student(x) ⇒ Volgt(x,A))'), 'Dan volgen alle studenten hetzelfde vak A.'], [C6('∀x (Student(x) ⇒ Volgt(x,f(x)))'), '∃y staat binnen ∀x, dus het vak hangt af van x.'], [C6('∀x (Student(x) ⇒ Volgt(x,f(y)))'), 'y is weggewerkt en mag er niet meer in staan. Het argument is de variabele van ∀.'],
    ], 1);
  },
});

deel(6, 8, 'clausal', 'Clausal form', {
  lead: 'Resolution werkt met clauses. In negen stappen zet je elke closed formula om.',
  bron: 'Russell &amp; Norvig §9.5.1 · Slides 06 · Formularium 8',
  bouw(root) {
    tekst(root, `<h2>De negen stappen</h2>
      <p>Neem de zin “wie voor elk vak slaagt, krijgt van iemand een cadeau”:</p>
      <p class="formule">${C6(F6('∀x ((∀y (Vak(y) ⇒ Slaagt(x,y))) ⇒ ∃y Beloont(y,x))'))}</p>`);
    const stop = negenBlad(root, '∀x ((∀y (Vak(y) ⇒ Slaagt(x,y))) ⇒ ∃y Beloont(y,x))');
    tekst(root, `<p>In het resultaat is f(x) een vak waarvoor x niet slaagt, als zo’n vak bestaat. En g(x) is de persoon die x beloont.</p>
      <h2>Implicative normal form</h2>
      <p>Een clause met ∨ en ¬ kan je ook met een pijl schrijven. De atoms zonder ¬ komen links, met ∨ ertussen. De atoms met ¬ komen rechts zonder ¬, met ∧ ertussen. Lees ← als “als”.</p>`);
    add(root, `<section class="vak">${tabel(['Met ∨ en ¬', 'Met een pijl', 'Lees als'], [['Moe(x) <- Student(x) & Lui(x)'], ['Student(Lou) <-'], ['<- Moe(Lou)']].map(([t], i) => { const c = leesClause(t); return [C6(Fol.alsOf(c)), C6(schrijfClause(c)), ['x is moe als x een student is en lui is.', 'Lou is een student, zonder voorwaarde.', 'Is Lou moe, dan krijg je iets onwaars. Lou is dus niet moe.'][i]]; }))}<p class="zacht" style="margin-top:10px">Staat er links niets, dan schrijf je <code>false</code>. Staat er rechts niets, dan schrijf je <code>true</code>. De empty clause is <code>false ← true</code>.</p></section>`);
    tekst(root, `<h2>Probeer het met je eigen formule</h2>`);
    veld6(demo(root, 'Zet om naar clausal form', '<p>Je kan ook <code>forall exists ! &amp; | =&gt; &lt;=&gt;</code> typen. De letters u tot z zijn variabelen.</p>'), 'f6-clausal', 'Formule', VERHAAL[2][1], t => {
      const f = Fol.lees(t), v = Fol.vrij(f); if (v.length) throw Error(`${v[0]} is free. Zet er een quantifier voor`); if (t.length > 160) throw Error('de formule is te lang');
      const { st } = negenStappen(f), r = Fol.clausaal(f).stappen; if (JSON.stringify(r).length > 6000) throw Error('het resultaat wordt te lang');
      return `<ol class="cnfstappen">${st.slice(1).map((s, i) => { const niets = s.t.endsWith('Hier is niets te doen.'); return `<li class="${niets ? 'zelfde' : ''}"><b>${i < 9 ? `${i + 1}. ${NEGEN[i]}` : 'Implicative normal form'}</b><span class="zacht">${i === 9 ? 'Atoms zonder ¬ links van de pijl, atoms met ¬ rechts.' : s.t.replace(/^<b>.*?<\/b> /, '')}</span>${niets ? '' : (i === 9 ? Fol.clausaal(f).clauses.map(c => schrijfClause(c)) : [r[i + 1].f].flat()).map(C6).join('')}</li>`; }).join('')}</ol>`;
    }, [['Zin 3 van het verhaal', VERHAAL[2][1]], ['Wind in de grot', '∀v (Wind(v) ⇔ ∃w (Naast(w,v) ∧ Put(w)))'], ['Met ¬ ervoor', '¬∀x (Student(x) ⇒ ∃y Volgt(x,y))']]);
    tekst(root, `${kader('Eerst ¬, dan Skolemize', '<p>Skolemize nooit voor ¬ naar binnen gebracht is. In <code>¬∀x P(x)</code> zit eigenlijk een ∃, en dat zie je pas na stap 2.</p>', 'let')}`);
    check(root, 'Waarom geef je in stap 9 elke clause eigen variabelen?', [
      ['Omdat de clauses anders niet equivalent zijn', 'De betekenis verandert niet.'], ['Omdat x in de ene clause niets te maken heeft met x in de andere', 'Elke clause heeft haar eigen ∀x. Met dezelfde letter zou je ze bij het unificeren toch aan elkaar koppelen.'], ['Omdat elke variabele maar één keer mag voorkomen', 'Binnen één clause mag een variabele meerdere keren voorkomen.'],
    ], 1);
    return stop;
  },
});

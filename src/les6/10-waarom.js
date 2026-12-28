/* Les 6 · deel 1 en 2: waarom first-order logic, en de syntax */
deel(6, 1, 'waarom', 'Meer dan atoms', {
  lead: 'In propositional logic is een atom één geheel. First-order logic kijkt erin: ze praat over <b>objecten</b> en over wat er voor die objecten geldt.',
  bron: 'Russell &amp; Norvig §8.1 · Slides 06',
  bouw(root) {
    tekst(root, `<h2>Wat ontbreekt er?</h2>
      <p>Je weet twee dingen: “alle blokken zijn rood” en “A is een blok”. Daaruit volgt dat A rood is. In propositional logic krijg je dat niet bewezen. Elke zin wordt daar een los atom, bijvoorbeeld P, Q en R. Niets in die letters zegt dat ze over hetzelfde blok gaan, dus uit P en Q volgt R niet.</p>
      <p>In first-order logic schrijf je de zinnen zo:</p>`);
    add(root, `<section class="vak">${tabel(['Zin', 'First-order logic', 'Lees als'], [['Alle blokken zijn rood.', C6('∀x (Blok(x) ⇒ Rood(x))'), 'Voor elke x geldt: als x een blok is, dan is x rood.'], ['A is een blok.', C6('Blok(A)'), 'A heeft de eigenschap Blok.'], ['A is rood.', C6('Rood(A)'), 'A heeft de eigenschap Rood.']])}</section>`);
    tekst(root, `<p>Nu zie je dat A in twee zinnen voorkomt. Vul je A in voor x in de eerste zin, dan volgt Rood(A).</p>
      ${kader('First-order logic', '<p>Een logica met drie soorten bouwstenen: <b>objecten</b> (een blok, een persoon, een getal), <b>relaties</b> tussen objecten (is rood, ligt op, is ouder dan) en <b>functies</b> die bij een object een ander object geven (de moeder van). Ze heet ook <b>predicate logic</b> of PL1.</p>')}
      <h2>Eén regel voor de hele grot</h2>
      <p>In les 5 had de Wumpuswereld voor elk vak een eigen zin nodig, zoals <code>B₁₁ ⇔ P₁₂ ∨ P₂₁</code>. In first-order logic volstaat één zin voor alle vakken:</p>
      <p class="formule">${C6(F6('∀v (Wind(v) ⇔ ∃w (Naast(w,v) ∧ Put(w)))'))}</p>
      <p>Lees: in elk vak v voel je wind precies wanneer er een vak w bestaat dat naast v ligt en een put heeft.</p>`);
    const z = demo(root, 'Hoeveel zinnen over wind heb je nodig?'), u = add(z, '<div style="margin-top:12px"></div>');
    const g = regelaars(z, [['n', 'Zijde van de grot', 2, 20, 1, 4]], ({ n }) => { u.innerHTML = tabel(['', 'Aantal zinnen'], [[`Propositional logic: één per vak (${n} × ${n})`, `<b>${n * n}</b>`], ['First-order logic', '<b>1</b>']], { cls: 'smal' }); }, 0); g.zet({}); z.append(u);
    tekst(root, `<h2>Ook de tijd past erin</h2>
      <p>Wat de agent waarneemt, verandert. In propositional logic heb je dan voor elk tijdstip nieuwe atoms nodig. In first-order logic is de tijd gewoon een extra argument: <code>HeeftPijl(t)</code> zegt of de agent op tijdstip t nog een pijl heeft. Daarmee schrijf je één keer op hoe de wereld verandert:</p>
      <p class="formule">${C6('∀t (HeeftPijl(t + 1) ⇔ HeeftPijl(t) ∧ ¬Actie(Schiet, t))')}</p>
      <p>De agent heeft straks een pijl precies wanneer hij er nu een heeft en niet schiet. Zo’n regel heet een <b>successor-state axiom</b>.</p>
      <h2>Terug naar propositional logic</h2>
      <p>Vul je in een regel met ∀ alle vakken en alle tijdstippen in, dan krijg je opnieuw de lange lijst van les 5. Dat invullen heet <b>grounding</b>.</p>`);
    check(root, 'Waarom kan propositional logic “A is rood” niet afleiden uit “alle blokken zijn rood” en “A is een blok”?', [
      ['Omdat er te veel blokken zijn', 'Ook met één blok lukt het niet.'], ['Omdat de zinnen losse atoms worden, die niets met elkaar delen', 'In first-order logic delen ze Blok, Rood en A wel.'], ['Omdat propositional logic geen implication heeft', 'Die heeft ze wel. Het probleem is dat ze niet over objecten kan praten.'],
    ], 1);
  },
});

deel(6, 2, 'syntax', 'Terms en formules', {
  lead: 'Er zijn twee soorten uitdrukkingen. Een <b>term</b> staat voor een object. Een <b>formule</b> is waar of onwaar.',
  bron: 'Russell &amp; Norvig §8.2.2–8.2.6 · Slides 06',
  bouw(root) {
    tekst(root, `<h2>De symbolen</h2>`);
    add(root, `<section class="vak">${tabel(['Symbool', 'Waarvoor?', 'Voorbeeld'], [['<b>Constant</b>', 'één vast object', C6('An')], ['<b>Variabele</b>', 'een object dat je openlaat', C6('x')], ['<b>Function</b>', 'geeft bij objecten een ander object', `${C6('moeder(x)')}: de moeder van x`], ['<b>Predicate</b>', 'iets wat waar of onwaar is over objecten', `${C6('Kent(x,y)')}: x kent y`], ['<b>Quantifier</b>', 'zegt over hoeveel objecten het gaat', `${C6('∀x')}: voor elke x<br>${C6('∃x')}: er bestaat een x`]])}<p class="zacht" style="margin-top:10px">In deze les zijn de letters u tot z variabelen. Constants en predicates beginnen met een hoofdletter, functions met een kleine letter.</p></section>`);
    tekst(root, `<p>Het aantal argumenten van een function of predicate heet de <b>arity</b>. Kent heeft arity 2 en moeder heeft arity 1. Een predicate met arity 0 is een gewoon atom uit propositional logic.</p>
      <h2>Terms</h2>
      <p>Een term is een constant, een variabele, of een function met terms als argumenten. Je mag ze dus in elkaar steken: <code>moeder(moeder(An))</code> is de grootmoeder van An langs moederskant. Een term zonder variabelen heet een <b>ground term</b>.</p>
      <h2>Formules</h2>
      <p>Een <b>atom</b> is een predicate met terms als argumenten, zoals <code>Kent(An,moeder(x))</code>. Ook <code>x = y</code> is een atom: het zegt dat x en y hetzelfde object zijn. Met de connectives uit les 5 en de quantifiers maak je van atoms grotere formules.</p>
      ${kader('Term of formule?', '<p><code>moeder(An)</code> en <code>Moeder(x,An)</code> lijken op elkaar, maar zijn iets anders. Het eerste is een term: het is een persoon, en een persoon is niet waar of onwaar. Het tweede is een atom: “x is de moeder van An” is waar of onwaar.</p>', 'let')}`);
    quiz(root, 'Term, atom of geen van beide?', [
      [C6('leeftijd(An)'), 0, 'leeftijd is een function. Ze geeft een getal, en dat is een object.'], [C6('Ouder(An,Bo)'), 1, 'Ouder is een predicate. “An is ouder van Bo” is waar of onwaar.'],
      [C6('Kent(An,Kent(Bo,x))'), 2, 'Een argument moet een term zijn, maar Kent(Bo,x) is een atom.'], [C6('Kent(An,moeder(x))'), 1, 'Het argument moeder(x) is een term, dus dit mag.'], [C6('leeftijd(An) = leeftijd(Bo)'), 1, 'Dit zegt dat twee terms hetzelfde object zijn. Dat is waar of onwaar.'],
    ].map(([v, juist, uitleg]) => ({ v, juist, uitleg, opties: [['Term'], ['Atom'], ['Geen van beide']] })));
    tekst(root, `<h2>Hoe ver reikt een quantifier?</h2>
      <p>Een quantifier bindt even sterk als ¬. In <code>∀x Blok(x) ⇒ Rood(x)</code> hoort strikt genomen enkel Blok(x) bij ∀x. Zet daarom haakjes rond alles wat erbij hoort: <code>∀x (Blok(x) ⇒ Rood(x))</code>. De slides en het boek laten die haakjes vaak weg, maar bedoelen dan wel de hele formule.</p>
      <p>Een variabele die bij een quantifier hoort, is <b>bound</b>. Een variabele die bij geen enkele quantifier hoort, is <b>free</b>. Kijk naar <code>Kent(x,y) ∧ ∃x Kent(y,x)</code>. De eerste x staat buiten ∃x en is dus free. De laatste x is bound. Voor y is er geen quantifier, dus beide keren is y free.</p>`);
    const V = ['Kent(x,y) ∧ ∃x Kent(y,x)', '∀x (Kent(x,y) ⇒ ∃y Kent(y,x))', '∀x (R(y,z) ∧ ∃y (¬P(y,x) ∨ R(y,z)))', '(∀x P(x)) ⇒ Q(x)'], el = add(root, `<section class="vak spel">${spelkop('Klik op alle vrije variabelen')}<div data-k></div><p class="formule groot6" data-f></p><div class="bericht" role="status"></div></section>`);
    let f, ok, mis, tot;
    const teken = (soort, t) => { let n = 0; $('[data-f]', el).innerHTML = Fol.schrijf(f, (x, geb) => { const i = n++; return `<button type="button" class="var ${ok.has(i) ? 'juist' : mis.has(i) ? 'fout' : ''}" data-x="${i}" data-g="${+geb}">${x}</button>`; }); meld(el, soort, t, '', `${ok.size} van ${tot}`); };
    keuze($('[data-k]', el), 'Formule', V.map((_, i) => [i, `Formule ${i + 1}`]), 0, i => { f = Fol.lees(V[i]); ok = new Set(); mis = new Set(); tot = Fol.vrij(f).length; teken('', 'Een letter vlak na ∀ of ∃ hoort bij de quantifier zelf. Daar kan je niet op klikken.'); });
    opKnoop($('[data-f]', el), q => { const b = $(`[data-x="${q}"]`, el), x = b.textContent, g = +b.dataset.g; (g ? mis : ok).add(+q); teken(g ? 'laat' : ok.size === tot ? 'goed' : '', g ? `Deze ${x} is bound: ze staat binnen het bereik van een quantifier voor ${x}.` : ok.size === tot ? '<b>Juist.</b> Je hebt alle vrije variabelen gevonden.' : `Juist, deze ${x} is free. Er zijn er nog.`); });
    tekst(root, `${kader('Closed formula', '<p>Een formule zonder vrije variabelen heet een <b>closed formula</b> of <b>sentence</b>. Vanaf nu werken we enkel met zulke formules. Met een vrije variabele weet je namelijk niet of een formule waar is: <code>Rood(x)</code> hangt af van wat x is.</p>')}`);
    check(root, 'Welke formule is closed?', [
      [C6('∀x Kent(x,y)'), 'y is free.'], [C6('∀x∃y Kent(x,y)'), 'x hoort bij ∀x en y bij ∃y.'], [C6('Kent(An,x)'), 'x is free. Er staat geen quantifier.'],
    ], 1);
  },
});

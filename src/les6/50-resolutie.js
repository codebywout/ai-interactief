/* Les 6 · deel 11 tot 14: resolution, factoring, volledige bewijzen en eigenschappen */
const KB6 = {
  lou: ['Is Lou moe?', ['Moe(x) <- Student(x) & Volgt(x,y) & Moeilijk(y)', 'Moeilijk(x) <- Geeft(Kim,x)', 'Geeft(Kim,f(x)) <- Student(x)', 'Volgt(x,f(x)) <- Student(x)', 'Student(Lou) <-', '<- Moe(Lou)'], 'Clause 6 is de negation van wat je wil bewijzen: Moe(Lou).', [[1, 6], [5, 7], [4, 8], [5, 9], [2, 10], [3, 11], [5, 12]]],
  bellen: ['Wie belt wie?', ['Student(An) <-', '<- Student(Cas)', 'Belt(An,Bo) <-', 'Belt(Bo,Cas) <-', 'Student(y) <- Student(x) & Belt(x,y)'], 'Bewijs dat een student iemand belt die geen student is. Clause 5 is de negation daarvan.', [[3, 5], [1, 6], [4, 5], [7, 8], [2, 9]]],
  kapper: ['De kapper', ['Knipt(K,x) | Knipt(x,x) <-', '<- Knipt(K,x) & Knipt(x,x)'], 'Kapper K knipt iedereen die zichzelf niet knipt, en niemand anders. Bewijs dat zo’n kapper niet bestaat. Je hebt hier factoring nodig.', [[1], [2], [3, 4]]],
};
deel(6, 11, 'resolution', 'Resolution met variabelen', {
  lead: 'Resolution werkt zoals in les 5. De twee atoms die wegvallen, hoeven nu niet meer gelijk te zijn: het volstaat dat je ze kan unificeren.',
  bron: 'Russell &amp; Norvig §9.5.2 · Slides 06 · Formularium 9',
  bouw(root) {
    tekst(root, `<h2>Eén stap</h2>
      <p>Je hebt <code>Moeilijk(x) ← Geeft(Kim,x)</code> en <code>Geeft(Kim,AI) ← true</code>. Het atom Geeft staat in de ene clause rechts van de pijl en in de andere links. De mgu van <code>Geeft(Kim,x)</code> en <code>Geeft(Kim,AI)</code> is {x/AI}. Beide atoms vallen weg, en op wat overblijft pas je de mgu toe. Je krijgt <code>Moeilijk(AI) ← true</code>.</p>
      ${kader('Resolution', '<ol><li>Hernoem de variabelen, zodat de twee clauses geen variabelen delen.</li><li>Kies een atom links van de pijl in de ene clause en een atom rechts in de andere, en zoek hun mgu.</li><li>Schrap die twee atoms, voeg de rest samen en pas de mgu toe op alles.</li></ol>')}
      <h2>Waarom eerst hernoemen?</h2>
      <p>Neem <code>Kent(An,x) ← true</code>: An kent iedereen. Neem ook <code>false ← Kent(x,Bo)</code>: niemand kent Bo. Samen kan dat niet. Toch kan je <code>Kent(An,x)</code> en <code>Kent(x,Bo)</code> niet unificeren, want x zou tegelijk An en Bo moeten zijn. De twee x’en hebben echter niets met elkaar te maken. Schrijf je in de tweede clause y, dan vind je {y/An, x/Bo} en krijg je <code>false ← true</code>.</p>
      ${kader('Neem telkens een nieuwe kopie', '<p>Gebruik je een clause een tweede keer, of combineer je ze met een clause die ervan afgeleid is, hernoem dan opnieuw haar variabelen.</p>', 'let')}
      <h2>Bewijzen</h2>
      <p>Om KB ⊨ φ te bewijzen, voeg je ¬φ toe aan de knowledge base, zet je alles om naar clauses, en zoek je de empty clause <code>false ← true</code>. Dat is dezelfde methode als in les 5.</p>`);
    check(root, 'Wat krijg je uit Moe(x) ← Student(x) ∧ Lui(x) en Student(Lou) ← true?', [
      [C6('Moe(x) ← Lui(x)'), 'Je moet {x/Lou} ook toepassen op wat overblijft.'], [C6('Moe(Lou) ← true'), 'Lui(x) blijft staan. Enkel Student valt weg.'], [C6('Moe(Lou) ← Lui(Lou)'), 'Student valt weg, en x wordt overal Lou.'],
    ], 2);
  },
});

deel(6, 12, 'factoring', 'Factoring', {
  lead: 'Soms vind je met resolution alleen geen bewijs. Je hebt dan een tweede regel nodig: <b>factoring</b>.',
  bron: 'Russell &amp; Norvig §9.5.2 · Slides 06 · Formularium 9',
  bouw(root) {
    tekst(root, `<h2>Een bewijs dat vastloopt</h2>
      <p>In een dorp knipt kapper K iedereen die zichzelf niet knipt, en niemand anders. Knipt K zichzelf? Zo ja, dan mag dat niet. Zo niet, dan moet het juist wel. Zo’n kapper kan dus niet bestaan. In clauses:</p>
      <ol><li><code>Knipt(K,x) ∨ Knipt(x,x) ← true</code></li><li><code>false ← Knipt(K,x) ∧ Knipt(x,x)</code></li></ol>
      <p>Resolution schrapt één atom uit elke clause. Uit twee clauses met twee atoms krijg je dus opnieuw een clause met twee atoms. Zo kom je nooit bij de empty clause.</p>
      <h2>De regel</h2>
      <p>Vul in clause 1 voor x de kapper K in. Er staat dan twee keer <code>Knipt(K,K)</code>, en één keer volstaat. Clause 1 wordt <code>Knipt(K,K) ← true</code>.</p>
      ${kader('Factoring', '<p>Staan er aan <b>dezelfde kant</b> van de pijl twee atoms die je kan unificeren, dan mag je hun mgu toepassen op de hele clause en het dubbele atom schrappen.</p>')}`);
    const { uit } = bewijs(KB6.kapper[1], [{ f: 1, z: 'k', p: 'Knipt' }, { f: 2, z: 'l', p: 'Knipt' }, { r: [3, 4], p: 'Knipt' }]);
    add(root, `<section class="vak"><h2>Het volledige bewijs</h2>${tabel(['', 'Clause', 'Waar komt ze vandaan?'], [...KB6.kapper[1].map((c, i) => [i + 1, C6(schrijfClause(leesClause(c))), 'gegeven']), ...uit.map((q, i) => [i + 3, C6(schrijfClause(q.n)), q.b ? 'resolution van 3 en 4' : `factoring van ${q.i} met ${C6(schrijfMgu(q.m))}`])])}</section>`);
    tekst(root, `${kader('Kijk na elke stap', '<p>Staat er in de nieuwe clause twee keer hetzelfde predicate aan dezelfde kant, ga dan na of je factoring kan toepassen. Die stap wordt snel vergeten.</p>', 'let')}
      <p>Factoring geeft een <b>nieuwe</b> clause. De oude blijft gelden, en soms heb je die later nog nodig. Uit <code>Kent(x,An) ∨ Kent(Bo,y)</code> volgt bijvoorbeeld <code>Kent(Bo,An)</code>, maar de eerste clause zegt meer.</p>`);
    check(root, 'Op welke clause kan je factoring toepassen?', [
      [C6('P(x) ← P(A)'), 'De twee atoms staan aan een andere kant van de pijl.'], [C6('P(A) ∨ P(B) ← true'), 'A en B zijn verschillende constants, dus je kan de atoms niet unificeren.'], [C6('false ← P(x,A) ∧ P(B,y)'), 'De mgu is {x/B, y/A}. Je krijgt false ← P(B,A).'],
    ], 2);
  },
});

deel(6, 13, 'bewijzen', 'Volledige bewijzen', {
  lead: 'Nu komt alles samen: vertalen, omzetten naar clauses, en zoeken naar de empty clause.',
  bron: 'Russell &amp; Norvig §9.5.3 · Slides 06',
  bouw(root) {
    tekst(root, `<h2>Is Lou moe?</h2><p>We nemen het verhaal uit deel 6. Zin 3 geeft twee clauses, met de Skolem function f. Hier is f(x) het vak van Kim dat student x volgt.</p>`);
    const st = [{ r: [1, 6], p: 'Moe', u: 'is Lou een student die een moeilijk vak volgt, dan klopt er iets niet.' }, { r: [5, 7], p: 'Student' }, { r: [4, 8], p: 'Volgt', u: 'voor y nemen we het vak dat Lou bij Kim volgt.' }, { r: [5, 9], p: 'Student' }, { r: [2, 10], p: 'Moeilijk' }, { r: [3, 11], p: 'Geeft' }, { r: [5, 12], p: 'Student' }];
    const stop = bewijsTab({ inleiding: 'De laatste rij is de negation van de vraag.', zinnen: [...VERHAAL.map(([z, f], i) => [z, F6(f), [[1], [2], [3, 4], [5]][i]]), ['Lou is <b>niet</b> moe.', '¬Moe(Lou)', [6]]], basis: KB6.lou[1], doel: '<p>We bewijzen <b>Moe(Lou)</b>.</p>', stappen: st, slot: 'Lou is dus moe.' })(root);
    tekst(root, `<h2>Probeer zelf</h2><p>Klik op twee clauses voor resolution. Klik op één clause en dan op Factoring om factoring toe te passen. Variabelen worden vanzelf hernoemd.</p>`);
    const el = add(root, `<section class="vak spel">${spelkop('Zoek de empty clause')}<div data-k></div><p data-uitleg style="margin:0"></p><div class="zinnen ruim6" data-z></div><div class="bericht" role="status"></div>${spelvoet({ extra: '<button type="button" data-fac>Factoring</button>' })}</section>`);
    let S0, K, een, prob; const leeg = c => !c.k.length && !c.l.length, toon = c => C6(schrijfClause(c));
    const teken = (t = '', soort = '') => {
      const klaar = K.some(q => leeg(q.c)); $('[data-z]', el).innerHTML = K.map((q, i) => `<button type="button" data-i="${i}" class="${i === een ? 'gekozen' : leeg(q.c) ? 'juist' : ''}" aria-pressed="${i === een}"><span class="zacht">${i + 1}</span>${toon(q.c)}<small>${q.van ? q.van.length > 1 ? `uit ${q.van.join(' en ')}` : `factoring ${q.van[0]}` : 'gegeven'}</small></button>`).join('');
      $('[data-terug]', el).disabled = $('[data-opnieuw]', el).disabled = K.length === S0.length; $('[data-los]', el).disabled = klaar; $('[data-fac]', el).disabled = klaar || een === null; losKnop(el);
      meld(el, klaar ? 'goed' : soort, klaar ? 'Je hebt de empty clause gevonden, dus het bewijs is klaar.' : t || (een === null ? 'Kies een eerste clause.' : 'Kies een tweede clause, of klik op Factoring.'), '', aantal(K.length - S0.length, 'stap', 'stappen'));
    };
    /* i, j vanaf 0; zonder j is het factoring */
    const doe = (i, j) => {
      const R = j === undefined ? Fol.factoren(K[i].c) : Fol.resolventen(K[i].c, K[j].c); een = null;
      if (!R.length) return teken(j === undefined ? `In clause ${i + 1} staan geen twee atoms aan dezelfde kant die je kan unificeren.` : `In clauses ${i + 1} en ${j + 1} kan je geen atom links van de pijl unificeren met een atom rechts.`, 'laat');
      const nieuw = R.filter(r => !Fol.altijdWaar(r.c) && !K.some(q => schrijfClause(Fol.net(q.c)) === schrijfClause(r.c))); if (!nieuw.length) return teken(`Dat geeft ${toon(R[0].c)}. ${Fol.altijdWaar(R[0].c) ? 'Die clause is altijd waar en helpt niet.' : 'Die clause heb je al.'}`, 'laat');
      const r = nieuw[0]; K.push({ c: r.c, van: j === undefined ? [i + 1] : [i + 1, j + 1] }); teken(`Clause ${K.length} is ${toon(r.c)}, met mgu ${C6(toonSub(r.m))}.`);
    };
    keuze($('[data-k]', el), 'Probleem', Object.entries(KB6).map(([k, v]) => [k, v[0]]), 'bellen', k => { prob = k; S0 = KB6[k][1].map(leesClause); K = S0.map(c => ({ c })); een = null; $('[data-uitleg]', el).innerHTML = KB6[k][2]; teken(); });
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.i) { const i = +b.dataset.i; if (K.some(q => leeg(q.c))) return; if (een === null) { een = i; teken(); } else if (een === i) { een = null; teken(); } else doe(een, i); $(`[data-i="${i}"]`, el)?.focus({ preventScroll: true }); }
      else if (b.hasAttribute('data-fac')) doe(een); else if (b.hasAttribute('data-terug')) { K.pop(); een = null; teken(); } else if (b.hasAttribute('data-opnieuw')) { K.length = S0.length; een = null; teken(); }
      else if (b.hasAttribute('data-los')) { K.length = S0.length; KB6[prob][3].forEach(([i, j]) => doe(i - 1, j && j - 1)); }
    });
    tekst(root, `<h2>Bewezen, maar je weet niet wie</h2>
      <p>Bij “Wie belt wie?” is An een student en Cas niet. An belt Bo, en Bo belt Cas. Van Bo weet je niets. Toch belt er zeker een student naar iemand die geen student is:</p>
      <ul><li>Is Bo geen student, dan belt An naar zo iemand.</li><li>Is Bo wel een student, dan belt Bo naar Cas.</li></ul>
      <p>In het bewijs gebruik je clause 5, de negation van de vraag, daarom <b>twee keer</b>: één keer voor elk geval. Het bewijs zegt dus dat er zo’n paar bestaat, maar niet welk.</p>`);
    check(root, 'Je wil ∃x Moe(x) bewijzen. Welke clause voeg je toe?', [
      [C6('false ← Moe(x)'), 'De negation is ¬∃x Moe(x), en dat is ∀x ¬Moe(x).'], [C6('false ← Moe(A)'), 'Je zou een Skolem constant enkel gebruiken voor ∃. Na de negation staat er ∀.'], [C6('Moe(x) ← true'), 'Dit zegt dat iedereen moe is. Je moet de negation toevoegen.'],
    ], 0);
    return stop;
  },
});

deel(6, 14, 'eigenschappen', 'Wat kan je bewijzen?', {
  lead: 'Volgt een formule uit de knowledge base, dan bestaat er een bewijs. Volgt ze niet, dan kan het zoeken eindeloos duren.',
  bron: 'Russell &amp; Norvig §9.1–9.5 · Slides 06',
  bouw(root) {
    tekst(root, `<h2>Sound en refutation-complete</h2>
      <ul><li>Resolution en factoring zijn <b>sound</b>: elke nieuwe clause volgt uit de vorige.</li><li>Samen zijn ze <b>refutation-complete</b>: is een verzameling clauses unsatisfiable, dan kan je altijd de empty clause afleiden. Zonder factoring klopt dat niet, zoals je bij de kapper zag.</li></ul>
      <h2>Soms stopt het niet</h2>
      <p>In les 5 waren er maar eindig veel clauses mogelijk, dus stopte resolution altijd. Met functions kan je steeds grotere terms maken. Neem deze twee clauses, waarbij opv(x) het getal na x is:</p>
      <p class="formule"><code>Getal(Nul) ← true</code><br><code>Getal(opv(x)) ← Getal(x)</code></p>
      <p>Daaruit volgt <code>Getal(opv(Nul))</code>, dan <code>Getal(opv(opv(Nul)))</code>, enzovoort. Vraag je of <code>Getal(Lou)</code> volgt, dan kan je blijven afleiden zonder ooit een antwoord te krijgen.</p>
      ${kader('Semi-decidable', '<p>Entailment in first-order logic is <b>semi-decidable</b>. Er is een algoritme dat altijd “ja” antwoordt als KB ⊨ φ. Er is geen algoritme dat ook altijd “nee” antwoordt als φ niet volgt. In propositional logic bestaat zo’n algoritme wel, bijvoorbeeld de truth table.</p>')}
      <p>Krijg je na lang zoeken nog geen antwoord, dan weet je dus niet of φ niet volgt, of dat je gewoon nog niet lang genoeg gezocht hebt.</p>
      <h2>Forward en backward chaining</h2>
      <p>Een <b>definite clause</b> heeft precies één atom links van de pijl. Heeft je knowledge base enkel zulke clauses, dan werken ook forward en backward chaining uit les 5. Bij elke stap unificeer je nu de voorwaarden van een regel met wat je al weet. De programmeertaal <b>Prolog</b> werkt met backward chaining.</p>
      <p>Het verhaal van Lou bestaat, zonder de negation, enkel uit definite clauses. Met forward chaining begin je bij <code>Student(Lou)</code>:</p>`);
    add(root, `<section class="vak">${tabel(['Regel', 'Substitution', 'Nieuw'], [['Volgt(x,f(x)) ← Student(x)', '{x/Lou}', 'Volgt(Lou,f(Lou))'], ['Geeft(Kim,f(x)) ← Student(x)', '{x/Lou}', 'Geeft(Kim,f(Lou))'], ['Moeilijk(x) ← Geeft(Kim,x)', '{x/f(Lou)}', 'Moeilijk(f(Lou))'], ['Moe(x) ← Student(x) ∧ Volgt(x,y) ∧ Moeilijk(y)', '{x/Lou, y/f(Lou)}', 'Moe(Lou)']].map(r => r.map(C6)))}</section>`);
    check(root, 'Een programma zoekt al een uur naar een bewijs voor KB ⊨ φ en vindt niets. Wat weet je?', [
      ['φ volgt niet uit KB', 'Misschien heeft het bewijs gewoon meer stappen nodig.'], ['Nog niets', 'Volgt φ wel, dan vindt een volledige zoekmethode ooit een bewijs. Je weet alleen niet wanneer.'], ['¬φ volgt uit KB', 'Het kan ook dat φ en ¬φ allebei niet volgen.'],
    ], 1);
  },
});

/* Les 5 · deel 2 tot 5: syntax, betekenis, vertalen en soorten formules */
/* Boom van een formule. m: model om uit te rekenen, of null */
function formuleBoom(f, m) {
  const ouders = new Map(), kn = new Map();
  (function ga(g, id, o) { ouders.set(id, o); const w = m && g.v(m); kn.set(id, { cls: m ? (w ? 'doel' : 'afgekeurd') : g.x ? 'wacht' : 'klaar', tekst: m ? [g.x || g.op, w ? 'waar' : 'onwaar'] : [g.x || g.op] }); if (g.a) ga(g.a, `${id}a`, id); if (g.b) ga(g.b, `${id}b`, id); })(f, 'r', null);
  const p = plan(ouders, 54, 12, 58); return boomSvg(p, kn, { schaal: 1.2, hk: m ? 38 : 32, min: Math.min(p.breed, 300), aria: `Ontleding van ${schrijf(f)}` });
}
deel(5, 2, 'syntax', 'Formules schrijven', {
  lead: 'In propositional logic schrijf je elke zin als een <b>formule</b>. De <b>syntax</b> zegt welke formules je mag schrijven. Of een formule waar is, bekijken we in het volgende deel.',
  bron: 'Russell &amp; Norvig §7.3, 7.4.1 · Slides 05',
  bouw(root) {
    tekst(root, `<h2>Atoms</h2>
      <p>Schrijf bijvoorbeeld R voor “het regent”. R is een <b>atom</b>: een naam voor één bewering, die waar of onwaar is.</p>
      <p>Een atom is één geheel. In de grot schrijven we P₁₂ voor “er is een put in kolom 1, rij 2”. Wij lezen daar een kolom en een rij in, maar voor de logica is P₁₂ enkel een naam. Uit P₁₂ kan je dus niet afleiden dat het over kolom 1 gaat.</p>
      <h2>Connectives</h2><p>Een <b>connective</b> is een teken waarmee je van atoms een grotere formule maakt. Er zijn er vijf:</p>`);
    add(root, `<section class="vak">${tabel(['Teken', 'Naam', 'Lees als'], [['<code>¬A</code>', 'negation', 'niet A'], ['<code>A ∧ B</code>', 'conjunction', 'A en B'], ['<code>A ∨ B</code>', 'disjunction', 'A of B (of allebei)'], ['<code>A ⇒ B</code>', 'implication', 'als A, dan B'], ['<code>A ⇔ B</code>', 'equivalence', 'A precies wanneer B']])}<p class="zacht" style="margin-top:10px">De slides schrijven → en ↔ in plaats van ⇒ en ⇔. Verder bestaan er twee vaste formules: ⊤ is altijd waar en ⊥ altijd onwaar.</p></section>`);
    tekst(root, `<h2>Welk teken eerst?</h2>
      <p>Bij 2 + 3 · 4 reken je eerst de vermenigvuldiging uit. Ook voor connectives is er een vaste volgorde: eerst ¬, dan ∧, dan ∨, dan ⇒ en als laatste ⇔. Daarom betekent <code>¬A ∧ B ∨ C ⇒ D</code> hetzelfde als <code>(((¬A) ∧ B) ∨ C) ⇒ D</code>.</p>
      <p>Typ een formule en bekijk uit welke delen ze bestaat. De connective bovenaan in de boom komt als laatste aan de beurt.</p>`);
    formuleVeld(demo(root, 'Ontleed een formule', '<p>Je kan ook <code>! &amp; | =&gt; &lt;=&gt;</code> typen.</p>'), 'f-syntax', '¬A ∧ B ∨ C ⇒ D', f => formuleBoom(f), 6, [['Voorbeeld', '¬A ∧ B ∨ C ⇒ D'], ['Met haakjes', '¬(A ∧ (B ∨ C)) ⇒ D'], ['Grot', 'B₂₁ ⇔ P₁₁ ∨ P₂₂ ∨ P₃₁']]);
    tekst(root, `<h2>Drie begrippen voor de rest van de les</h2>
      <ul><li>Een <b>literal</b> is een atom of de negation van een atom, zoals A of ¬A.</li><li>Een <b>clause</b> bestaat uit literals met ∨ ertussen, zoals A ∨ ¬B ∨ C.</li><li>Een <b>knowledge base</b> is een verzameling formules die allemaal waar moeten zijn.</li></ul>`);
    check(root, 'Hoe lees je ¬A ∨ B?', [
      ['niet (A of B)', 'Daarvoor heb je haakjes nodig: ¬(A ∨ B).'], ['(niet A) of B', '¬ bindt sterker dan ∨.'], ['Dat mag niet zonder haakjes', 'De volgorde van de connectives ligt vast, dus haakjes zijn hier niet nodig.'],
    ], 1);
  },
});

deel(5, 3, 'betekenis', 'Waar of onwaar?', {
  lead: 'De <b>semantiek</b> zegt wat een formule betekent. Ze legt vast in welke mogelijke werelden de formule waar is.',
  bron: 'Russell &amp; Norvig §7.4.2 · Slides 05',
  bouw(root) {
    tekst(root, `<h2>Interpretations</h2>
      <p>Een <b>interpretation</b> geeft elk atom een waarde: waar (T, van true) of onwaar (F, van false). Elke interpretation beschrijft dus één mogelijke wereld. Elk atom heeft twee mogelijke waarden, dus met n atoms zijn er 2<sup>n</sup> interpretations.</p>
      <p>Ken je de waarden van de atoms, dan kan je de waarde van elke formule uitrekenen. Deze tabel toont het resultaat voor elke connective. Zo’n tabel met alle interpretations heet een <b>truth table</b>.</p>`);
    add(root, `<section class="vak">${waarheidstabel(['A', 'B'], ['¬A', 'A ∧ B', 'A ∨ B', 'A ⇒ B', 'A ⇔ B'])}</section>`);
    tekst(root, `<h2>De implication</h2>
      <p>“Als het regent, neem ik een paraplu.” Die zin is enkel gelogen als het regent en ik géén paraplu heb. Regent het niet, dan zegt de zin niets over mijn paraplu. Dan heb ik dus niet gelogen, met of zonder paraplu.</p>
      <p>Daarom is A ⇒ B <b>enkel onwaar als A waar is en B onwaar</b>. Is A onwaar, dan is de implication altijd waar. A hoeft ook niet de oorzaak van B te zijn. “5 is oneven ⇒ Tokio ligt in Japan” is waar, omdat beide delen waar zijn.</p>
      <h2>Reken zelf</h2><p>Klik op een atom om zijn waarde te veranderen. Je leest de boom van onder naar boven: eerst de atoms, en bovenaan de waarde van de hele formule.</p>`);
    const z = demo(root, 'Reken een formule uit'), F = ['(A ⇒ B) ∧ ¬B', '¬(A ∧ B) ⇔ ¬A ∨ ¬B', '((A ∨ B) ⇔ (C ∨ D)) ∧ ¬C']; let f, m;
    keuze(z, 'Formule', F.map((x, i) => [i, x]), 0, i => { f = lees(F[i]); m = Object.fromEntries(letters(f).map((x, k) => [x, k % 2 === 0])); teken(); });
    function teken() {
      const u = $('[data-uit]', z) || add(z, '<div data-uit class="spel" style="margin-top:12px"><div class="rij" data-l></div><div data-b></div><div class="bericht" role="status"></div></div>');
      $('[data-l]', u).innerHTML = letters(f).map(x => `<button type="button" style="min-width:112px" data-a="${x}" aria-pressed="${m[x]}" class="${m[x] ? 'juist' : 'fout'}">${x} = ${m[x] ? 'waar' : 'onwaar'}</button>`).join('');
      $('[data-b]', u).innerHTML = formuleBoom(f, m); const w = f.v(m), n = werelden(letters(f)).filter(f.v).length;
      meld(u, w ? 'goed' : 'laat', w ? 'Waar: deze interpretation is een <b>model</b> van de formule.' : 'Onwaar: dit is geen model.', '', `${n} van ${2 ** letters(f).length} zijn een model`);
    }
    z.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const x = b.dataset.a; m[x] = !m[x]; teken(); $(`[data-a="${x}"]`, z).focus({ preventScroll: true }); });
    tekst(root, kader('Model', '<p>We schrijven φ (phi) voor een willekeurige formule. Een interpretation I is een <b>model</b> van φ als φ waar is in I. Je schrijft <b>I ⊨ φ</b> en zegt: “I vervult φ”. Een model van een knowledge base maakt <b>alle</b> formules erin waar.</p>'));
    check(root, 'Neem A = onwaar en B = onwaar. Welke formule is waar?', [
      ['A ∨ B', 'Minstens één van de twee moet waar zijn.'], ['A ⇒ B', 'A is onwaar, dus de implication is waar.'], ['¬A ∧ B', 'B is onwaar, dus de conjunction ook.'],
    ], 1);
  },
});

/* Drie poorten, en elk bord liegt */
const POORT = { v: ['R', 'G', 'B'], kb: ['R ∨ G', '¬R ∨ B', '¬G ∨ B'] };
deel(5, 4, 'vertalen', 'Van zinnen naar logica', {
  lead: 'Voor een agent kan redeneren, moet je zijn kennis eerst als formules opschrijven. Dat heet <b>knowledge engineering</b>.',
  bron: 'Russell &amp; Norvig §7.4.3 · Slides 05',
  bouw(root) {
    tekst(root, `<h2>Stappenplan</h2>
      <ol><li>Bepaal welke vragen je wil kunnen beantwoorden.</li><li>Kies de atoms, en schrijf op wat elk atom betekent.</li><li>Schrijf de algemene regels als formules.</li><li>Schrijf als formules wat je weet over dit ene geval.</li><li>Stel je vraag: welke formule wil je controleren?</li></ol>
      <h2>Voorbeeld 1: drie poorten</h2>
      <p>Je zoekt een uitweg. Er zijn drie poorten, en achter een of meer ervan ligt de uitgang. Op elke poort hangt een bord. <b>Alle borden liegen.</b></p>`);
    add(root, `<section class="vak"><div class="poorten"><div style="--k:#d13438"><b>Rode poort</b><p>“Rood en groen leiden geen van beide naar buiten.”</p></div><div style="--k:#2f8f46"><b>Groene poort</b><p>“Rood leidt naar buiten, maar blauw niet.”</p></div><div style="--k:var(--merk)"><b>Blauwe poort</b><p>“Groen leidt naar buiten, maar blauw niet.”</p></div></div></section>`);
    tekst(root, `<p>We kiezen drie atoms. R betekent “de rode poort leidt naar buiten”. G en B betekenen hetzelfde voor de groene en de blauwe poort. Wat op een bord staat, is niet waar. Daarom schrijven we de tekst van het bord als formule en zetten we er ¬ voor:</p>`);
    add(root, `<section class="vak">${tabel(['Bord', 'Het bord liegt', 'Eenvoudiger'], [['Rood', '<code>¬(¬R ∧ ¬G)</code>', '<code>R ∨ G</code>'], ['Groen', '<code>¬(R ∧ ¬B)</code>', '<code>¬R ∨ B</code>'], ['Blauw', '<code>¬(G ∧ ¬B)</code>', '<code>¬G ∨ B</code>']])}</section>`);
    quiz(root, 'Welke poort neem je?', [{ v: 'Bekijk daarna pas de tabel hieronder.', juist: 2, uitleg: 'Rood of groen leidt naar buiten. In beide gevallen doet blauw dat ook.', opties: [['Rood', 'Dat is mogelijk, maar niet zeker.'], ['Groen', 'Dat is mogelijk, maar niet zeker.'], ['Blauw']] }]);
    const alles = m => POORT.kb.every(f => lees(f).v(m));
    add(root, `<section class="vak"><details><summary>Toon de truth table</summary><div style="margin-top:10px">${waarheidstabel(POORT.v, POORT.kb, { rij: m => alles(m) ? 'class="hier"' : '', kop: '<th scope="col">alles samen</th>', extra: m => tf(alles(m)) })}</div><p>Er zijn drie modellen. In alle drie is B waar. R en G zijn dat niet overal.</p></details></section>`);
    tekst(root, `<h2>Voorbeeld 2: de grot</h2>
      <p>Het atom P₁₂ betekent “er is een put in (1,2)”. Het atom B₁₁ betekent “er is wind in (1,1)”, met de B van breeze.</p>
      <ul><li>De regel is: er is wind in (1,1) precies wanneer er een put naast ligt. Als formule: <code>B₁₁ ⇔ (P₁₂ ∨ P₂₁)</code>.</li><li>Het percept is: er is geen wind in (1,1). Als formule: <code>¬B₁₁</code>.</li></ul>
      <p>We gebruiken ⇔ en niet ⇒. De formule <code>B₁₁ ⇒ (P₁₂ ∨ P₂₁)</code> zegt enkel wat er geldt als er wind is. Is er geen wind, dan is die formule altijd waar, en kan je er niet uit besluiten dat (1,2) geen put heeft.</p>
      <h2>Voorbeeld 3: iets dat verandert</h2>
      <p>Een verkeerslicht heeft op elk moment één kleur. Een atom heeft één vaste waarde, dus je hebt voor elk moment k aparte atoms nodig: Gₖ, Oₖ en Rₖ voor groen, oranje en rood. “Na groen blijft het groen of wordt het oranje” wordt dan:</p>
      <p class="formule">G<sub>k−1</sub> ⇒ (G<sub>k</sub> ∨ O<sub>k</sub>)</p>
      <p>Je schrijft die formule opnieuw voor elke k, want propositional logic heeft geen manier om “op elk moment” te zeggen.</p>`);
    quiz(root, 'Vertaal', [
      { v: 'R: het regent. P: ik neem een paraplu. “Ik neem enkel een paraplu als het regent.”', juist: 1, uitleg: 'Heb ik een paraplu, dan regent het zeker. Maar bij regen kan ik hem ook vergeten.', opties: [['R ⇒ P', 'Dit zegt dat ik bij regen altijd een paraplu neem. Dat staat er niet.'], ['P ⇒ R'], ['R ⇔ P', 'Dit is te veel: het zegt ook dat ik bij regen altijd een paraplu neem.']] },
      { v: 'K: koffie. T: thee. “Je krijgt koffie of thee, maar niet allebei.”', juist: 2, uitleg: 'De gewone ∨ laat allebei toe, dus dat moet je apart uitsluiten.', opties: [['K ∨ T', 'Dit laat ook allebei toe.'], ['¬(K ∧ T)', 'Dit laat ook geen van beide toe.'], ['(K ∨ T) ∧ ¬(K ∧ T)']] },
      { v: 'A: geslaagd. S: gestudeerd. “Zonder studeren slaag je niet.”', juist: 0, uitleg: 'Dit is hetzelfde als A ⇒ S.', opties: [['¬S ⇒ ¬A'], ['S ⇒ A', 'Studeren garandeert hier niets.'], ['¬S ∧ ¬A', 'Dit zegt dat je niet gestudeerd hebt én niet geslaagd bent.']] },
    ]);
  },
});

deel(5, 5, 'soorten', 'Satisfiable, valid, equivalent', {
  lead: 'Sommige formules zijn waar in elke interpretation, andere in geen enkele. De meeste formules zijn waar in sommige interpretations en onwaar in andere.',
  bron: 'Russell &amp; Norvig §7.5 · Slides 05',
  bouw(root) {
    tekst(root, '<h2>Vier begrippen</h2>');
    add(root, `<section class="vak">${tabel(['Een formule is …', 'als ze waar is in …', 'Voorbeeld'], [['<b>satisfiable</b>', 'minstens één interpretation', '<code>A ∧ B</code>'], ['<b>unsatisfiable</b>', 'geen enkele', '<code>A ∧ ¬A</code>'], ['<b>falsifiable</b>', 'niet alle interpretations', '<code>A ∧ B</code>'], ['<b>valid</b> (tautology)', 'alle interpretations', '<code>A ∨ ¬A</code>']])}</section>`);
    tekst(root, `<p>Is φ waar in elke interpretation, dan is ¬φ waar in geen enkele. Daarom geldt: φ is valid precies wanneer ¬φ unsatisfiable is. Met een methode die unsatisfiable controleert, kan je dus ook valid controleren.</p>
      <h2>Controleren met een truth table</h2><p>Maak een rij voor elke interpretation. De laatste kolom toont de waarde van de hele formule. Staat daar overal T, dan is de formule valid. Staat er nergens T, dan is ze unsatisfiable.</p>`);
    formuleVeld(demo(root, 'Welke soort is het?'), 'f-soort', '((P ∨ H) ∧ ¬H) ⇒ P', f => {
      const v = letters(f), M = werelden(v), n = M.filter(f.v).length, s = n === M.length ? ['goed', 'Valid', ', en dus ook satisfiable'] : n ? ['', 'Satisfiable', ', maar niet valid'] : ['laat', 'Unsatisfiable', '']; const delen = []; (function ga(g) { if (g.x) return; ga(g.a); if (g.b) ga(g.b); const t = schrijf(g); if (!delen.includes(t)) delen.push(t); })(f);
      return `<div class="bericht ${s[0]}"><div><b>${s[1]}</b>${s[2]}: waar in ${n} van de ${M.length} interpretations.</div></div><div style="margin-top:12px">${waarheidstabel(v, delen)}</div>`;
    }, 4, [['Voorbeeld', '((P ∨ H) ∧ ¬H) ⇒ P'], ['Tegenspraak', '(A ⇒ B) ∧ A ∧ ¬B'], ['Ertussen', '(A ∨ B) ⇒ A']]);
    tekst(root, `<p>Met n atoms heeft de tabel 2<sup>n</sup> rijen. Bij 30 atoms is dat al meer dan een miljard.</p>
      <h2>Equivalent formules</h2>
      ${kader('Logically equivalent', '<p>Twee formules φ (phi) en ψ (psi) zijn <b>equivalent</b> als ze in elke interpretation dezelfde waarde hebben. Je schrijft φ ≡ ψ. In een grotere formule mag je de ene dan altijd vervangen door de andere.</p>')}
      <p>Deze equivalences gebruiken we in de volgende delen:</p>`);
    add(root, `<section class="vak">${tabel(['Regel', 'Equivalence'], [['Implication wegwerken', '<code>a ⇒ b ≡ ¬a ∨ b</code>'], ['Contraposition', '<code>a ⇒ b ≡ ¬b ⇒ ¬a</code>'], ['Equivalence wegwerken', '<code>a ⇔ b ≡ (a ⇒ b) ∧ (b ⇒ a)</code>'], ['Double negation', '<code>¬¬a ≡ a</code>'], ['De Morgan', '<code>¬(a ∧ b) ≡ ¬a ∨ ¬b</code>'], ['De Morgan', '<code>¬(a ∨ b) ≡ ¬a ∧ ¬b</code>'], ['Distributivity', '<code>a ∨ (b ∧ c) ≡ (a ∨ b) ∧ (a ∨ c)</code>'], ['Distributivity', '<code>a ∧ (b ∨ c) ≡ (a ∧ b) ∨ (a ∧ c)</code>']])}<p class="zacht" style="margin-top:10px">Het teken ≡ is geen connective en staat dus nooit in een formule. Het zegt iets <b>over</b> twee formules.</p></section>`);
    check(root, 'φ is satisfiable. Wat weet je over ¬φ?', [
      ['¬φ is unsatisfiable', 'Dat klopt enkel als φ valid is.'], ['¬φ is niet valid', 'Er is een interpretation waarin φ waar is. In die interpretation is ¬φ onwaar.'], ['¬φ is ook satisfiable', 'Niet als φ valid is.'],
    ], 1);
  },
});

/* Les 5 · deel 2 tot 5: syntax, betekenis, vertalen en soorten formules */
/* Boom van een formule. m: model om uit te rekenen, of null */
function formuleBoom(f, m) {
  const ouders = new Map(), kn = new Map();
  (function ga(g, id, o) { ouders.set(id, o); const w = m && g.v(m); kn.set(id, { cls: m ? (w ? 'doel' : 'afgekeurd') : g.x ? 'wacht' : 'klaar', tekst: m ? [g.x || g.op, w ? 'waar' : 'onwaar'] : [g.x || g.op] }); if (g.a) ga(g.a, `${id}a`, id); if (g.b) ga(g.b, `${id}b`, id); })(f, 'r', null);
  const p = plan(ouders, 54, 12, 58); return boomSvg(p, kn, { schaal: 1.2, hk: m ? 38 : 32, min: Math.min(p.breed, 300), aria: `Ontleding van ${schrijf(f)}` });
}
deel(5, 2, 'syntax', 'Formules schrijven', {
  lead: 'De syntax zegt welke zinnen je mag schrijven. Over waar of onwaar gaat het nog niet.',
  bron: 'Russell &amp; Norvig §7.3, 7.4.1 · Slides 05',
  bouw(root) {
    tekst(root, `<h2>Atomen</h2>
      <p>Een <b>atoom</b> is een letter die voor één bewering staat. Die is waar of onwaar, iets anders bestaat niet. Voorbeeld: R staat voor “het regent”.</p>
      <p>Je kan geen stuk uit een atoom halen. In de grot schrijven we P₁₂ voor “er is een put in kolom 1, rij 2”. Dat is gewoon één naam. De logica weet niet dat 1 en 2 getallen zijn.</p>
      <h2>Verbindingswoorden</h2><p>Met vijf tekens maak je grotere formules:</p>`);
    add(root, `<section class="vak">${tabel(['Teken', 'Naam', 'Lees als'], [['<code>¬A</code>', 'negatie', 'niet A'], ['<code>A ∧ B</code>', 'conjunctie', 'A en B'], ['<code>A ∨ B</code>', 'disjunctie', 'A of B (of allebei)'], ['<code>A ⇒ B</code>', 'implicatie', 'als A, dan B'], ['<code>A ⇔ B</code>', 'equivalentie', 'A precies wanneer B']])}<p class="zacht" style="margin-top:10px">De slides schrijven → en ↔ in plaats van ⇒ en ⇔. Verder bestaan er twee vaste formules: ⊤ is altijd waar en ⊥ altijd onwaar.</p></section>`);
    tekst(root, `<h2>Welk teken eerst?</h2>
      <p>Zonder haakjes bindt ¬ het sterkst, dan ∧, dan ∨, dan ⇒ en als laatste ⇔. Dus <code>¬A ∧ B ∨ C ⇒ D</code> betekent <code>(((¬A) ∧ B) ∨ C) ⇒ D</code>.</p>
      <p>Typ een formule en bekijk hoe ze in elkaar zit. Het teken bovenaan bindt het zwakst.</p>`);
    formuleVeld(demo(root, 'Ontleed een formule', '<p>Je kan ook <code>! &amp; | =&gt; &lt;=&gt;</code> typen.</p>'), 'f-syntax', '¬A ∧ B ∨ C ⇒ D', f => formuleBoom(f), 6, [['Voorbeeld', '¬A ∧ B ∨ C ⇒ D'], ['Met haakjes', '¬(A ∧ (B ∨ C)) ⇒ D'], ['Grot', 'B₂₁ ⇔ P₁₁ ∨ P₂₂ ∨ P₃₁']]);
    tekst(root, `<h2>Drie woorden die je veel nodig hebt</h2>
      <ul><li><b>Literal</b>: een atoom of zijn negatie, zoals A of ¬A.</li><li><b>Clause</b>: literals met ∨ ertussen, zoals A ∨ ¬B ∨ C.</li><li><b>Kennisbank</b>: een verzameling formules die allemaal waar moeten zijn.</li></ul>`);
    check(root, 'Hoe lees je ¬A ∨ B?', [
      ['niet (A of B)', 'Daarvoor heb je haakjes nodig: ¬(A ∨ B).'], ['(niet A) of B', '¬ bindt sterker dan ∨.'], ['Dat mag niet zonder haakjes', 'De volgorde ligt vast, dus het mag.'],
    ], 1);
  },
});

deel(5, 3, 'betekenis', 'Waar of onwaar?', {
  lead: 'De semantiek zegt wat een formule betekent: in welke werelden is ze waar?',
  bron: 'Russell &amp; Norvig §7.4.2 · Slides 05',
  bouw(root) {
    tekst(root, `<h2>Interpretaties</h2>
      <p>Een <b>interpretatie</b> geeft elk atoom een waarde: waar (T) of onwaar (F). Je kan ze zien als één mogelijke wereld. Met n atomen zijn er 2<sup>n</sup>.</p>
      <p>Daarna reken je elke formule uit, van klein naar groot:</p>`);
    add(root, `<section class="vak">${waarheidstabel(['A', 'B'], ['¬A', 'A ∧ B', 'A ∨ B', 'A ⇒ B', 'A ⇔ B'])}</section>`);
    tekst(root, `<h2>De implicatie</h2>
      <p>“Als het regent, neem ik een paraplu.” Wanneer heb ik gelogen? Enkel als het regent en ik géén paraplu heb. Schijnt de zon, dan heb ik mijn woord niet gebroken, wat ik ook doe.</p>
      <p>Daarom is A ⇒ B <b>enkel onwaar als A waar is en B onwaar</b>. Is A onwaar, dan is de implicatie altijd waar. Er hoeft ook geen oorzaak te zijn: “5 is oneven ⇒ Tokio ligt in Japan” is gewoon waar.</p>
      <h2>Reken zelf</h2><p>Klik op een atoom om zijn waarde te veranderen. De waarden lopen van onder naar boven.</p>`);
    const z = demo(root, 'Reken een formule uit'), F = ['(A ⇒ B) ∧ ¬B', '¬(A ∧ B) ⇔ ¬A ∨ ¬B', '((A ∨ B) ⇔ (C ∨ D)) ∧ ¬C']; let f, m;
    keuze(z, 'Formule', F.map((x, i) => [i, x]), 0, i => { f = lees(F[i]); m = Object.fromEntries(letters(f).map((x, k) => [x, k % 2 === 0])); teken(); });
    function teken() {
      const u = $('[data-uit]', z) || add(z, '<div data-uit class="spel" style="margin-top:12px"><div class="rij" data-l></div><div data-b></div><div class="bericht" role="status"></div></div>');
      $('[data-l]', u).innerHTML = letters(f).map(x => `<button type="button" data-a="${x}" aria-pressed="${m[x]}" class="${m[x] ? 'juist' : 'fout'}">${x} = ${m[x] ? 'waar' : 'onwaar'}</button>`).join('');
      $('[data-b]', u).innerHTML = formuleBoom(f, m); const w = f.v(m), n = werelden(letters(f)).filter(f.v).length;
      meld(u, w ? 'goed' : 'laat', w ? 'Waar: deze interpretatie is een <b>model</b> van de formule.' : 'Onwaar: dit is geen model.', '', `${n} van ${2 ** letters(f).length} zijn een model`);
    }
    z.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const x = b.dataset.a; m[x] = !m[x]; teken(); $(`[data-a="${x}"]`, z).focus({ preventScroll: true }); });
    tekst(root, kader('Model', '<p>Een interpretatie I is een <b>model</b> van een formule φ als φ waar is in I. Je schrijft <b>I ⊨ φ</b> en zegt: “I vervult φ”. Een model van een kennisbank maakt <b>alle</b> formules erin waar.</p>'));
    check(root, 'Neem A = onwaar en B = onwaar. Welke formule is waar?', [
      ['A ∨ B', 'Minstens één van de twee moet waar zijn.'], ['A ⇒ B', 'A is onwaar, dus de implicatie is waar.'], ['¬A ∧ B', 'B is onwaar, dus de conjunctie ook.'],
    ], 1);
  },
});

/* Drie poorten, en elk bord liegt */
const POORT = { v: ['R', 'G', 'B'], kb: ['R ∨ G', '¬R ∨ B', '¬G ∨ B'] };
deel(5, 4, 'vertalen', 'Van zinnen naar logica', {
  lead: 'Voor je kan redeneren, moet je de wereld in formules gieten. Dat heet knowledge engineering.',
  bron: 'Russell &amp; Norvig §7.4.3 · Slides 05',
  bouw(root) {
    tekst(root, `<h2>Stappenplan</h2>
      <ol><li>Wat wil je kunnen besluiten?</li><li>Kies de atomen, en schrijf op wat elk betekent.</li><li>Schrijf de algemene regels op.</li><li>Schrijf op wat je weet over dit ene geval.</li><li>Stel je vraag.</li></ol>
      <h2>Voorbeeld 1: drie poorten</h2>
      <p>Je zoekt een uitweg. Er zijn drie poorten, en achter een of meer ervan ligt de uitgang. Op elke poort hangt een bord. <b>Alle borden liegen.</b></p>`);
    add(root, `<section class="vak"><div class="poorten"><div style="--k:#d13438"><b>Rode poort</b><p>“Rood en groen leiden geen van beide naar buiten.”</p></div><div style="--k:#2f8f46"><b>Groene poort</b><p>“Rood leidt naar buiten, maar blauw niet.”</p></div><div style="--k:var(--merk)"><b>Blauwe poort</b><p>“Groen leidt naar buiten, maar blauw niet.”</p></div></div></section>`);
    tekst(root, `<p>Atomen: R, G en B, voor “de rode (groene, blauwe) poort leidt naar buiten”. Elk bord is een leugen, dus zetten we er een ¬ voor:</p>`);
    add(root, `<section class="vak">${tabel(['Bord', 'Het bord liegt', 'Eenvoudiger'], [['Rood', '<code>¬(¬R ∧ ¬G)</code>', '<code>R ∨ G</code>'], ['Groen', '<code>¬(R ∧ ¬B)</code>', '<code>¬R ∨ B</code>'], ['Blauw', '<code>¬(G ∧ ¬B)</code>', '<code>¬G ∨ B</code>']])}</section>`);
    quiz(root, 'Welke poort neem je?', [{ v: 'Bekijk daarna pas de tabel hieronder.', juist: 2, uitleg: 'Rood of groen leidt naar buiten. In beide gevallen doet blauw dat ook.', opties: [['Rood', 'Dat is mogelijk, maar niet zeker.'], ['Groen', 'Dat is mogelijk, maar niet zeker.'], ['Blauw']] }]);
    const alles = m => POORT.kb.every(f => lees(f).v(m));
    add(root, `<section class="vak"><details><summary>Toon de waarheidstabel</summary><div style="margin-top:10px">${waarheidstabel(POORT.v, POORT.kb, { rij: m => alles(m) ? 'class="hier"' : '', kop: '<th scope="col">alles samen</th>', extra: m => tf(alles(m)) })}</div><p>Er zijn drie modellen. In alle drie is B waar. R en G zijn dat niet overal.</p></details></section>`);
    tekst(root, `<h2>Voorbeeld 2: de grot</h2>
      <p>Atomen: P₁₂ is een put in (1,2) en B₁₁ is wind (breeze) in (1,1).</p>
      <ul><li>Regel: het waait in (1,1) precies wanneer er een put naast ligt: <code>B₁₁ ⇔ (P₁₂ ∨ P₂₁)</code>.</li><li>Waarneming: geen wind in (1,1): <code>¬B₁₁</code>.</li></ul>
      <p>Let op de ⇔. Met enkel <code>B₁₁ ⇒ (P₁₂ ∨ P₂₁)</code> zeg je niets over het geval zonder wind. Dan kan je niet besluiten dat (1,2) veilig is.</p>
      <h2>Voorbeeld 3: iets dat verandert</h2>
      <p>Een verkeerslicht heeft op elk moment één kleur. Neem per moment k aparte atomen: Gₖ, Oₖ en Rₖ. “Na groen blijft het groen of wordt het oranje” wordt dan:</p>
      <p class="formule">G<sub>k−1</sub> ⇒ (G<sub>k</sub> ∨ O<sub>k</sub>)</p>
      <p>Die formule schrijf je opnieuw voor elke k. Tijd zit niet in de taal zelf.</p>`);
    quiz(root, 'Vertaal', [
      { v: 'R: het regent. P: ik neem een paraplu. “Ik neem enkel een paraplu als het regent.”', juist: 1, uitleg: 'Heb ik een paraplu, dan regent het zeker. Maar bij regen kan ik hem ook vergeten.', opties: [['R ⇒ P', 'Dit zegt dat ik bij regen altijd een paraplu neem. Dat staat er niet.'], ['P ⇒ R'], ['R ⇔ P', 'Dit is te veel: het zegt ook dat ik bij regen altijd een paraplu neem.']] },
      { v: 'K: koffie. T: thee. “Je krijgt koffie of thee, maar niet allebei.”', juist: 2, uitleg: 'De gewone ∨ laat allebei toe, dus dat moet je apart uitsluiten.', opties: [['K ∨ T', 'Dit laat ook allebei toe.'], ['¬(K ∧ T)', 'Dit laat ook geen van beide toe.'], ['(K ∨ T) ∧ ¬(K ∧ T)']] },
      { v: 'A: geslaagd. S: gestudeerd. “Zonder studeren slaag je niet.”', juist: 0, uitleg: 'Dit is hetzelfde als A ⇒ S.', opties: [['¬S ⇒ ¬A'], ['S ⇒ A', 'Studeren garandeert hier niets.'], ['¬S ∧ ¬A', 'Dit zegt dat je niet gestudeerd hebt én niet geslaagd bent.']] },
    ]);
  },
});

deel(5, 5, 'soorten', 'Vervulbaar, geldig, gelijkwaardig', {
  lead: 'Sommige formules zijn altijd waar, andere nooit. De meeste zitten ertussen.',
  bron: 'Russell &amp; Norvig §7.5 · Slides 05',
  bouw(root) {
    tekst(root, '<h2>Vier woorden</h2>');
    add(root, `<section class="vak">${tabel(['Een formule is …', 'als ze waar is in …', 'Voorbeeld'], [['<b>vervulbaar</b> (satisfiable)', 'minstens één interpretatie', '<code>A ∧ B</code>'], ['<b>onvervulbaar</b>', 'geen enkele', '<code>A ∧ ¬A</code>'], ['<b>weerlegbaar</b> (falsifiable)', 'niet alle interpretaties', '<code>A ∧ B</code>'], ['<b>geldig</b> (tautologie)', 'alle interpretaties', '<code>A ∨ ¬A</code>']])}</section>`);
    tekst(root, `<p>Ze hangen samen: φ is geldig precies wanneer ¬φ onvervulbaar is. Kan je het ene controleren, dan ook het andere.</p>
      <h2>Controleren met een waarheidstabel</h2><p>Maak een rij voor elke interpretatie en kijk naar de laatste kolom.</p>`);
    formuleVeld(demo(root, 'Welke soort is het?'), 'f-soort', '((P ∨ H) ∧ ¬H) ⇒ P', f => {
      const v = letters(f), M = werelden(v), n = M.filter(f.v).length, s = n === M.length ? ['goed', 'Geldig', ', en dus ook vervulbaar'] : n ? ['', 'Vervulbaar', ', maar niet geldig'] : ['laat', 'Onvervulbaar', '']; const delen = []; (function ga(g) { if (g.x) return; ga(g.a); if (g.b) ga(g.b); const t = schrijf(g); if (!delen.includes(t)) delen.push(t); })(f);
      return `<div class="bericht ${s[0]}"><div><b>${s[1]}</b>${s[2]}: waar in ${n} van de ${M.length} interpretaties.</div></div><div style="margin-top:12px">${waarheidstabel(v, delen)}</div>`;
    }, 4, [['Voorbeeld', '((P ∨ H) ∧ ¬H) ⇒ P'], ['Tegenspraak', '(A ⇒ B) ∧ A ∧ ¬B'], ['Ertussen', '(A ∨ B) ⇒ A']]);
    tekst(root, `<p>Met n atomen heeft de tabel 2<sup>n</sup> rijen. Bij 30 atomen is dat al meer dan een miljard.</p>
      <h2>Gelijkwaardige formules</h2>
      ${kader('Logisch equivalent', '<p>φ en ψ zijn <b>equivalent</b> als ze in elke interpretatie dezelfde waarde hebben. Je schrijft φ ≡ ψ. Je mag de ene dan altijd vervangen door de andere.</p>')}
      <p>Deze heb je straks nodig:</p>`);
    add(root, `<section class="vak">${tabel(['Regel', 'Equivalentie'], [['Implicatie wegwerken', '<code>a ⇒ b ≡ ¬a ∨ b</code>'], ['Contrapositie', '<code>a ⇒ b ≡ ¬b ⇒ ¬a</code>'], ['Equivalentie wegwerken', '<code>a ⇔ b ≡ (a ⇒ b) ∧ (b ⇒ a)</code>'], ['Dubbele ontkenning', '<code>¬¬a ≡ a</code>'], ['De Morgan', '<code>¬(a ∧ b) ≡ ¬a ∨ ¬b</code>'], ['De Morgan', '<code>¬(a ∨ b) ≡ ¬a ∧ ¬b</code>'], ['Distributie', '<code>a ∨ (b ∧ c) ≡ (a ∨ b) ∧ (a ∨ c)</code>'], ['Distributie', '<code>a ∧ (b ∨ c) ≡ (a ∧ b) ∨ (a ∧ c)</code>']])}<p class="zacht" style="margin-top:10px">≡ hoort niet bij de formules zelf. Het zegt iets <b>over</b> twee formules.</p></section>`);
    check(root, 'φ is vervulbaar. Wat weet je over ¬φ?', [
      ['¬φ is onvervulbaar', 'Dat klopt enkel als φ geldig is.'], ['¬φ is niet geldig', 'φ is ergens waar, dus ¬φ is daar onwaar.'], ['¬φ is ook vervulbaar', 'Niet als φ geldig is.'],
    ], 1);
  },
});

/* Les 5 · deel 8: resolutie */
const RES = {
  poort: ['De drie poorten', 'R G, ¬R B, ¬G B, ¬B', 'Bewijs B. De laatste clause is de negation van B.', 1],
  wumpus: ['Waar zit de Wumpus?', '¬S₁₂ W₁₁ W₂₂ W₁₃, S₁₂, S₁₁ ¬W₁₁, ¬S₁₁, S₂₁ ¬W₂₂, ¬S₂₁, ¬W₁₃', 'Bewijs W₁₃: de Wumpus zit in (1,3). S staat voor stank. Er is stank in (1,2), en geen stank in (1,1) en (2,1).', 1],
  examen: ['Zoals op een examen', 'A B, ¬A C, ¬B D, ¬C ¬E, E, ¬D', 'KB = {A ∨ B, A ⇒ C, B ⇒ D, ¬(C ∧ E)}. Bewijs E ⇒ D. De negation daarvan is E ∧ ¬D, en dat zijn twee clauses.', 2],
};
deel(5, 8, 'resolutie', 'Resolution', {
  lead: 'Staat je knowledge base in CNF, dan heb je maar één afleidingsregel nodig om elke entailment te bewijzen. Die regel heet <b>resolution</b>.',
  bron: 'Russell &amp; Norvig §7.5.2 · Slides 05',
  bouw(root) {
    tekst(root, `<h2>De regel</h2>
      <p>Je weet twee dingen: “het regent of de zon schijnt” en “het regent niet of de straat is nat”. Regent het, dan moet de straat nat zijn. Regent het niet, dan moet de zon schijnen. In beide gevallen geldt dus: <b>de zon schijnt of de straat is nat</b>.</p>
      <p>Het atom regen staat in de ene clause zonder ¬ en in de andere met ¬. Die twee literals vallen weg, en wat overblijft voeg je samen:</p>
      <p class="formule"><code>regen ∨ zon</code> &nbsp;en&nbsp; <code>¬regen ∨ nat</code> &nbsp;geeft&nbsp; <code>zon ∨ nat</code></p>
      ${kader('Resolution', '<p>Uit C₁ ∪ {l} en C₂ ∪ {¬l} leid je C₁ ∪ C₂ af. Hier is l de literal die wegvalt, en zijn C₁ en C₂ de andere literals van de twee clauses. Het resultaat heet de <b>resolvent</b>.</p>')}
      <p>Je mag maar <b>één</b> paar tegelijk schrappen. Uit A ∨ B en ¬A ∨ ¬B volgt dus niet de empty clause. Dat zou ook fout zijn, want beide clauses zijn waar als A waar is en B onwaar.</p>
      <h2>Bewijzen door te weerleggen</h2>
      <p>Je wil KB ⊨ φ bewijzen. Volgens de contradiction-stelling uit deel 6 moet je dan tonen dat KB ∪ {¬φ} unsatisfiable is. Dat doe je zo:</p>
      <ol><li>Voeg de negation ¬φ toe aan de KB.</li><li>Zet alles om naar CNF.</li><li>Pas telkens resolution toe op twee clauses, en voeg de resolvent toe.</li><li>Vind je de empty clause □, dan is KB ∪ {¬φ} unsatisfiable en is φ bewezen. De empty clause is namelijk altijd onwaar.</li><li>Vind je geen nieuwe clauses meer en ook geen □, dan volgt φ niet uit de KB.</li></ol>
      <p>Stel dat je weet dat het regent, en dat de straat nat is als het regent. Je wil bewijzen dat de straat nat is.</p>`);
    add(root, `<section class="vak">${tabel(['', 'Clause', 'Waar komt ze vandaan?'], [['1', '<code>regen</code>', 'KB'], ['2', '<code>¬regen ∨ nat</code>', 'KB'], ['3', '<code>¬nat</code>', 'de negation van wat je wil bewijzen'], ['4', '<code>nat</code>', '1 en 2: regen valt weg'], ['5', ['<code>□</code>', 'ok'], '3 en 4: nat valt weg en er blijft niets over. Het bewijs is klaar.']])}</section>`);
    tekst(root, `<h2>Probeer zelf</h2><p>Klik op twee clauses om er resolution op toe te passen. Ga door tot je de empty clause vindt.</p>`);
    const el = add(root, `<section class="vak spel">${spelkop('Zoek de empty clause')}<div data-k></div><p data-uitleg style="margin:0"></p><div class="zinnen" data-z></div><div class="bericht" role="status"></div>${spelvoet()}</section>`); let S0, K, een, prob;
    const teken = (t = '', soort = '') => {
      const klaar = K.some(q => !q.c.length); $('[data-z]', el).innerHTML = K.map((q, i) => `<button type="button" data-i="${i}" class="${i === een ? 'gekozen' : !q.c.length ? 'juist' : ''}" aria-pressed="${i === een}"><span class="zacht">${i + 1}</span><code>${toonC(q.c)}</code><small>${q.van ? `uit ${q.van[0] + 1} en ${q.van[1] + 1}` : i >= S0.length - RES[prob][3] ? 'negation' : 'KB'}</small></button>`).join('');
      $('[data-terug]', el).disabled = $('[data-opnieuw]', el).disabled = K.length === S0.length; $('[data-los]', el).disabled = klaar; losKnop(el);
      meld(el, klaar ? 'goed' : soort, klaar ? 'Je hebt de empty clause gevonden, dus het bewijs is klaar.' : t || (een === null ? 'Kies een eerste clause.' : `Kies een clause met ${lijst(K[een].c.map(l => `<b>${neg(l)}</b>`)).replace(/ en (?=[^ ]*$)/, ' of ')}.`), '', aantal(K.length - S0.length, 'stap', 'stappen'));
    };
    const voeg = (i, j) => {
      const a = K[i].c, b = K[j].c, B = botsend(a, b); een = null;
      if (!B.length) return teken(`Clauses ${i + 1} en ${j + 1} hebben geen atom dat in de ene zonder ¬ staat en in de andere met ¬.`, 'laat');
      const c = resolvent(a, b, B[0]); if (altijdWaar(c)) return teken(`Je mag maar één paar schrappen. Dan blijft <code>${toonC(c)}</code> over. Die clause is altijd waar en helpt dus niet in het bewijs.`, 'laat');
      const er = K.findIndex(q => zelfdeC(q.c, c)); if (er >= 0) return teken(`Dat geeft <code>${toonC(c)}</code>. Die clause heb je al, met nummer ${er + 1}.`, 'laat');
      K.push({ c, van: [i, j] }); teken(`${letter(B[0])} valt weg. Clause ${K.length} is <code>${toonC(c)}</code>.`);
    };
    keuze($('[data-k]', el), 'Probleem', Object.entries(RES).map(([k, v]) => [k, v[0]]), 'poort', k => { prob = k; S0 = leesS(RES[k][1]); K = S0.map(c => ({ c })); een = null; $('[data-uitleg]', el).innerHTML = RES[k][2]; teken(); });
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.i) { const i = +b.dataset.i; if (K.some(q => !q.c.length)) return; if (een === null) { een = i; teken(); } else if (een === i) { een = null; teken(); } else voeg(een, i); $(`[data-i="${i}"]`, el)?.focus({ preventScroll: true }); } else if (b.hasAttribute('data-terug')) { K.pop(); een = null; teken(); } else if (b.hasAttribute('data-opnieuw')) { K.length = S0.length; een = null; teken(); } else if (b.hasAttribute('data-los')) { K = [...S0.map(c => ({ c })), ...weerleg(S0)]; een = null; teken(); }
    });
    tekst(root, `<h2>Is resolution sound en complete?</h2>
      <ul><li>Resolution is <b>sound</b>: elke resolvent volgt uit de twee clauses waarvan ze gemaakt is.</li>
      <li>Resolution is <b>niet complete</b>: ze kan niet alles rechtstreeks afleiden. Uit A ∨ B en ¬B ∨ C volgt bijvoorbeeld ook A ∨ B ∨ C, maar die clause kan je met resolution niet maken.</li>
      <li>Resolution is wel <b>refutation-complete</b>: is een verzameling clauses unsatisfiable, dan kan je altijd □ afleiden. Daarom voeg je ¬φ toe en zoek je □, in plaats van φ rechtstreeks af te leiden.</li></ul>
      <p>Het algoritme stopt altijd, want met eindig veel atoms kan je maar eindig veel verschillende clauses maken. Dat aantal groeit wel exponentieel met het aantal atoms, dus in het slechtste geval duurt een bewijs heel lang.</p>
      <h2>Een bewijs vinden is zoeken</h2>
      <p>Resolution zegt welke clauses je <b>mag</b> combineren, maar niet welke je best <b>eerst</b> combineert. Een bewijs vinden is dus een zoekprobleem zoals in les 2. Een toestand is de verzameling clauses die je al hebt, een actie combineert twee clauses, en het doel is een verzameling waar □ in zit. Je kan dus breadth-first of depth-first zoeken.</p>
      ${kader('Welke clauses kies je eerst?', '<p>Kies bij voorkeur een clause met <b>één literal</b>. De resolvent heeft dan één literal minder dan de andere clause. Zo krijg je steeds kortere clauses, en □ is de kortste clause die er is.</p>', 'vb')}`);
    check(root, 'Wat krijg je uit {A, B, ¬C} en {A, D, C}?', [
      ['{A, B, D}', 'C en ¬C vallen weg. A staat in beide clauses, maar schrijf je maar één keer.'], ['{B, D}', 'Enkel C valt weg. A staat in beide zonder ¬, en blijft dus.'], ['{A, B, C, D}', 'C en ¬C verdwijnen allebei.'],
    ], 0);
  },
});

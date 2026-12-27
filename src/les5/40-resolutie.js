/* Les 5 · deel 8: resolutie */
const RES = {
  poort: ['De drie poorten', 'R G, ¬R B, ¬G B, ¬B', 'Bewijs B. De laatste clause is de ontkenning.', 1],
  wumpus: ['Waar zit de Wumpus?', '¬S₁₂ W₁₁ W₂₂ W₁₃, S₁₂, S₁₁ ¬W₁₁, ¬S₁₁, S₂₁ ¬W₂₂, ¬S₂₁, ¬W₁₃', 'Bewijs W₁₃. Stank in (1,2), geen stank in (1,1) en (2,1).', 1],
  examen: ['Zoals op een examen', 'A B, ¬A C, ¬B D, ¬C ¬E, E, ¬D', 'KB = {A ∨ B, A ⇒ C, B ⇒ D, ¬(C ∧ E)}. Bewijs E ⇒ D. De ontkenning is E ∧ ¬D, en dat zijn twee clauses.', 2],
};
deel(5, 8, 'resolutie', 'Resolution', {
  lead: 'Eén enkele regel is genoeg om alles te bewijzen wat volgt. Voorwaarde: alles staat in CNF.',
  bron: 'Russell &amp; Norvig §7.5.2 · Slides 05',
  bouw(root) {
    tekst(root, `<h2>De regel</h2>
      <p>“Het regent of de zon schijnt.” “Het regent niet of de straat is nat.” Regent het, dan is de straat nat. Regent het niet, dan schijnt de zon. Dus: <b>de zon schijnt of de straat is nat</b>.</p>
      <p>Regen staat in de ene clause gewoon, en in de andere met ¬. Die twee vallen weg:</p>
      <p class="formule"><code>regen ∨ zon</code> &nbsp;en&nbsp; <code>¬regen ∨ nat</code> &nbsp;geeft&nbsp; <code>zon ∨ nat</code></p>
      ${kader('Resolution', '<p>Uit C₁ ∪ {l} en C₂ ∪ {¬l} leid je C₁ ∪ C₂ af. Het resultaat heet de <b>resolvent</b>.</p>')}
      <p>Je mag maar <b>één</b> paar tegelijk schrappen. Uit A ∨ B en ¬A ∨ ¬B volgt dus niet de empty clause. Die twee kunnen best samen waar zijn, bijvoorbeeld met A waar en B onwaar.</p>
      <h2>Bewijzen door te weerleggen</h2>
      <p>Je wil KB ⊨ φ bewijzen. Gebruik het contradiction theorem:</p>
      <ol><li>Voeg de ontkenning ¬φ toe aan KB.</li><li>Zet alles om naar CNF.</li><li>Pas telkens resolution toe op twee clauses, en voeg de resolvent toe.</li><li>Vind je de empty clause □? Dan was er een tegenspraak, en is φ bewezen.</li><li>Komt er niets nieuws meer bij? Dan volgt φ niet uit KB.</li></ol>
      <p>Een klein voorbeeld. Je weet: het regent, en als het regent, is de straat nat. Bewijs: de straat is nat.</p>`);
    add(root, `<section class="vak">${tabel(['', 'Clause', 'Vanwaar?'], [['1', '<code>regen</code>', 'KB'], ['2', '<code>¬regen ∨ nat</code>', 'KB'], ['3', '<code>¬nat</code>', 'de ontkenning van wat je wil bewijzen'], ['4', '<code>nat</code>', '1 en 2: regen valt weg'], ['5', ['<code>□</code>', 'ok'], '3 en 4: nat valt weg. Tegenspraak, dus bewezen.']])}</section>`);
    tekst(root, `<h2>Probeer zelf</h2><p>Klik op twee clauses om ze te combineren. Zoek de empty clause.</p>`);
    const el = add(root, `<section class="vak spel">${spelkop('Zoek de tegenspraak')}<div data-k></div><p data-uitleg style="margin:0"></p><div class="zinnen" data-z></div><div class="bericht" role="status"></div>${spelvoet()}</section>`); let S0, K, een, prob;
    const teken = (t = '', soort = '') => {
      const klaar = K.some(q => !q.c.length); $('[data-z]', el).innerHTML = K.map((q, i) => `<button type="button" data-i="${i}" class="${i === een ? 'gekozen' : !q.c.length ? 'juist' : ''}" aria-pressed="${i === een}"><span class="zacht">${i + 1}</span><code>${toonC(q.c)}</code><small>${q.van ? `uit ${q.van[0] + 1} en ${q.van[1] + 1}` : i >= S0.length - RES[prob][3] ? 'ontkenning' : 'KB'}</small></button>`).join('');
      $('[data-terug]', el).disabled = $('[data-opnieuw]', el).disabled = K.length === S0.length; $('[data-los]', el).disabled = klaar; losKnop(el);
      meld(el, klaar ? 'goed' : soort, klaar ? 'De empty clause: tegenspraak gevonden. Het bewijs is rond.' : t || (een === null ? 'Kies een eerste clause.' : `Kies een clause met ${lijst(K[een].c.map(l => `<b>${neg(l)}</b>`)).replace(/ en (?=[^ ]*$)/, ' of ')}.`), '', aantal(K.length - S0.length, 'stap', 'stappen'));
    };
    const voeg = (i, j) => {
      const a = K[i].c, b = K[j].c, B = botsend(a, b); een = null;
      if (!B.length) return teken(`Clauses ${i + 1} en ${j + 1} hebben geen letter die in de ene gewoon staat en in de andere met ¬.`, 'laat');
      const c = resolvent(a, b, B[0]); if (altijdWaar(c)) return teken(`Je mag maar één paar schrappen. Dan blijft <code>${toonC(c)}</code> over. Die is altijd waar, dus daar heb je niets aan.`, 'laat');
      const er = K.findIndex(q => zelfdeC(q.c, c)); if (er >= 0) return teken(`Dat geeft <code>${toonC(c)}</code>, en die heb je al: nummer ${er + 1}.`, 'laat');
      K.push({ c, van: [i, j] }); teken(`${letter(B[0])} valt weg. Clause ${K.length} is <code>${toonC(c)}</code>.`);
    };
    keuze($('[data-k]', el), 'Probleem', Object.entries(RES).map(([k, v]) => [k, v[0]]), 'poort', k => { prob = k; S0 = leesS(RES[k][1]); K = S0.map(c => ({ c })); een = null; $('[data-uitleg]', el).innerHTML = RES[k][2]; teken(); });
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.i) { const i = +b.dataset.i; if (K.some(q => !q.c.length)) return; if (een === null) { een = i; teken(); } else if (een === i) { een = null; teken(); } else voeg(een, i); $(`[data-i="${i}"]`, el)?.focus({ preventScroll: true }); } else if (b.hasAttribute('data-terug')) { K.pop(); een = null; teken(); } else if (b.hasAttribute('data-opnieuw')) { K.length = S0.length; een = null; teken(); } else if (b.hasAttribute('data-los')) { K = [...S0.map(c => ({ c })), ...weerleg(S0)]; een = null; teken(); }
    });
    tekst(root, `<h2>Klopt het altijd?</h2>
      <ul><li><b>Sound</b>: ja. Elke resolvent volgt uit haar twee ouders. Ze is er wel niet equivalent mee, want je verliest informatie.</li>
      <li><b>Complete</b>: niet helemaal. Uit A ∨ B en ¬B ∨ C volgt ook A ∨ B ∨ C, maar resolution kan die clause niet maken.</li>
      <li><b>Refutation-complete</b>: ja. Is een verzameling clauses unsatisfiable, dan vind je altijd □. Daarom bewijs je met de ontkenning.</li></ul>
      <p>Het stopt ook altijd: met eindig veel letters bestaan er maar eindig veel verschillende clauses. Dat kunnen er wel exponentieel veel zijn, en in het slechtste geval duurt een bewijs dus heel lang.</p>
      <h2>Een bewijs vinden is zoeken</h2>
      <p>Resolution zegt wat je <b>mag</b> combineren, niet wat je best <b>eerst</b> combineert. Dat is een zoekprobleem zoals in les 2: een toestand is de verzameling clauses die je hebt, een actie is twee clauses combineren, en het doel is □. Je kan dus breadth-first of depth-first zoeken.</p>
      ${kader('Slim kiezen', '<p>Neem liefst clauses met <b>één literal</b>. De resolvent is dan altijd korter dan de andere clause, en je zoekt net de kortste.</p>', 'vb')}`);
    check(root, 'Wat krijg je uit {A, B, ¬C} en {A, D, C}?', [
      ['{A, B, D}', 'C valt weg, en A schrijf je maar één keer.'], ['{B, D}', 'Enkel C valt weg. A staat in beide zonder ¬, en blijft dus.'], ['{A, B, C, D}', 'C en ¬C verdwijnen allebei.'],
    ], 0);
  },
});

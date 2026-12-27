/* Les 5 · deel 9 en 10: Horn-clauses, voorwaarts en achterwaarts redeneren */
const REGELS = [['regen', []], ['wind', []], ['nat', ['regen']], ['glad', ['nat']], ['koud', ['wind', 'nat']], ['ziek', ['koorts']], ['thuis', ['ziek']], ['thuis', ['koud']], ['soep', ['thuis']]];
const toonR = ([k, l]) => l.length ? `${k} ← ${l.join(' ∧ ')}` : k;
const regelLijst = kl => `<ol class="regels">${REGELS.map((r, i) => `<li class="${kl(i) || ''}">${i + 1}. ${toonR(r)}</li>`).join('')}</ol>`;
function voorwaarts(doel) {
  const af = [], st = [{ af: [], t: 'We weten nog niets.' }]; const op = new Set();
  for (;;) {
    const i = REGELS.findIndex(([k, l], j) => !op.has(j) && !af.includes(k) && l.every(x => af.includes(x))); if (i < 0) break;
    const [k, l] = REGELS[i]; op.add(i); af.push(k); st.push({ af: [...af], i, t: l.length ? `Regel ${i + 1}: ${lijst(l.map(x => `<b>${x}</b>`))} ${l.length > 1 ? 'zijn' : 'is'} waar, dus <b>${k}</b> ook.` : `<b>${k}</b> is een fact.` });
    if (k === doel) { st.at(-1).soort = 'goed'; st.at(-1).t += ' Dat is wat we zochten.'; return st; }
  }
  st.push({ af: [...af], soort: 'laat', t: `Geen enkele regel geeft nog iets nieuws. <b>${doel}</b> volgt niet.` }); return st;
}
function achterwaarts(doel) {
  const st = [], boom = new Map();
  const ga = (id, o, G, r, pad) => {
    boom.set(id, o); const s = { id, G, r }; st.push(s); if (!G.length) { s.uit = 'goed'; return true; }
    const kan = REGELS.map((q, i) => [q, i]).filter(([[k]]) => k === G[0]); if (!kan.length || pad.includes(G[0])) { s.uit = 'dood'; return false; }
    return kan.some(([[, l], i]) => ga(`${id}/${i}`, id, [...l, ...G.slice(1)], i, [...pad, ...(l.length ? [G[0]] : [])]));
  };
  const ok = ga('r', null, [doel], null, []); return { st, boom, ok };
}
deel(5, 9, 'voorwaarts', 'Forward chaining', {
  lead: 'Veel kennis bestaat uit eenvoudige als-dan-regels. Dan heb je geen zware methode nodig, en kan het in lineaire tijd.',
  bron: 'Russell &amp; Norvig §7.5.3–7.5.4 · Slides 05',
  bouw(root) {
    tekst(root, `<h2>Regels als clauses</h2>
      <p>“Als het waait en je bent nat, dan heb je het koud” is <code>wind ∧ nat ⇒ koud</code>. Als clause is dat <code>¬wind ∨ ¬nat ∨ koud</code>. Er staat precies één literal zonder ¬: het besluit.</p>`);
    add(root, `<section class="vak">${tabel(['Naam', 'Literals zonder ¬', 'Als regel'], [['<b>Definite clause</b>', 'precies 1', '<code>koud ← wind ∧ nat</code>'], ['<b>Fact</b>', 'precies 1, en niets anders', '<code>regen</code>'], ['<b>Goal clause</b>', 'geen', '<code>false ← ziek ∧ glad</code>'], ['<b>Horn-clause</b>', 'hoogstens 1', 'elk van de drie hierboven']])}<p class="zacht" style="margin-top:10px">Links van ← staat de <b>head</b>, rechts de <b>body</b>. Algemeen heet h₁ ∨ h₂ ← b₁ ∧ b₂ de <b>implicative normal form</b>.</p></section>`);
    tekst(root, `<p>Niet alles is een Horn-clause. Uit <code>rood ∨ groen</code> kan je geen regel met één besluit maken.</p>
      <h2>Forward chaining</h2>
      <p>Begin bij de facts. Is de hele body van een regel waar, dan is de head ook waar. Herhaal tot je het doel hebt, of tot er niets nieuws meer bij komt.</p>`);
    const z = demo(root, 'Stap voor stap'), w = wissel(add(root, '<div class="blad"></div>'));
    keuze(z, 'Volgt dit?', [['soep', 'soep'], ['ziek', 'ziek']], 'soep', d => w.zet(v => stapblad(v, voorwaarts(d).map(s => ({ t: s.t, soort: s.soort, fig: `<h2>Regels</h2>${regelLijst(i => i === s.i ? 'nu' : '')}`, rest: `<p class="kopje">Wat we weten</p>${s.af.length ? `<div class="clauses">${s.af.map(x => `<span class="${x === d ? 'ok' : ''}">${x}</span>`).join('')}</div>` : '<p class="zacht" style="margin:0">niets</p>'}` })), { min: 80, tempo: 2400 })));
    tekst(root, `<h2>Hoe snel?</h2>
      <p>Hou per regel een <b>teller</b> bij: hoeveel atoms uit de body zijn nog niet bewezen? Bij elk nieuw atom verlaag je de tellers van de regels waarin het staat. Is een teller 0, dan mag je de head toevoegen. Zo bekijk je elk atom in elke regel maar één keer: <b>lineair</b> in de grootte van de KB.</p>
      <h2>Sound en complete</h2>
      <p>Sound, want elke stap is modus ponens. En <b>complete</b> voor definite clauses: elk atom dat volgt, komt er ooit bij.</p>
      <p>Waarom? Stop als er niets nieuws meer bij komt. Zet alles wat je afleidde op waar, en de rest op onwaar. Dat maakt elke regel waar, dus het is een model van de KB. Een atom dat je niet afleidde, is daar onwaar en volgt dus niet.</p>
      <h2>Het nadeel</h2>
      <p>De methode kijkt niet naar je vraag. Voor “soep” leidde ze ook <b>glad</b> af, en dat had je niet nodig. Ze heet daarom <b>data-driven</b>.</p>`);
    check(root, 'Welke clause is géén Horn-clause?', [
      ['¬A ∨ ¬B', 'Nul literals zonder ¬ mag: dit is een goal clause.'], ['A ∨ B ∨ ¬C', 'Twee literals zonder ¬.'], ['A', 'Dit is een fact.'],
    ], 1);
    return w.stop;
  },
});
deel(5, 10, 'achterwaarts', 'Backward chaining', {
  lead: 'Begin bij de vraag en werk terug naar de facts. Dan bekijk je enkel regels die ertoe doen.',
  bron: 'Russell &amp; Norvig §7.5.4 · Slides 05',
  bouw(root) {
    tekst(root, `<h2>Het idee</h2>
      <p>Wil je soep bewijzen? Zoek een regel met soep als head, en bewijs haar body. Zo vervang je een doel door kleinere doelen, tot er geen meer over zijn.</p>
      <p>Eigenlijk is dit resolution. Je begint met de ontkenning <code>false ← soep</code>. Elke stap maakt een nieuwe goal clause. Bij <code>false ←</code> zonder body heb je de empty clause.</p>
      <h2>Stap voor stap</h2><p>In elke knoop staan de doelen die nog open zijn. We nemen altijd het eerste doel, en proberen de regels van boven naar onder.</p>`);
    const z = demo(root, 'Wat wil je bewijzen?'), w = wissel(add(root, '<div class="blad"></div>'));
    keuze(z, 'Doel', [['soep', 'soep'], ['glad', 'glad'], ['ziek', 'ziek']], 'soep', d => w.zet(v => {
      const { st, boom, ok } = achterwaarts(d), P = plan(boom, 96, 14, 54);
      return stapblad(v, st.map((s, i) => ({ soort: s.uit === 'goed' ? 'goed' : s.uit ? 'laat' : '', t: `${s.r === null ? `Begin met het doel <b>${d}</b>.` : `Regel ${s.r + 1}: <b>${toonR(REGELS[s.r])}</b>.${REGELS[s.r][1].length ? ` Nieuwe doelen: ${REGELS[s.r][1].join(' en ')}.` : ' Dat doel is klaar.'}`}${s.uit === 'goed' ? ' Alle doelen zijn bewezen.' : s.uit ? ` Geen enkele regel geeft <b>${s.G[0]}</b>. ${i < st.length - 1 ? 'Keer terug en probeer een andere regel.' : `Er is niets meer om te proberen: ${d} volgt niet.`}` : ''}`, rest: regelLijst(k => k === s.r ? 'nu' : '') })), {
        min: 100, tempo: 2600, fig: i => {
          const s = st[i], kn = new Map(); st.slice(0, i + 1).forEach((q, j) => { const op = s.id === q.id || s.id.startsWith(`${q.id}/`), weg = q.uit === 'dood' || (!op && !ok) || (!op && j < i); kn.set(q.id, { cls: q === s ? (q.uit === 'goed' ? 'doel' : q.uit ? 'nu mis' : 'nu') : weg ? 'afgekeurd' : 'wacht', lijn: op ? 'pad' : '', tekst: [q.G.join(', ') || '□'] }); });
          return boomSvg(P, kn, { hk: 32, schaal: 1.25, min: Math.min(P.breed, 300), aria: 'Search tree van backward chaining' });
        },
      });
    }));
    tekst(root, `<p>Bij soep kwam <b>glad</b> nu nergens voor. Wel probeerden we eerst <b>ziek</b>, en dat liep dood. Backward chaining is dus <b>zoeken</b>, met twee soorten keuzes:</p>
      <ul><li><b>Welke regel?</b> Hier moet je kunnen terugkeren. Een andere regel kan wel lukken.</li><li><b>Welk doel eerst?</b> Je moet ze toch allemaal bewijzen, dus de oplossing verandert niet. Een doel dat snel faalt, neem je best eerst.</li></ul>
      ${kader('Pas op voor lussen', '<p>Met <code>A ← B</code> en <code>B ← A</code> blijf je rondjes lopen. Hou bij welke doelen al openstaan, en stop als er een terugkomt. Forward chaining heeft dat probleem niet: het voegt elk atom maar één keer toe.</p>', 'let')}
      <h2>Welke kies je?</h2>`);
    add(root, `<section class="vak">${tabel(['', 'Forward', 'Backward'], [['<b>Begint bij</b>', 'de facts', 'de vraag'], ['<b>Gedreven door</b>', 'data', 'het doel'], ['<b>Goed als</b>', 'er nieuwe facts binnenkomen, zoals percepts', 'je één bepaalde vraag hebt'], ['<b>Nadeel</b>', 'leidt veel af dat je niet nodig hebt', 'kan doodlopen en moet dan terugkeren'], ['<b>Tijd</b>', 'lineair', 'vaak veel minder dan lineair, als je bewezen doelen onthoudt']])}</section>`);
    tekst(root, '<p>Databases werken vaak forward. De programmeertaal Prolog werkt backward.</p>');
    check(root, 'Een spamfilter heeft 10 000 regels. Je wil enkel weten: is deze ene mail spam?', [
      ['Backward', 'Je hebt één vraag, dus bekijk je enkel de regels die daarnaar leiden.'], ['Forward', 'Dat werkt, maar leidt ook alles af wat niets met spam te maken heeft.'], ['Dat kan niet met regels', 'Met definite clauses kan dit prima.'],
    ], 0);
    return w.stop;
  },
});

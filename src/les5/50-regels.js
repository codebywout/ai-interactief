/* Les 5 · deel 9 en 10: Horn-clauses, voorwaarts en achterwaarts redeneren */
const REGELS = [['regen', []], ['wind', []], ['nat', ['regen']], ['glad', ['nat']], ['koud', ['wind', 'nat']], ['ziek', ['koorts']], ['thuis', ['ziek']], ['thuis', ['koud']], ['soep', ['thuis']]];
const toonR = ([k, l]) => l.length ? `${k} ← ${l.join(' ∧ ')}` : k;
const regelLijst = kl => `<ol class="regels">${REGELS.map((r, i) => `<li class="${kl(i) || ''}">${i + 1}. ${toonR(r)}</li>`).join('')}</ol>`;
function voorwaarts(doel) {
  const af = [], st = [{ af: [], t: 'We hebben nog geen enkel atom afgeleid.' }]; const op = new Set();
  for (;;) {
    const i = REGELS.findIndex(([k, l], j) => !op.has(j) && !af.includes(k) && l.every(x => af.includes(x))); if (i < 0) break;
    const [k, l] = REGELS[i]; op.add(i); af.push(k); st.push({ af: [...af], i, t: l.length ? `Regel ${i + 1}: ${lijst(l.map(x => `<b>${x}</b>`))} ${l.length > 1 ? 'zijn' : 'is'} waar, dus <b>${k}</b> ook.` : `<b>${k}</b> is een fact, dus dit is waar.` });
    if (k === doel) { st.at(-1).soort = 'goed'; st.at(-1).t += ' Dat wilden we bewijzen.'; return st; }
  }
  st.push({ af: [...af], soort: 'laat', t: `Met geen enkele regel kunnen we nog een nieuw atom afleiden. <b>${doel}</b> volgt dus niet uit de KB.` }); return st;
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
  lead: 'Vaak bestaat een knowledge base enkel uit als-dan-regels. Dan heb je resolution niet nodig, en kan je een entailment in lineaire tijd controleren.',
  bron: 'Russell &amp; Norvig §7.5.3–7.5.4 · Slides 05',
  bouw(root) {
    tekst(root, `<h2>Regels als clauses</h2>
      <p>“Als het waait en je bent nat, dan heb je het koud” is <code>wind ∧ nat ⇒ koud</code>. Als clause is dat <code>¬wind ∨ ¬nat ∨ koud</code>. In die clause staat precies één literal zonder ¬, namelijk koud. Dat is het besluit van de regel. Je kan de regel ook omgekeerd schrijven, met het besluit eerst: <code>koud ← wind ∧ nat</code>. Links van ← staat de <b>head</b> en rechts de <b>body</b>.</p>`);
    add(root, `<section class="vak">${tabel(['Naam', 'Literals zonder ¬', 'Als regel'], [['<b>Definite clause</b>', 'precies 1', '<code>koud ← wind ∧ nat</code>'], ['<b>Fact</b>', 'precies 1, en niets anders', '<code>regen</code>'], ['<b>Goal clause</b>', 'geen', '<code>false ← ziek ∧ glad</code>'], ['<b>Horn-clause</b>', 'hoogstens 1', 'elk van de drie hierboven']])}<p class="zacht" style="margin-top:10px">Elke clause kan je met ← schrijven, ook als er meerdere literals zonder ¬ zijn. Die staan dan allemaal in de head, zoals in h₁ ∨ h₂ ← b₁ ∧ b₂. Die vorm heet de <b>implicative normal form</b>.</p></section>`);
    tekst(root, `<p>Niet elke clause is een Horn-clause. <code>rood ∨ groen</code> heeft twee literals zonder ¬, dus je kan er geen regel met één besluit van maken.</p>
      <h2>Forward chaining</h2>
      <p>Begin met de facts, want die zijn waar. Zijn alle atoms in de body van een regel waar, dan is de head ook waar en voeg je die toe. Herhaal dat tot je het atom hebt dat je wil bewijzen, of tot je geen nieuwe atoms meer kan toevoegen.</p>`);
    const z = demo(root, 'Stap voor stap'), w = wissel(add(root, '<div class="blad"></div>'));
    keuze(z, 'Volgt dit?', [['soep', 'soep'], ['ziek', 'ziek']], 'soep', d => w.zet(v => stapblad(v, voorwaarts(d).map(s => ({ t: s.t, soort: s.soort, fig: `<h2>Regels</h2>${regelLijst(i => i === s.i ? 'nu' : '')}`, rest: `<p class="kopje">Afgeleide atoms</p>${s.af.length ? `<div class="clauses">${s.af.map(x => `<span class="${x === d ? 'ok' : ''}">${x}</span>`).join('')}</div>` : '<p class="zacht" style="margin:0">niets</p>'}` })), { min: 80, tempo: 2400 })));
    tekst(root, `<h2>Hoe snel?</h2>
      <p>Hou per regel een <b>teller</b> bij met het aantal atoms in de body die nog niet afgeleid zijn. Leid je een nieuw atom af, dan verlaag je de teller van elke regel met dat atom in de body. Is een teller 0, dan voeg je de head toe. Zo bekijk je elk atom in elke regel maar één keer. De rekentijd is dus <b>lineair</b> in de grootte van de KB.</p>
      <h2>Sound en complete</h2>
      <p>Forward chaining is <b>sound</b>, want elke stap is modus ponens. Voor definite clauses is het ook <b>complete</b>: elk atom dat uit de KB volgt, wordt afgeleid.</p>
      <p>Dat kan je zo inzien. Ga door tot je geen nieuwe atoms meer kan toevoegen. Maak dan een interpretation waarin alle afgeleide atoms waar zijn en alle andere onwaar. Elke regel is daarin waar: is haar hele body afgeleid, dan is haar head ook afgeleid. De interpretation is dus een model van de KB. Een atom dat je niet afgeleid hebt, is onwaar in dat model en volgt dus niet uit de KB.</p>
      <h2>Het nadeel</h2>
      <p>Forward chaining houdt geen rekening met het atom dat je wil bewijzen. Voor soep leidde het ook <b>glad</b> af, terwijl je dat niet nodig had. We noemen forward chaining daarom <b>data-driven</b>: de facts bepalen wat er gebeurt, niet je vraag.</p>`);
    check(root, 'Welke clause is géén Horn-clause?', [
      ['¬A ∨ ¬B', 'Nul literals zonder ¬ mag: dit is een goal clause.'], ['A ∨ B ∨ ¬C', 'Twee literals zonder ¬.'], ['A', 'Dit is een fact.'],
    ], 1);
    return w.stop;
  },
});
deel(5, 10, 'achterwaarts', 'Backward chaining', {
  lead: 'Backward chaining begint bij het atom dat je wil bewijzen en werkt terug naar de facts. Zo gebruik je enkel regels die met dat atom te maken hebben.',
  bron: 'Russell &amp; Norvig §7.5.4 · Slides 05',
  bouw(root) {
    tekst(root, `<h2>Het idee</h2>
      <p>Wil je soep bewijzen, zoek dan een regel met soep als head. Zijn alle atoms in haar body waar, dan is soep ook waar. Die atoms worden dus je nieuwe <b>doelen</b>. Een fact heeft geen body, dus daar komen geen nieuwe doelen bij. Zijn er geen doelen meer over, dan is soep bewezen.</p>
      <p>Backward chaining is een vorm van resolution. De negation van soep is de goal clause <code>false ← soep</code>. Elke stap past resolution toe op de goal clause en een regel, en geeft een nieuwe goal clause. Is de body leeg, dan heb je de empty clause gevonden.</p>
      <h2>Stap voor stap</h2><p>In elke knoop staan de doelen die nog open zijn. We nemen altijd het eerste doel, en proberen de regels van boven naar onder.</p>`);
    const z = demo(root, 'Wat wil je bewijzen?'), w = wissel(add(root, '<div class="blad"></div>'));
    keuze(z, 'Doel', [['soep', 'soep'], ['glad', 'glad'], ['ziek', 'ziek']], 'soep', d => w.zet(v => {
      const { st, boom, ok } = achterwaarts(d), P = plan(boom, 96, 14, 54);
      return stapblad(v, st.map((s, i) => ({ soort: s.uit === 'goed' ? 'goed' : s.uit ? 'laat' : '', t: `${s.r === null ? `Begin met het doel <b>${d}</b>.` : `Regel ${s.r + 1}: <b>${toonR(REGELS[s.r])}</b>.${REGELS[s.r][1].length ? ` Nieuwe doelen: ${REGELS[s.r][1].join(' en ')}.` : ' Dit is een fact, dus dat doel is bewezen.'}`}${s.uit === 'goed' ? ' Alle doelen zijn bewezen.' : s.uit ? ` Er is geen regel met <b>${s.G[0]}</b> als head. ${i < st.length - 1 ? 'Keer terug en probeer een andere regel.' : `Alle regels zijn geprobeerd, dus ${d} volgt niet uit de KB.`}` : ''}`, rest: regelLijst(k => k === s.r ? 'nu' : '') })), {
        min: 100, tempo: 2600, fig: i => {
          const s = st[i], kn = new Map(); st.slice(0, i + 1).forEach((q, j) => { const op = s.id === q.id || s.id.startsWith(`${q.id}/`), weg = q.uit === 'dood' || (!op && !ok) || (!op && j < i); kn.set(q.id, { cls: q === s ? (q.uit === 'goed' ? 'doel' : q.uit ? 'nu mis' : 'nu') : weg ? 'afgekeurd' : 'wacht', lijn: op ? 'pad' : '', tekst: [q.G.join(', ') || '□'] }); });
          return boomSvg(P, kn, { hk: 32, schaal: 1.25, min: Math.min(P.breed, 300), aria: 'Search tree van backward chaining' });
        },
      });
    }));
    tekst(root, `<p>Bij het doel soep kwam <b>glad</b> nu niet voor. We probeerden wel eerst <b>ziek</b>, en dat kon je niet bewijzen. Backward chaining is dus <b>zoeken</b>, met twee soorten keuzes:</p>
      <ul><li><b>Welke regel gebruik je?</b> Lukt het niet met de ene regel, dan kan het nog lukken met een andere. Je moet dus kunnen terugkeren.</li><li><b>Welk doel bewijs je eerst?</b> Je moet alle doelen bewijzen, dus deze keuze verandert niet of het lukt. Begin best met een doel waarvan je snel merkt dat het niet lukt.</li></ul>
      ${kader('Pas op voor lussen', '<p>Met de regels <code>A ← B</code> en <code>B ← A</code> vervang je het doel A door B, dan B door A, enzovoort. Hou daarom bij welke doelen je al aan het bewijzen bent, en keer terug als zo’n doel opnieuw verschijnt. Forward chaining heeft dit probleem niet, want het voegt elk atom maar één keer toe.</p>', 'let')}
      <h2>Welke kies je?</h2>`);
    add(root, `<section class="vak">${tabel(['', 'Forward', 'Backward'], [['<b>Begint bij</b>', 'de facts', 'het atom dat je wil bewijzen'], ['<b>Gedreven door</b>', 'data', 'het doel'], ['<b>Goed als</b>', 'er nieuwe facts binnenkomen, zoals percepts', 'je één bepaalde vraag hebt'], ['<b>Nadeel</b>', 'leidt atoms af die je niet nodig hebt', 'kan een verkeerde regel kiezen en moet dan terugkeren'], ['<b>Tijd</b>', 'lineair', 'vaak veel minder dan lineair, als je bewezen doelen onthoudt']])}</section>`);
    tekst(root, '<p>Databases gebruiken vaak forward chaining. De programmeertaal Prolog gebruikt backward chaining.</p>');
    check(root, 'Een spamfilter heeft 10 000 regels. Je wil enkel weten: is deze ene mail spam?', [
      ['Backward', 'Je wil één atom bewijzen, dus je bekijkt enkel de regels die daarmee te maken hebben.'], ['Forward', 'Dat werkt, maar leidt ook alles af wat niets met spam te maken heeft.'], ['Dat kan niet met regels', 'Met definite clauses kan dit prima.'],
    ], 0);
    return w.stop;
  },
});

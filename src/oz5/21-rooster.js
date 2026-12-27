/* Opgave 2 · Lessen inplannen met SAT: een graaf kleuren */
(() => {
  const L = { AI: ['AI', '01234 02345 11111', 210, 40], CR: ['Cryptography', '02345 33333 00099', 350, 120], OS: ['Operating Systems', '33333 00099', 500, 40], GA: ['Genetic Algorithms', '01234 02345', 210, 200], CY: ['Cybernetics', '01234', 70, 120], MC: ['Complex Systems', '33333 98765 00099', 500, 200], NN: ['Neural Networks', '55555', 70, 215] };
  const K = Object.keys(L), U = ['08:00', '13:00', '16:00'];
  const samen = (a, b) => L[a][1].split(' ').filter(s => L[b][1].includes(s));
  const E = K.flatMap((a, i) => K.slice(i + 1).filter(b => samen(a, b).length).map(b => [a, b]));
  function herkennen(root) {
    vak(root, 'Opgave', `<p>Er zijn zeven vakken en drie lesuren: 08:00, 13:00 en 16:00. Geen enkele student mag twee vakken tegelijk hebben.</p>${tabel(['Vak', 'Ingeschreven studenten'], K.map(k => [k === 'MC' ? 'Modelling Complex Systems' : L[k][0], `<code>${L[k][1].split(' ').map(s => `s${s}`).join(', ')}</code>`]), { cls: 'smal' })}`);
    quiz(root, 'Op welk probleem lijkt dit het meest?', [{ v: 'Kies het probleem dat je bijna letterlijk kunt overnemen.', juist: 3, opties: [['8-puzzel', 'Een beetje verwant: A* wordt soms voor planning gebruikt. Maar hier zoek je geen reeks zetten.'], ['Version spaces', 'Dat gaat over hypotheses zoeken bij voorbeelden. Dat is iets anders.'], ['N-koninginnen', 'Ook een probleem met beperkingen, maar met andere beperkingen.'], ['Een graaf kleuren', 'Vakken met dezelfde student moeten een ander uur krijgen, zoals buren een andere kleur.'], ['WMC in Bayesiaanse netwerken', 'Er zijn hier geen kansen.'], ['Handelsreizigersprobleem', 'Je zoekt niet de goedkoopste oplossing, enkel een geldige.'], ['#SAT', 'Je wil niet weten hoeveel roosters er zijn, je wil er één.']] }]);
  }
  function plannen(root) {
    const uur = {};
    vak(root, 'Van rooster naar graaf', '<p>Elk vak is een knoop. Een lijn betekent: deze twee vakken delen een student. Elk lesuur is een kleur. Klik op een vak om het uur te wijzigen. Buren mogen niet hetzelfde uur hebben.</p>');
    const z = add(root, '<section class="vak spel"><div data-g></div><div class="bericht" role="status"></div><div class="rij"><button type="button" data-a="los">Toon een oplossing</button><button type="button" data-a="leeg">Begin opnieuw</button></div></section>');
    const teken = () => {
      const fout = E.filter(([a, b]) => uur[a] !== undefined && uur[a] === uur[b]), n = K.filter(k => uur[k] !== undefined).length;
      $('[data-g]', z).innerHTML = `<div class="schuif"><svg class="beeld" style="max-width:760px;min-width:520px" viewBox="0 10 590 250" role="img" aria-label="Graaf van vakken">${E.map(([a, b]) => `<line class="rand ${fout.some(f => f[0] === a && f[1] === b) ? 'fout' : uur[a] !== undefined && uur[b] !== undefined ? 'ok' : ''}" x1="${L[a][2]}" y1="${L[a][3]}" x2="${L[b][2]}" y2="${L[b][3]}"/>`).join('')}${K.map(k => `<g class="punt klik uur${uur[k] ?? ''}" role="button" tabindex="0" data-x="${k}" aria-label="${L[k][0]}, ${uur[k] === undefined ? 'nog geen uur' : U[uur[k]]}" transform="translate(${L[k][2]},${L[k][3]})"><rect x="-68" y="-21" width="136" height="42" rx="6"/><text y="-7" style="font-size:12.5px">${L[k][0]}</text><text y="10" style="font-weight:400;font-size:12.5px">${uur[k] === undefined ? '–' : U[uur[k]]}</text></g>`).join('')}</svg></div>`;
      const b = $('.bericht', z); b.className = `bericht ${fout.length ? 'laat' : n === 7 ? 'goed' : ''}`;
      b.innerHTML = `<div>${fout.length ? `<b>Botsing:</b> ${fout.map(([p, q]) => `${L[p][0]} en ${L[q][0]} (student s${samen(p, q)[0]})`).join('; ')}.` : n === 7 ? '<b>Dit rooster werkt.</b> Geen enkele student zit in twee lessen tegelijk.' : `${n} van de 7 vakken ingepland, zonder botsing.`}</div>`;
    };
    opKnoop(z, x => { uur[x] = uur[x] === undefined ? 0 : uur[x] === 2 ? undefined : uur[x] + 1; teken(); });
    z.addEventListener('click', e => { const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return; K.forEach(k => { delete uur[k]; }); if (a === 'los') { const ga = i => i === 7 || [0, 1, 2].some(u => { if (E.some(([p, q]) => (p === K[i] && uur[q] === u) || (q === K[i] && uur[p] === u))) return false; uur[K[i]] = u; if (ga(i + 1)) return true; delete uur[K[i]]; return false; }); ga(0); } teken(); });
    teken();
  }
  function logica(root) {
    vak(root, 'De drie regels in logica', `<p><code>uur(v, c)</code> betekent: vak v krijgt lesuur c. <code>samen(v, w)</code> betekent: v en w delen een student.</p>${tabel(['Regel', 'Formule', 'Na het invullen'], [['Elk vak krijgt een uur', '<code>∀v ∃c: uur(v, c)</code>', '7 clauses, één per vak'], ['Geen vak krijgt twee uren', '<code>¬∃v ∃c₁ ∃c₂: uur(v, c₁) ∧ uur(v, c₂) ∧ c₁ ≠ c₂</code>', '7 · 3 = 21 clauses, één per paar uren'], ['Buren krijgen een ander uur', '<code>¬∃v ∃w ∃c: uur(v, c) ∧ uur(w, c) ∧ samen(v, w)</code>', `${E.length} · 3 = ${E.length * 3} clauses, één per lijn en per uur`]])}`);
    vak(root, 'Van formule naar SAT', `<p>Een SAT-solver kent geen ∀ of ∃. Er zijn maar 7 vakken en 3 uren, dus je kunt alles <b>invullen</b> (grounding):</p><ul><li><b>∀ wordt een lange “en”.</b> Je schrijft de regel één keer per mogelijke waarde.</li><li><b>∃ wordt een lange “of”.</b></li></ul><h3>Voorbeeld</h3><p>Regel 1 voor AI:</p><p class="som">uur(AI, 08:00) ∨ uur(AI, 13:00) ∨ uur(AI, 16:00)</p><p>Regel 3 voor AI en Cryptography om 08:00, met de ¬ naar binnen geduwd:</p><p class="som">¬uur(AI, 08:00) ∨ ¬uur(Cryptography, 08:00)</p><p>Geef elke <code>uur(…)</code> een eigen letter. Dat zijn 7 · 3 = 21 letters. Daarna kan je solver aan de slag, bijvoorbeeld DPLL of WalkSAT.</p>`);
  }
  registerOpgave({ id: 'oz5-rooster', zitting: 5, nr: '2', titel: 'Lessen inplannen', tabs: [{ id: 'herkennen', titel: 'Herkennen', bouw: herkennen }, { id: 'plannen', titel: 'Inplannen', bouw: plannen }, { id: 'logica', titel: 'In logica', bouw: logica }] });
})();

/* Opgave 2 · Lessen inplannen met SAT: een graaf kleuren */
(() => {
  const L = { AI: ['AI', '01234 02345 11111', 230, 40], CR: ['Cryptography', '02345 33333 00099', 372, 128], OS: ['Operating Systems', '33333 00099', 540, 40], GA: ['Genetic Algorithms', '01234 02345', 230, 216], CY: ['Cybernetics', '01234', 76, 128], MC: ['Complex Systems', '33333 98765 00099', 540, 216], NN: ['Neural Networks', '55555', 76, 216] };
  const K = Object.keys(L), U = ['08:00', '13:00', '16:00'];
  const samen = (a, b) => L[a][1].split(' ').filter(s => L[b][1].includes(s));
  const E = K.flatMap((a, i) => K.slice(i + 1).filter(b => samen(a, b).length).map(b => [a, b]));
  function herkennen(root) {
    vak(root, 'Opgave', `<p>Er zijn zeven vakken en drie lesuren: 08:00, 13:00 en 16:00. Geen enkele student mag twee vakken tegelijk hebben.</p>${tabel(['Vak', 'Ingeschreven studenten'], K.map(k => [k === 'MC' ? 'Modelling Complex Systems' : L[k][0], `<code>${L[k][1].split(' ').map(s => `s${s}`).join(', ')}</code>`]), { cls: 'smal' })}`);
    quiz(root, 'Op welk probleem lijkt dit het meest?', [{ v: '', juist: 3, opties: [['8-puzzel', 'A* wordt soms voor planning gebruikt, maar hier zoek je geen reeks zetten.'], ['Version spaces', 'Dat gaat over hypotheses zoeken bij voorbeelden. Dat is iets anders.'], ['N-koninginnen', 'Ook een probleem met beperkingen, maar met andere beperkingen.'], ['Een graaf kleuren', 'Vakken met dezelfde student moeten een ander uur krijgen, zoals buren een andere kleur.'], ['WMC in Bayesian networks', 'Er zijn hier geen kansen.'], ['Handelsreizigersprobleem', 'Je zoekt niet de goedkoopste oplossing, enkel een geldige.'], ['#SAT', 'Je wil niet weten hoeveel roosters er zijn, je wil er één.']] }]);
  }
  function plannen(root) {
    const uur = {};
    vak(root, 'Van rooster naar graaf', '<p>Elk vak is een knoop. Een lijn betekent: deze twee vakken delen een student. Elk lesuur is een kleur. Buren mogen niet hetzelfde uur hebben.</p>');
    const z = add(root, `<section class="vak spel ruim">${spelkop()}<div data-g></div><div class="bericht" role="status"></div>${spelvoet({ terug: false })}</section>`);
    /* op een smal scherm twee kolommen, zodat alles past */
    const SMAL = { CY: [78, 40], AI: [242, 40], GA: [78, 140], CR: [242, 140], OS: [78, 240], MC: [242, 240], NN: [78, 340] }, BREED = Object.fromEntries(K.map(k => [k, L[k].slice(2)])), klein = matchMedia('(max-width:600px)');
    const teken = () => {
      const smal = klein.matches, P = smal ? SMAL : BREED;
      const fout = E.filter(([a, b]) => uur[a] !== undefined && uur[a] === uur[b]), n = K.filter(k => uur[k] !== undefined).length;
      $('[data-g]', z).innerHTML = `<svg class="beeld" style="max-width:${smal ? 400 : 760}px" viewBox="${smal ? '0 6 320 368' : '0 6 616 244'}" role="group" aria-label="Graaf van vakken">${E.map(([a, b]) => `<line class="rand ${fout.some(f => f[0] === a && f[1] === b) ? 'fout' : uur[a] !== undefined && uur[b] !== undefined ? 'ok' : ''}" x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}"/>`).join('')}${K.map(k => `<g transform="translate(${P[k][0]},${P[k][1]})"><g class="punt uur${uur[k] ?? ''}"><rect x="-73" y="-31" width="146" height="62" rx="6"/><text y="-16" style="font-size:13px">${L[k][0]}</text></g>${U.map((u, i) => `<g class="waarde klik ${uur[k] === i ? 'kies' : ''}" role="button" tabindex="0" data-x="${k}${i}" aria-pressed="${uur[k] === i}" aria-label="${L[k][0]} om ${u}" transform="translate(${(i - 1) * 46},11)"><rect x="-21" y="-14" width="42" height="28" rx="4"/><text>${u}</text></g>`).join('')}</g>`).join('')}</svg>`;
      meld(z, fout.length ? 'laat' : n === 7 ? 'goed' : '', fout.length ? `<b>Botsing:</b> ${fout.slice(0, 1).map(([p, q]) => `${L[p][0]} en ${L[q][0]} (student s${samen(p, q)[0]})`).join('; ')}.${fout.length > 1 ? ` Er ${fout.length === 2 ? 'is nog 1 andere botsing' : `zijn nog ${fout.length - 1} andere botsingen`}.` : ''}` : n === 7 ? '<b>Dit rooster werkt.</b> Geen enkele student zit in twee lessen tegelijk.' : n ? 'Tot nu toe geen botsing.' : 'Kies bij elk vak een uur.', '', `${n} van 7`);
      $('[data-opnieuw]', z).disabled = !n;
    };
    const leeg = () => K.forEach(k => { delete uur[k]; });
    opKnoop(z, x => { const k = x.slice(0, 2), i = +x[2]; if (uur[k] === i) delete uur[k]; else uur[k] = i; teken(); });
    z.addEventListener('click', e => {
      const b = e.target.closest('.spelvoet button'); if (!b) return;
      leeg();
      if (b.hasAttribute('data-los')) {
        const mag = (k, u) => !E.some(([p, q]) => (p === k && uur[q] === u) || (q === k && uur[p] === u));
        const ga = i => i === 7 || [0, 1, 2].some(u => { if (!mag(K[i], u)) return false; uur[K[i]] = u; if (ga(i + 1)) return true; delete uur[K[i]]; return false; });
        ga(0);
      }
      teken();
    });
    losKnop(z);
    teken();
    klein.addEventListener('change', teken);
    return () => klein.removeEventListener('change', teken);
  }
  function logica(root) {
    vak(root, 'De drie regels in logica', `<p><code>uur(v, c)</code> betekent: vak v krijgt lesuur c. <code>samen(v, w)</code> betekent: v en w delen een student.</p>${tabel(['Regel', 'Formule', 'Na het invullen'], [['Elk vak krijgt een uur', '<code>∀v ∃c: uur(v, c)</code>', '7 clauses, één per vak'], ['Geen vak krijgt twee uren', '<code>¬∃v ∃c₁ ∃c₂: uur(v, c₁) ∧ uur(v, c₂) ∧ c₁ ≠ c₂</code>', '7 · 3 = 21 clauses, één per paar uren'], ['Buren krijgen een ander uur', '<code>¬∃v ∃w ∃c: uur(v, c) ∧ uur(w, c) ∧ samen(v, w)</code>', `${E.length} · 3 = ${E.length * 3} clauses, één per lijn en per uur`]])}`);
    vak(root, 'Van formule naar SAT', `<p>Een SAT-solver kent geen ∀ of ∃. Er zijn maar 7 vakken en 3 uren, dus je kunt alles <b>invullen</b> (grounding):</p><ul><li><b>∀ wordt een lange “en”.</b> Je schrijft de regel één keer per mogelijke waarde.</li><li><b>∃ wordt een lange “of”.</b></li></ul><h3>Voorbeeld</h3><p>Regel 1 voor AI:</p><p class="som">uur(AI, 08:00) ∨ uur(AI, 13:00) ∨ uur(AI, 16:00)</p><p>Regel 3 voor AI en Cryptography om 08:00, met de ¬ naar binnen geduwd:</p><p class="som">¬uur(AI, 08:00) ∨ ¬uur(Cryptography, 08:00)</p><p>Geef elke <code>uur(…)</code> een eigen letter. Dat zijn 7 · 3 = 21 letters. Daarna kan je solver aan de slag, bijvoorbeeld DPLL of WalkSAT.</p>`);
  }
  registerOpgave({ id: 'oz5-rooster', zitting: 5, nr: '2', titel: 'Lessen inplannen', tabs: [{ id: 'herkennen', titel: 'Herkennen', bouw: herkennen }, { id: 'plannen', titel: 'Inplannen', bouw: plannen }, { id: 'logica', titel: 'In logica', bouw: logica }] });
})();

/* Opgave 6 · Ontsnap uit de kerker */
(() => {
  const TEKST = ['De vrijheid is achter deze deur', 'De vrijheid is niet achter deze deur', 'De vrijheid is niet achter deur 2'];
  const waar = d => [d === 1, d !== 2, d !== 2];
  function opgave(root) {
    const t = add(root, `<section class="vak"><h2>Opgave</h2><p>Drie vrienden zitten vast in een kerker met drie deuren. Achter één deur ligt de vrijheid, achter de twee andere wacht een draak. Op elke deur staat een zin. <b>Minstens één zin is waar en minstens één is onwaar.</b> Welke deur kiezen ze?</p></section>
      `) && add(root, `<section class="vak spel"><h2 style="margin:0">Stel dat de vrijheid hier is</h2><p style="margin:0">Klik op een deur en kijk of alles klopt.</p><div class="deuren">${TEKST.map((s, i) => `<button type="button" data-d="${i + 1}" aria-pressed="false"><b>Deur ${i + 1}</b><span>${s}</span><small>&nbsp;</small></button>`).join('')}</div><div class="bericht" role="status"><div>Nog geen deur gekozen.</div></div></section>`);
    t.addEventListener('click', e => {
      const b = e.target.closest('[data-d]'); if (!b) return; const d = +b.dataset.d, w = waar(d), ok = w.some(Boolean) && !w.every(Boolean);
      t.querySelectorAll('[data-d]').forEach((q, i) => { q.setAttribute('aria-pressed', q === b); q.className = q === b ? 'gekozen' : ''; $('small', q).textContent = w[i] ? 'zin is waar' : 'zin is onwaar'; $('small', q).className = w[i] ? 'ja' : 'nee'; });
      $('.bericht', t).className = `bericht ${ok ? 'goed' : 'laat'}`;
      $('.bericht', t).innerHTML = `<div>${ok ? `<b>Dit klopt.</b> Er is minstens één ware en minstens één onware zin. De vrijheid is achter deur ${d}.` : `<b>Dit kan niet.</b> Alle drie de zinnen zijn dan ${w[0] ? 'waar, maar er moet ook een onware zijn' : 'onwaar, maar er moet ook een ware zijn'}.`}</div>`;
    });
  }
  function uitwerking(root) {
    const R = [1, 2, 3].map(d => ({ f1: d === 1, f2: d === 2, f3: d === 3 })), ok = lees('(f1 ∨ ¬f2) ∧ (¬f1 ∨ f2)');
    add(root, `<section class="vak"><h2>In logica</h2><p>Noem <b>f1</b>, <b>f2</b> en <b>f3</b>: de vrijheid is achter deur 1, 2 of 3. Op de deuren staat dan f1, ¬f2 en ¬f2.</p><div class="schuif"><table><tr><td>Precies één deur leidt naar de vrijheid</td><td><code>(f1 ∧ ¬f2 ∧ ¬f3) ∨ (¬f1 ∧ f2 ∧ ¬f3) ∨ (¬f1 ∧ ¬f2 ∧ f3)</code></td></tr><tr><td>Minstens één zin is waar</td><td><code>f1 ∨ ¬f2</code></td></tr><tr><td>Minstens één zin is onwaar</td><td><code>¬f1 ∨ f2</code></td></tr></table></div><p style="margin-top:8px">Deur 2 en 3 zeggen hetzelfde, dus ¬f2 hoeft er maar één keer in. De hele formule is de “en” van deze drie.</p></section>
      <section class="vak"><h2>Oplossen</h2><p>De eerste voorwaarde laat maar drie gevallen over. Controleer daarin de twee andere.</p>${waarheidstabel(['f1', 'f2', 'f3'], ['f1 ∨ ¬f2', '¬f1 ∨ f2'], { rijen: R, rij: m => ok.v(m) ? 'class="hier"' : '' })}<p style="margin-top:8px">Enkel de laatste rij is overal waar: de vrijheid is <b>achter deur 3</b>.</p></section>`);
  }
  registerOpgave({ id: 'oz4-kerker', zitting: 4, nr: '6', titel: 'Ontsnap uit de kerker', tabs: [{ id: 'opgave', titel: 'Opgave', bouw: opgave }, { id: 'uitwerking', titel: 'Uitwerking', bouw: uitwerking }] });
})();

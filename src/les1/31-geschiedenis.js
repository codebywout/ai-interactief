/* Les 1 · Geschiedenis: zet de gebeurtenissen in volgorde. */
(() => {
  const LIJN = [
    ['1943', 'McCulloch en Pitts: het brein als logische schakeling'], ['1950', 'Turing: “Computing Machinery and Intelligence”'], ['1956', 'Dartmouth: het vak krijgt de naam AI'],
    ['1965', 'Shakey, een robot die zelf plannen maakt'], ['1980–88', 'Expertsystemen worden een industrie'], ['1988–93', 'AI-winter: die industrie stort in'],
    ['2001', 'Big data: snellere machines, grotere datasets'], ['2011', 'Deep learning breekt records in beeld en taal'], ['2022', 'ChatGPT'],
  ];
  const DOOREEN = [5, 1, 7, 3, 0, 8, 2, 6, 4];
  function bouw(root) {
    const el = add(root, `<section class="vak spel">${spelkop('Zet in volgorde, van vroeg naar laat')}<div class="keuzes lijn">${DOOREEN.map(i => `<button type="button" class="gewoon" data-i="${i}">${LIJN[i][1]}</button>`).join('')}</div><div class="bericht" role="status"></div>${tabel(['Jaar', 'Gebeurtenis'], LIJN.map((_, i) => [`<b data-j="${i}"></b>`, `<span data-t="${i}"></span>`]), { cls: 'smal tijdlijn' })}${spelvoet()}</section>`);
    let n = 0;
    const teken = (tekst, soort = '') => {
      const klaar = n === LIJN.length;
      el.querySelectorAll('[data-i]').forEach(b => { b.disabled = +b.dataset.i < n; });
      LIJN.forEach(([j, t], i) => { $(`[data-j="${i}"]`, el).textContent = i < n ? j : '?'; $(`[data-t="${i}"]`, el).textContent = i < n ? t : ''; });
      $('[data-terug]', el).disabled = $('[data-opnieuw]', el).disabled = !n; $('[data-los]', el).disabled = klaar; losKnop(el);
      meld(el, klaar ? 'goed' : soort, klaar ? 'De tijdlijn is volledig.' : tekst || (n ? 'Wat komt daarna?' : 'Klik op de vroegste gebeurtenis.'), '', `${n} van ${LIJN.length}`);
    };
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-terug')) n--;
      else if (b.hasAttribute('data-opnieuw')) n = 0;
      else if (b.hasAttribute('data-los')) n = LIJN.length;
      else if (+b.dataset.i !== n) return teken('Er komt nog iets voor.', 'laat');
      else n++;
      teken();
    });
    teken();
    vak(root, 'Te kennen voor het examen', '<ul><li>Het hoofdstuk “Geschiedenis” van <a href="https://ai.kuleuven.be/aivooriedereen" target="_blank" rel="noopener">AI voor Iedereen</a>.</li><li>De grote krantenkoppen over AI, zoals Nobelprijzen, AI-veiligheid en de AI Act.</li></ul>');
  }
  registerOpgave({ id: 'les1-geschiedenis', zitting: -19, nr: '3', titel: 'Geschiedenis', tabs: [{ id: 'tijdlijn', titel: 'Tijdlijn', bouw }] });
})();

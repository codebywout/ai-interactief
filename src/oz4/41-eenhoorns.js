/* Opgave 4 · Eenhoorns: implicatieve normaalvorm en resolutie */
(() => {
  /* [kop, lijf]: minstens één van de kop is waar als alles in het lijf waar is */
  const C = [[[], ['mythisch', 'sterfelijk']], [['mythisch', 'sterfelijk'], []], [['mythisch', 'zoogdier'], []], [['gehoornd', 'sterfelijk'], []], [['gehoornd'], ['zoogdier']], [['magisch'], ['gehoornd']]];
  const toon = ([k, l], u) => { const o = x => x === u ? `<u>${x}</u>` : x; return `${k.length ? k.map(o).join(' ∨ ') : 'false'} ←${l.length ? ` ${l.map(o).join(' ∧ ')}` : ''}`; };
  const uniek = l => [...new Set(l)];
  /* resolutie op u: u staat in de kop van a en in het lijf van b */
  const los = (a, b, u) => [uniek([...a[0].filter(x => x !== u), ...b[0]]), uniek([...a[1], ...b[1].filter(x => x !== u)])];
  const zelfde = (a, b) => [0, 1].every(i => a[i].length === b[i].length && a[i].every(x => b[i].includes(x)));
  const DOEL = [['magisch'], ['sterfelijk']];

  function vorm(root) {
    add(root, `<section class="vak"><h2>Van zinnen naar implicative normal form</h2><p>In <b>implicative normal form</b> heeft elke zin de vorm <code>a ∨ b ← c ∧ d</code>: als alles rechts waar is, is minstens één ding links waar. Links staan enkel “of”, rechts enkel “en”, en nergens een ¬.</p>
      <div class="schuif"><table><tr><th scope="col">Zin</th><th scope="col">In logica</th><th scope="col">Normal form</th></tr>${[
        ['Een mythische eenhoorn is onsterfelijk.', 'mythisch ⇒ ¬sterfelijk', [0]],
        ['Is hij niet mythisch, dan is hij een sterfelijk zoogdier.', '¬mythisch ⇒ (sterfelijk ∧ zoogdier)', [1, 2]],
        ['Is hij onsterfelijk of een zoogdier, dan heeft hij een hoorn.', '(¬sterfelijk ∨ zoogdier) ⇒ gehoornd', [3, 4]],
        ['Een eenhoorn met een hoorn is magisch.', 'gehoornd ⇒ magisch', [5]]].map(([z, l, n]) => `<tr><td>${z}</td><td><code>${l}</code></td><td>${n.map(i => `<code>${i + 1}. ${toon(C[i])}</code>`).join('<br>')}</td></tr>`).join('')}</table></div></section>
      <section class="vak"><h2>Hoe kom je daaraan?</h2><ul><li><b>Een ¬ verhuist naar de andere kant.</b> Uit <code>mythisch ⇒ ¬sterfelijk</code> volgt <code>false ← mythisch ∧ sterfelijk</code>: allebei samen kan niet.</li><li><b>Een “en” in het gevolg wordt twee zinnen.</b> Uit niet mythisch volgt sterfelijk, en ook zoogdier.</li><li><b>Een “of” in de voorwaarde wordt ook twee zinnen.</b> Onsterfelijk alleen volstaat, en zoogdier alleen ook.</li></ul></section>`);
  }
  function resolutie(root) {
    const st = [{ t: 'Te bewijzen: een sterfelijke eenhoorn is magisch, of <code>magisch ← sterfelijk</code>.' }], cl = [...C];
    for (const [i, j, u] of [[4, 5, 'gehoornd'], [2, 6, 'zoogdier'], [7, 0, 'mythisch']]) { const n = los(cl[i], cl[j], u); cl.push(n); st.push({ i, j, u, t: `<b>${u}</b> staat links in ${i + 1} en rechts in ${j + 1}. Schrap het en voeg de rest samen: <code>${toon(n)}</code>.` }); }
    st.at(-1).t += ' <b>Bewezen:</b> sterfelijke eenhoorns zijn magisch.';
    const P = { 4: [105, 30], 5: [325, 30], 6: [215, 110], 2: [445, 110], 7: [330, 190], 0: [125, 190], 8: [230, 270] };
    const L = [[4, 6], [5, 6], [6, 7], [2, 7], [7, 8], [0, 8]];
    add(root, '<section class="vak"><h2>Resolution</h2><p>Staat een woord <b>links</b> in de ene zin en <b>rechts</b> in de andere, dan mag je het wegstrepen. Voeg de linkerkanten samen en de rechterkanten samen. De nieuwe zin volgt uit de twee oude.</p></section>');
    const balk = add(root, '<div></div>'), z = add(root, '<div class="zoek beeldeerst"><section class="vak" data-b></section><section class="vak stapkaart"><div class="bericht" style="min-height:100px" aria-live="polite"></div><ol class="afleiding"></ol></section></div>');
    $('.afleiding', z).style.minHeight = `${cl.length * 28}px`;
    return speler(balk, st.length, i => {
      const s = st[i], n = 6 + i, eind = i === 3, lit = k => k < n;
      $('.bericht', z).className = `bericht${eind ? ' goed' : ''}`; $('.bericht', z).innerHTML = `<div>${s.t}</div>`;
      $('.afleiding', z).innerHTML = cl.slice(0, n).map((c, k) => `<li class="${i && k === n - 1 ? 'nu' : k === s.i || k === s.j ? 'bron' : ''}"><code>${toon(c, k === s.i || k === s.j ? s.u : '')}</code></li>`).join('');
      $('[data-b]', z).innerHTML = `<div class="schuif"><svg class="beeld" style="max-width:580px;min-width:440px" viewBox="0 0 560 300" role="img" aria-label="Bewijs met resolutie">${L.filter(([a, b]) => lit(b)).map(([a, b]) => `<path class="boog${b === n - 1 ? ' dik' : ''}" d="M${P[a][0]} ${P[a][1] + 17}L${P[b][0]} ${P[b][1] - 17}"/>`).join('')}${Object.keys(P).filter(k => lit(+k)).map(k => `<g class="punt ${i && +k === n - 1 ? (eind ? 'doel' : 'nu') : +k === s.i || +k === s.j ? 'op' : ''}" transform="translate(${P[k]})"><rect x="-100" y="-17" width="200" height="34" rx="4"/><text style="font-size:12.5px">${+k + 1}. ${toon(cl[k])}</text></g>`).join('')}</svg></div>`;
    }, 3500);
  }
  function zelf(root) {
    const t = add(root, `<section class="vak spel">${spelkop('Zoek zelf een bewijs')}<p style="margin:0">Pas resolution toe op twee zinnen. Doel: <code>magisch ← sterfelijk</code>.</p><div class="keuzes lijn"></div><div class="bericht" role="status"></div>${spelvoet({ los: false })}</section>`);
    let cl = [...C], een = null;
    const klaar = c => zelfde(c, DOEL) || zelfde(c, [['magisch'], []]);
    /* woorden die links in de ene en rechts in de andere zin staan */
    const paren = (i, j) => { const a = cl[i], c = cl[j]; return [...a[0].filter(u => c[1].includes(u)).map(u => [a, c, u]), ...c[0].filter(u => a[1].includes(u)).map(u => [c, a, u])]; };
    const teken = (tekst, soort = '') => {
      const f = document.activeElement?.dataset?.i, n = cl.length - 6;
      $('.keuzes', t).innerHTML = cl.map((c, i) => `<button type="button" data-i="${i}" aria-pressed="${een === i}" class="${een === i ? 'gekozen' : een !== null ? (paren(een, i).length ? 'gemist' : 'nee-') : klaar(c) ? 'juist' : i > 5 ? 'afgeleid' : ''}">${i + 1}. ${toon(c)}</button>`).join('');
      if (f) $(`[data-i="${f}"]`, t)?.focus();
      $('[data-terug]', t).disabled = $('[data-opnieuw]', t).disabled = !n;
      meld(t, soort, tekst || (een === null ? 'Klik op een eerste zin.' : 'Klik op een tweede zin. Groen: er valt een woord weg te strepen.'), '', aantal(n, 'nieuwe zin', 'nieuwe zinnen'));
    };
    t.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-opnieuw')) { cl = [...C]; een = null; return teken(); }
      if (b.hasAttribute('data-terug')) { cl.pop(); een = null; return teken(); }
      const i = +b.dataset.i;
      if (een === null || een === i) { een = een === i ? null : i; return teken(); }
      const op = paren(een, i), wie = `${een + 1} en ${i + 1}`;
      if (!op.length) return teken(`Zinnen ${wie}: geen enkel woord staat links in de ene en rechts in de andere.`, 'laat');
      const n = los(...op[0]), oud = cl.findIndex(q => zelfde(q, n));
      if (op.length > 1 || n[0].some(x => n[1].includes(x))) return teken(`Zinnen ${wie} geven een zin die altijd waar is. Daar heb je niets aan.`, 'laat');
      if (oud >= 0) return teken(`Zinnen ${wie} geven zin ${oud + 1}. Die heb je al.`, 'laat');
      cl.push(n); een = null;
      teken(`Uit ${wie}, zonder <b>${op[0][2]}</b>: <code>${toon(n)}</code>.${zelfde(n, DOEL) ? ' <b>Bewezen.</b> Het kan in 3 stappen.' : klaar(n) ? ' <b>Nog sterker dan gevraagd:</b> elke eenhoorn is magisch.' : ''}`, klaar(n) ? 'goed' : '');
    });
    teken();
  }
  registerOpgave({ id: 'oz4-eenhoorns', zitting: 4, nr: '4', titel: 'Eenhoorns', tabs: [{ id: 'vorm', titel: 'Normal form', bouw: vorm }, { id: 'resolutie', titel: 'Resolution', bouw: resolutie }, { id: 'zelf', titel: 'Zelf proberen', bouw: zelf }] });
})();

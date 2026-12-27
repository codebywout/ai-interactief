/* Opgave 1 · Bigrammen */
const e = w => w.replace('<', '&lt;').replace('>', '&gt;');
const ZELF = '<p class="zacht">Geen modeloplossing beschikbaar: zelf uitgewerkt.</p>';
(() => {
  const ZIN = ['I am Emma', 'Emma I am', 'Emma I know', 'do I know Emma', 'Emma I do know'].map(z => ['<bos>', ...z.split(' '), '<eos>']), KOL = ['I', 'am', 'Emma', 'know', 'do', '<eos>'], RIJ = ['<bos>', 'I', 'am', 'Emma', 'know', 'do'];
  const na = w => ZIN.flatMap(z => z.flatMap((t, i) => t === w && i < z.length - 1 ? [z[i + 1]] : [])), P = (w, v) => na(v).filter(x => x === w).length / na(v).length, alle = ZIN.flat().filter(w => w !== '<bos>'), U = w => alle.filter(x => x === w).length / alle.length;
  const br = v => v ? alsBreuk(v) : '0';
  function tellen(root) {
    const k = vak(root, 'Opgave', `${ZELF}<p>Een <b>bigrammodel</b> voorspelt het volgende woord uit enkel het vorige. Je leert het door te tellen in vijf zinnen. &lt;bos&gt; is het begin van een zin en &lt;eos&gt; het einde.</p>`), z = add(root, '<div class="twee"><section class="vak"><h2>Klik op een woord</h2><div></div></section><section class="vak"></section></div>');
    const m = vak(root, '1. Het hele model', '<p>Elke rij is een vorig woord, elke kolom een volgend woord. Elke rij telt op tot 1.</p><div></div>');
    let w = 'I';
    const teken = () => {
      const n = na(w);
      z.children[0].lastElementChild.innerHTML = ZIN.map(s => `<p class="zin">${s.map((t, i) => i === s.length - 1 ? `<span class="${s[i - 1] === w ? 'volgt' : ''}">${e(t)}</span>` : `<button type="button" data-w="${e(t)}" class="${t === w ? 'dit' : s[i - 1] === w ? 'volgt' : ''}">${e(t)}</button>`).join(' ')}</p>`).join('');
      z.children[1].innerHTML = `<h2>Wat volgt op “${e(w)}”?</h2>${kansbalken(KOL.filter(c => n.includes(c)).map(c => [e(c), P(c, w), `${n.filter(x => x === c).length}/${n.length}`]))}<p style="margin-top:10px">“${e(w)}” komt ${n.length} keer voor.</p>`;
      m.lastElementChild.innerHTML = tabel(['', ...KOL.map(e)], RIJ.map(r => [`<b>${e(r)}</b>`, ...KOL.map(c => [br(P(c, r)), P(c, r) ? '' : 'dof'])]), { cls: 'dicht', rij: i => RIJ[i] === w ? 'hier' : '' });
    };
    z.addEventListener('click', ev => { const b = ev.target.closest('[data-w]'); if (!b) return; const i = [...z.querySelectorAll('[data-w]')].indexOf(b); w = b.dataset.w; teken(); z.querySelectorAll('[data-w]')[i].focus({ preventScroll: true }); });
    teken();
    vak(root, '4. Het unigrammodel', `<p>Een unigrammodel telt enkel hoe vaak elk woord voorkomt, op ${alle.length} woorden. &lt;bos&gt; telt niet mee, want dat moet je nooit voorspellen.</p>${tabel(KOL.map(e), [KOL.map(c => `${alle.filter(x => x === c).length}/${alle.length}`)], { cls: 'dicht' })}`);
    vragen(root, '2. Wat is het waarschijnlijkste volgende woord?', [['&lt;bos&gt; I know …', '<b>&lt;eos&gt;</b>, met kans 2/3. Enkel “know” telt. Emma krijgt 1/3.'], ['&lt;bos&gt; Emma do …', 'Gelijke stand: <b>I</b> en <b>know</b> hebben allebei kans 1/2.'], ['&lt;bos&gt; am I …', 'Gelijke stand: <b>am</b> en <b>know</b> hebben allebei kans 2/5. Het model weet niet meer dat er al “am” stond.']]);
  }
  function perplex(root) {
    const Z = [['I do know Emma', 'a'], ['am I Emma', 'b'], ['Emma know do am', 'c']]; let zin = 0, glad = '0';
    const k = vak(root, 'Hoe verrast is het model?', '<p>De kans op een zin is het product van de kansen per woord. Een lange zin krijgt zo altijd een kleinere kans. <b>Perplexity</b> corrigeert dat met N, het aantal voorspelde woorden: <code>PP = P^(−1/N)</code>. Lager is beter: het model is minder verrast.</p>'), o = add(root, '<section class="vak"></section>'), z = add(root, '<section class="vak"></section>');
    const Q = (w, v) => glad === '1' ? .5 * P(w, v) + .5 * U(w) : P(w, v), pp = i => { const t = ['<bos>', ...Z[i][0].split(' '), '<eos>'], s = t.slice(1).map((w, j) => [t[j], w, Q(w, t[j])]), p = s.reduce((a, b) => a * b[2], 1); return { s, p, pp: p ? p ** (-1 / s.length) : Infinity }; };
    const teken = () => {
      const r = pp(zin), nul = r.s.filter(x => !x[2]);
      z.innerHTML = `<h2>&lt;bos&gt; ${Z[zin][0]} &lt;eos&gt;</h2>${tabel(['Vorig', 'Volgend', ...(glad === '1' ? ['½ bigram + ½ unigram'] : []), 'Kans'], r.s.map(([v, w, q]) => [e(v), e(w), ...(glad === '1' ? [`<code>½·${br(P(w, v))} + ½·${Math.round(U(w) * 22)}/22</code>`] : []), [`<b>${glad === '1' ? komma(q, 4) : br(q)}</b>`, q ? '' : 'mis']]), { cls: 'smal' })}<div class="bericht ${r.p ? 'goed' : 'laat'}" style="margin-top:12px;min-height:0"><div>${r.p ? `P = ${komma(r.p, 6)} en N = ${r.s.length}, dus PP = ${komma(r.p, 6)}<sup>−1/${r.s.length}</sup> = <b>${komma(r.pp, 2)}</b>.` : `“${nul.map(x => `${e(x[0])} ${e(x[1])}`).join('” en “')}” ${nul.length > 1 ? 'kwamen' : 'kwam'} nooit voor. Eén factor 0 maakt het hele product 0. De perplexity is dan <b>oneindig</b>.`}</div></div>`;
      const A = [0, 1, 2].map(pp), m = Math.max(...A.map(a => a.p));
      o.innerHTML = `<h2>Klik op een zin</h2>${tabel(['Zin', 'P', 'Perplexity'], A.map((a, i) => [`(${Z[i][1]}) ${Z[i][0]}`, komma(a.p, 6), [a.p ? `<b>${komma(a.pp, 2)}</b>` : '∞', a.p === m ? 'ok' : '']]), { cls: 'smal', rij: i => i === zin ? 'hier' : '', stap: i => i })}<p style="margin-top:10px">${glad === '0' ? 'Zin (a) is de enige met een kans boven 0. De andere twee kun je niet eens vergelijken. Daarom maak je de kansen <b>gladder</b>.' : 'Nu krijgt elke zin een eindige waarde. Een paar woorden dat nooit voorkwam, krijgt nog altijd wat kans van het unigrammodel. Zin (a) blijft de beste.'}</p>`;
    };
    const kies = g => { zin = +g.dataset.stap; teken(); $(`[data-stap="${zin}"]`, o).focus({ preventScroll: true }); };
    o.addEventListener('click', ev => { const g = ev.target.closest('[data-stap]'); if (g) kies(g); }); opToets(o, '[data-stap]', kies);
    keuze(k, 'Model', [['0', '3. Enkel bigrammen'], ['1', '5. Met smoothing']], '0', v => { glad = v; teken(); });
    vragen(root, 'Wat telt mee in N?', [['Tel je &lt;bos&gt; en &lt;eos&gt; mee?', 'Hier tellen alle <b>voorspelde</b> woorden: &lt;eos&gt; dus wel, &lt;bos&gt; niet. N is dan het aantal factoren in het product. Neem je een andere N, dan veranderen de getallen.']], '');
  }
  registerOpgave({ id: 'oz11-bigrammen', zitting: 11, nr: '1', titel: 'Bigrammen', tabs: [{ id: 'tellen', titel: '1, 2, 4. Tellen', bouw: tellen }, { id: 'perplexity', titel: '3, 5. Perplexity', bouw: perplex }] });
})();

/* Opgave 4 · D-separatie */
(() => {
  const N = { punten: { A: [30, 26], B: [190, 26], C: [30, 100], E: [130, 100], F: [240, 100], J: [330, 100], D: [90, 170], H: [290, 170], G: [30, 240], I: [130, 240], K: [210, 300], L: [210, 370] }, pijlen: ['A>C', 'B>E', 'B>F', 'C>D', 'E>D', 'F>H', 'J>H', 'D>G', 'D>I', 'I>K', 'H>K', 'K>L'] };
  const K = Object.keys(N.punten).sort();
  function kiezer(root) {
    let x = 'F', w = ['E'], y = null;
    const k = vak(root, 'Welke knopen zijn d-separated van de startknoop?', '<p>Twee knopen zijn <b>d-separated</b> als elk pad ertussen dicht is. Dan zijn ze zeker independent, gegeven wat je weet.</p><div class="rij"><button type="button" data-p="F|E">Vraag a: F, gegeven E</button><button type="button" data-p="F|E,K">Vraag b: F, gegeven E en K</button></div>');
    const m = add(k, '<div style="margin-top:12px"><span class="kopje">Een klik op een knoop </span></div>'); let modus;
    keuze(m, 'Wat doet een klik?', [['leg', 'legt uit'], ['weet', 'maakt gekend'], ['start', 'kiest de start']], 'leg', v => { modus = v; });
    const z = add(root, '<div class="zoek beeldeerst"><section class="vak"><ul class="sleutel"><li><i class="nu"></i>start</li><li><i class="weet"></i>gekend</li><li><i class="ok"></i>d-separated</li><li><i class="weg"></i>verbonden</li></ul><div data-g></div></section><section class="vak stapkaart"><div class="bericht" aria-live="polite"></div><div data-u></div></section></div>');
    const teken = () => {
      const rest = K.filter(q => q !== x && !w.includes(q)), s = rest.filter(q => gescheiden(N, x, q, w)), v = rest.filter(q => !s.includes(q));
      if (!rest.includes(y)) y = null;
      const P = y ? paden(N, x, y).map(p => [p, blokkade(N, p, w)]) : [], open = P.find(p => !p[1])?.[0];
      k.querySelectorAll('[data-p]').forEach(b => { b.className = b.dataset.p === `${x}|${w.join(',')}` ? 'gekozen' : ''; });
      $('[data-g]', z).innerHTML = netSvg(N, { klik: 1, schaal: 1.1, punt: q => q === x ? 'nu' : w.includes(q) ? 'weet' : s.includes(q) ? 'ok' : 'fout', pijl: q => open?.some((a, j) => j && (`${open[j - 1]}>${a}` === q || `${a}>${open[j - 1]}` === q)) ? 'mis' : '' });
      $('.bericht', z).innerHTML = `<div>Start <b>${x}</b>, gekend: ${w.length ? w.map(q => `<b>${q}</b>`).join(' en ') : 'niets'}.<br>D-separated: <b class="ja">${s.join(', ') || 'geen enkele'}</b><br>Verbonden: <b class="nee">${v.join(', ') || 'geen enkele'}</b></div>`;
      $('[data-u]', z).innerHTML = y ? `<p class="kopje">Paden tussen ${x} en ${y}</p>${P.map(([p, b]) => `<p style="margin:0 0 8px"><b class="${b ? 'ja' : 'nee'}">${b ? 'dicht' : 'open'}</b> <code>${padTekst(N, p)}</code><br><span class="zacht">${b ? (b.bots ? `${b.m} is een collider, en je kent ${b.m} en zijn afstammelingen niet.` : `Je kent ${b.m}, en de pijlen botsen daar niet.`) : p.slice(1, -1).some((q, i) => ouders(N, q).includes(p[i]) && ouders(N, q).includes(p[i + 2])) ? 'De collider gaat open, want je kent die knoop of een afstammeling ervan.' : 'Geen gekende knoop en geen collider onderweg.'}</span></p>`).join('')}` : '<p class="zacht">Klik op een knoop voor de uitleg per pad.</p>';
    };
    opKnoop($('[data-g]', z), q => { if (modus === 'start') { x = q; w = w.filter(a => a !== q); } else if (modus === 'weet') { if (q !== x) w = w.includes(q) ? w.filter(a => a !== q) : [...w, q].sort(); } else y = q; teken(); });
    k.addEventListener('click', e => { const p = e.target.closest('[data-p]')?.dataset.p; if (p) { const [a, b] = p.split('|'); x = a; w = b.split(','); y = null; teken(); } });
    teken();
  }
  function dekenTab(root) {
    let x = 'H';
    vak(root, 'Markov blanket van H, D en E', '<p>Ouders, kinderen, en de andere ouders van de kinderen. Klik op een knoop.</p>');
    const z = add(root, '<div class="zoek beeldeerst"><section class="vak" data-g></section><section class="vak stapkaart"><div class="bericht" aria-live="polite"></div><div data-u></div></section></div>');
    const teken = () => { const { o, k, m } = deken(N, x), a = [...o, ...k, ...m]; $('[data-g]', z).innerHTML = netSvg(N, { klik: 1, schaal: 1.1, punt: q => q === x ? 'nu' : a.includes(q) ? 'ok' : 'dof' }); $('.bericht', z).innerHTML = `<div>Markov blanket van <b>${x}</b>: {${[...a].sort().join(', ')}}</div>`; $('[data-u]', z).innerHTML = tabel(null, [['Ouders', o], ['Kinderen', k], ['Andere ouders van kinderen', m]].map(([t, l]) => [t, l.join(', ') || '<span class="zacht">geen</span>']), { cls: 'smal' }); };
    opKnoop($('[data-g]', z), q => { x = q; teken(); }); teken();
  }
  registerOpgave({ id: 'oz6-dseparatie', zitting: 6, nr: '4', titel: 'D-separatie', tabs: [{ id: 'paden', titel: 'a en b) Paden', bouw: kiezer }, { id: 'deken', titel: 'c) Markov blanket', bouw: dekenTab }] });
})();

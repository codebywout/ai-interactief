/* Opgave 3 · Bayesiaans leren bij poker */
(() => {
  /* k azen gezien op tafel: kans dat de vriend N azen heeft, via Bayes */
  const prior = [47 / 50 * 46 / 49, 2 * 3 / 50 * 47 / 49, 3 / 50 * 2 / 49];
  const kaart = (t, dicht) => `<span class="kaart ${dicht ? 'dicht' : t.includes('A') ? 'aas' : ''}">${dicht ? '?' : t}</span>`;
  function bouw(root) {
    vak(root, 'Opgave', '<p>Er zijn 52 kaarten, waarvan 4 azen. Jij en je vriend krijgen elk 2 kaarten. Jij hebt één aas. Hoeveel azen (<b>N</b>) heeft je vriend? Daarna wordt een kaart op tafel gelegd: een aas. En dan nog een: weer een aas.</p>');
    const k = add(root, '<section class="vak"></section>'), z = add(root, '<div class="blad"></div>');
    keuze(k, 'Moment', [[0, 'Bij het begin'], [1, 'Na één aas op tafel'], [2, 'Na twee azen op tafel']], 0, i => {
      i = +i;
      const L = i === 0 ? [1, 1, 1] : i === 1 ? [3 / 48, 2 / 48, 1 / 48] : [2 / 47 * 3 / 48, 1 / 47 * 2 / 48, 0], g = prior.map((p, n) => p * L[n]), som = g.reduce((a, b) => a + b, 0), post = g.map(x => x / som), p = v => `${komma(v * 100, 2)} %`;
      const PR = ['47/50 · 46/49', '2 · 3/50 · 47/49', '3/50 · 2/49'], LL = [null, ['3/48', '2/48', '1/48'], ['3/48 · 2/47', '2/48 · 1/47', '1/48 · 0/47']][i];
      z.innerHTML = `<section class="vak"><div class="tafel"><div><small>Jij</small>${kaart('A♠')}${kaart('7♦')}</div><div><small>Vriend</small>${kaart('', 1)}${kaart('', 1)}</div><div><small>Tafel</small>${i ? kaart('A♥') : ''}${i > 1 ? kaart('A♣') : ''}${i ? '' : '<span class="zacht">nog leeg</span>'}</div></div></section>
        <div class="twee"><section class="vak"><h2>Wat geloof je over N?</h2>${kansbalken(post.map((v, n) => [`N = ${n}`, v, p(v)]))}${i ? `<p style="margin-top:10px" class="zacht">Bij het begin was dat ${prior.map(p).join(', ')}.</p>` : ''}</section>
        <section class="vak"><h2>${i ? 'Wat verandert er?' : 'Waar komt dat vandaan?'}</h2><p>${['Je ziet 2 kaarten. In de andere 50 zitten nog 3 azen. Voor N = 1 zijn er twee volgordes: de aas kan de eerste of de tweede kaart zijn, dus maal 2.', 'Heeft je vriend geen azen, dan zitten er nog 3 in de stapel van 48. Een aas op tafel is dan waarschijnlijker. <b>N = 0 wordt dus geloofwaardiger.</b>', 'Er zijn nu 3 azen zichtbaar. Je vriend kan er hoogstens nog 1 hebben. <b>N = 2 is onmogelijk.</b>'][i]}</p></section></div>
        <section class="vak"><h2>Berekening</h2>${i ? '<p>Regel van Bayes: nieuw geloof ∝ kans op wat je ziet, maal oud geloof. Deel daarna door de som (∝ betekent “op een vast getal na gelijk”).</p>' : ''}${tabel(i ? ['N', 'Kans op de azen op tafel', 'Begingeloof', 'Na delen door de som'] : ['N', 'Berekening', 'Kans'], [0, 1, 2].map(n => i ? [n, `<code>${LL[n]}</code>`, `<code>${PR[n]}</code>`, `<b>${p(post[n])}</b>`] : [n, `<code>${PR[n]}</code>`, `<b>${p(prior[n])}</b>`]))}</section>
        ${i ? `<section class="vak"><h2>Extra: het kan sneller</h2><p>Tel alle kaarten die je nu ziet: ${2 + i}. In de andere ${50 - i} ${i > 1 ? 'zit nog 1 aas' : `zitten nog ${3 - i} azen`}. De kans dat je vriend er geen heeft, is dan gewoon <code>${47}/${50 - i} · ${46}/${49 - i} = ${p(47 / (50 - i) * 46 / (49 - i))}</code>. Dat is hetzelfde.</p></section>` : ''}`;
    });
  }
  registerOpgave({ id: 'oz7-poker', zitting: 7, nr: '3', titel: 'Poker', tabs: [{ id: 'geloof', titel: 'Hoeveel azen?', bouw }] });
})();

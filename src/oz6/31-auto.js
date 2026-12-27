/* Opgave 3 · Het netwerk van de defecte auto */
(() => {
  const N = { punten: { N: [190, 24], W: [430, 24], T: [70, 100], L: [250, 100], C: [430, 100], B: [330, 176], E: [130, 252], R: [420, 252] }, namen: { N: 'Nalatige bestuurder', W: 'Winter', T: 'Lege tank', L: 'Lichten bleven aan', C: 'Koud', B: 'Batterijprobleem', E: 'Motor start niet', R: 'Radio stil' }, pijlen: ['N>T', 'N>L', 'W>C', 'L>B', 'C>B', 'T>E', 'B>E', 'B>R'] };
  const n = x => N.namen[x].toLowerCase();
  const Q = [['C', 'W', [], 'Er loopt een pijl van winter naar koud.'], ['W', 'N', [], 'Winter heeft geen ouders, en nalatige bestuurder is er geen afstammeling van.'], ['W', 'R', ['B'], 'Batterijprobleem is de Markov blanket van radio stil. Ken je die, dan voegt de rest niets toe.'], ['W', 'E', ['B'], 'Is er een batterijprobleem zonder dat het winter is? Dan bleven wellicht de lichten aan, dus is de bestuurder wellicht nalatig, dus is de tank wellicht leeg.'], ['C', 'N', ['R'], 'Radio stil wijst op een batterijprobleem. Is het dan niet koud, dan bleven de lichten wellicht aan.'], ['N', 'W', ['L'], 'Het pad langs de lichten is dicht, en de andere paden botsen.'], ['N', 'W', ['L', 'E'], 'Motor start niet is een collider. Ken je die, dan vertelt de ene oorzaak iets over de andere.']];
  function uitspraken(root) {
    const k = vak(root, 'Welke uitspraken volgen uit het netwerk?', '<p>X ⊥ Y | Z betekent: ken je Z, dan vertelt X niets over Y. Dat klopt als <b>elk</b> pad tussen X en Y dicht is. Een pad is dicht door:</p><ul><li>een <b>gekende</b> knoop waar de pijlen doorlopen of vertrekken, of</li><li>een <b>collider</b> (→ ● ←) waarvan je de knoop en zijn afstammelingen <b>niet</b> kent.</li></ul>');
    const z = add(root, '<div class="zoek breed beeldeerst"><section class="vak"><ul class="sleutel"><li><i class="wacht"></i>X en Y</li><li><i class="weet"></i>gekend</li></ul><div data-g></div></section><section class="vak stapkaart"><div class="bericht" style="min-height:110px" aria-live="polite"></div><div data-p></div></section></div>');
    keuze(k, 'Uitspraak', Q.map((_, i) => [i, i + 1]), 0, i => {
      const [x, y, w, u] = Q[i], P = paden(N, x, y).map(p => [p, blokkade(N, p, w)]), ok = P.every(p => p[1]), open = P.find(p => !p[1])?.[0];
      $('.bericht', z).className = `bericht ${ok ? 'goed' : 'laat'}`;
      $('.bericht', z).innerHTML = `<div><b>${N.namen[x]} ⊥ ${n(y)}${w.length ? ` | ${w.map(n).join(', ')}` : ''}: ${ok ? 'klopt' : 'klopt niet'}.</b><br>${u}</div>`;
      toonBoom($('[data-g]', z), netSvg(N, { min: 480, punt: q => w.includes(q) ? 'weet' : q === x || q === y ? 'op' : '', pijl: q => open?.some((v, j) => j && (`${open[j - 1]}>${v}` === q || `${v}>${open[j - 1]}` === q)) ? 'mis' : '' }));
      $('[data-p]', z).innerHTML = `<p class="kopje">Alle paden</p>${P.map(([p, b]) => `<p style="margin:0 0 8px"><b class="${b ? 'ja' : 'nee'}">${b ? 'dicht' : 'open'}</b> ${padTekst(N, p)}${b ? `<br><span class="zacht">${b.bots ? `Collider in ${n(b.m)}, en die ken je niet.` : `Je kent ${n(b.m)}.`}</span>` : ''}</p>`).join('')}`;
    });
  }
  const g = (s, ...d) => netSvg(N, { min: 480, punt: x => 'NC'.includes(x) ? 'weet' : d.includes(x) ? 'nu' : s.includes(x) ? 'ok' : '' });
  function kansB(root) {
    vak(root, 'De vraag', `<p>Hoe groot is de kans dat de motor niet start, als de bestuurder nalatig is en het <b>niet</b> koud is? Dit is P(E | n, ¬c).</p><div class="twee">${tabel(['P(L = waar)', 'nalatig', 'niet nalatig'], [['Lichten bleven aan', ['0,3', 'nu'], '0,02']], { cls: 'smal' })}${tabel(['P(T = waar)', 'nalatig', 'niet nalatig'], [['Lege tank', ['0,1', 'nu'], '0,01']], { cls: 'smal' })}${tabel(['P(B = waar)', 'koud', 'niet koud'], [['Lichten aan', '0,9', ['0,8', 'nu']], ['Lichten uit', '0,2', ['0,01', 'nu']]], { cls: 'smal' })}${tabel(['P(E = waar)', 'batterijprobleem', 'batterij goed'], [['Tank leeg', '0,9', '0,8'], ['Tank niet leeg', '0,7', '0,05']], { cls: 'smal' })}</div>`);
    const l = .3, t = .1, b = l * .8 + (1 - l) * .01, D = [[1, 1, .9], [1, 0, .7], [0, 1, .8], [0, 0, .05]].map(([p, q, e]) => [p, q, e, (p ? b : 1 - b) * (q ? t : 1 - t) * e]), som = D.reduce((s, d) => s + d[3], 0);
    return stapblad(root, [
      { t: 'We kennen twee knopen: <b>nalatig</b> is waar, <b>koud</b> is onwaar. Werk van boven naar onder, en bepaal telkens de kans van een knoop uit die van zijn ouders.', fig: g('') },
      { t: 'De lichten en de tank hangen enkel van de bestuurder af. Lees ze gewoon af.<br><b>P(L | n) = 0,3</b> en <b>P(T | n) = 0,1</b>', fig: g('', 'L', 'T') },
      { t: `De batterij hangt af van de lichten. Die kennen we niet, dus tel beide gevallen op.<br><code style="white-space:normal">0,3 · 0,8 + 0,7 · 0,01 = ${komma(b)}</code>`, fig: g('LT', 'B') },
      { t: `De motor hangt af van de batterij en de tank: vier gevallen.<br>Samen: <b>P(E | n, ¬c) = ${komma(som, 4)}</b>, ongeveer ${Math.round(som * 100)} %.`, soort: 'goed', fig: g('LTB', 'E'), rest: tabel(['Batterij', 'Tank', 'Kans'], D.map(([p, q, e, k]) => [p ? 'probleem' : 'goed', q ? 'leeg' : 'niet leeg', `<code>${komma(p ? b : 1 - b)} · ${komma(q ? t : 1 - t)} · ${komma(e)} = ${komma(k, 4)}</code>`]), { cls: 'smal' }) }], { breed: 'breed', min: 130 });
  }
  function dekenTab(root) {
    let x = 'L';
    vak(root, 'Markov blanket', '<p>De <b>Markov blanket</b> van een knoop bestaat uit zijn ouders, zijn kinderen, en de andere ouders van zijn kinderen. Ken je die allemaal, dan is de knoop independent van de rest van het netwerk. Klik op een knoop.</p>');
    const z = add(root, '<div class="zoek breed beeldeerst"><section class="vak" data-g></section><section class="vak stapkaart"><div class="bericht" aria-live="polite"></div><div data-u></div></section></div>');
    const teken = () => {
      const { o, k, m } = deken(N, x), a = [...o, ...k, ...m];
      toonBoom($('[data-g]', z), netSvg(N, { min: 480, klik: 1, punt: q => q === x ? 'nu' : a.includes(q) ? 'ok' : 'dof' }));
      $('.bericht', z).innerHTML = `<div>De Markov blanket van <b>${n(x)}</b> telt ${a.length} ${a.length === 1 ? 'knoop' : 'knopen'}.${x === 'L' ? ' Dit is de knoop uit vraag c.' : ''}</div>`;
      $('[data-u]', z).innerHTML = tabel(null, [['Ouders', o], ['Kinderen', k], ['Andere ouders van kinderen', m]].map(([t, l]) => [t, l.length ? l.map(q => N.namen[q]).join(', ') : '<span class="zacht">geen</span>']), { cls: 'smal' });
    };
    opKnoop($('[data-g]', z), q => { x = q; teken(); }); teken();
  }
  function symbolisch(root) {
    vak(root, 'P(nalatig | batterijprobleem)', `<p>De tabellen van winter, koud en nalatig zijn niet gegeven. Je kunt de kans dus enkel als formule schrijven. Kleine letters betekenen “waar”.</p><p><b>1. Bayes’ rule</b></p><div class="som">P(n | b) = ${frac('P(b | n) P(n)', 'P(b | n) P(n) + P(b | ¬n) P(¬n)')}</div><p><b>2. De batterij hangt af van lichten en kou</b>, dus tel op over beide:</p><div class="som">P(b | n) = Σ<sub>L</sub> P(L | n) Σ<sub>C</sub> P(b | C, L) P(C)</div><p><b>3. Kou hangt af van de winter:</b></p><div class="som">P(c) = P(c | w) P(w) + P(c | ¬w) P(¬w)</div><p>De lege tank, de motor en de radio komen niet voor. Ze zijn geen voorouder van N of B, dus hun som is 1.</p>`);
    const k = vak(root, 'Extra: reken met eigen getallen', '<p>Kies zelf de twee ontbrekende kansen.</p>'), u = add(k, '<div class="bericht" style="margin-top:12px"></div>');
    const toon = v => { const f = l => l * (.9 * v.c + .8 * (1 - v.c)) + (1 - l) * (.2 * v.c + .01 * (1 - v.c)), a = f(.3), b = f(.02); u.innerHTML = `<div>P(b | n) = ${komma(a)} en P(b | ¬n) = ${komma(b)}.<br>P(n | b) = <b>${komma(a * v.n / (a * v.n + b * (1 - v.n)) || 0)}</b>, tegenover P(n) = ${komma(v.n)} zonder iets te weten.</div>`; };
    toon(regelaars(k, [['n', 'P(nalatig)', 0, 1, .01, .1], ['c', 'P(koud)', 0, 1, .01, .3]], toon).v); k.append(u);
  }
  registerOpgave({ id: 'oz6-auto', zitting: 6, nr: '3', titel: 'De defecte auto', tabs: [{ id: 'uitspraken', titel: 'a) Independence', bouw: uitspraken }, { id: 'kans', titel: 'b) Een kans', bouw: kansB }, { id: 'deken', titel: 'c) Markov blanket', bouw: dekenTab }, { id: 'symbolisch', titel: 'd) Als formule', bouw: symbolisch }] });
})();

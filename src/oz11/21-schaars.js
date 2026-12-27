/* Opgave 2 · Hoeveel tekst heb je nodig? */
(() => {
  const groot = v => v < 1e6 ? Math.round(v).toString().replace(/\B(?=(\d{3})+$)/g, ' ') : `${komma(v / 10 ** Math.floor(Math.log10(v)), 1)} · 10<sup>${Math.floor(Math.log10(v))}</sup>`;
  function bouw(root) {
    vak(root, 'Opgave', `${ZELF}<p>Een taal heeft <b>k</b> woorden. Na elk begin van een zin kunnen er precies <b>m</b> volgen. Hoeveel woorden tekst heb je minstens nodig om elk n-gram (elke mogelijke rij van n woorden) één keer te zien?</p>`);
    const T = [...'abcacba'], bi = T.slice(1).map((c, i) => T[i] + c);
    const stop = stapblad(root, bi.map((b, i) => ({ t: `${i ? '' : '<b>Klein voorbeeld.</b> Drie woorden a, b en c (k = 3). Na elk woord kan één van de twee andere komen (m = 2). Er zijn dus 3 · 2 = 6 bigrammen.<br>'}Bigram ${i + 1}: <b>${b}</b>.${i === 5 ? '<br>Alle 6 gezien, met <b>7</b> woorden tekst. Elk nieuw woord geeft één nieuw bigram, behalve het allereerste.' : ''}`, soort: i === 5 ? 'goed' : '', fig: `<h2>De tekst</h2><div class="letters">${T.map((c, j) => `<span class="${j === i || j === i + 1 ? 'nu' : j > i + 1 ? 'dof' : ''}"${naarStap(Math.min(j, 5))}>${c}</span>`).join('')}</div><div class="rij" style="margin-top:14px">${['ab', 'ac', 'ba', 'bc', 'ca', 'cb'].map(x => `<span class="woord ${bi.slice(0, i + 1).includes(x) ? 'plus' : ''}"${naarStap(bi.indexOf(x))}>${x}</span>`).join('')}</div>` })), { min: 110 });
    const k = vak(root, 'De algemene regel', '<p>Je hebt k keuzes voor het eerste woord, en daarna telkens m. Dat geeft k · m<sup>n−1</sup> n-grammen.</p>'), z = add(k, '<div style="margin-top:12px"></div>');
    const toon = v => { z.innerHTML = `${tabel(['', 'Aantal soorten', 'Minstens nodig in één tekst'], [1, 2, ...(v.n > 2 ? [v.n] : [])].map(n => [`<b>${n === 1 ? 'unigrammen' : n === 2 ? 'bigrammen' : `${n}-grammen`}</b>`, `<code>${['k', 'k·m'][n - 1] ?? `k·m<sup>${n - 1}</sup>`}</code> = ${groot(v.k * v.m ** (n - 1))}`, groot(v.k * v.m ** (n - 1) + n - 1)]))}<p style="margin-top:10px">Elke stap van n maakt het aantal <b>${v.m} keer</b> groter. Dat heet <b>sparsity</b>: de meeste n-grammen zie je nooit, hoeveel tekst je ook hebt.</p>`; };
    toon(regelaars(k, [['k', 'k (woorden)', 1000, 50000, 1000, 10000], ['m', 'm (vervolgen)', 2, 200, 1, 50], ['n', 'n', 3, 8, 1, 3]], toon, 0).v); k.append(z);
    vragen(root, 'Waarom “minstens”?', [['Waar komt die + n − 1 vandaan?', 'De eerste n − 1 woorden vormen nog geen volledig n-gram. In een lange tekst speelt dat geen rol: het antwoord is dan gewoon ongeveer <b>k · m<sup>n−1</sup></b>.'], ['Heb je in het echt genoeg aan dat minimum?', 'Nee. Dan zou de tekst nooit twee keer hetzelfde n-gram mogen bevatten. Echte tekst herhaalt veel, dus heb je veel meer nodig.']]);
    return stop;
  }
  registerOpgave({ id: 'oz11-schaars', zitting: 11, nr: '2', titel: 'Hoeveel tekst nodig?', tabs: [{ id: 'tellen', titel: 'n-grammen tellen', bouw }] });
})();

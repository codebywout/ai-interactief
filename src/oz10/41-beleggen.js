/* Opgave 4 · Belegt persoon A in X? */
(() => {
  const IN = ['Laag', 'Gemiddeld', 'Hoog', 'Zeer hoog'], D = [[58, 2, 1, 1900, 1], [34, 0, 0, 320, 0], [56, 3, 1, 1200, 0], [24, 1, 0, 500, 1], [62, 0, 0, 790, 0], [38, 1, 1, 300, 1], [29, 0, 0, 0, 1], [36, 3, 0, 150, 0], [66, 2, 1, 200, 0]], A = [30, 2, 1, 500];
  const jn = v => v ? 'ja' : 'nee', kop = ['Leeftijd', 'Inkomen', 'Gezinshoofd', 'Kaart (€/maand)', 'Belegt?'];
  const rij = d => [d[0], IN[d[1]], jn(d[2]), d[3], [jn(d[4]), d[4] ? 'ok' : 'mis']];
  function bayes(root) {
    let inc = 2, hoofd = 1;
    vak(root, 'Opgave', `<p><b>Persoon A</b> is 30 jaar, heeft een hoog inkomen, is gezinshoofd en geeft 500 euro per maand uit met de kaart. Zou A in X beleggen? Leer het uit deze tabel. Gebruik eerst enkel inkomen en gezinshoofd.</p>`);
    const k = vak(root, 'Naive Bayes', '<p>Neem voor elke klasse de kans op die klasse, maal de kans op elke feature binnen die klasse. De grootste wint.</p>'), z = add(root, '<div class="zoek beeldeerst"><section class="vak"><h2>De tabel</h2><div></div></section><section class="vak stapkaart"><div class="bericht" style="min-height:82px" aria-live="polite"></div><div></div></section></div>');
    const teken = () => {
      const r = [1, 0].map(c => { const g = D.filter(d => d[4] === c), i = g.filter(d => d[1] === inc).length, h = g.filter(d => d[2] === hoofd).length; return { n: g.length, i, h, p: g.length / 9 * i / g.length * h / g.length }; }), w = r[0].p === r[1].p ? null : +(r[0].p > r[1].p);
      z.children[0].lastElementChild.innerHTML = tabel(kop, D.map(d => { const q = rij(d); if (d[1] === inc) q[1] = [q[1], 'nu']; if (d[2] === hoofd) q[2] = [q[2], 'nu']; return q; }), { cls: 'smal dicht' });
      z.children[1].lastElementChild.innerHTML = tabel(['', 'belegt', 'belegt niet'], [['P(klasse)', ...r.map(q => `${q.n}/9`)], [`P(inkomen ${IN[inc].toLowerCase()})`, ...r.map(q => `${q.i}/${q.n}`)], [`P(gezinshoofd ${jn(hoofd)})`, ...r.map(q => `${q.h}/${q.n}`)], ['<b>Product</b>', ...r.map((q, j) => [`<b>${komma(q.p)}</b>`, w === 1 - j ? 'ok' : ''])]], { cls: 'smal' });
      const b = $('.bericht', z); b.className = `bericht ${w === null ? '' : 'goed'}`;
      b.innerHTML = `<div>${w === null ? 'Gelijke stand: naive Bayes kan niet kiezen.' : `Voorspelling: <b>${w ? 'belegt in X' : 'belegt niet in X'}</b>.`}${inc === 2 && hoofd === 1 ? ' Dit is persoon A.' : ''}${r.some(q => !q.i) ? ' Eén klasse krijgt kans 0, omdat dit inkomen daar nooit voorkwam. Met zo weinig data is dat gevaarlijk.' : ''}</div>`;
    };
    const a = add(k, '<div class="rij" style="margin-bottom:8px"><span style="min-width:90px">Inkomen</span></div>'); keuze(a, 'Inkomen', IN.map((t, i) => [i, t]), 2, v => { inc = +v; teken(); });
    const b = add(k, '<div class="rij"><span style="min-width:90px">Gezinshoofd</span></div>'); keuze(b, 'Gezinshoofd', [[1, 'ja'], [0, 'nee']], 1, v => { hoofd = +v; teken(); });
    vragen(root, '2. Hoe neem je leeftijd en bedrag mee?', [['Een eenvoudige manier?', 'Verdeel ze in vakken: [0, 30), [30, 40), … Elk vak is dan een categorie. De grenzen kies je zelf, en dat stuurt het resultaat.'], ['Een betere manier, als je de verdeling kent?', 'Kies een kansverdeling, bijvoorbeeld een normale. Leer gemiddelde en spreiding uit de data, per klasse. De kans op een nieuwe waarde lees je dan af van de kromme.']]);
  }
  function eenheid(root) {
    const k = vak(root, '3 tot 5. De nearest neighbor', '<p>Gebruik enkel leeftijd en kaartbedrag, met de Manhattan distance: tel de verschillen op. Persoon A is (30 jaar, € 500). Wat gebeurt er als je het bedrag in bitcoin uitdrukt, met 1 bitcoin = € 1000?</p>'), z = add(root, '<section class="vak"></section>');
    keuze(k, 'Eenheid', [['e', 'In euro'], ['b', 'In bitcoin'], ['n', 'Genormaliseerd']], 'e', s => {
      const f = s === 'e' ? [v => v, v => v] : s === 'b' ? [v => v, v => v / 1000] : [v => (v - 24) / 42, v => v / 1900], R = D.map(d => { const p = Math.abs(f[0](d[0]) - f[0](30)), q = Math.abs(f[1](d[3]) - f[1](500)); return [d, p, q, p + q]; }), m = Math.min(...R.map(r => r[3])), x = R.find(r => r[3] === m)[0];
      z.innerHTML = `<h2>Nearest neighbor: ${x[0]} jaar, € ${x[3]}</h2>${tabel(['Leeftijd', 'Kaart', 'Verschil leeftijd', 'Verschil kaart', 'Afstand'], R.map(([d, p, q, t]) => [d[0], s === 'b' ? komma(d[3] / 1000) : d[3], komma(p), komma(q), `<b>${komma(t)}</b>`]), { cls: 'smal', rij: i => R[i][3] === m ? 'hier' : '' })}<p style="margin-top:10px">${{ e: 'De bedragen verschillen met honderden, de leeftijden met tientallen. Het <b>bedrag</b> beslist dus bijna alles.', b: 'Dezelfde data in een andere eenheid, en een andere buur. Nu verschillen de bedragen maar een fractie, en beslist de <b>leeftijd</b>.', n: '<b>Vraag 5:</b> zet elke feature om naar 0 tot 1, met (waarde − laagste) / (hoogste − laagste). Dan telt elke feature even zwaar mee, en speelt de eenheid geen rol meer.' }[s]}</p>`;
    });
  }
  const inks = v => v / 3, NO = d => [(d[0] - 24) / 42, inks(d[1]), d[2], d[3] / 1900], NA = NO(A);
  function alles(root) {
    vak(root, '6. Alle features samen', '<p>Maak eerst van alles een getal. Gezinshoofd wordt 0 of 1. Inkomen wordt 0, 1, 2 of 3. Dat mag, want er zit een <b>volgorde</b> in: hoog ligt tussen gemiddeld en zeer hoog. Bij kleuren zou dat niet mogen; dan maak je beter één ja/nee-feature per kleur.</p><p>Normaliseer daarna alles naar 0 tot 1, en neem de Manhattan distance.</p>');
    const kaart = add(root, '<section class="vak samen"><div></div><div></div></section>'), [k, z] = kaart.children, R = D.map(d => { const v = NO(d).map((x, i) => Math.abs(x - NA[i])); return { d, n: NO(d), v, t: v.reduce((a, b) => a + b, 0) }; }).sort((a, b) => a.t - b.t);
    keuze(k, 'k', [1, 2, 3, 4, 5, 7, 9].map(v => [v, `k = ${v}`]), 1, v => {
      const n = +v, ja = R.slice(0, n).filter(r => r.d[4]).length, u = ja * 2 === n ? 'onbeslist' : ja * 2 > n ? 'belegt in X' : 'belegt niet in X';
      z.innerHTML = `<h2>${n}-NN: ${u}</h2><p>${ja} keer ja, ${n - ja} keer nee.${n === 9 ? ' Nu stemt de hele tabel mee. De features van A tellen dan niet meer.' : n >= 5 ? ' Let op: hoe groter k, hoe verder de buren, en hoe minder ze over A zeggen.' : ''}</p>${tabel(['Leeftijd', 'Inkomen', 'Gezinsh.', 'Kaart', 'Belegt?', 'Afstand', 'Berekening'], [[`<b>A: ${komma(NA[0], 2)}</b>`, `<b>${komma(NA[1], 2)}</b>`, '<b>1</b>', `<b>${komma(NA[3], 2)}</b>`, '<b>?</b>', '', ''], ...R.map(r => [...r.n.map(x => komma(x, 2)), [jn(r.d[4]), r.d[4] ? 'ok' : 'mis'], `<b>${komma(r.t, 2)}</b>`, `<code>${r.v.map(x => komma(x, 2)).join(' + ')}</code>`])], { cls: 'smal', rij: i => i && i <= n ? 'hier' : '' })}`;
    });
  }
  registerOpgave({ id: 'oz10-beleggen', zitting: 10, nr: '4', titel: 'Belegt A in X?', tabs: [{ id: 'bayes', titel: '1–2. Naive Bayes', bouw: bayes }, { id: 'eenheid', titel: '3–5. Nearest neighbor', bouw: eenheid }, { id: 'alles', titel: '6. Alle features', bouw: alles }] });
})();

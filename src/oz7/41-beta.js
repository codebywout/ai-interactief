/* Opgave 4 · Beta-priors: hoe eerlijk is de munt? */
(() => {
  /* vorm van Beta(a, b), geschaald zodat de top 1 is */
  const vorm = (a, b) => { const X = [...Array(199)].map((_, i) => (i + 1) / 200), m = a > 1 && b > 1 ? (a - 1) / (a + b - 2) : null; if (m) for (let i = -40; i <= 40; i++) { const x = m + i * .001; if (x > 0 && x < 1) X.push(x); } X.sort((p, q) => p - q); const l = X.map(x => (a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x)), t = Math.max(...l); return X.map((x, i) => [x, Math.exp(l[i] - t)]); };
  const kn = v => v < 1 ? komma(v, 4) : komma(v, 4);
  function munt(root) {
    const s = { a: .0001, r: 'HTHTTTHTTT' }; let z;
    const k = vak(root, 'Een munt opgooien', '<p>θ (theta) is de kans op kop. Je kent θ niet. Je begint met een geloof, de <b>prior</b> Beta(a, b), en past het aan met je worpen. Na h keer kop en t keer munt is je nieuwe geloof (de <b>posterior</b>) gewoon <b>Beta(a + h, b + t)</b>.</p><p class="kopje">Prior</p>');
    keuze(k, 'Prior', [[.0001, 'Beta(0,0001; 0,0001)'], [1, 'Beta(1; 1)'], [5, 'Beta(5; 5)'], [10000, 'Beta(10000; 10000)']], .0001, v => { s.a = +v; if (z) teken(); });
    add(k, '<p class="kopje" style="margin:12px 0 6px">Worpen (H = kop, T = munt)</p>'); add(k, '<p class="mono" data-w style="white-space:normal"></p>'); add(k, '<div class="rij"><button type="button" data-w="H">+ kop</button><button type="button" data-w="T">+ munt</button><button type="button" data-w="x10">Alles nog eens</button><button type="button" data-w="reset">Reeks van de opgave</button></div>');
    z = add(root, '<div class="twee"><section class="vak"></section><section class="vak"></section></div>');
    const teken = () => {
      const h = [...s.r].filter(c => c === 'H').length, t = s.r.length - h, a = s.a + h, b = s.a + t, mle = h / (h + t), map = a > 1 && b > 1 ? (a - 1) / (a + b - 2) : null;
      $('p[data-w]', k).textContent = s.r.length > 60 ? `${s.r.length} worpen` : [...s.r].join(' ');
      z.children[0].innerHTML = `<h2>Je geloof over θ</h2><ul class="sleutel"><li><i style="background:none;border-style:dashed"></i>prior</li><li><i class="nu"></i>posterior</li></ul>${lijnSvg([...(s.a >= 1 ? [['stip', vorm(s.a, s.a)]] : []), ['', vorm(a, b)]], { x: [0, 1], y: [0, 1.05], xt: [0, .25, .5, .75, 1], xl: 'θ, de kans op kop', aria: 'Verdeling van theta' })}${s.a < 1 ? '<p class="zacht">Deze prior zegt bijna niets: hij piekt enkel helemaal bij 0 en bij 1, en is daarom niet getekend.</p>' : ''}<p class="zacht">De hoogtes zijn geschaald, zodat elke top even hoog is.</p>`;
      z.children[1].innerHTML = `<h2>Schattingen voor θ</h2>${tabel(['', 'Berekening', 'θ'], [['<b>MLE</b>: enkel de data', `<code>h / (h + t) = ${h} / ${h + t}</code>`, `<b>${komma(mle, 4)}</b>`], ['<b>MAP</b>: top van de posterior', map === null ? 'bestaat pas als a + h en b + t groter zijn dan 1' : `<code>(a + h − 1) / (a + b + h + t − 2)</code><br><code>= ${kn(a - 1)} / ${kn(a + b - 2)}</code>`, `<b>${map === null ? '–' : komma(map, 4)}</b>`]])}<p style="margin-top:8px">Prior <code>Beta(${kn(s.a)}; ${kn(s.a)})</code> wordt <code>Beta(${kn(a)}; ${kn(b)})</code>.</p><p>${s.a === 1 ? '<b>Met Beta(1; 1) is MAP altijd gelijk aan MLE.</b> Die prior is vlak: elke θ is even geloofwaardig.' : s.a > 100 ? 'Deze prior telt mee als 20 000 eerdere worpen, half kop en half munt. Tien nieuwe worpen veranderen dan bijna niets.' : s.a < 1 ? 'De prior telt bijna niet mee. Toch is MAP niet gelijk aan MLE: in de formule staat er telkens nog een −1.' : 'De prior trekt de schatting een beetje naar 0,5.'}</p>`;
    };
    k.addEventListener('click', e => { const w = e.target.closest('button[data-w]')?.dataset.w; if (!w) return; s.r = w === 'reset' ? 'HTHTTTHTTT' : w === 'x10' ? (s.r.length < 2000 ? s.r + s.r : s.r) : s.r + w; teken(); });
    teken();
  }
  const antw = root => { vragen(root, 'De vijf vragen', [
    ['1. Wat is de maximum-likelihoodschatting (MLE)?', 'Gewoon tellen. In H T H T T T H T T T staat 3 keer kop en 7 keer munt: θ = 3/10 = <b>0,3</b>.'],
    ['2. Wat is de posterior met prior Beta(0,0001; 0,0001)?', 'Tel de worpen erbij: <b>Beta(3,0001; 7,0001)</b>.'],
    ['3. Hoe vind je de MAP, en hoeveel is die hier?', 'De MAP is de θ waar de posterior het hoogst is. De posterior is evenredig met θ<sup>a+h−1</sup>(1−θ)<sup>b+t−1</sup>. Zet de afgeleide op 0. Dat geeft (a+h−1)(1−θ) = (b+t−1)θ, dus <b>θ = (a+h−1) / (a+h+b+t−2)</b>. Hier: 2,0001 / 8,0002 = <b>0,25</b>.'],
    ['4. En met prior Beta(10000; 10000)?', '(10000 + 3 − 1) / (20000 + 10 − 2) = 10002 / 20008 = <b>0,4999</b>. De prior weegt veel zwaarder dan tien worpen.'],
    ['5. Voor welke prior is MLE = MAP?', 'Voor <b>Beta(1; 1)</b>. Dan wordt de formule h / (h + t).']]); };
  registerOpgave({ id: 'oz7-beta', zitting: 7, nr: '4', titel: 'Beta-priors', tabs: [{ id: 'munt', titel: 'De munt', bouw: munt }, { id: 'vragen', titel: 'Antwoorden', bouw: antw }] });
})();

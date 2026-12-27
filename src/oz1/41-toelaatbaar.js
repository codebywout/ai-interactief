/* Opgave 4.1 · Combinaties van toelaatbare heuristieken */
(() => {
  const COMBI = [
    ['f + g + h', (f, g, h) => f + g + h, false, 'Is f = g = h, dan staat er 3·f. Dat kan te groot zijn: bij een echte kost van 4 en f = g = h = 4 krijg je 12.'],
    ['f · g · h', (f, g, h) => f * g * h, false, 'Is f = g = h, dan staat er f³. Bij een echte kost van 4 en f = g = h = 4 krijg je 64.'],
    ['max(f, g, h)', Math.max, true, 'Het maximum is altijd één van de drie, en die zijn alle drie toelaatbaar.'],
    ['min(f, g, h)', Math.min, true, 'Het minimum is ook altijd één van de drie.'],
    ['f/3 + g/3 + h/3', (f, g, h) => (f + g + h) / 3, true, 'Dit is het gemiddelde. Een gemiddelde is nooit groter dan het maximum, en het maximum is toelaatbaar.'],
  ];
  const getal = v => (Math.round(v * 10) / 10).toString().replace('.', ',');
  function proef(root) {
    add(root, `<section class="vak"><h2>Opgave</h2><p>Een heuristiek is <b>toelaatbaar</b> (optimistisch) als ze de echte kost tot het doel nooit overschat. Stel dat f(s), g(s) en h(s) alle drie toelaatbaar zijn. Zijn deze combinaties dat dan ook gegarandeerd?</p></section>`);
    const t = add(root, `<section class="vak spel"><h2 style="margin:0">Probeer het voor één toestand s</h2><p class="zacht" style="margin:0">f, g en h kunnen niet boven de echte kost: dan zouden ze zelf niet toelaatbaar zijn.</p>
      <div class="regelaars">${[['k', 'Echte kost', 4], ['f', 'f(s)', 1], ['g', 'g(s)', 1], ['h', 'h(s)', 1]].map(([k, n, v]) => `<label for="r-${k}">${n}</label><input type="range" id="r-${k}" min="0" max="10" value="${v}"><output for="r-${k}"></output>`).join('')}</div>
      <div class="rij"><button type="button" data-max>Zet f, g en h op de echte kost</button></div>
      <div class="balken"></div><p class="zacht" style="margin:0">De dikke streep is de echte kost. Een rode balk gaat erover: de combinatie overschat.</p><div class="bericht" role="status"></div></section>`);
    const r = k => $(`#r-${k}`, t), SCHAAL = 32;
    const teken = () => {
      const k = +r('k').value;
      for (const x of 'fgh') if (+r(x).value > k) r(x).value = k;
      const v = [...'fgh'].map(x => +r(x).value);
      for (const x of 'kfgh') r(x).nextElementSibling.textContent = r(x).value;
      const fout = COMBI.filter(c => c[1](...v) > k);
      $('.balken', t).innerHTML = COMBI.map(([n, fn]) => { const w = fn(...v), te = w > k; return `<code>${n}</code><div class="spoor"><i class="${te ? 'te' : ''}" style="width:${Math.min(100, 100 * w / SCHAAL)}%"></i><b style="width:${100 * k / SCHAAL}%"></b></div><span class="${te ? 'nee' : 'ja'}" style="min-width:4ch;text-align:right">${getal(w)}</span>`; }).join('');
      $('.bericht', t).className = `bericht${fout.length ? ' laat' : ''}`;
      $('.bericht', t).innerHTML = `<div>${fout.length ? `Tegenvoorbeeld gevonden voor ${fout.map(c => `<code>${c[0]}</code>`).join(' en ')}: groter dan de echte kost ${k}. Eén tegenvoorbeeld volstaat.` : 'Hier overschat geen enkele combinatie. Dat bewijst nog niets: probeer andere waarden.'}</div>`;
    };
    t.addEventListener('input', teken);
    $('[data-max]', t).addEventListener('click', () => { for (const x of 'fgh') r(x).value = r('k').value; teken(); });
    teken();
  }
  function antwoord(root) {
    add(root, `<section class="vak"><h2>Antwoorden</h2><div class="schuif"><table><tr><th scope="col">Combinatie</th><th scope="col">Toelaatbaar?</th><th scope="col">Waarom</th></tr>${COMBI.map(([n, , ja, w]) => `<tr><td><code>${n}</code></td><td class="${ja ? 'ja' : 'nee'}">${ja ? 'Ja' : 'Nee'}</td><td>${w}</td></tr>`).join('')}</table></div></section>
      <section class="vak"><h2>Hoe pak je zo’n vraag aan?</h2><ul><li><b>Nee</b> bewijs je met één tegenvoorbeeld. Neem f = g = h: dat mag, en het maakt de rekening eenvoudig.</li><li><b>Ja</b> bewijs je voor elke toestand. Toon dat de combinatie nooit groter is dan max(f, g, h).</li></ul></section>`);
  }
  registerOpgave({ id: 'oz1-toelaatbaar', zitting: 1, nr: '4.1', titel: 'Toelaatbare heuristieken', tabs: [{ id: 'proef', titel: 'Opgave', bouw: proef }, { id: 'antwoord', titel: 'Antwoorden', bouw: antwoord }] });
})();

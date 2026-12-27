/* Opgave 4.2 · Pannenkoeken. Toestand: permutatie van onder naar boven, 1 is de grootste. Het bord is 0. */
(() => {
  const keer = (s, n) => [...s.slice(0, s.length - n), ...s.slice(s.length - n).reverse()]; // de bovenste n
  const breuken = s => s.flatMap((p, i) => Math.abs(p - (i ? s[i - 1] : 0)) !== 1 ? [i] : []); // breuk onder positie i
  const h = s => breuken(s).length, T = s => `(${s.join(',')})`, DOEL = '1,2,3,4';
  /* echte afstand tot het doel, met breadth-first vanaf het doel */
  const D = { [DOEL]: 0 };
  for (const rij = [[1, 2, 3, 4]]; rij.length;) { const s = rij.shift(); for (const n of [2, 3, 4]) { const t = keer(s, n); if (!(t in D)) { D[t] = D[s] + 1; rij.push(t); } } }
  const beste = s => [2, 3, 4].find(n => D[keer(s, n)] === D[s] - 1);

  function stapel(root, klik) {
    const Y = i => 150 - i * 32;
    const svg = add(root, `<svg class="beeld" style="max-width:460px" viewBox="0 0 420 194" role="img"><g data-br></g><rect class="hout" x="70" y="168" width="220" height="8" rx="4"/><text class="grijs" x="180" y="186" style="font-size:11px">bord (0)</text>
      ${[1, 2, 3, 4].map(p => { const b = 210 - p * 36; return `<g class="koek schuift${klik ? ' klik' : ''}" data-p="${p}"><rect x="${-b / 2}" y="-13" width="${b}" height="26" rx="13"/><text>${p}</text></g>`; }).join('')}</svg>`);
    let nu;
    if (klik) svg.addEventListener('click', e => { const g = e.target.closest('[data-p]'); if (g) klik(nu.length - nu.indexOf(+g.dataset.p)); });
    return s => {
      nu = s; svg.setAttribute('aria-label', `Stapel van onder naar boven: ${s.join(', ')}`);
      s.forEach((p, i) => { $(`[data-p="${p}"]`, svg).style.transform = `translate(180px,${Y(i)}px)`; });
      $('[data-br]', svg).innerHTML = breuken(s).map(i => `<path class="breuk" d="M70 ${Y(i) + 16}H296"/><text class="breuktekst" x="304" y="${Y(i) + 16}">${i ? s[i - 1] : 0} en ${s[i]}</text>`).join('');
    };
  }
  function opgave(root) {
    add(root, `<section class="vak"><h2>Opgave</h2><p>Vier pannenkoeken van verschillende grootte liggen op een stapel. Steek een spatel ergens tussen en keer alles erboven om. Elke keer omkeren kost 1. Sorteer de stapel, met de grootste onderaan. Zoek een heuristiek en ga na of ze toelaatbaar is.</p></section>`);
    const t = add(root, `<section class="vak spel"><h2 style="margin:0">Probeer het zelf</h2><div data-s></div><div class="rij"><span class="zacht">Keer om</span>${[2, 3, 4].map(n => `<button type="button" data-n="${n}">bovenste ${n}</button>`).join('')}</div>
      <div class="bericht" role="status"></div><div class="rij"><button type="button" data-opnieuw>Opnieuw</button><button type="button" data-ander>Andere stapel</button><button type="button" class="p" data-los>Speel de kortste oplossing af</button></div></section>`);
    let begin = [1, 3, 2, 4], s = begin, n = 0, timer = 0;
    const doe = k => { if (k < 2) return; s = keer(s, k); n++; teken(); };
    const zet = stapel($('[data-s]', t), k => { clearTimeout(timer); doe(k); });
    const teken = () => {
      zet(s); const klaar = s.join() === DOEL;
      $('.bericht', t).className = `bericht${klaar ? ' goed' : ''}`;
      $('.bericht', t).innerHTML = `<div>${klaar ? (n ? `Gesorteerd na ${n} keer omkeren.${n === D[begin] ? ' Korter kan niet.' : ` Het kan in ${D[begin]}.`}` : 'Deze stapel is al gesorteerd.') : 'Klik op een pannenkoek om die en alles erboven om te keren. Een rode streep staat tussen twee buren die in het doel geen buren zijn.'}</div><div class="zacht">Toestand <code>${T(s)}</code> · h = ${h(s)} · echte kost ${D[s]} · ${n} keer omgekeerd</div>`;
    };
    const opnieuw = () => { clearTimeout(timer); s = begin; n = 0; teken(); };
    t.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; clearTimeout(timer);
      if (b.dataset.n) doe(+b.dataset.n);
      else if (b.hasAttribute('data-opnieuw')) opnieuw();
      else if (b.hasAttribute('data-ander')) { const alle = Object.keys(D).filter(k => D[k] > 1 && k !== begin.join()); begin = alle[Math.floor(Math.random() * alle.length)].split(',').map(Number); opnieuw(); }
      else { if (s.join() === DOEL) opnieuw(); const stap = () => { const k = beste(s); if (k) { doe(k); timer = setTimeout(stap, 1100); } }; timer = setTimeout(stap, 400); }
    });
    teken();
    return () => clearTimeout(timer);
  }
  function heuristiek(root) {
    const vb = add(root, `<div class="twee"><section class="vak"><h2>Voorstelling</h2><p>Schrijf de stapel op van onder naar boven, met 1 voor de grootste. Doel: <code>(1,2,3,4)</code>.</p><p>Omkeren boven positie i draait de staart om:</p><p><code>(a<sub>1</sub>…a<sub>i</sub>, a<sub>i+1</sub>…a<sub>n</sub>) → (a<sub>1</sub>…a<sub>i</sub>, a<sub>n</sub>…a<sub>i+1</sub>)</code></p><p>Voorbeeld: <code>(1,2,3,4) → (1,2,4,3)</code>.</p></section>
      <section class="vak"><h2>De heuristiek</h2><p><b>h = het aantal plaatsen waar twee buren geen 1 verschillen.</b> Het bord telt mee als 0.</p><div data-k></div><div data-s style="margin-top:8px"></div><p data-u></p></section></div>`);
    const zet = stapel($('[data-s]', vb));
    keuze($('[data-k]', vb), 'Voorbeeld', [[1, 2, 4, 3], [1, 2, 3, 4], [1, 3, 2, 4], [4, 3, 2, 1]].map(s => [s.join(), T(s)]), '1,3,2,4', v => {
      const s = v.split(',').map(Number), b = breuken(s); zet(s);
      $('[data-u]', vb).innerHTML = `<code>h((0,${s.join(',')})) = ${b.length}</code>. ${b.length ? `Geen goede buren: ${b.map(i => `${i ? s[i - 1] : 0} en ${s[i]}`).join(', ')}.` : 'Alle buren kloppen.'}${v === '4,3,2,1' ? ' Zonder het bord zou h hier 0 zijn, terwijl dit het doel niet is.' : ''}`;
    });
    const tel = {}; Object.entries(D).forEach(([k, d]) => { const x = h(k.split(',').map(Number)); tel[`${x},${d}`] = (tel[`${x},${d}`] || 0) + 1; });
    const maxD = Math.max(...Object.values(D)), ds = Array.from({ length: maxD + 1 }, (_, i) => i), hs = [...new Set(Object.keys(tel).map(k => +k[0]))].sort();
    add(root, `<div class="twee"><section class="vak"><h2>Toelaatbaar? Ja</h2><ol><li>Tussen twee slechte buren moet de spatel minstens één keer gestoken worden.</li><li>Eén keer omkeren verandert maar één buurpaar: dat waar de spatel zit. De rest draait mee en blijft buur.</li><li>Dus daalt h met hoogstens 1 per keer, terwijl elke keer 1 kost. Vanaf h heb je minstens h keer nodig.</li></ol><p>h overschat nooit en is dus bruikbaar voor A*.</p>
      <h3>Extra: de kost is het aantal omgekeerde pannenkoeken</h3><p>Elke keer kost dan minstens 1, dus h blijft toelaatbaar. Eén pannenkoek omkeren verandert niets, dus elke nuttige keer kost minstens 2. Daarom is ook 2·h toelaatbaar, en die schat beter.</p></section>
      <section class="vak"><h2>Nagerekend voor alle 24 stapels</h2><p>Aantal stapels per waarde van h en per echte kost. Links onder de diagonaal, waar h groter is dan de echte kost, staat niets.</p><div class="schuif"><table><tr><td></td>${ds.map(d => `<th scope="col">kost ${d}</th>`).join('')}</tr>${hs.map(x => `<tr><th scope="row">h = ${x}</th>${ds.map(d => `<td>${tel[`${x},${d}`] || '<span class="zacht">·</span>'}</td>`).join('')}</tr>`).join('')}</table></div></section></div>`);
  }
  registerOpgave({ id: 'oz1-pannenkoeken', zitting: 1, nr: '4.2', titel: 'Pannenkoeken', tabs: [{ id: 'opgave', titel: 'Opgave', bouw: opgave }, { id: 'heuristiek', titel: 'Heuristiek', bouw: heuristiek }] });
})();

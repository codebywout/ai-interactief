/* Opgave 2.3 · Expectiminimax */
(() => {
  const K = { B: { x: 95, kids: [[40, '0,3', 5], [150, '0,7', 1]] }, C: { x: 290, kids: [[215, '0,4', 5], [290, '0,3', 9], [365, 'X', 'Y']] }, D: { x: 480, kids: [[430, '0,1', 5], [530, '0,9', 6]] } };
  const r1 = v => Math.round(v * 100) / 100, cVan = y => r1(4.7 + 0.3 * y);
  /* o: { w: waarde per kansknoop, x, y, nu, kies } */
  function boom(o = {}) {
    let l = '', t = '', k = '';
    for (const n in K) {
      const { x, kids } = K[n];
      l += `<line class="rand ${o.kies?.includes(n) ? 'dik' : ''}" x1="290" y1="46" x2="${x}" y2="130"/>`;
      k += `<g class="punt ${o.nu === n ? 'nu' : ''}" transform="translate(${x},130)"><circle r="17"/><text>${n}</text></g>${o.w?.[n] ? `<text class="eis" x="${x + 24}" y="118" style="text-anchor:start;font-weight:600">${o.w[n]}</text>` : ''}`;
      for (const [q, p, v] of kids) {
        l += `<line class="rand" x1="${x}" y1="147" x2="${q}" y2="222"/>`;
        t += `<text class="gewicht" x="${(x + q) / 2}" y="184">${p === 'X' ? o.x || 'X' : p}</text>`;
        k += `<g class="punt" transform="translate(${q},238)"><polygon points="-21,-16 21,-16 0,20"/><text y="-5">${v === 'Y' ? o.y ?? 'Y' : v}</text></g>`;
      }
    }
    return `<svg class="beeld" style="max-width:580px" viewBox="0 0 570 270" role="img" aria-label="Expectiminimaxboom">${l}${t}<g class="punt ${o.nu === 'A' ? 'nu' : ''}" transform="translate(290,34)"><polygon points="-23,17 23,17 0,-23"/><text y="6">A</text></g><text class="grijs links" x="322" y="30">MAX</text>${k}</svg>`;
  }
  function opgave(root) {
    add(root, `<section class="vak"><h2>Opgave</h2><p>A is een MAX-knoop: die kiest de tak met de hoogste waarde. B, C en D zijn <b>chance nodes</b>: daar beslist het toeval, met de kansen op de takken. De waarden van de MIN-knopen onderaan zijn gegeven.</p><div data-b style="margin:12px 0"></div><ol><li>Wat is de waarde van B en D?</li><li>Je weet dat A ondubbelzinnig D kiest. Wat weet je dan over X en Y?</li></ol></section>`);
    $('[data-b]', root).innerHTML = boom();
  }
  const ST = [
    { nu: 'B', w: { B: '2,2' }, t: 'De waarde van een chance node is het <b>gemiddelde, gewogen met de kansen</b>.', f: ['B = 0,3 · 5 + 0,7 · 1', 'B = 2,2'] },
    { nu: 'D', w: { B: '2,2', D: '5,9' }, t: 'Doe hetzelfde voor D.', f: ['D = 0,1 · 5 + 0,9 · 6', 'D = 5,9'] },
    { nu: 'C', x: '0,3', w: { B: '2,2', D: '5,9' }, t: 'De kansen onder C zijn samen 1. Zo vind je X.', f: ['X = 1 − (0,4 + 0,3)', 'X = 0,3'] },
    { nu: 'C', x: '0,3', w: { B: '2,2', C: '4,7+0,3Y', D: '5,9' }, t: 'Schrijf C in functie van Y.', f: ['C = 0,4 · 5 + 0,3 · 9 + 0,3 · Y', 'C = 4,7 + 0,3 · Y'] },
    { nu: 'A', kies: ['D'], x: '0,3', y: '<4', w: { B: '2,2', C: '<5,9', D: '5,9' }, t: 'A kiest zeker D. Dus D is groter dan B, en dat klopt, maar ook <b>strikt groter dan C</b>.', f: ['4,7 + 0,3 · Y < 5,9', 'Y < (5,9 − 4,7) / 0,3', 'Y < 4'], goed: true },
  ];
  function uitwerking(root) {
    const balk = add(root, '<div></div>'), z = add(root, '<div class="twee"><section class="vak" data-b></section><section class="vak stapkaart"><div class="bericht" aria-live="polite"></div><div data-f></div></section></div>');
    return speler(balk, ST.length, i => {
      const s = ST[i]; $('[data-b]', z).innerHTML = boom(s);
      $('.bericht', z).className = `bericht${s.goed ? ' goed' : ''}`; $('.bericht', z).innerHTML = `<div>${s.t}</div>`;
      $('[data-f]', z).innerHTML = s.f.map((f, j) => `<p>${j === s.f.length - 1 ? `<b><code>${f.replace('<', '&lt;')}</code></b>` : `<code>${f.replace('<', '&lt;')}</code>`}</p>`).join('') + (s.goed ? '<p><b>Antwoord:</b> X = 0,3 en Y &lt; 4.</p>' : '');
    }, 3500);
  }
  function probeer(root) {
    const t = add(root, '<div class="twee"><section class="vak" data-b></section><section class="vak stapkaart"><h2>Kies Y</h2><div class="regelaars" style="grid-template-columns:auto minmax(0,1fr) 4ch"><label for="ywaarde">Y</label><input type="range" id="ywaarde" min="-4" max="10" step="0.5" value="1"><output for="ywaarde"></output></div><div class="bericht" role="status"></div><p>X is altijd 0,3, omdat de kansen onder C samen 1 zijn.</p></section></div>');
    const teken = () => {
      const y = +$('#ywaarde', t).value, c = cVan(y), g = Math.sign(r1(c - 5.9)), n = x => twee(x).replace('-', '−');
      $('output', t).textContent = n(y);
      $('[data-b]', t).innerHTML = boom({ x: '0,3', y: n(y), w: { B: '2,2', C: n(c), D: '5,9' }, kies: g < 0 ? ['D'] : g > 0 ? ['C'] : ['C', 'D'] });
      $('.bericht', t).className = `bericht ${g < 0 ? 'goed' : 'laat'}`;
      $('.bericht', t).innerHTML = `<div>C = 4,7 + 0,3 · ${y < 0 ? `(${n(y)})` : n(y)} = <b>${n(c)}</b>. ${g < 0 ? 'Dat is kleiner dan 5,9: A kiest <b>D</b>.' : g > 0 ? 'Dat is groter dan 5,9: A kiest <b>C</b>.' : 'Dat is gelijk aan D: de keuze is <b>niet ondubbelzinnig</b>.'}</div>`;
    };
    t.addEventListener('input', teken); teken(); Vast.schuif($('#ywaarde', t), teken);
  }
  registerOpgave({ id: 'oz3-expectiminimax', zitting: 3, nr: '2.3', titel: 'Expectiminimax', tabs: [{ id: 'opgave', titel: 'Opgave', bouw: opgave }, { id: 'uitwerking', titel: 'Uitwerking', bouw: uitwerking }, { id: 'probeer', titel: 'Probeer Y', bouw: probeer }] });
})();

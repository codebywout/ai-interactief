/* Opgave 2.2 · Minimax met drie spelers */
(() => {
  const BLAD = [[1, 2, 3], [4, 2, 1], [6, 1, 2], [7, 4, -1], [5, -1, -1], [-1, 5, 2], [7, 7, -1], [5, 4, 5]];
  const min = x => String(x).replace('-', '−');
  const vec = (v, p) => v.map((x, i) => i === p ? `<tspan class="deel">${min(x)}</tspan>` : min(x)).join(', ');
  function bouw(root) {
    const ouders = new Map(), v = {};
    const ga = id => { ouders.set(id, id ? id.slice(0, -1) : null); if (id.length < 3) { ga(id + 0); ga(id + 1); } else v[id] = BLAD[parseInt(id, 2)]; };
    ga('');
    const pl = plan(ouders, 72, 12, 70), st = [{ v: { ...v }, t: 'Begin: bij elk blad staan de scores van speler 1, 2 en 3.' }];
    for (let d = 2; d >= 0; d--) for (const id of ouders.keys()) if (id.length === d) {
      const [a, b] = [v[id + 0], v[id + 1]], k = a[d] >= b[d] ? 0 : 1; v[id] = [a, b][k];
      st.push({ id, p: d, best: id + k, v: { ...v }, t: `<b>Speler ${d + 1}</b> is aan zet en vergelijkt getal ${d + 1}: ${min(a[d])} of ${min(b[d])}. De grootste is ${v[id][d]}, dus (${vec(v[id])}) gaat volledig naar boven.` });
    }
    st.at(-1).t += ` De uitkomst van het spel is <b>(${vec(v[''])})</b>.`;
    add(root, `<section class="vak"><h2>Minimax voor drie spelers</h2><p>Met drie spelers volstaat één score niet. Geef daarom elk blad <b>drie getallen</b>, één per speler. Er is geen MIN meer: <b>iedereen maximaliseert zijn eigen getal</b>. De beurt gaat van speler 1 naar 2 naar 3 en dan weer naar 1.</p><p>Wie aan zet is, kiest het kind met het grootste eigen getal en geeft <b>alle drie</b> de getallen door.</p></section>`);
    const balk = add(root, '<div></div>'), z = add(root, '<section class="vak spel"><div class="bericht" aria-live="polite"></div><div data-b></div></section>');
    return speler(balk, st.length, i => {
      const s = st[i], eind = i === st.length - 1, kn = new Map();
      let pad = eind ? '' : null; if (eind) for (let d = 0; d < 3; d++) pad += [0, 1].find(k => s.v[pad + k] === s.v[pad]);
      for (const id of ouders.keys()) {
        const kind = s.id !== undefined && id.length === s.id.length + 1 && id.startsWith(s.id);
        kn.set(id, { cls: id === s.id ? (eind ? 'doel' : 'nu') : kind ? 'wacht' : '', lijn: id === s.best || pad?.startsWith(id) ? 'pad' : '', tekst: [s.v[id] ? vec(s.v[id], kind || id === s.id ? s.p : -1) : ''] });
      }
      toonBoom($('[data-b]', z), boomSvg(pl, kn, { hk: 30, min: 620, aria: 'Game tree voor drie spelers', rijen: ['Speler 1', 'Speler 2', 'Speler 3'], marge: 66 }));
      $('.bericht', z).className = `bericht${eind ? ' goed' : ''}`; $('.bericht', z).innerHTML = `<div>${s.t}</div>`;
    }, 3000);
  }
  registerOpgave({ id: 'oz3-drie-spelers', zitting: 3, nr: '2.2', titel: 'Drie spelers', tabs: [{ id: 'oplossing', titel: 'Stap voor stap', bouw }] });
})();

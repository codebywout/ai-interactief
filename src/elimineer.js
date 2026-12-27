/* Variabele-eliminatie op het netwerk A → B, C, D, E; B, C, D → F; F → G. Gedeeld door oefenzitting 6 en 7. */
const ELIM = { punten: { A: [150, 24], B: [40, 104], C: [118, 104], D: [196, 104], E: [274, 104], F: [150, 184], G: [150, 254] }, pijlen: ['A>B', 'A>C', 'A>D', 'A>E', 'B>F', 'C>F', 'D>F', 'F>G'] };
const elimBegin = () => [['P(A)', 'A'], ['P(B|A)', 'AB'], ['P(C|A)', 'AC'], ['P(D|A)', 'AD'], ['P(e|A)', 'A'], ['P(F|B,C,D)', 'BCDF'], ['P(G|F)', 'FG']].map(([naam, v]) => ({ naam, v }));
/* Haalt x weg: vermenigvuldig alle factoren met x en tel op over x. */
function elimStap(f, x) {
  const met = f.filter(q => q.v.includes(x)), alle = [...new Set(met.flatMap(q => [...q.v]))].sort().join(''), v = alle.replace(x, '');
  return { met, alle, nieuw: { v }, over: f.filter(q => !met.includes(q)) };
}
function elimLoop(volgorde) {
  const st = [{ f: elimBegin() }]; let f = st[0].f;
  volgorde.forEach((x, i) => { const s = elimStap(f, x); s.nieuw.naam = `f${'₁₂₃₄₅'[i]}(${[...s.nieuw.v].join(',')})`; f = [...s.over, s.nieuw]; st.push({ x, f, ...s }); });
  return st;
}
const elimFactoren = (f, nieuw, straks) => `<div class="factoren">${f.map(q => `<span class="${q === nieuw ? 'nieuw' : straks?.includes(q) ? 'nu' : ''}">${q.naam}<small>${q.v.length} var.</small></span>`).join('')}</div>`;

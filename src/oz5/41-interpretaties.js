/* Opgave 4 · Interpretaties in predicatenlogica */
(() => {
  function bouw(root) {
    let n = 4, P = new Set();
    const D = () => [...Array(n)].map((_, i) => i + 1), d = i => n === 1 ? 'd' : `d${'₁₂₃₄'[i - 1]}`, heeft = (a, b) => P.has(`${a}${b}`), paar = (a, b) => `(${d(a)}, ${d(b)})`;
    vak(root, 'Opgave', '<p>Een <b>interpretation</b> zegt voor welke paren <code>P(x, y)</code> waar is. Ze is een <b>model</b> van de knowledge base als alle drie de formules kloppen.</p>');
    const z = add(root, '<div class="zoek"><section class="vak"><h2>Kies de paren</h2><p>Vink aan voor welke paren P waar is. De rij is x, de kolom is y.</p><div class="rij" style="margin-bottom:12px"><button type="button" data-v="leeg1">Vraag 1: geen paar</button><button type="button" data-v="vol1">Vraag 1: (d, d)</button><button type="button" data-v="gelijk">Vraag 2</button><button type="button" data-v="orde">Vraag 3</button></div><div data-g></div><p class="mono" data-p style="white-space:normal;margin-top:12px"></p></section><section class="vak stapkaart"><div class="bericht" role="status"></div><div data-f></div></section></div>');
    const fouten = () => {
      const A = D(), f1 = A.find(a => heeft(a, a)); let f2, f3;
      for (const a of A) for (const b of A) { for (const c of A) if (!f2 && heeft(a, b) && heeft(b, c) && !heeft(a, c)) f2 = [a, b, c]; if (!f3 && a !== b && !heeft(a, b) && !heeft(b, a)) f3 = [a, b]; }
      return [f1 && `Neem x = ${d(f1)}. Het paar ${paar(f1, f1)} zit in P, en dat mag niet.`, f2 && `Neem x = ${d(f2[0])}, y = ${d(f2[1])}, z = ${d(f2[2])}. ${paar(f2[0], f2[1])} en ${paar(f2[1], f2[2])} zitten in P, maar ${paar(f2[0], f2[2])} niet.`, f3 && `Neem x = ${d(f3[0])}, y = ${d(f3[1])}. Ze zijn verschillend, en noch ${paar(...f3)} noch ${paar(f3[1], f3[0])} zit in P.`];
    };
    const VB = { leeg1: [], vol1: ['11'], gelijk: ['11', '22', '33', '44'], orde: ['12', '13', '14', '23', '24', '34'] };
    const teken = () => {
      z.querySelectorAll('[data-v]').forEach(b => { const v = b.dataset.v, l = VB[v]; b.className = (v.endsWith('1') ? 1 : 4) === n && l.length === P.size && l.every(q => P.has(q)) ? 'gekozen' : ''; });
      const A = D(), f = fouten(), ok = !f.some(Boolean);
      $('[data-g]', z).innerHTML = `<table class="rooster"><tr><th></th>${A.map(b => `<th scope="col">${d(b)}</th>`).join('')}</tr>${A.map(a => `<tr><th scope="row">${d(a)}</th>${A.map(b => `<td><button type="button" data-c="${a}${b}" aria-pressed="${heeft(a, b)}" aria-label="${paar(a, b)}">${heeft(a, b) ? '✓' : ''}</button></td>`).join('')}</tr>`).join('')}</table>`;
      $('[data-p]', z).textContent = `P = {${[...P].sort().map(q => paar(+q[0], +q[1])).join(', ')}}`;
      const b = $('.bericht', z); b.className = `bericht ${ok ? 'goed' : 'laat'}`; b.innerHTML = `<div>${ok ? '<b>Dit is een model.</b> Alle drie de formules kloppen.' : `<b>Geen model.</b> ${(q => `Formule${q.length > 1 ? "s" : ""} ${lijst(q)} ${q.length > 1 ? "kloppen" : "klopt"} niet.`)(f.map((x, i) => x && i + 1).filter(Boolean))}`}</div>`;
      $('[data-f]', z).innerHTML = [['∀x ¬P(x, x)', 'Niets staat in relatie met zichzelf.'], ['∀x∀y∀z ((P(x, y) ∧ P(y, z)) ⇒ P(x, z))', 'Van x naar y en van y naar z? Dan ook van x naar z.'], ['∀x∀y (P(x, y) ∨ (x = y) ∨ P(y, x))', 'Twee verschillende dingen staan altijd in relatie, in minstens één richting.']].map(([q, u], i) => `<div class="vraagje"><p style="margin:0"><b class="${f[i] ? 'nee' : 'ja'}">${f[i] ? '✗' : '✓'}</b> <code style="white-space:normal">${q}</code></p><p class="zacht" style="margin:2px 0 0">${u}</p>${f[i] ? `<p style="margin:4px 0 0">${f[i]}</p>` : ''}</div>`).join('') + (n === 1 ? '<p>Met één element zeggen formule 2 en 3 niets. Alleen ¬P(d, d) blijft over. Er zijn dus twee interpretations, en enkel die zonder paren is een model.</p>' : '');
    };
    z.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.c) { P.has(b.dataset.c) ? P.delete(b.dataset.c) : P.add(b.dataset.c); teken(); return $(`[data-c="${b.dataset.c}"]`, z).focus(); }
      n = b.dataset.v.endsWith('1') ? 1 : 4; P = new Set(VB[b.dataset.v]); teken();
    });
    P = new Set(['11', '22', '33', '44']); teken();
  }
  registerOpgave({ id: 'oz5-interpretaties', zitting: 5, nr: '4', titel: 'Interpretations', tabs: [{ id: 'model', titel: 'Is het een model?', bouw }] });
})();

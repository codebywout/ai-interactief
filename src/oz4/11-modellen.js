/* Opgave 1 · Modellen tellen */
(() => {
  const V = [...'ABCD'];
  const F = [
    { f: '(A ⇔ B) ∧ (C ⇒ ¬D)', delen: ['A ⇔ B', 'C ⇒ ¬D'], t: '<p><b>A ⇔ B</b> zegt dat A en B gelijk zijn: allebei waar of allebei onwaar. Dat zijn 2 mogelijkheden.</p><p><b>C ⇒ ¬D</b> is enkel onwaar als C en D allebei waar zijn. Er blijven 3 mogelijkheden over.</p><p>Samen: 2 · 3 = <b>6 modellen</b>.</p>' },
    { f: '(¬A ∧ B ∧ ¬C ∧ ¬D) ∨ (A ∧ B ∧ ¬C ∧ D)', delen: ['¬A ∧ B ∧ ¬C ∧ ¬D', 'A ∧ B ∧ ¬C ∧ D'], t: '<p>Dit is een <b>disjunctieve normaalvorm</b> (DNF): een “of” van “en”-stukken. Minstens één stuk moet waar zijn.</p><p>Elk stuk legt hier alle vier de letters vast. Je kan de <b>2 modellen</b> dus gewoon aflezen.</p>' },
    { f: '(A ⇒ B) ∧ A ∧ ¬B ∧ D', delen: ['A ⇒ B', 'A', '¬B', 'D'], t: '<p>A moet waar zijn, en A ⇒ B ook. Dan is B waar. Maar er staat ook ¬B.</p><p>Dat kan nooit samen: er zijn <b>geen modellen</b>.</p>' },
  ];
  const kies = (root, maak) => { const vak = add(root, '<div class="blad"></div>'), w = wissel(vak); keuze($('[data-k]', root), 'Formule', F.map((x, i) => [i, x.f]), 0, i => w.zet(v => maak(v, F[i]))); return w.stop; };
  function zelf(root) {
    add(root, '<section class="vak"><h2>Zoek de modellen</h2><p>Een <b>model</b> van een formule is een keuze van waar (T) of onwaar (F) voor elke letter die de formule waar maakt. Met A, B, C en D zijn er 2⁴ = 16 keuzes.</p><div data-k></div></section>');
    return kies(root, (v, x) => {
      const f = lees(x.f), W = werelden(V), t = add(v, '<section class="vak spel"><div class="keuzes vier"></div><div class="bericht" role="status"></div><div class="rij spelvoet"><button type="button" class="p" data-a="check">Controleer</button><button type="button" data-a="leeg">Wissen</button></div></section>');
      let keus = new Set(), na = false;
      $('.keuzes', t).innerHTML = W.map((m, i) => `<button type="button" data-i="${i}">${alsModel(V, m)}</button>`).join('');
      const teken = () => {
        t.querySelectorAll('[data-i]').forEach(b => { const i = +b.dataset.i, k = keus.has(i), g = f.v(W[i]); b.setAttribute('aria-pressed', k); b.className = na ? (k ? (g ? 'juist' : 'fout') : g ? 'gemist' : '') : k ? 'gekozen' : ''; });
        const goed = W.filter((m, i) => f.v(m) && keus.has(i)).length, tot = W.filter(m => f.v(m)).length, te = keus.size - goed, ok = goed === tot && !te;
        $('[data-a=check]', t).disabled = na; $('[data-a=leeg]', t).disabled = !keus.size;
        meld(t, na ? (ok ? 'goed' : 'laat') : '', `${!na ? `Klik op elk model.${x === F[2] ? ' Niets aanduiden mag ook.' : ''}` : ok ? `<b>Juist.</b> ${tot ? `De formule heeft ${tot} modellen.` : 'De formule heeft geen enkel model.'}` : `${goed} juist (groen)${tot > goed ? `, ${tot - goed} gemist (stippellijn)` : ''}${te ? `, ${te} te veel (rood)` : ''}.`}`, '', `${keus.size} aangeduid`);
      };
      t.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.a === 'check') na = true; else { na = false; if (b.dataset.a) keus = new Set(); else { const i = +b.dataset.i; if (!keus.delete(i)) keus.add(i); } }
        teken();
      });
      teken();
    });
  }
  function uitwerking(root) {
    add(root, '<section class="vak"><h2>Uitwerking</h2><div data-k></div></section>');
    return kies(root, (v, x) => {
      const f = lees(x.f), mod = werelden(V).filter(f.v);
      add(v, `<div class="twee"><section class="vak"><h2>Redenering</h2>${x.t}${mod.length ? `<ul>${mod.reverse().map(m => `<li><code>${alsModel(V, m)}</code></li>`).join('')}</ul>` : ''}</section><section class="vak"><h2>Controle met een waarheidstabel</h2>${waarheidstabel(V, x.delen, { rij: m => f.v(m) ? 'class="hier"' : '', kop: '<th scope="col">alles samen</th>', extra: m => tf(f.v(m)) })}</section></div>`);
    });
  }
  registerOpgave({ id: 'oz4-modellen', zitting: 4, nr: '1', titel: 'Modellen tellen', tabs: [{ id: 'zelf', titel: 'Zelf proberen', bouw: zelf }, { id: 'uitwerking', titel: 'Uitwerking', bouw: uitwerking }] });
})();

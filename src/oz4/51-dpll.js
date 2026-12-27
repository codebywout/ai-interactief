/* Opgave 5 · SAT oplossen met DPLL */
(() => {
  /* Een clause is een lijst literals: 'A' of '¬A' */
  const F = {
    1: '¬A C ¬D, A B C ¬D, ¬A ¬E, ¬C, A D, A C E, D E',
    2: 'E A, B ¬A C, E ¬D, B ¬C, ¬B D, ¬E ¬A ¬D ¬B',
  };
  const clauses = n => F[n].split(', ').map(c => c.split(' '));
  const waarde = (l, m) => { const x = l.at(-1); return x in m ? (l[0] === '¬') !== !!m[x] : null; };
  const rest = (S, m) => S.filter(c => !c.some(l => waarde(l, m))).map(c => c.filter(l => waarde(l, m) === null));
  const toon = S => S.map(c => c.length > 1 ? `(${c.join(' ∨ ')})` : c[0]).join(' ∧ ');
  function dpll(n) {
    const S0 = clauses(n), st = [];
    const ga = (id, m) => {
      const S = rest(S0, m), s = st.at(-1);
      if (S.some(c => !c.length)) { s.uit = 'conflict'; return; }
      if (!S.length) { s.uit = 'model'; return; }
      const een = S.find(c => c.length === 1);
      if (een) { const x = een[0].at(-1), w = een[0][0] === '¬' ? 0 : 1; stap(id, m, x, w, 'unit', een[0]); }
      else { const x = [...new Set(S.flat().map(l => l.at(-1)))].sort()[0]; stap(id, m, x, 1, 'splits'); stap(id, m, x, 0, 'splits'); }
    };
    const stap = (id, m, x, w, hoe, lit) => { const mm = { ...m, [x]: w }, nid = id + x + w; st.push({ id: nid, ouder: id, m: mm, voor: m, x, w, hoe, lit }); ga(nid, mm); };
    st.push({ id: '', m: {}, voor: {} }); ga('', {}); return { S0, st };
  }
  function bouw(root) {
    add(root, `<section class="vak"><h2>DPLL</h2><p>Zoek een waarde (1 = waar, 0 = onwaar) voor elke letter, zodat <b>elke clause</b> waar is. Een clause is een “of” van literals, zoals A of ¬A.</p><ul><li><b>Vereenvoudig</b> na elke keuze: schrap clauses die waar zijn, en schrap literals die onwaar zijn.</li><li><b>Unit propagation</b>: staat er een clause met één literal, dan ligt die waarde vast.</li><li><b>Splitting</b>: anders kies je de eerste letter van het alfabet. Probeer eerst 1, dan 0.</li></ul><div data-k style="margin-top:8px"></div></section>`);
    const vak = add(root, '<div class="blad"></div>'), wi = wissel(vak);
    keuze($('[data-k]', root), 'Formule', [[1, 'φ₁'], [2, 'φ₂']], 1, n => wi.zet(v => {
      const { S0, st } = dpll(n), pl = plan(new Map(st.map(s => [s.id, s.id ? s.ouder : null])), 62, 22, 62), balk = add(v, '<div></div>'), eerste = st.findIndex(s => s.uit === 'model');
      const z = add(v, `<div class="zoek"><section class="vak"><h2>Search tree</h2><ul class="sleutel"><li><i class="nu"></i>deze stap</li><li><i class="wacht"></i>huidige keuzes</li><li><i class="weg"></i>conflict</li><li><i class="doel"></i>oplossing</li></ul><div data-b></div></section><section class="vak stapkaart"><div class="bericht" style="min-height:122px" aria-live="polite"></div><div><h3 class="kopje">Alle clauses</h3><div class="clauses"></div></div><div><h3 class="kopje">Wat overblijft</h3><p data-r style="margin:0;min-height:48px"></p></div></section></div>`);
      return speler(balk, st.length, i => {
        const s = st[i], kn = new Map(), S = rest(S0, s.m), leeg = S0.find(c => c.every(l => waarde(l, s.m) === false));
        st.slice(0, i + 1).forEach(q => { const op = s.id.startsWith(q.id); kn.set(q.id, { cls: q.uit === 'conflict' ? (q === s ? 'nu mis' : 'afgekeurd') : q.uit === 'model' ? 'doel' : q === s ? 'nu' : op ? 'wacht' : 'klaar', lijn: op ? 'pad' : '', tekst: q.id ? [`${q.x} = ${q.w}`, q.hoe] : [`φ${n === '1' ? '₁' : '₂'}`, 'begin'] }); });
        toonBoom($('[data-b]', z), boomSvg(pl, kn, { schaal: 1.2, aria: 'Search tree van DPLL' }));
        let t;
        if (!s.id) { const een = S.find(c => c.length === 1); t = `Begin met alle ${S.length} clauses. ${een ? `<code>${een[0]}</code> staat alleen.` : 'Geen enkele clause heeft maar één literal, dus we moeten splitsen.'}`; }
        else {
          t = s.hoe === 'unit' ? `<b>Unit propagation:</b> <code>${s.lit}</code> staat alleen, dus ${s.x} = ${s.w}.` : s.w ? `<b>Splitting:</b> geen clause met één literal. Neem de eerste letter, ${s.x}, en probeer ${s.x} = 1.` : `<b>Keer terug</b> naar de splitsing op ${s.x} en probeer ${s.x} = 0.`;
          if (s.uit === 'conflict') t += ` <b>Conflict:</b> in <code>(${leeg.join(' ∨ ')})</code> is nu alles onwaar.`;
          if (s.uit === 'model') { const vrij = [...new Set(S0.flat().map(l => l.at(-1)))].sort().filter(x => !(x in s.m)); t += ` <b>Alle clauses zijn waar:</b> ${Object.entries(s.m).sort().map(([x, w]) => `${x}=${w}`).join(', ')}${vrij.length ? `. ${vrij.join(' en ')} mag 0 of 1 zijn` : ''}.${i === eerste && i < st.length - 1 ? ' DPLL mag hier stoppen. Zoals de modeloplossing zoeken we ook de andere oplossing.' : ''}`; }
        }
        $('.bericht', z).className = `bericht${s.uit === 'conflict' ? ' laat' : s.uit ? ' goed' : ''}`; $('.bericht', z).innerHTML = `<div>${t}</div>`;
        $('.clauses', z).innerHTML = S0.map(c => { const ok = c.some(l => waarde(l, s.m)); return `<span class="${ok ? 'ok' : c === leeg ? 'mis' : ''}">${c.map(l => { const w = waarde(l, s.m); return w ? `<b>${l}</b>` : w === false ? `<s>${l}</s>` : l; }).join(' ∨ ')}</span>`; }).join('');
        $('[data-r]', z).innerHTML = s.uit === 'conflict' ? '<b class="nee">⊥ (onwaar)</b>' : s.uit ? '<b class="ja">⊤ (waar)</b>' : `<code style="white-space:normal">${toon(S)}</code>`;
      }, 3000);
    }));
    return wi.stop;
  }
  function dnf(root) {
    add(root, `<section class="vak"><h2>Een DNF is makkelijk</h2><p>Een formule in <b>disjunctive normal form</b> is een “of” van “en”-stukken. Voorbeeld:</p><p><code>(A ∧ ¬B ∧ ¬A) ∨ (C ∧ ¬D) ∨ (B ∧ ¬B)</code></p>
      <div class="schuif"><table class="smal"><tr><th scope="col">Stuk</th><th scope="col">Kan dit waar zijn?</th></tr><tr><td><code>A ∧ ¬B ∧ ¬A</code></td><td class="nee">Nee: A en ¬A</td></tr><tr><td><code>C ∧ ¬D</code></td><td class="ja">Ja: C = 1 en D = 0</td></tr><tr><td><code>B ∧ ¬B</code></td><td class="nee">Nee: B en ¬B</td></tr></table></div></section>
      <section class="vak"><h2>Waarom dit in polynomiale tijd kan</h2><ol><li>De formule is satisfiable zodra <b>minstens één stuk</b> satisfiable is. Je mag dus elk stuk apart bekijken.</li><li>Een stuk is satisfiable als het <b>geen letter samen met haar negation</b> bevat. Maak dan gewoon elke literal waar.</li><li>Dat controleer je door de formule één keer van links naar rechts te lezen: <b>lineaire tijd</b>, en dus zeker polynomiaal.</li></ol></section>`);
  }
  registerOpgave({ id: 'oz4-dpll', zitting: 4, nr: '5', titel: 'DPLL', tabs: [{ id: 'dpll', titel: 'DPLL stap voor stap', bouw }, { id: 'dnf', titel: 'DNF', bouw: dnf }] });
})();

/* Opgave 3 · Geldig, onvervulbaar of geen van beide */
(() => {
  const F = [
    ['B ⇒ (A ⇒ A)', ['A ⇒ A'], 'A ⇒ A is altijd waar. Een implicatie met een waar gevolg is ook altijd waar.'],
    ['(A ⇒ ¬A) ∨ B ∨ ¬B', ['A ⇒ ¬A', 'B ∨ ¬B'], 'B ∨ ¬B is altijd waar, dus de hele “of” ook.'],
    ['(A ⇒ B) ⇒ (¬A ⇒ ¬B)', ['A ⇒ B', '¬A ⇒ ¬B'], 'Het gaat enkel mis bij A onwaar en B waar. Uit “als A dan B” volgt dus niet “als niet A dan niet B”.'],
    ['(A ∨ B) ⇔ (¬A ∧ ¬B)', ['A ∨ B', '¬A ∧ ¬B'], '¬A ∧ ¬B is net het omgekeerde van A ∨ B. Die twee zijn nooit gelijk.'],
    ['(A ⇒ B) ⇒ ((A ∧ C) ⇒ B)', ['A ⇒ B', '(A ∧ C) ⇒ B'], 'Als B al volgt uit A alleen, dan zeker uit A en C samen.'],
  ];
  const NAAM = { geldig: 'Geldig', onvervulbaar: 'Onvervulbaar', geen: 'Geen van beide' };
  const soort = f => { const w = werelden(letters(f)).map(f.v); return w.every(Boolean) ? 'geldig' : w.some(Boolean) ? 'geen' : 'onvervulbaar'; };
  function tabellen(root) {
    add(root, '<section class="vak"><h2>Geldig, onvervulbaar of geen van beide?</h2><ul><li><b>Geldig</b> (valid): waar voor elke keuze van de letters.</li><li><b>Onvervulbaar</b> (unsatisfiable): onwaar voor elke keuze.</li><li><b>Geen van beide</b>: soms waar en soms onwaar.</li></ul><div data-k style="margin-top:8px"></div></section>');
    const vak = add(root, '<div class="blad"></div>'), w = wissel(vak);
    keuze($('[data-k]', root), 'Formule', F.map((x, i) => [i, x[0]]), 0, i => w.zet(v => {
      const [txt, delen, uitleg] = F[i], f = lees(txt), juist = soort(f);
      const t = add(v, `<section class="vak spel"><h2 style="margin:0"><code>${txt}</code></h2><div class="rij">${Object.entries(NAAM).map(([k, n]) => `<button type="button" data-s="${k}">${n}</button>`).join('')}</div><div class="bericht" role="status"><div>Wat denk je? Na je antwoord verschijnt de waarheidstabel.</div></div><div data-t></div></section>`);
      t.addEventListener('click', e => {
        const b = e.target.closest('[data-s]'); if (!b) return;
        const ok = b.dataset.s === juist;
        t.querySelectorAll('[data-s]').forEach(q => { q.className = q.dataset.s === juist ? 'juist' : q === b ? 'fout' : ''; });
        $('.bericht', t).className = `bericht ${ok ? 'goed' : 'laat'}`;
        $('.bericht', t).innerHTML = `<div>${ok ? '<b>Juist.</b>' : `<b>Niet juist.</b> Het antwoord is: ${NAAM[juist].toLowerCase()}.`} ${uitleg}</div>`;
        $('[data-t]', t).innerHTML = waarheidstabel(letters(f), [...delen, txt]);
      });
    }));
    return w.stop;
  }
  function eigen(root) {
    const t = add(root, `<section class="vak spel"><h2 style="margin:0">Extra: je eigen formule</h2><p style="margin:0">Typ een formule met hoogstens vijf letters. Voor de tekens kan je de knoppen gebruiken, of <code>! &amp; | =&gt; &lt;=&gt;</code> typen.</p>
      <label for="formule">Formule</label><input type="text" id="formule" class="mono" value="(A ⇒ B) ⇔ (¬B ⇒ ¬A)" autocomplete="off" spellcheck="false" maxlength="120"><div class="rij">${[...'¬∧∨⇒⇔()'].map(c => `<button type="button" data-c="${c}" aria-label="Voeg ${c} in">${c}</button>`).join('')}</div><div class="bericht" role="status"></div><div data-t></div></section>`);
    const veld = $('#formule', t);
    const teken = () => {
      const b = $('.bericht', t), uit = $('[data-t]', t);
      try {
        const f = lees(veld.value), v = letters(f); if (v.length > 5) throw Error('Gebruik hoogstens vijf verschillende letters.');
        const delen = []; const ga = g => { if (g.x) return; ga(g.a); if (g.b) ga(g.b); const s = schrijf(g); if (!delen.includes(s)) delen.push(s); }; ga(f);
        const s = soort(f), n = werelden(v).filter(f.v).length;
        b.className = `bericht${s === 'geldig' ? ' goed' : s === 'geen' ? '' : ' laat'}`;
        b.innerHTML = `<div><code>${schrijf(f)}</code><br><b>${NAAM[s]}</b>, met ${n} ${n === 1 ? 'model' : 'modellen'} op ${2 ** v.length}.</div>`;
        uit.innerHTML = waarheidstabel(v, delen);
      } catch (e) { b.className = 'bericht laat'; b.innerHTML = `<div>${e.message}</div>`; uit.innerHTML = ''; }
    };
    veld.addEventListener('input', teken);
    t.addEventListener('click', e => { const c = e.target.closest('[data-c]')?.dataset.c; if (!c) return; veld.setRangeText(c, veld.selectionStart, veld.selectionEnd, 'end'); veld.focus(); teken(); });
    teken();
  }
  registerOpgave({ id: 'oz4-geldigheid', zitting: 4, nr: '3', titel: 'Geldig of onvervulbaar', tabs: [{ id: 'tabellen', titel: 'Waarheidstabellen', bouw: tabellen }, { id: 'eigen', titel: 'Eigen formule', bouw: eigen }] });
})();

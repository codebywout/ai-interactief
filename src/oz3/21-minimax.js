/* Opgave 2.1 · Minimax en alfa-bèta-pruning */
(() => {
  /* Vier zetten diep: MAX, MIN, MAX, MIN, en dan de bladeren */
  const OPG = [[[[4, 3, 5], [2, 1]], [[4, 2, 3]], [[5, 4], [7], [3, 2]]], [[[1, 4, 0]], [[5, 3], [0]], [[2, 7, 4], [3, 6], [5, 3, 1]]]];
  const RIJEN = ['MAX', 'MIN', 'MAX', 'MIN'];
  const { orden, vlak, bladeren, alfabeta, abKnopen, mmKnopen, minimax: minimax_ } = Spel, BEST = orden(OPG);
  function minimax(root) {
    const { N, pl } = vlak(OPG), { st, pad } = minimax_(N);
    st.at(-1).pad = pad; st.at(-1).t += ' MAX kiest dus de linkertak. De dikke lijn toont het spel als beide spelers perfect spelen.';
    add(root, '<section class="vak"><h2>Minimax zonder pruning</h2><p>Twee spelers zetten om de beurt. <b>MAX</b> wil de score zo hoog mogelijk, <b>MIN</b> zo laag mogelijk. Reken van onder naar boven: elke knoop krijgt de beste waarde van zijn kinderen, voor wie daar aan zet is.</p></section>');
    const balk = add(root, '<div></div>'), z = add(root, '<section class="vak spel"><div class="bericht" aria-live="polite"></div><div data-b></div></section>');
    return speler(balk, st.length, i => {
      const s = st[i], kn = mmKnopen(N, s);
      toonBoom($('[data-b]', z), boomSvg(pl, kn, { hk: 26, min: 760, aria: 'Minimax tree', rijen: RIJEN, marge: 44 }));
      $('.bericht', z).className = `bericht${s.pad ? ' goed' : ''}`; $('.bericht', z).innerHTML = `<div>${s.t}</div>`;
    }, 1600);
  }

  function pruning(root) {
    add(root, `<section class="vak"><h2>Minimax met alpha-beta pruning</h2><p>Reken depth-first, van links naar rechts, en onthoud tussenstanden. Bij MAX heet die <b>α</b>: “ik heb al minstens dit” (≥). Bij MIN heet die <b>β</b>: “het wordt hoogstens dit” (≤).</p><p><b>Pruning</b> mag zodra α ≥ β, met α bij een MAX-knoop en β bij een MIN-knoop op hetzelfde pad. De rest van die tak kan het resultaat niet meer veranderen.</p><div data-k></div><p data-u class="zacht" style="margin-top:8px"></p></section>`);
    const vak = add(root, '<div class="blad"></div>'), w = wissel(vak);
    keuze($('[data-k]', root), 'Volgorde', [['o', 'Volgorde van de opgave'], ['b', 'Beste volgorde']], 'o', k => w.zet(doel => {
      $('[data-u]', root).innerHTML = k === 'o' ? 'De boom zoals in de opgave.' : 'Dezelfde boom, maar elke knoop bekijkt zijn beste kind eerst: MAX het grootste, MIN het kleinste. In de praktijk ken je die waarden vooraf niet en moet je ze schatten.';
      const { N, pl } = vlak(k === 'o' ? OPG : BEST), { st } = alfabeta(N), tot = bladeren(N).length, balk = add(doel, '<div></div>');
      const z = add(doel, `<section class="vak spel"><div class="bericht" style="min-height:78px" aria-live="polite"></div><div data-b></div><ul class="sleutel" style="margin:0"><li><i class="nu"></i>deze knoop</li><li><i class="nieuw"></i>net bekeken blad, of de grens die snoeit</li><li><i class="wacht"></i>al berekend</li><li><i class="weg"></i>gesnoeid</li></ul></section>`);
      return speler(balk, st.length, i => {
        const s = st[i], eind = i === st.length - 1, gez = bladeren(N).filter(q => s.gezien.has(q)).length, weg = bladeren(N).filter(q => s.weg.has(q)).length;
        toonBoom($('[data-b]', z), boomSvg(pl, abKnopen(N, s, eind), { hk: 26, min: 760, aria: 'Minimax tree met alpha-beta pruning', rijen: RIJEN, marge: 44 }));
        $('.bericht', z).className = `bericht${eind ? ' goed' : s.snoei ? ' laat' : ''}`;
        $('.bericht', z).innerHTML = `<div>${s.tekst}${eind ? ` De uitkomst is dezelfde als zonder pruning, maar je hoeft <b>${weg} van de ${tot} bladeren</b> niet te bekijken.${k === 'o' ? ' Met de beste volgorde zijn het er nog meer.' : ' In de volgorde van de opgave waren dat er 17.'}` : ''}</div><div class="zacht">Bekeken bladeren: ${gez}. Gesnoeid: ${weg}.</div>`;
      }, 2200);
    }));
    return w.stop;
  }

  function zelf(root) {
    const t = add(root, `<section class="vak spel">${spelkop('Welke bladeren worden gesnoeid?')}<p style="margin:0">Reken depth-first van links naar rechts, en snoei zodra α ≥ β. Welke bladeren hoef je niet te bekijken?</p><div data-b></div><div class="bericht" role="status"></div><div class="rij spelvoet"><button type="button" class="p" data-a="check">Controleer</button><button type="button" data-a="leeg">Wissen</button><button type="button" class="eind" data-a="opg">Boom van de opgave</button><button type="button" data-a="nieuw">Andere boom</button></div></section>`);
    let N, pl, weg, keus, na, eigen;
    const laad = T => { eigen = T === OPG; ({ N, pl } = vlak(T)); const r = alfabeta(N); weg = new Set(bladeren(N).filter(b => r.weg.has(b))); keus = new Set(); na = false; };
    const teken = () => {
      const focus = document.activeElement?.closest?.('[data-q]')?.dataset.q, kn = new Map();
      for (const [id, n] of N) {
        const k = keus.has(id), g = weg.has(id), cls = n.kids ? 'klaar' : !na ? (k ? 'afgekeurd' : 'wacht') : k && g ? 'doel' : k ? 'nu mis' : g ? 'nieuw' : 'wacht';
        kn.set(id, { cls, tekst: [n.kids ? '' : n.blad], attr: n.kids ? '' : `data-q="${id}" role="button" tabindex="0" aria-pressed="${k}" aria-label="Blad ${n.blad}"` });
      }
      const oud = $('.schuif', t)?.scrollLeft || 0;
      $('[data-b]', t).innerHTML = boomSvg(pl, kn, { hk: 26, min: 760, aria: 'Klik op de bladeren die gesnoeid worden', rijen: RIJEN, marge: 44 }).replace('role="img"', 'role="group"');
      $('.schuif', t).scrollLeft = oud;
      if (focus) $(`[data-q="${focus}"]`, t)?.focus({ preventScroll: true });
      const goed = [...keus].filter(b => weg.has(b)).length, te = keus.size - goed, mist = weg.size - goed, ok = !te && !mist;
      $('[data-a=check]', t).disabled = na || !keus.size; $('[data-a=leeg]', t).disabled = !keus.size; $('[data-a=opg]', t).disabled = eigen;
      meld(t, na ? (ok ? 'goed' : 'laat') : '', `${!na ? 'Klik op de bladeren die wegvallen.' : ok ? `<b>Helemaal juist:</b> ${weg.size} van de ${bladeren(N).length} bladeren vallen weg.` : `${goed} juist (groen)${mist ? `, ${mist} gemist (groene stippellijn)` : ''}${te ? `, ${te} te veel (rood)` : ''}.`}`, '', `${keus.size} aangeduid`);
    };
    const klik = e => { const g = e.target.closest('[data-q]'); if (!g) return; const q = g.dataset.q; g.focus(); if (keus.has(q)) keus.delete(q); else keus.add(q); na = false; teken(); };
    t.addEventListener('click', e => {
      const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return klik(e);
      if (a === 'check') na = true; else if (a === 'leeg') { keus = new Set(); na = false; } else if (a === 'opg') laad(OPG);
      else { const wil = T => Array.isArray(T) ? T.map(wil) : Math.floor(Math.random() * 10); do laad(wil(OPG)); while (weg.size < 5); }
      teken();
    });
    opToets(t, '[data-q]', g => klik({ target: g }));
    laad(OPG); teken();
  }
  registerOpgave({ id: 'oz3-minimax', zitting: 3, nr: '2.1', titel: 'Minimax en pruning', tabs: [{ id: 'minimax', titel: 'Minimax', bouw: minimax }, { id: 'pruning', titel: 'Alpha-beta pruning', bouw: pruning }, { id: 'zelf', titel: 'Zelf proberen', bouw: zelf }] });
})();

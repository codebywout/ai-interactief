/* Opgave 7 · Zebrapuzzel en WalkSAT */
(() => {
  const PR = ['L1S', 'L2S', 'L3S', 'L1N', 'L2N', 'L3N', 'L1I', 'L2I', 'L3I', 'C1R', 'C2R', 'C3R', 'C1W', 'C2W', 'C3W', 'C1B', 'C2B', 'C3B'];
  const T = { T1: '111111000111111111', T2: '001100010010000100' }, H = [1, 2, 3];
  const paren = (l, x) => [[1, 2], [1, 3], [2, 3]].map(([a, b]) => [`¬${l}${a}${x}`, `¬${l}${b}${x}`]);
  const G = [
    ['Elk huis heeft een kleur', '∀h: C(h,R) ∨ C(h,B) ∨ C(h,W)', H.map(h => [`C${h}R`, `C${h}B`, `C${h}W`])],
    ['Elk huis heeft een bewoner', '∀h: L(h,S) ∨ L(h,I) ∨ L(h,N)', H.map(h => [`L${h}S`, `L${h}I`, `L${h}N`])],
    ['Een kleur komt maar één keer voor', '∀c: C(1,c) ⇒ ¬C(2,c) ∧ ¬C(3,c), …', ['B', 'R', 'W'].flatMap(c => paren('C', c))],
    ['Een nationaliteit komt maar één keer voor', '∀n: L(1,n) ⇒ ¬L(2,n) ∧ ¬L(3,n), …', ['I', 'S', 'N'].flatMap(n => paren('L', n))],
    ['De Spanjaard woont net rechts van het rode huis', '∀h: L(h,S) ⇒ C(h−1,R)', [['¬L2S', 'C1R'], ['¬L3S', 'C2R']]],
    ['De Noor woont in het blauwe huis', '∀h: L(h,N) ⇒ C(h,B)', H.map(h => [`¬L${h}N`, `C${h}B`])],
    ['De Italiaan woont in huis 2', 'L(2,I)', [['L2I']]]];
  const CL = G.flatMap(g => g[2]);
  const waar = (m, l) => l[0] === '¬' ? !m[l.slice(1)] : m[l], onwaar = m => CL.filter(c => !c.some(l => waar(m, l)));
  const lees = s => Object.fromEntries(PR.map((p, i) => [p, s[i] === '1'])), klap = (m, p) => ({ ...m, [p]: !m[p] });
  /* Kans per letter dat WalkSAT ze in de volgende stap omklapt, met p = 0,5 */
  function kansen(m) {
    const f = onwaar(m), k = {};
    for (const c of f) { const v = c.map(l => l.replace('¬', '')), n = v.map(p => onwaar(klap(m, p)).length), b = Math.min(...n), q = n.filter(x => x === b).length; v.forEach((p, i) => { k[p] = (k[p] || 0) + (.5 / v.length + (n[i] === b ? .5 / q : 0)) / f.length; }); }
    return k;
  }
  function puzzel(root) {
    const K = ['–', 'Rood', 'Wit', 'Blauw'], N = ['–', 'Spanjaard', 'Noor', 'Italiaan'], s = { k: [0, 0, 0], n: [0, 0, 0] };
    vak(root, 'Opgave', '<p>Drie huizen staan naast elkaar, elk met een andere kleur en een bewoner met een andere nationaliteit. <b>Wie woont in het witte huis?</b></p>');
    const huis = '<svg class="huisje" viewBox="0 0 64 50" aria-hidden="true"><path d="M4 23L32 3l28 20h-6v24H10V23z"/></svg>';
    const z = add(root, `<section class="vak spel">${spelkop()}<div class="twee"><table class="rooster zebra"><tr><th></th>${H.map(h => `<th scope="col">${huis}Huis ${h}</th>`).join('')}</tr>${[...K.slice(1).map((t, i) => ['k', i + 1, t]), ...N.slice(1).map((t, i) => ['n', i + 1, t])].map(([g, v, t]) => `<tr><th scope="row">${t}</th>${H.map((h, i) => `<td><button type="button" data-q="${g}${v}${i}" aria-label="${t} in huis ${h}"></button></td>`).join('')}</tr>`).join('')}</table><div data-r></div></div><div class="bericht" role="status"></div>${spelvoet({ terug: false, los: false })}</section>`);
    const teken = () => {
      z.querySelectorAll('[data-q]').forEach(b => { const [g, v, i] = b.dataset.q, aan = s[g][i] === +v; b.setAttribute('aria-pressed', aan); b.textContent = aan ? '✓' : ''; });
      z.querySelectorAll('.huisje').forEach((h, i) => h.setAttribute('class', `huisje k${s.k[i]}`));
      const sp = s.n.indexOf(1), no = s.n.indexOf(2), vol = [...s.k, ...s.n].every(Boolean), an = l => new Set(l.filter(Boolean)).size === l.filter(Boolean).length;
      const r = [['Alle kleuren en bewoners zijn verschillend', an(s.k) && an(s.n) ? (vol ? 1 : 0) : -1], ['De Spanjaard woont net rechts van het rode huis', sp < 0 ? 0 : sp === 0 ? -1 : s.k[sp - 1] ? (s.k[sp - 1] === 1 ? 1 : -1) : 0], ['De Noor woont in het blauwe huis', no < 0 || !s.k[no] ? 0 : s.k[no] === 3 ? 1 : -1], ['De Italiaan woont in huis 2', s.n[1] ? (s.n[1] === 3 ? 1 : -1) : 0]];
      $('[data-r]', z).innerHTML = `<ul class="sleutel" style="display:grid;margin:0;font-size:var(--t)">${r.map(([t, o]) => `<li class="${['nee', 'zacht', 'ja'][o + 1]}">${['✗', '○', '✓'][o + 1]} ${t}</li>`).join('')}</ul>`;
      const goed = r.every(x => x[1] === 1), mis = r.some(x => x[1] < 0), n = [...s.k, ...s.n].filter(Boolean).length;
      meld(z, goed ? 'goed' : mis ? 'laat' : '', goed ? '<b>Opgelost.</b> De Spanjaard woont in het witte huis.' : mis ? 'Er is een regel geschonden.' : n ? 'Tot nu toe klopt alles.' : 'Kies voor elke kleur en elke bewoner een huis.', '', `${n} van 6`);
      $('[data-opnieuw]', z).disabled = !n;
    };
    z.addEventListener('click', e => {
      const q = e.target.closest('[data-q]')?.dataset.q;
      if (q) { const l = s[q[0]], v = +q[1], i = +q[2], aan = l[i] === v; if (l.includes(v)) l[l.indexOf(v)] = 0; if (!aan) l[i] = v; }
      else if (e.target.closest('[data-opnieuw]')) { s.k.fill(0); s.n.fill(0); } else return;
      teken();
    });
    teken();
  }
  function clauses(root) {
    vak(root, 'Van zinnen naar clauses', `<p><code>L(h, n)</code>: in huis h woont nationaliteit n. <code>C(h, c)</code>: huis h heeft kleur c. Er zijn 3 huizen, 3 kleuren en 3 nationaliteiten: 9 + 9 = <b>18 letters</b>. We korten af: <code>L1S</code> is L(1, S), de Spanjaard in huis 1.</p>${tabel(['Regel', 'In logica', 'Clauses'], G.map(([z, l, c]) => [z, `<code>${l}</code>`, `<div class="clauses">${c.map(x => `<span>${x.join(' ∨ ')}</span>`).join('')}</div>`]))}`);
    vak(root, 'Let op huis 1', `<p>De lijst hierboven is die van de opgave en telt <b>${CL.length} clauses</b>. De modeloplossing spreekt van 31. De ontbrekende is <code>¬L1S</code>: links van huis 1 staat geen huis, dus kan de Spanjaard daar niet wonen.</p><p>Zonder die clause zijn er ook foute oplossingen, met de Spanjaard in huis 1. Voor de vragen over WalkSAT gebruiken we de lijst van de opgave.</p>`);
  }
  function walksat(root) {
    let m = lees(T.T2), wie = '', nr = 'T2';
    vak(root, 'WalkSAT', '<p>WalkSAT begint met willekeurige waarden en klapt telkens één letter om:</p><ol><li>Kies willekeurig een clause die onwaar is.</li><li>Met kans 0,5: klap een willekeurige letter uit die clause om.</li><li>Anders: klap de letter om die de meeste clauses waar maakt.</li></ol>');
    const z = add(root, '<div class="blad"><section class="vak spel"><div class="bericht" role="status"></div><p class="kopje" style="margin:0">Elke knop toont de waarde en de kans dat WalkSAT die letter nu omklapt. Klik om zelf om te klappen.</p><div class="keuzes props"></div><div class="rij spelvoet"><button type="button" class="p" data-a="stap">Eén stap</button><button type="button" class="eind" data-a="T1">Begin met T1</button><button type="button" data-a="T2">Begin met T2</button></div></section><section class="vak"><h2>Clauses</h2><div class="clauses"></div></section></div>');
    const teken = () => {
      const f = onwaar(m), q = kansen(m), foc = document.activeElement?.dataset?.p;
      const b = $('.bericht', z), kans1 = PR.filter(p => !onwaar(klap(m, p)).length).reduce((s, p) => s + (q[p] || 0), 0);
      const wit = H.find(h => m[`C${h}W`]), wo = wit && ['S', 'N', 'I'].find(n => m[`L${wit}${n}`]);
      b.className = `bericht ${f.length ? '' : 'goed'}`; b.style.minHeight = '96px';
      b.innerHTML = `<div>${wie}${f.length ? `<b>${f.length} clause${f.length > 1 ? 's zijn' : ' is'} onwaar.</b> ${nr === 'T1' ? 'WalkSAT kiest er één van de 16. C1B zit in twee ervan, telkens samen met een letter die even goed is: 2/16 · 1/2 = <b>1/16</b>.' : nr === 'T2' ? `Die clause wordt dus zeker gekozen. Alleen C3W maakt alles waar. De kans daarop is 0,5 · 1/3 (willekeurig) + 0,5 · 1 (beste letter) = <b>${alsBreuk(kans1)}</b>.` : kans1 ? `De kans om in deze stap klaar te zijn is ${komma(kans1)}.` : ''}` : `<b>Alle clauses zijn waar.</b> ${wo ? `De ${{ S: 'Spanjaard', N: 'Noor', I: 'Italiaan' }[wo]} woont in het witte huis.${m.L1S ? ' Maar de Spanjaard woont in huis 1, en daar staat geen huis links van. Hier zie je waarom <code>¬L1S</code> nodig is.' : ''}` : ''}`}</div>`;
      $('.props', z).innerHTML = PR.map(p => `<button type="button" data-p="${p}" class="${m[p] ? 'juist' : ''}" aria-label="${p} is ${m[p] ? 'waar' : 'onwaar'}">${p} = ${+m[p]}<small>${q[p] ? alsBreuk(q[p], 48) : ''}</small></button>`).join('');
      if (foc) $(`[data-p="${foc}"]`, z)?.focus();
      $('[data-a=stap]', z).disabled = !f.length;
      $('.clauses', z).innerHTML = CL.map(c => `<span class="${f.includes(c) ? 'mis' : 'ok'}">${c.map(l => waar(m, l) ? `<b>${l}</b>` : l).join(' ∨ ')}</span>`).join('');
    };
    const doe = (p, t) => { m = klap(m, p); wie = t; nr = ''; teken(); };
    z.addEventListener('click', e => { const p = e.target.closest('[data-p]')?.dataset.p; if (p) doe(p, `Je klapte ${p} om. `); });
    z.addEventListener('click', e => {
      const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
      if (a !== 'stap') { m = lees(T[a]); nr = a; wie = ''; return teken(); }
      const f = onwaar(m); if (!f.length) return;
      const c = f[Math.floor(Math.random() * f.length)], v = c.map(l => l.replace('¬', '')), n = v.map(p => onwaar(klap(m, p)).length), b = v.filter((_, i) => n[i] === Math.min(...n)), rnd = Math.random() < .5, uit = rnd ? v : b, p = uit[Math.floor(Math.random() * uit.length)];
      doe(p, `Gekozen clause: <code>${c.join(' ∨ ')}</code>. ${rnd ? 'Willekeurige' : 'Beste'} letter: ${p}. `);
    });
    teken();
  }
  registerOpgave({ id: 'oz5-zebra', zitting: 5, nr: '7', titel: 'Zebrapuzzel', tabs: [{ id: 'puzzel', titel: 'De puzzel', bouw: puzzel }, { id: 'clauses', titel: 'Clauses', bouw: clauses }, { id: 'walksat', titel: 'WalkSAT', bouw: walksat }] });
})();

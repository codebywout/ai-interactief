/* Opgave 2.1 · Minimax en alfa-bèta-pruning */
(() => {
  /* Vier zetten diep: MAX, MIN, MAX, MIN, en dan de bladeren */
  const OPG = [[[[4, 3, 5], [2, 1]], [[4, 2, 3]], [[5, 4], [7], [3, 2]]], [[[1, 4, 0]], [[5, 3], [0]], [[2, 7, 4], [3, 6], [5, 3, 1]]]];
  const RIJEN = ['MAX', 'MIN', 'MAX', 'MIN'];
  const isMax = id => id.length % 2 === 0;
  const waarde = (t, max = true) => Array.isArray(t) ? Math[max ? 'max' : 'min'](...t.map(k => waarde(k, !max))) : t;
  const orden = (t, max = true) => Array.isArray(t) ? t.map(k => orden(k, !max)).sort((a, b) => (max ? -1 : 1) * (waarde(a, !max) - waarde(b, !max))) : t;
  const BEST = orden(OPG);
  /* id van een knoop = de rangnummers van de takken ernaartoe */
  function vlak(T) {
    const N = new Map(), ouders = new Map();
    const ga = (t, id) => { ouders.set(id, id ? id.slice(0, -1) : null); const n = Array.isArray(t) ? { kids: t.map((_, i) => id + i) } : { blad: t }; N.set(id, n); if (n.kids) t.forEach((k, i) => ga(k, id + i)); };
    ga(T, ''); return { N, pl: plan(ouders, 27, 5, 56) };
  }
  const bladeren = N => [...N].filter(([, n]) => !n.kids).map(([id]) => id);
  const rol = id => isMax(id) ? 'MAX' : 'MIN';

  function minimax(root) {
    const { N, pl } = vlak(OPG), v = {}, st = [{ t: 'Begin onderaan. Elk blad heeft al een score. Hoe hoger, hoe beter voor MAX.', v: {} }];
    bladeren(N).forEach(id => { v[id] = N.get(id).blad; });
    for (let d = 3; d >= 0; d--) for (const [id, n] of N) if (id.length === d) {
      const w = n.kids.map(k => v[k]); v[id] = Math[isMax(id) ? 'max' : 'min'](...w);
      st.push({ id, v: { ...v }, t: `${w.length > 1 ? `${rol(id)} kiest het ${isMax(id) ? 'grootste' : 'kleinste'} van ${lijst(w)}` : `${rol(id)} heeft hier maar één kind en neemt die waarde over`}: <b>${v[id]}</b>.` });
    }
    let pad = ''; while (N.get(pad).kids) pad = N.get(pad).kids.find(k => v[k] === v[pad]);
    st.at(-1).pad = pad; st.at(-1).t += ' MAX kiest dus de linkertak. De dikke lijn toont het spel als beide spelers perfect spelen.';
    add(root, '<section class="vak"><h2>Minimax zonder pruning</h2><p>Twee spelers zetten om de beurt. <b>MAX</b> wil de score zo hoog mogelijk, <b>MIN</b> zo laag mogelijk. Reken van onder naar boven: elke knoop krijgt de beste waarde van zijn kinderen, voor wie daar aan zet is.</p></section>');
    const balk = add(root, '<div></div>'), z = add(root, '<section class="vak spel"><div class="bericht" aria-live="polite"></div><div data-b></div></section>');
    return speler(balk, st.length, i => {
      const s = st[i], kn = new Map();
      for (const [id, n] of N) kn.set(id, { cls: id === s.id ? (s.pad ? 'doel' : 'nu') : s.id !== undefined && id && id.slice(0, -1) === s.id ? 'wacht' : '', tekst: [n.kids ? String(s.v[id] ?? '') : n.blad], lijn: s.pad?.startsWith(id) ? 'pad' : '' });
      toonBoom($('[data-b]', z), boomSvg(pl, kn, { hk: 26, min: 760, aria: 'Minimaxboom', rijen: RIJEN, marge: 44 }));
      $('.bericht', z).className = `bericht${s.pad ? ' goed' : ''}`; $('.bericht', z).innerHTML = `<div>${s.t}</div>`;
    }, 1600);
  }

  /* Alfa-bèta, depth-first van links naar rechts. teken is '' voor een exacte waarde, '≤' of '≥' voor een grens. */
  function alfabeta(N) {
    const st = [], v = {}, t = {}, klaar = {}, weg = new Set(), gezien = new Set();
    const zet = (id, tekst, x = {}) => st.push({ id, tekst, v: { ...v }, t: { ...t }, weg: new Set(weg), gezien: new Set(gezien), ...x });
    const schrap = id => { weg.add(id); N.get(id).kids?.forEach(schrap); };
    const ga = id => {
      const n = N.get(id), max = isMax(id);
      for (let i = 0; i < n.kids.length; i++) {
        const k = n.kids[i], m = N.get(k), laatste = i === n.kids.length - 1;
        if (m.kids) ga(k); else { v[k] = m.blad; t[k] = ''; }
        gezien.add(k);
        const oud = v[id], beter = oud === undefined || (max ? v[k] > oud : v[k] < oud);
        if (beter) v[id] = v[k];
        klaar[id] = laatste;
        // exact als een van de beste kinderen exact is, anders erft de knoop de grens van dat kind
        const top = n.kids.slice(0, i + 1).filter(q => v[q] === v[id]);
        t[id] = laatste ? (top.some(q => t[q] === '') ? '' : t[top[0]]) : max ? '≥' : '≤';
        const wat = m.kids ? `Het ${rol(k)}-kind geeft ${t[k]}${v[k]}` : `Bekijk blad ${v[k]}`;
        zet(id, `${wat}. ${beter ? `${rol(id)} heeft nu <b>${t[id]}${v[id]}</b>.` : `${rol(id)} blijft op <b>${t[id]}${v[id]}</b>${t[id] ? '' : ', nu zeker'}.`}`, { blad: m.kids ? null : k });
        if (laatste) break;
        // de scherpste grens bij een voorouder van de andere speler
        const voor = [...Array(id.length)].map((_, d) => id.slice(0, d)).filter(a => isMax(a) !== max && v[a] !== undefined);
        const a = voor.sort((p, q) => (max ? 1 : -1) * (v[p] - v[q]) || q.length - p.length)[0];
        if (a !== undefined && (max ? v[id] >= v[a] : v[id] <= v[a])) {
          const rest = n.kids.slice(i + 1), voorN = weg.size; rest.forEach(schrap);
          const b = [...weg].slice(voorN).filter(q => !N.get(q).kids).length, diep = id.length - a.length > 1;
          zet(id, `<b>Snoei.</b> ${diep ? 'Hogerop' : 'De ouder'}, ${rol(a)}, heeft al ${max ? '≤' : '≥'}${v[a]}. Deze ${rol(id)}-knoop is ${t[id]}${v[id]} en kan dat niet meer verbeteren. ${b === 1 ? 'Eén blad valt' : `${b} bladeren vallen`} weg.${diep ? ' Omdat de grens niet van de ouder zelf komt, heet dit een <b>deep cut-off</b>.' : ''}`, { snoei: true, met: a });
          break;
        }
      }
    };
    ga(''); return { st, weg };
  }
  function abKnopen(N, s, eind) {
    const kn = new Map();
    for (const [id, n] of N) {
      const w = s.weg.has(id), cls = w ? 'afgekeurd' : id === s.id ? (eind ? 'doel' : 'nu') : id === s.met || id === s.blad ? 'nieuw' : s.v[id] !== undefined ? 'wacht' : '';
      kn.set(id, { cls, lijn: w ? 'stippel' : id && id === s.blad ? 'pad' : '', tekst: [n.kids ? (s.v[id] === undefined ? '' : s.t[id] + s.v[id]) : n.blad] });
    }
    return kn;
  }
  function pruning(root) {
    add(root, `<section class="vak"><h2>Minimax met alfa-bèta-pruning</h2><p>Reken depth-first, van links naar rechts, en onthoud tussenstanden. Bij MAX heet die <b>α</b>: “ik heb al minstens dit” (≥). Bij MIN heet die <b>β</b>: “het wordt hoogstens dit” (≤).</p><p><b>Snoeien</b> mag zodra α ≥ β, met α bij een MAX-knoop en β bij een MIN-knoop op hetzelfde pad. De rest van die tak kan het resultaat niet meer veranderen.</p><div data-k></div><p data-u class="zacht" style="margin-top:8px"></p></section>`);
    const vak = add(root, '<div class="blad"></div>'), w = wissel(vak);
    keuze($('[data-k]', root), 'Volgorde', [['o', 'Volgorde van de opgave'], ['b', 'Beste volgorde']], 'o', k => w.zet(doel => {
      $('[data-u]', root).innerHTML = k === 'o' ? 'De boom zoals in de opgave.' : 'Dezelfde boom, maar elke knoop bekijkt zijn beste kind eerst: MAX het grootste, MIN het kleinste. In de praktijk ken je die waarden vooraf niet en moet je ze schatten.';
      const { N, pl } = vlak(k === 'o' ? OPG : BEST), { st } = alfabeta(N), tot = bladeren(N).length, balk = add(doel, '<div></div>');
      const z = add(doel, `<section class="vak spel"><div class="bericht" style="min-height:78px" aria-live="polite"></div><div data-b></div><ul class="sleutel" style="margin:0"><li><i class="nu"></i>deze knoop</li><li><i class="nieuw"></i>net bekeken blad, of de grens die snoeit</li><li><i class="wacht"></i>al berekend</li><li><i class="weg"></i>gesnoeid</li></ul></section>`);
      return speler(balk, st.length, i => {
        const s = st[i], eind = i === st.length - 1, gez = bladeren(N).filter(q => s.gezien.has(q)).length, weg = bladeren(N).filter(q => s.weg.has(q)).length;
        toonBoom($('[data-b]', z), boomSvg(pl, abKnopen(N, s, eind), { hk: 26, min: 760, aria: 'Minimaxboom met alfa-bèta-pruning', rijen: RIJEN, marge: 44 }));
        $('.bericht', z).className = `bericht${eind ? ' goed' : s.snoei ? ' laat' : ''}`;
        $('.bericht', z).innerHTML = `<div>${s.tekst}${eind ? ` De uitkomst is dezelfde als zonder pruning, maar je hoeft <b>${weg} van de ${tot} bladeren</b> niet te bekijken.${k === 'o' ? ' Met de beste volgorde zijn het er nog meer.' : ' In de volgorde van de opgave waren dat er 17.'}` : ''}</div><div class="zacht">Bekeken bladeren: ${gez}. Gesnoeid: ${weg}.</div>`;
      }, 2200);
    }));
    return w.stop;
  }

  function zelf(root) {
    const t = add(root, `<section class="vak spel"><h2 style="margin:0">Welke bladeren worden gesnoeid?</h2><p style="margin:0">Reken depth-first van links naar rechts, en snoei zodra α ≥ β. Klik op elk blad dat je niet hoeft te bekijken en controleer.</p><div data-b></div><div class="bericht" role="status"></div><div class="rij"><button type="button" class="p" data-a="check">Controleer</button><button type="button" data-a="leeg">Wissen</button><button type="button" data-a="opg">Boom van de opgave</button><button type="button" data-a="nieuw">Nieuwe boom</button></div></section>`);
    let N, pl, weg, keus, na;
    const laad = T => { ({ N, pl } = vlak(T)); const r = alfabeta(N); weg = new Set(bladeren(N).filter(b => r.weg.has(b))); keus = new Set(); na = false; };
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
      $('.bericht', t).className = `bericht${na ? (ok ? ' goed' : ' laat') : ''}`;
      $('.bericht', t).innerHTML = `<div>${!na ? `${keus.size} aangeduid.` : ok ? `<b>Helemaal juist:</b> ${weg.size} van de ${bladeren(N).length} bladeren vallen weg.` : `${goed} juist (groen)${mist ? `, ${mist} gemist (groene stippellijn)` : ''}${te ? `, ${te} te veel (rood)` : ''}.`}</div>`;
    };
    const klik = e => { const g = e.target.closest('[data-q]'); if (!g) return; const q = g.dataset.q; g.focus(); if (keus.has(q)) keus.delete(q); else keus.add(q); na = false; teken(); };
    t.addEventListener('click', e => {
      const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return klik(e);
      if (a === 'check') na = true; else if (a === 'leeg') { keus = new Set(); na = false; } else if (a === 'opg') laad(OPG);
      else { const wil = T => Array.isArray(T) ? T.map(wil) : Math.floor(Math.random() * 10); do laad(wil(OPG)); while (weg.size < 5); }
      teken();
    });
    t.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('[data-q]')) { e.preventDefault(); klik(e); } });
    laad(OPG); teken();
  }
  registerOpgave({ id: 'oz3-minimax', zitting: 3, nr: '2.1', titel: 'Minimax en pruning', tabs: [{ id: 'minimax', titel: 'Minimax', bouw: minimax }, { id: 'pruning', titel: 'Alfa-bèta-pruning', bouw: pruning }, { id: 'zelf', titel: 'Zelf proberen', bouw: zelf }] });
})();

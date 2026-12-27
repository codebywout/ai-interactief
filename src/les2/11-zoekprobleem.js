/* Les 2 · Een zoekprobleem: de 8-puzzel, en het verschil tussen graaf en zoekboom. */
(() => {
  /* bord = tekst van 9 cijfers, rij per rij; 0 is het lege vakje */
  const PUZZELS = { kort: ['283164705', '123804765'], lang: ['724506831', '012345678'] };
  const naast = (i, j) => Math.abs((i / 3 | 0) - (j / 3 | 0)) + Math.abs(i % 3 - j % 3) === 1;
  const schuif = (b, i) => { const l = b.indexOf('0'), t = [...b]; if (!naast(i, l)) return null; t[l] = t[i]; t[i] = '0'; return t.join(''); };
  /* Kortste oplossing met A* en de Manhattan-afstand: de reeks borden na het huidige */
  function losOp(van, doel) {
    const h = b => [...b].reduce((s, t, i) => { if (t === '0') return s; const j = doel.indexOf(t); return s + Math.abs((i / 3 | 0) - (j / 3 | 0)) + Math.abs(i % 3 - j % 3); }, 0);
    const emmers = [], g = new Map([[van, 0]]), uit = new Map(), klaar = new Set(), erbij = b => (emmers[g.get(b) + h(b)] ??= []).push(b);
    erbij(van);
    for (let f = 0; f < emmers.length; f++) while (emmers[f]?.length) {
      const b = emmers[f].pop(); if (klaar.has(b)) continue; klaar.add(b);
      if (b === doel) { const r = []; for (let x = b; x !== van; x = uit.get(x)) r.unshift(x); return r; }
      for (let i = 0; i < 9; i++) { const n = schuif(b, i); if (n && !(g.get(n) <= g.get(b) + 1)) { g.set(n, g.get(b) + 1); uit.set(n, b); erbij(n); } }
    }
    return [];
  }
  const MINI = b => `<div class="puzzel mini" role="img" aria-label="Doel: ${[...b].map(t => t === '0' ? 'leeg' : t).join(' ')}">${[...b].map((t, i) => t === '0' ? '' : `<span style="translate:${i % 3 * 100}% ${(i / 3 | 0) * 100}%">${t}</span>`).join('')}</div>`;

  function puzzel(root) {
    const vakken = add(root, `<div class="twee"><section class="vak spel">${spelkop('8-puzzel')}<div data-k></div><div class="rij bordrij"><div class="puzzel" data-b>${'12345678'.split('').map(t => `<button type="button" data-t="${t}">${t}</button>`).join('')}</div><div><h3>Doel</h3><div data-d></div></div></div><div class="bericht" role="status"></div>${spelvoet()}</section>
      <section class="vak"><h2>Vijf ingrediënten van een zoekprobleem</h2>${tabel(null, [['<b>Toestanden</b>', 'De plaats van de acht tegels en het lege vakje'], ['<b>Acties</b>', 'Het lege vakje naar links, rechts, boven of onder schuiven'], ['<b>Begintoestand</b>', 'Het bord waarmee je start'], ['<b>Doeltest</b>', 'Is het bord gelijk aan het doel?'], ['<b>Kosten</b> (optioneel)', 'Elke zet kost 1, dus de kost is het aantal zetten']])}<p class="zacht" style="margin-top:10px">Neem in de toestand enkel op wat telt. Een goede voorstelling maakt het probleem veel makkelijker.</p></section></div>`);
    const el = vakken.children[0];
    let begin, doel, pad, best, speelt = false, timer = 0;
    const stop = () => { clearTimeout(timer); speelt = false; };
    const teken = (tekst, soort = '') => {
      const b = pad.at(-1), l = b.indexOf('0'), n = pad.length - 1, klaar = b === doel;
      if (klaar) stop();
      el.querySelectorAll('[data-t]').forEach(k => { const i = b.indexOf(k.dataset.t), kan = !klaar && naast(i, l); k.style.translate = `${i % 3 * 100}% ${(i / 3 | 0) * 100}%`; k.classList.toggle('kan', kan); k.setAttribute('aria-disabled', !kan); });
      $('[data-terug]', el).disabled = $('[data-opnieuw]', el).disabled = !n; $('[data-los]', el).disabled = klaar; losKnop(el, speelt);
      meld(el, klaar ? 'goed' : soort, klaar ? `Gelukt.${n === best ? ' Korter kan niet.' : ` Het kan in ${best} zetten.`}` : tekst || 'Klik op een tegel naast het lege vakje.', `Kortste oplossing: ${best} zetten`, aantal(n, 'zet', 'zetten'));
    };
    keuze($('[data-k]', el), 'Moeilijkheid', [['kort', 'Makkelijk'], ['lang', 'Moeilijk']], 'kort', k => { stop(); [begin, doel] = PUZZELS[k]; pad = [begin]; best = losOp(begin, doel).length; $('[data-d]', el).innerHTML = MINI(doel); teken(); });
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || b.closest('[data-k]')) return;
      if (speelt) { stop(); if (b.hasAttribute('data-los') || b.dataset.t) return teken(); }
      if (b.dataset.t) { const n = pad.at(-1) !== doel && schuif(pad.at(-1), pad.at(-1).indexOf(b.dataset.t)); if (n) pad.push(n); return pad.at(-1) === doel || n ? teken() : teken('Die tegel ligt niet naast het lege vakje.', 'laat'); }
      if (b.hasAttribute('data-terug')) pad.pop();
      else if (b.hasAttribute('data-opnieuw')) pad = [begin];
      else { speelt = true; const r = losOp(pad.at(-1), doel), stap = () => { if (!speelt) return; pad.push(r.shift()); teken(); if (r.length) timer = setTimeout(stap, 420); }; timer = setTimeout(stap, 250); }
      teken();
    });
    return stop;
  }

  function boom(root) {
    const pl = volledigeBoom(GRAAF);
    vak(root, 'Een toestand is geen knoop', '<p>In de <b>graaf</b> staat elke toestand één keer. In de <b>zoekboom</b> is elke knoop een heel <b>pad</b> vanaf S. Klik op een knoop.</p>');
    const z = add(root, '<div class="twee"><section class="vak"><h2>Toestandsruimte</h2><div data-g></div><div class="bericht" role="status" style="margin-top:12px"></div></section><section class="vak"><h2>Zoekboom</h2><div data-b></div></section></div>');
    let nu = 'Sdc';
    const teken = () => {
      const x = nu.at(-1), zelfde = [...pl.ouders.keys()].filter(p => p.at(-1) === x);
      $('[data-g]', z).innerHTML = gerichteGraaf(GRAAF, { klik: 1, pad: nu, punt: y => y === x ? 'nu' : nu.includes(y) ? 'op' : '' });
      toonBoom($('[data-b]', z), boomSvg(pl, new Map([...pl.ouders.keys()].map(p => [p, { cls: p === nu ? 'nu' : zelfde.includes(p) ? 'wacht' : '', tekst: [p.at(-1)], lijn: nu.startsWith(p) ? 'pad' : '', attr: `role="button" tabindex="0" data-x="${p}" aria-label="Pad ${pijlPad(p)}"` }])), { hk: 30, min: 430 }));
      $('.bericht', z).innerHTML = `<div>${nu.length > 1 ? `Deze knoop is het pad <b>${pijlPad(nu)}</b>, met kost ${padKost(GRAAF, nu)}.` : 'De wortel is het pad met enkel <b>S</b>.'} Toestand ${x} staat ${zelfde.length === 1 ? 'één keer' : `${zelfde.length} keer`} in de zoekboom.</div>`;
    };
    // klik op een toestand in de graaf: het volgende pad dat daar eindigt
    opKnoop($('[data-g]', z), x => { const l = [...pl.ouders.keys()].filter(p => p.at(-1) === x); nu = l[(l.indexOf(nu) + 1) % l.length]; teken(); });
    opKnoop($('[data-b]', z), p => { nu = p; teken(); });
    teken();
    vragen(root, 'Begrippen', [
      ['Wat is een knoop uitwerken (expand)?', 'Alle opvolgers van de knoop maken, met de acties die daar mogelijk zijn.'],
      ['Wat is de frontier?', 'De paden die al gemaakt zijn, maar nog niet uitgewerkt.'],
      ['Wat is een zoekstrategie?', 'De regel die bepaalt welk pad uit de frontier je eerst uitwerkt.'],
    ]);
  }
  registerOpgave({ id: 'les2-probleem', zitting: -18, nr: '1', titel: 'Zoekproblemen', tabs: [{ id: 'puzzel', titel: '8-puzzel', bouw: puzzel }, { id: 'zoekboom', titel: 'Graaf en zoekboom', bouw: boom }] });
})();

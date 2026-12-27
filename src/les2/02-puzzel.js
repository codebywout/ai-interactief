/* Les 2 · Speelbare 8-puzzel */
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
  const el = add(root, `<section class="vak spel">${spelkop('8-puzzel')}<div data-k></div><div class="rij bordrij"><div class="puzzel" data-b>${'12345678'.split('').map(t => `<button type="button" data-t="${t}">${t}</button>`).join('')}</div><div><h3>Doel</h3><div data-d></div></div></div><div class="bericht" role="status"></div>${spelvoet()}</section>`);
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

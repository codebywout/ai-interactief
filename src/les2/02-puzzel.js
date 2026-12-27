/* Les 2 · Speelbare 8-puzzel */
function puzzel(root) {
  const el = add(root, `<section class="vak spel">${spelkop('8-puzzel')}<div data-k></div><div class="rij bordrij"><div class="puzzel" data-b>${'12345678'.split('').map(t => `<button type="button" data-t="${t}">${t}</button>`).join('')}</div><div><h3>Doel</h3><div data-d></div></div></div><div class="bericht" role="status"></div>${spelvoet()}</section>`);
  let begin, doel, pad, best, speelt = false, timer = 0;
  const stop = () => { clearTimeout(timer); speelt = false; };
  const teken = (tekst, soort = '') => {
    const b = pad.at(-1), l = b.indexOf('0'), n = pad.length - 1, klaar = b === doel;
    if (klaar) stop();
    el.querySelectorAll('[data-t]').forEach(k => { const i = b.indexOf(k.dataset.t), kan = !klaar && naastElkaar(i, l); k.style.translate = `${i % 3 * 100}% ${(i / 3 | 0) * 100}%`; k.classList.toggle('kan', kan); k.setAttribute('aria-disabled', !kan); });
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

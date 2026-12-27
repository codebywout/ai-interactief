/* Tabblad 1: de opgave, zelf uit te proberen */
const padTekst = p => `&lt;${p.join(',')}&gt;`;
const nod = links => `<code>${notatie(links)}</code>`;
/* korte beschrijving van een overtocht tussen twee toestanden */
function overtocht(a, b) {
  const mee = WIE.find(w => w !== 'Fa' && a.includes(w) !== b.includes(w));
  return `${mee ? { Fo: 'met de vos', Go: 'met de gans', Gr: 'met het graan' }[mee] : 'alleen'} naar ${a.includes('Fa') ? 'rechts' : 'links'}`;
}

function bouwOpgave(root) {
  add(root, `<section class="vak"><h2>Opgave</h2>
    <p>Een boer moet met een vos, een gans en een zak graan de rivier over. In de boot is plaats voor de boer en <b>één</b> bezit. Zonder de boer erbij eet de vos de gans op, en eet de gans het graan op. Hoe krijgt de boer alles naar de overkant?</p>
    <ol><li>Kies een voorstelling voor de toestanden en de acties, met de initial state en het doel.</li>
    <li>Los het probleem op met <a href="#oz1-boer/dfs">depth-first</a> (late stopping) en <a href="#oz1-boer/bfs">breadth-first</a> (early stopping), met loop detection.</li></ol></section>`);
  const vak = add(root, `<section class="vak spel">${spelkop()}<div></div><div class="bericht" role="status"></div>${spelvoet()}</section>`);
  const r = rivier(vak.children[1], true);
  let pad = [1], bezig = false, speelt = false, timer = 0;
  const nu = () => LINKS[pad.at(-1)];
  const LADING = [null, 'Fo', 'Go', 'Gr'];

  const teken = (extra, soort = '') => {
    const links = nu(), n = pad.at(-1), t = pad.length - 1, klaar = n === DOEL;
    if (!extra) {
      if (klaar) { extra = `Gelukt.${t === 7 ? ' Korter kan niet.' : ' Het kan in 7 overtochten.'}`; soort = 'goed'; }
      else if (pad.indexOf(n) < t) extra = 'Deze toestand had je al: een lus. Loop detection gooit zo’n pad weg.';
      else extra = t ? `De boer vaart ${overtocht(LINKS[pad[t - 1]], links)}.` : 'Klik op wie meevaart. Klik op de boer om alleen te varen.';
    }
    meld(vak, soort, extra, `Toestand ${n}: ${nod(links)}`, aantal(t, 'overtocht', 'overtochten'));
    vak.querySelectorAll('[data-w]').forEach(g => {
      const w = g.dataset.w, kan = !bezig && !klaar && links.includes(w) === links.includes('Fa');
      g.classList.toggle('kan', kan); g.classList.toggle('nee-', !bezig && !klaar && !kan);
      g.setAttribute('aria-disabled', !kan);
      g.setAttribute('aria-label', w === 'Fa' ? 'De boer vaart alleen' : `De boer neemt de ${NAAM[w]} mee`.replace('de graan', 'het graan'));
    });
    $('[data-terug]', vak).disabled = $('[data-opnieuw]', vak).disabled = bezig || !t;
    losKnop(vak, speelt);
  };
  const ga = (lading, daarna) => {
    if (bezig || pad.at(-1) === DOEL) return;
    const van = nu(), naar = vaar(van, lading);
    if (!naar) return teken('Die staat op de andere oever, zonder boer.', 'laat');
    const mis = gevaar(naar);
    if (mis) return teken(`Dat mag niet: ${mis}.`, 'laat');
    bezig = true; pad.push(nummer(naar)); teken();
    r.vaar(van, naar, () => { bezig = false; if (nummer(naar) === DOEL) speelt = false; teken(); daarna?.(); });
  };
  const stop = () => { clearTimeout(timer); speelt = false; };
  const zet = p => { stop(); pad = p; bezig = false; r.zet(nu()); teken(); };
  /* kortste reeks ladingen vanaf de huidige toestand */
  const route = () => {
    const rij = [[pad.at(-1), []]], gezien = new Set([pad.at(-1)]);
    for (const [n, l] of rij) {
      if (n === DOEL) return l;
      for (const w of LADING) { const x = vaar(LINKS[n], w); if (!x || gevaar(x) || gezien.has(nummer(x))) continue; gezien.add(nummer(x)); rij.push([nummer(x), [...l, w]]); }
    }
  };
  const klik = g => { if (speelt) { stop(); return teken(); } ga(g.dataset.w === 'Fa' ? null : g.dataset.w); };

  vak.addEventListener('click', e => {
    const f = e.target.closest('[data-w]'), b = e.target.closest('button');
    if (f) return klik(f);
    if (e.target.closest('[data-boot]')) return speelt || ga(null);
    if (!b) return;
    if (b.hasAttribute('data-terug')) zet(pad.slice(0, -1));
    else if (b.hasAttribute('data-opnieuw')) zet([1]);
    else if (speelt) { stop(); teken(); }
    else if (!bezig) {
      if (pad.at(-1) === DOEL) zet([1]);
      speelt = true; teken();
      const l = route(), stap = () => { if (speelt && l.length) ga(l.shift(), () => { timer = setTimeout(stap, 550); }); };
      timer = setTimeout(stap, 400);
    }
  });
  opToets(vak, '[data-w]', klik);
  zet([1]);
  return () => { stop(); r.stop(); };
}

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
    <ol><li>Kies een voorstelling voor de toestanden en de acties, met de begintoestand en het doel.</li>
    <li>Los het probleem op met <a href="#oz1-boer/dfs">depth-first</a> (late stopping) en <a href="#oz1-boer/bfs">breadth-first</a> (early stopping), met lusdetectie.</li></ol></section>`);
  const vak = add(root, `<section class="vak spel"><h2 style="margin:0">Probeer het zelf</h2><div></div>
    <div class="rij"><span class="zacht">De boer vaart over</span><button type="button" data-l="">alleen</button><button type="button" data-l="Fo">met de vos</button><button type="button" data-l="Go">met de gans</button><button type="button" data-l="Gr">met het graan</button></div>
    <div class="bericht" role="status"></div>
    <div class="rij"><button type="button" data-terug>Zet terugnemen</button><button type="button" data-opnieuw>Opnieuw</button><button type="button" class="p" data-los>Speel een oplossing af</button></div></section>`);
  const r = rivier(vak.children[1]), bericht = $('.bericht', vak);
  let pad = [1], bezig = false, timer = 0;
  const nu = () => LINKS[pad.at(-1)];

  const teken = (extra, soort = '') => {
    const links = nu(), n = pad.at(-1), t = pad.length - 1;
    if (!extra) {
      if (n === DOEL) { extra = `Gelukt in ${t} overtochten.${t === 7 ? ' Korter kan niet.' : ' Het kan in 7.'}`; soort = 'goed'; }
      else if (pad.indexOf(n) < t) extra = `Toestand ${n} zat al in je pad: je loopt in een lus. Lusdetectie gooit zo’n pad weg.`;
      else extra = t ? `Overtocht ${t}: ${overtocht(LINKS[pad[t - 1]], links)}.` : 'Kies wie er meegaat. Je kan ook op een figuur klikken.';
    }
    bericht.className = `bericht ${soort}`;
    bericht.innerHTML = `<div>${extra}</div><div class="zacht">Toestand ${n}: ${nod(links)} · pad <span class="mono" style="white-space:normal">&lt;${pad.join(', ')}&gt;</span></div>`;
    vak.querySelectorAll('[data-l]').forEach(b => { b.disabled = bezig || n === DOEL || (b.dataset.l && links.includes(b.dataset.l) !== links.includes('Fa')); });
    $('[data-terug]', vak).disabled = bezig || t === 0;
  };
  const ga = (lading, daarna) => {
    if (bezig || pad.at(-1) === DOEL) return;
    const van = nu(), naar = vaar(van, lading);
    if (!naar) return teken(`Dat kan niet: de boer en de lading (${NAAM[lading]}) staan niet op dezelfde oever.`, 'laat');
    const mis = gevaar(naar);
    if (mis) return teken(`Niet toegelaten: ${nod(naar)}. Zonder de boer erbij: ${mis}.`, 'laat');
    bezig = true; pad.push(nummer(naar)); teken();
    r.vaar(van, naar, () => { bezig = false; teken(); daarna?.(); });
  };
  const zet = p => { clearTimeout(timer); pad = p; bezig = false; r.zet(nu()); teken(); };

  vak.addEventListener('click', e => {
    const b = e.target.closest('button'), f = e.target.closest('[data-w]');
    if (f) return ga(f.dataset.w === 'Fa' ? null : f.dataset.w);
    if (!b) return;
    if (b.dataset.l !== undefined) ga(b.dataset.l || null);
    else if (b.hasAttribute('data-terug')) zet(pad.slice(0, -1));
    else if (b.hasAttribute('data-opnieuw')) zet([1]);
    else {
      zet([1]);
      const route = zoek('bfs').at(-1).klaar;
      const stap = i => {
        if (i >= route.length) return;
        const a = LINKS[route[i - 1]], c = LINKS[route[i]];
        ga(WIE.find(w => w !== 'Fa' && a.includes(w) !== c.includes(w)) || null, () => { timer = setTimeout(stap, 550, i + 1); });
      };
      timer = setTimeout(stap, 400, 1);
    }
  });
  vak.querySelectorAll('[data-w]').forEach(g => g.classList.add('klik'));
  zet([1]);
  return () => { clearTimeout(timer); r.stop(); };
}

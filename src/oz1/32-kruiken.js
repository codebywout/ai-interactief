/* Opgave 3.2 · Waterkruiken. Toestand [x, y]: liters in de kruik van 4 en in die van 3. */
(() => {
  const F = [2, 1, 0, 1, 3], h = ([x, y]) => F[x] + F[y], T = s => `[${s.join(',')}]`, zelfde = (a, b) => a.join() === b.join();
  const ACTIES = [
    ['Vul x', ([x, y]) => x < 4 && [4, y]], ['Vul y', ([x, y]) => y < 3 && [x, 3]],
    ['Leeg x', ([x, y]) => x > 0 && [0, y]], ['Leeg y', ([x, y]) => y > 0 && [x, 0]],
    ['Giet y in x', ([x, y]) => { const g = Math.min(y, 4 - x); return g > 0 && [x + g, y - g]; }],
    ['Giet x in y', ([x, y]) => { const g = Math.min(x, 3 - y); return g > 0 && [x - g, y + g]; }],
  ];
  const isDoel = s => zelfde(s, [2, 0]);
  /* Hill climbing als beam search met breedte 1: altijd verder met het beste kind, ook als dat slechter is dan de ouder. */
  function klim() {
    const st = [], pad = [[0, 0]];
    for (;;) {
      const s = pad.at(-1);
      if (isDoel(s)) { st.push({ pad: [...pad], kind: [] }); return st; }
      const kind = [], lus = [];
      for (const [naam, f] of ACTIES) { const n = f(s); if (!n || kind.some(k => zelfde(k.s, n))) continue; if (pad.some(p => zelfde(p, n))) { if (!lus.some(l => zelfde(l, n))) lus.push(n); } else kind.push({ s: n, naam }); }
      kind.sort((a, b) => h(a.s) - h(b.s));
      st.push({ pad: [...pad], kind, lus }); pad.push(kind[0].s);
    }
  }
  function kruiken(root, knoppen) {
    const kruik = (x, max, naam) => `<clipPath id="kr${naam}"><rect x="${x}" y="${190 - max * 38}" width="100" height="${max * 38}"/></clipPath><g clip-path="url(#kr${naam})"><rect class="kruikwater" data-w="${naam}" x="${x}" y="190" width="100" height="160"/></g>
      ${Array.from({ length: max }, (_, i) => `<path d="M${x} ${190 - (i + 1) * 38}h14" stroke="var(--veld-sterk)" stroke-width="1.500"/><text class="grijs" x="${x + 24}" y="${190 - (i + 1) * 38 + 9}" style="font-size:12px">${i + 1}</text>`).join('')}
      <path class="kruik" d="M${x} ${190 - max * 38 - 12}V190h100V${190 - max * 38 - 12}"/><text x="${x + 50}" y="210"><tspan style="font-weight:600">${naam}</tspan> · ${max} liter</text>`;
    const knop = (i, x, y, b, t) => `<g class="knopje" data-a="${i}" role="button" tabindex="0" aria-label="${ACTIES[i][0]}" transform="translate(${x},${y})"><rect x="${-b / 2}" y="-17" width="${b}" height="34" rx="4"/><text>${t}</text></g>`;
    const [a, b] = knoppen ? [20, 240] : [50, 210];
    const svg = add(root, `<svg class="beeld" style="max-width:${knoppen ? 440 : 400}px" viewBox="${knoppen ? '0 -34 360 298' : '0 0 360 224'}" role="${knoppen ? 'group' : 'img'}">${kruik(a, 4, 'x')}${kruik(b, 3, 'y')}${knoppen ? knop(0, 70, -14, 100, 'Vul x') + knop(1, 290, -14, 100, 'Vul y') + knop(5, 180, 98, 92, 'x → y') + knop(4, 180, 142, 92, 'y → x') + knop(2, 70, 244, 100, 'Leeg x') + knop(3, 290, 244, 100, 'Leeg y') : ''}</svg>`);
    return s => { ['x', 'y'].forEach((k, i) => { $(`[data-w=${k}]`, svg).style.transform = `translateY(${-38 * s[i]}px)`; }); svg.setAttribute('aria-label', `Kruik x bevat ${s[0]} liter, kruik y ${s[1]} liter`); };
  }
  function opgave(root) {
    add(root, `<section class="vak"><h2>Opgave</h2><p>Je hebt een kruik x van 4 liter en een kruik y van 3 liter. Je kan ze enkel vullen, leegmaken of in elkaar overgieten. Zorg dat er precies <b>2 liter in de kruik van 4 liter</b> zit. Zoek een goede heuristiek en doe <a href="#oz1-kruiken/klimmen">hill climbing</a>.</p></section>`);
    const t = add(root, `<section class="vak spel">${spelkop()}<div data-kr></div><div class="bericht" role="status"></div>${spelvoet()}</section>`);
    const zet = kruiken($('[data-kr]', t), true);
    let pad = [[0, 0]], timer = 0, speelt = false;
    const stop = () => { clearTimeout(timer); speelt = false; };
    const teken = () => {
      const s = pad.at(-1), n = pad.length - 1, klaar = isDoel(s), lus = pad.slice(0, -1).some(p => zelfde(p, s));
      if (klaar) stop();
      zet(s);
      t.querySelectorAll('[data-a]').forEach(b => { const uit = klaar || !ACTIES[b.dataset.a][1](s); b.classList.toggle('uit', uit); b.setAttribute('aria-disabled', uit); });
      $('[data-terug]', t).disabled = $('[data-opnieuw]', t).disabled = !n;
      losKnop(t, speelt);
      meld(t, klaar ? 'goed' : '', klaar ? `Gelukt.${n === 6 ? ' Korter kan niet.' : ' Het kan in 6 stappen.'}` : lus ? 'Deze toestand had je al: een lus.' : 'Doel: 2 liter in x en niets in y.', `<code>${T(s)}</code> · h = ${F[s[0]]} + ${F[s[1]]} = ${h(s)}`, aantal(n, 'stap', 'stappen'));
    };
    const doe = i => { const s = pad.at(-1), n = !isDoel(s) && ACTIES[i][1](s); if (n) { pad = [...pad, n]; teken(); } };
    const klik = g => { stop(); doe(g.dataset.a); losKnop(t); };
    const route = () => {
      const rij = [[pad.at(-1), []]], gezien = new Set([T(pad.at(-1))]);
      for (const [s, l] of rij) { if (isDoel(s)) return l; ACTIES.forEach(([, f], i) => { const n = f(s); if (n && !gezien.has(T(n))) { gezien.add(T(n)); rij.push([n, [...l, i]]); } }); }
    };
    t.addEventListener('click', e => {
      const g = e.target.closest('[data-a]'), b = e.target.closest('button');
      if (g) return klik(g);
      if (!b) return;
      const speelde = speelt; stop();
      if (b.hasAttribute('data-terug')) pad = pad.slice(0, -1);
      else if (b.hasAttribute('data-opnieuw')) pad = [[0, 0]];
      else if (!speelde) {
        if (isDoel(pad.at(-1))) pad = [[0, 0]];
        speelt = true;
        const l = route(), stap = () => { doe(l.shift()); if (speelt) timer = setTimeout(stap, 900); };
        timer = setTimeout(stap, 400);
      }
      teken();
    });
    opToets(t, '[data-a]', klik);
    teken();
    return stop;
  }
  function voorstelling(root) {
    const r = (n, v, w) => `<tr><th scope="row">${n}</th><td>${v}</td><td><code>${w}</code></td></tr>`;
    add(root, `<div class="twee"><section class="vak"><h2>Toestanden en regels</h2><p>Een toestand is <code>[x,y]</code>: de inhoud van de kruik van 4 en van die van 3 liter. Begin: <code>[0,0]</code>. Doel: <code>[2,0]</code>.</p>
      <div class="schuif"><table><tr><th scope="col">Regel</th><th scope="col">Mag als</th><th scope="col">Nieuwe toestand</th></tr>
      ${r('Vul x', 'x &lt; 4', '[4, y]')}${r('Vul y', 'y &lt; 3', '[x, 3]')}${r('Leeg x', 'x &gt; 0', '[0, y]')}${r('Leeg y', 'y &gt; 0', '[x, 0]')}
      ${r('Giet y in x', 'y &gt; 0 en x+y &gt; 4', '[4, x+y−4]')}${r('Giet y in x', 'y &gt; 0 en x+y ≤ 4', '[x+y, 0]')}${r('Giet x in y', 'x &gt; 0 en x+y &gt; 3', '[x+y−3, 3]')}${r('Giet x in y', 'x &gt; 0 en x+y ≤ 3', '[0, x+y]')}</table></div></section>
      <section class="vak"><h2>De heuristiek</h2><p>Geef elke kruik een score voor haar inhoud en tel op: <code>h([x,y]) = f(x) + f(y)</code>. Laag is goed.</p>
      <div class="schuif"><table><tr><th scope="row">inhoud</th>${F.map((_, i) => `<td>${i}</td>`).join('')}</tr><tr><th scope="row">f</th>${F.map(v => `<td><b>${v}</b></td>`).join('')}</tr></table></div>
      <ul style="margin-top:8px"><li>2 liter is wat we zoeken: score 0.</li><li>Om 2 liter te krijgen heb je een kruik met 1 of 3 liter nodig: score 1.</li><li>Een lege kruik (2) vinden we beter dan een kruik met 4 liter (3).</li></ul>
      <p>Voorbeeld: <code>h([0,3]) = f(0) + f(3) = 2 + 1 = 3</code>.</p><p>Let op: in het doel is <code>h([2,0]) = 0 + 2 = 2</code>, niet 0. De heuristiek wijst enkel een richting aan.</p></section></div>`);
  }
  function boom(st, i) {
    const s = st[i], B = 104, uit = { l: '', k: '' };
    const knoop = (t, x, y, cls) => { uit.k += `<g class="${cls}" transform="translate(${x},${y})"><rect x="${-B / 2}" y="-15" width="${B}" height="30" rx="4"/><text x="-18">${T(t)}</text><text class="nr" x="30">h=${h(t)}</text></g>`; };
    st.slice(0, i + 1).forEach((q, r) => {
      const y = r * 58 + 18, kids = r < i ? q.kind : s.kind;
      kids.forEach((k, j) => { const x = 56 + j * (B + 14); uit.l += `<path class="lijn${!j && r < i ? ' pad' : ''}" d="M56 ${y + 15}C56 ${y + 32} ${x} ${y + 26} ${x} ${y + 43}"/>`; if (j || r === i) knoop(k.s, x, y + 58, r === i ? (j ? 'wacht' : 'nieuw') : 'klaar'); });
    });
    s.pad.forEach((p, r) => knoop(p, 56, r * 58 + 18, r === i ? (isDoel(p) ? 'doel' : 'nu') : 'klaar op'));
    return `<svg class="boom" style="max-width:380px" viewBox="0 0 346 ${(st.length - 1) * 58 + 36}" role="img" aria-label="Zoekboom na stap ${i + 1}">${uit.l}${uit.k}</svg>`;
  }
  function klimmen(root) {
    const st = klim();
    add(root, `<section class="vak"><h2>Hill climbing</h2><p>Bekijk alle kinderen van de huidige toestand, ga verder met het kind met de <b>kleinste h</b> en vergeet de rest. Dat is beam search met breedte 1.</p></section>`);
    const balk = add(root, '<div></div>');
    const z = add(root, `<div class="zoek"><section class="vak"><h2>Zoekboom</h2><ul class="sleutel"><li><i class="nu"></i>huidige toestand</li><li><i class="nieuw"></i>beste kind</li><li><i class="wacht"></i>valt af</li></ul><div data-b></div></section><section class="vak stapkaart"><div data-kr></div><div class="bericht" style="min-height:122px" aria-live="polite"></div></section></div>`);
    const zet = kruiken($('[data-kr]', z));
    return speler(balk, st.length, i => {
      const s = st[i], nu = s.pad.at(-1), b = s.kind[0];
      zet(nu); $('[data-b]', z).innerHTML = boom(st, i);
      let t;
      if (!b) t = `<code>${T(nu)}</code> is het doel, na ${i} stappen.`;
      else {
        t = `<code>${T(nu)}</code> heeft h = ${h(nu)}. `;
        t += s.kind.length > 1 ? `Van de ${s.kind.length} kinderen is <code>${T(b.s)}</code> het beste (h = ${h(b.s)}): <b>${b.naam.toLowerCase()}</b>.` : `Er is maar één kind: <code>${T(b.s)}</code> (h = ${h(b.s)}), via <b>${b.naam.toLowerCase()}</b>.`;
        if (s.lus.length) t += ` ${s.lus.map(l => `<code>${T(l)}</code>`).join(', ')} ${s.lus.length > 1 ? 'vallen' : 'valt'} weg als lus.`;
        if (h(b.s) > h(nu)) t += ' Dat kind is <b>slechter</b> dan de huidige toestand. Beam search met breedte 1 gaat toch verder. Hill climbing dat geen verslechtering aanvaardt, zou hier vastzitten.';
      }
      $('.bericht', z).className = `bericht${b ? '' : ' goed'}`; $('.bericht', z).innerHTML = `<div>${t}</div>`;
    });
  }
  registerOpgave({ id: 'oz1-kruiken', zitting: 1, nr: '3.2', titel: 'Waterkruiken', tabs: [{ id: 'opgave', titel: 'Opgave', bouw: opgave }, { id: 'voorstelling', titel: 'Regels en heuristiek', bouw: voorstelling }, { id: 'klimmen', titel: 'Hill climbing', bouw: klimmen }] });
})();

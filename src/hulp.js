/* Gedeelde bouwstenen voor oefenzitting 5 en later. */
const komma = (v, n = 3) => { const r = Math.round(v * 10 ** n) / 10 ** n; return (r || 0).toString().replace('.', ',').replace('-', '−'); };
const duizend = t => t.replace(/^(\d{2,3})(\d{3})(?=,|$)/, '$1 $2');
const frac = (a, b) => `<span class="frac"><span>${a}</span><span>${b}</span></span>`;
/* breuk als tekst, vereenvoudigd: 0.75 → 3/4 */
const alsBreuk = (v, max = 60) => { for (let n = 1; n <= max; n++) { const t = Math.round(v * n); if (Math.abs(v * n - t) < 1e-9) return n === 1 ? `${t}` : `${t}/${n}`.replace('-', '−'); } return komma(v); };
/* maakt een element klikbaar: spring in een stapblad naar stap n */
const naarStap = n => n === null ? '' : ` data-stap="${n}" tabindex="0"`;
const tabel = (kop, rijen, { cls = '', rij = () => '', stap = () => null } = {}) => `<div class="schuif"><table class="${cls}">${kop ? `<tr>${kop.map(k => `<th scope="col">${k}</th>`).join('')}</tr>` : ''}${rijen.map((r, i) => `<tr class="${rij(i)}"${naarStap(stap(i))}>${r.map(c => Array.isArray(c) ? `<td class="${c[1]}">${c[0]}</td>` : `<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`;
const vak = (root, titel, html) => add(root, `<section class="vak">${titel ? `<h2>${titel}</h2>` : ''}${html}</section>`);

/* Stappenbalk met links een figuur en rechts de uitleg. stap = { t, soort, fig, rest } */
function stapblad(root, st, { fig, breed = '', min = 100, tempo = 3400 } = {}) {
  const balk = add(root, '<div></div>'), z = add(root, `<div class="zoek ${breed}"><section class="vak" data-fig></section><section class="vak stapkaart"><div class="bericht" style="min-height:${min}px" aria-live="polite"></div><div data-rest></div></section></div>`);
  const b = $('.bericht', z), f = $('[data-fig]', z), r = $('[data-rest]', z);
  r.hidden = !st.some(s => s.rest);
  const stop = speler(balk, st.length, i => {
    const s = st[i];
    b.className = `bericht ${s.soort || ''}`; b.innerHTML = `<div>${s.t}</div>`;
    toonBoom(f, s.fig ?? fig(i, s)); r.innerHTML = s.rest || '';
  }, tempo);
  z.addEventListener('click', e => { const g = e.target.closest('[data-stap]'); if (g) stop.naar(+g.dataset.stap); });
  opToets(z, '[data-stap]', g => { const n = g.dataset.stap; stop.naar(+n); $(`[data-stap="${n}"]`, z)?.focus({ preventScroll: true }); });
  return stop;
}
/* Vragen met een uitklapbaar antwoord */
const vragen = (root, titel, lijst, intro = '') => vak(root, titel, `${intro ? `<p>${intro}</p>` : ''}${lijst.map(([v, a]) => `<details><summary>${v}</summary><p>${a}</p></details>`).join('')}`);

/* Kaart met keuzeknoppen en meteen feedback. items: [{ v, opties: [[tekst, uitleg]], juist }] */
function quiz(root, titel, items, intro = '') {
  const el = vak(root, '', `${spelkop(titel, `<span class="zacht" data-score${items.length < 2 ? ' hidden' : ''}>0 van ${items.length} juist</span>`)}${intro ? `<p>${intro}</p>` : ''}${items.map((q, i) => `<div class="vraagje" data-q="${i}"><p><b>${q.v}</b></p><div class="rij">${q.opties.map((o, j) => `<button type="button" data-j="${j}">${o[0]}</button>`).join('')}</div><div class="bericht onzicht" role="status"></div></div>`).join('')}`);
  const antwoord = (q, j) => `<div><b>${j === q.juist ? 'Juist.' : 'Niet juist.'}</b> ${q.opties[j][1] || q.uitleg || ''}</div>`;
  const meldingen = [...el.querySelectorAll('.vraagje .bericht')], was = () => meldingen.map(b => b.innerHTML);
  let stand;
  Vast.plan({ anker: el, n: Math.max(...items.map(q => q.opties.length)), doe: k => { stand ??= was(); items.forEach((q, i) => { meldingen[i].innerHTML = antwoord(q, Math.min(k, q.opties.length - 1)); }); }, herstel: () => { stand.forEach((t, i) => { meldingen[i].innerHTML = t; }); stand = null; } });
  el.addEventListener('click', e => {
    const k = e.target.closest('[data-j]'); if (!k) return;
    const w = k.closest('[data-q]'), q = items[w.dataset.q], j = +k.dataset.j, ok = j === q.juist, b = $('.bericht', w);
    w.querySelectorAll('[data-j]').forEach(x => { x.className = x === k ? (ok ? 'juist' : 'fout') : ''; });
    b.className = `bericht ${ok ? 'goed' : 'laat'}`; b.innerHTML = antwoord(q, j);
    $('[data-score]', el).textContent = `${el.querySelectorAll('.juist').length} van ${items.length} juist`;
  });
  return el;
}
/* Schuifregelaars. defs: [[sleutel, label, min, max, stap, begin]]; geeft { v, zet } en roept toon(v) op bij elke wijziging. */
function regelaars(root, defs, toon, n = 2) {
  const v = {}, el = add(root, `<div class="regelaars ruim">${defs.map(([k, l, a, b, s, w]) => { v[k] = w; return `<label for="r-${k}">${l}</label><input id="r-${k}" type="range" min="${a}" max="${b}" step="${s}" value="${w}" data-k="${k}"><output>${duizend(komma(w, n))}</output>`; }).join('')}</div>`);
  const vers = () => el.querySelectorAll('input').forEach(x => { x.nextElementSibling.textContent = duizend(komma(v[x.dataset.k], n)); });
  el.addEventListener('input', e => { v[e.target.dataset.k] = +e.target.value; vers(); toon(v); });
  /* Meet elke schuif apart, en laagste, midden en hoogste samen */
  const standen = defs.flatMap(([k, , a, b, s]) => { const n = Math.min(24, Math.round((b - a) / s)); return Array.from({ length: n + 1 }, (_, i) => ({ [k]: a + Math.round((b - a) * i / n / s) * s })); });
  if (defs.length > 1) for (let i = 0; i < 3 ** Math.min(defs.length, 3); i++) standen.push(Object.fromEntries(defs.slice(0, 3).map(([k, , a, b, s], j) => [k, a + Math.round((b - a) * (Math.floor(i / 3 ** j) % 3) / 2 / s) * s])));
  let eigen;
  Vast.plan({ anker: el, n: standen.length, doe: i => { eigen ??= { ...v }; Object.assign(v, eigen, standen[i]); toon(v); }, herstel: () => { Object.assign(v, eigen); eigen = null; toon(v); } });
  return { v, el, zet(w) { Object.assign(v, w); el.querySelectorAll('input').forEach(x => { x.value = v[x.dataset.k]; }); vers(); toon(v); } };
}
/* Knoppen met vaste waarden voor schuifregelaars; de knop die overeenkomt, licht op. lijst: [[tekst, { sleutel: waarde }]] */
function voorbeelden(root, r, lijst) {
  const el = add(root, `<div class="rij" style="margin-top:10px">${lijst.map(([t], i) => `<button type="button" data-i="${i}">${t}</button>`).join('')}</div>`);
  const vers = () => el.querySelectorAll('button').forEach((b, i) => { b.className = Object.entries(lijst[i][1]).every(([k, w]) => Math.abs(r.v[k] - w) < 1e-9) ? 'gekozen' : ''; });
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { r.zet(lijst[b.dataset.i][1]); vers(); } });
  r.el.addEventListener('input', vers); vers();
}
/* Horizontale balken voor kansen. rijen: [[label, waarde 0..1, tekst, klasse]] */
const kansbalken = r => `<div class="balken kans">${r.map(([l, v, t, c]) => `<span>${l}</span><span class="spoor"><i class="${c || ''}" style="width:${Math.max(0, Math.min(1, v)) * 100}%"></i></span><b>${t ?? komma(v)}</b>`).join('')}</div>`;

/* ---- Bayesiaanse netwerken ----
   net = { punten: { A: [x, y] }, namen: { A: 'Alarm' }, pijlen: ['T>G'], kans: { A: w => P(A = waar | ouders) } } */
const pijlen = net => net.pijlen.map(p => p.split('>'));
const ouders = (net, x) => pijlen(net).filter(p => p[1] === x).map(p => p[0]);
const kinderen = (net, x) => pijlen(net).filter(p => p[0] === x).map(p => p[1]);
const afstammelingen = (net, x) => { const s = new Set(), q = [x]; while (q.length) for (const k of kinderen(net, q.pop())) if (!s.has(k)) { s.add(k); q.push(k); } return s; };
const deken = (net, x) => { const o = ouders(net, x), k = kinderen(net, x); return { o, k, m: [...new Set(k.flatMap(c => ouders(net, c)))].filter(y => y !== x && !o.includes(y) && !k.includes(y)) }; };

/* o.punt(x) en o.pijl('A>B') geven een klasse, o.klik maakt de knopen aanklikbaar */
function netSvg(net, o = {}) {
  const P = net.punten, naam = x => net.namen?.[x] ?? x, hw = x => Math.max(19, naam(x).length * 4.1 + 11), H = 17;
  const xs = Object.keys(P).flatMap(x => [P[x][0] - hw(x), P[x][0] + hw(x)]), ys = Object.values(P).map(p => p[1]);
  const x0 = Math.min(...xs) - 6, b = Math.max(...xs) + 6 - x0, y0 = Math.min(...ys) - 24, h = Math.max(...ys) + 24 - y0;
  let l = '', k = '';
  for (const [a, c] of pijlen(net)) {
    const [ax, ay] = P[a], [cx, cy] = P[c], dx = cx - ax, dy = cy - ay, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d;
    const rand = x => Math.min((hw(x) + 1) / Math.abs(ux || 1e-9), (H + 1) / Math.abs(uy || 1e-9)), t = rand(c), px = cx - ux * t, py = cy - uy * t, q = o.pijl?.(`${a}>${c}`) || '';
    l += `<path class="boog ${q}" d="M${ax + ux * rand(a)} ${ay + uy * rand(a)}L${px - ux * 7} ${py - uy * 7}"/><path class="pijl ${q}" d="M${px} ${py}L${px - ux * 10 - uy * 5} ${py - uy * 10 + ux * 5}L${px - ux * 10 + uy * 5} ${py - uy * 10 - ux * 5}Z"/>`;
  }
  for (const x in P) k += `<g class="punt ${o.punt?.(x) || ''}${o.klik ? ' klik' : ''}" ${o.klik ? `role="button" tabindex="0" data-x="${x}" aria-label="${naam(x)}"` : ''} transform="translate(${P[x]})"><rect x="${-hw(x)}" y="${-H}" width="${2 * hw(x)}" height="${2 * H}" rx="${H}"/><text>${naam(x)}</text></g>`;
  return `<div class="schuif"><svg class="beeld net" style="max-width:${b * (o.schaal || 1.15)}px;--min:${Math.min(b, o.min || 300)}px" viewBox="${x0} ${y0} ${b} ${h}" role="img" aria-label="${o.aria || 'Bayesiaans netwerk'}">${l}${k}</svg></div>`;
}
/* Klik en toetsenbord op knopen met data-x */
const opKnoop = (el, f) => { el.addEventListener('click', e => { const g = e.target.closest('[data-x]'); if (g) { f(g.dataset.x); $(`[data-x="${g.dataset.x}"]`, el)?.focus({ preventScroll: true }); } }); el.addEventListener('keydown', e => { const g = e.target.closest?.('[data-x]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); f(g.dataset.x); $(`[data-x="${g.dataset.x}"]`, el)?.focus(); } }); };

/* Alle paden tussen x en y zonder herhaling, los van de richting van de pijlen */
function paden(net, x, y) {
  const uit = [], ga = p => { const z = p.at(-1); if (z === y) return uit.push(p); for (const b of [...ouders(net, z), ...kinderen(net, z)]) if (!p.includes(b)) ga([...p, b]); };
  ga([x]); return uit;
}
/* Eerste knoop die het pad blokkeert, of null als het pad open is */
function blokkade(net, pad, bew) {
  for (let i = 1; i < pad.length - 1; i++) {
    const [a, m, c] = pad.slice(i - 1, i + 2), bots = ouders(net, m).includes(a) && ouders(net, m).includes(c);
    if (bots ? !bew.includes(m) && ![...afstammelingen(net, m)].some(d => bew.includes(d)) : bew.includes(m)) return { m, bots };
  }
  return null;
}
const gescheiden = (net, x, y, bew) => paden(net, x, y).every(p => blokkade(net, p, bew));
const padTekst = (net, p) => p.map((x, i) => (i ? (ouders(net, x).includes(p[i - 1]) ? ' → ' : ' ← ') : '') + (net.namen?.[x] ?? x)).join('');

/* Exacte kans door alle gevallen op te tellen. vraag en bewijs: { A: true } */
function gezamenlijk(net, vast) {
  const K = Object.keys(net.kans); let s = 0;
  for (let i = 0; i < 1 << K.length; i++) {
    const w = {}; K.forEach((k, j) => { w[k] = !!(i >> j & 1); });
    if (Object.keys(vast).some(k => vast[k] !== w[k])) continue;
    s += K.reduce((p, k) => p * (w[k] ? net.kans[k](w) : 1 - net.kans[k](w)), 1);
  }
  return s;
}
const kans = (net, vraag, bewijs = {}) => gezamenlijk(net, { ...bewijs, ...vraag }) / gezamenlijk(net, bewijs);

/* Punten en assen: zet gegevens om naar beeldpunten. */
const schaal = (a, b, p, q) => v => p + (v - a) / (b - a) * (q - p);
/* Lijngrafiek: reeksen [[klasse, [[x, y], …]]] */
function lijnSvg(reeksen, { x: [xa, xb], y: [ya, yb], b = 460, h = 220, xt = [], yt = [], xl = '', yl = '', extra = () => '', aria = 'Grafiek' }) {
  const X = schaal(xa, xb, 48, b - 14), Y = schaal(ya, yb, h - 36, 14);
  return `<svg class="beeld grafiek" style="max-width:${b * 1.2}px" viewBox="0 0 ${b} ${h}" role="img" aria-label="${aria}">${yt.map(t => `<path class="hulp" d="M48 ${Y(t)}H${b - 14}"/><text class="as" x="42" y="${Y(t)}" style="text-anchor:end">${komma(t)}</text>`).join('')}<path class="aslijn" d="M48 14V${h - 36}H${b - 14}"/>${xt.map(t => `<text class="as" x="${X(t)}" y="${h - 24}">${komma(t)}</text>`).join('')}${xl ? `<text class="as" x="${(48 + b) / 2}" y="${h - 7}">${xl}</text>` : ''}${yl ? `<text class="as" x="52" y="8" style="text-anchor:start">${yl}</text>` : ''}${reeksen.map(([c, p]) => `<path class="curve ${c}" d="M${p.map(([u, v]) => `${X(u).toFixed(1)} ${Y(Math.max(ya, Math.min(yb, v))).toFixed(1)}`).join('L')}"/>`).join('')}${extra(X, Y)}</svg>`;
}
/* Damebord: q[r] = kolom van de dame in rij r, of null */
const bordDames = (q, { klik, fout = [] } = {}) => `<div class="damebord" style="--n:${q.length}">${q.flatMap((k, r) => q.map((_, c) => `<${klik ? 'button type="button"' : 'span'} class="${(r + c) % 2 ? 'donker' : ''}${k === c && fout.includes(r) ? ' fout' : ''}" ${klik ? `data-r="${r}" data-c="${c}" aria-label="Rij ${r + 1}, kolom ${c + 1}${k === c ? ', dame' : ''}"` : ''}>${k === c ? '♛' : ''}</${klik ? 'button' : 'span'}>`)).join('')}</div>`;

/* Gedeeld door alle oefenzittingen: gewogen grafen en zoekbomen. */
const twee = v => (Math.round(v * 100) / 100).toString().replace('.', ',');
const lijst = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} en ${l.at(-1)}`;

/* graaf = { punten: { A: [x, y] }, randen: ['SA6', …], h: { A: 10 } } */
const randen = g => g.randen.map(r => [r[0], r[1], +r.slice(2)]);
const buren = (g, x) => randen(g).flatMap(([a, b, c]) => a === x ? [[b, c]] : b === x ? [[a, c]] : []).sort((p, q) => p[0] < q[0] ? -1 : 1);
const kost = (g, pad) => [...pad].slice(1).reduce((s, x, i) => s + buren(g, pad[i]).find(b => b[0] === x)[1], 0);

/* o.punt(x) en o.rand(ab) geven een klasse; o.h overschrijft de getoonde heuristiek, o.bij(x) de tekst bij een knoop */
function graafSvg(g, o = {}) {
  const P = g.punten, h = o.h || g.h, xs = Object.values(P).map(p => p[0]), ys = Object.values(P).map(p => p[1]);
  const b = Math.max(...xs) + 40, hoog = Math.max(...ys) + 34;
  let uit = '';
  for (const [x, y] of randen(g)) uit += `<line class="rand ${o.rand?.(x + y) || ''}" x1="${P[x][0]}" y1="${P[x][1]}" x2="${P[y][0]}" y2="${P[y][1]}"/>`;
  for (const [x, y, c] of randen(g)) uit += `<text class="gewicht" x="${(P[x][0] + P[y][0]) / 2}" y="${(P[x][1] + P[y][1]) / 2}">${twee(c)}</text>`;
  for (const x in P) uit += `<g class="punt ${o.punt?.(x) || ''}" transform="translate(${P[x]})"><circle r="17"/><text>${x}</text>${h ? `<text class="hw" x="${o.bij ? 20 : 17}" y="${o.bij ? -27 : -20}">${o.bij ? o.bij(x) : h[x]}</text>` : ''}</g>`;
  return `<svg class="beeld gewogen" style="max-width:${b}px" viewBox="0 0 ${b} ${hoog}" role="img" aria-label="Graaf met kosten${h ? ' en heuristic' : ''}">${uit}</svg>`;
}
/* randen die op een pad liggen */
const opPad = pad => r => [...pad].some((x, i) => i && (pad[i - 1] + x === r || x + pad[i - 1] === r)) ? 'dik' : '';

/* Vaste plaats voor elke knoop. ouders: Map van id naar id van de ouder (of null), in volgorde van ontstaan.
   Broers staan van links naar rechts in de volgorde van sorteer. */
function plan(ouders, b, gap, rij, sorteer) {
  const kids = {}, plek = {}; let wortel, blad = 0, diep = 0;
  for (const [id, o] of ouders) { if (o === null) wortel = id; else (kids[o] ??= []).push(id); }
  const leg = (id, d) => {
    diep = Math.max(diep, d);
    const k = kids[id] || []; if (sorteer) k.sort(sorteer);
    const xs = k.map(x => leg(x, d + 1));
    const x = xs.length ? (xs[0] + xs.at(-1)) / 2 : blad++ * (b + gap) + b / 2 + 2;
    plek[id] = { x, d }; return x;
  };
  leg(wortel, 0);
  return { plek, ouders, rij, b, breed: blad * (b + gap) - gap + 4, hoog: d => d * rij };
}
/* knopen: Map van id naar { cls, tekst: [regel1, regel2], lijn, attr }
   vorm(id): 'max' (driehoek omhoog), 'min' (omlaag), 'kans' (cirkel) of '' (rechthoek); tak(id): tekst op de lijn naar id
   rijen: naam van elke rij, links van de boom in een marge van die breedte */
function boomSvg(p, knopen, { hk = 38, schaal = 1, min = 0, aria = 'Search tree', rijen = [], marge = 0, vorm = () => '', tak = () => '' } = {}) {
  let l = '', dik = '', k = '';
  const h = p.b / 2, omtrek = v => v === 'kans' ? `<circle class="vorm" r="${hk / 2}"/>` : v ? `<path class="vorm" d="M${-h - 3} ${v === 'max' ? hk / 2 : -hk / 2}H${h + 3}L0 ${v === 'max' ? -hk / 2 - 1 : hk / 2 + 1}z"/>` : `<rect x="${-h}" y="${-hk / 2}" width="${p.b}" height="${hk}" rx="4"/>`;
  const Y = id => p.plek[id].d * p.rij + hk / 2 + 2, diep = Math.max(...Object.values(p.plek).map(q => q.d));
  for (const [id, n] of knopen) {
    const { x } = p.plek[id], y = Y(id), o = p.ouders.get(id);
    if (o !== null) { const x0 = p.plek[o].x, y0 = Y(o) + hk / 2, y1 = y - hk / 2, m = (y0 + y1) / 2, s = `<path class="lijn ${n.lijn || ''}" d="M${x0} ${y0}C${x0} ${m} ${x} ${m} ${x} ${y1}"/>`; if (n.lijn === 'pad') dik += s; else l += s; if (tak(id)) k += `<text class="tak" x="${(x0 + x) / 2}" y="${m}">${tak(id)}</text>`; }
    k += `<g class="${n.cls}" ${n.attr || ''} transform="translate(${x},${y})">${omtrek(vorm(id))}${n.tekst.length > 1 ? `<text class="nr groot" y="-7">${n.tekst[0]}</text><text class="klein" y="9">${n.tekst[1]}</text>` : `<text class="nr" y="${{ max: 5, min: -5 }[vorm(id)] || 0}">${n.tekst[0]}</text>`}${n.cls.includes('weg') ? `<path class="kruis" d="M${-p.b / 2} ${-hk / 2}L${p.b / 2} ${hk / 2}M${p.b / 2} ${-hk / 2}L${-p.b / 2} ${hk / 2}"/>` : ''}</g>`;
  }
  return `<div class="schuif"><svg class="boom" style="max-width:${(p.breed + marge) * schaal}px;--min:${min}px" viewBox="${-marge} 0 ${p.breed + marge} ${diep * p.rij + hk + 4}" role="img" aria-label="${aria}">${l}${dik}${k}${rijen.map((r, i) => `<text class="rijnaam" x="${-marge}" y="${i * p.rij + hk / 2 + 2}">${r}</text>`).join('')}</svg></div>`;
}
/* Vervangt de boom, behoudt de schuifpositie en houdt de huidige knoop in beeld. */
function toonBoom(vak, html) {
  const was = vak.firstElementChild?.scrollLeft || 0;
  vak.innerHTML = html;
  const s = vak.firstElementChild, k = $('g.nu', s) || [...s.querySelectorAll('g.doel')].at(-1);
  s.scrollLeft = was;
  if (!k || s.scrollWidth <= s.clientWidth) return;
  const a = s.getBoundingClientRect(), b = k.getBoundingClientRect();
  if (b.left < a.left + 20 || b.right > a.right - 20) s.scrollLeft += (b.left + b.right - a.left - a.right) / 2;
}
/* Bouwt een blok opnieuw op bij elke keuze en ruimt de vorige stappenbalk op. */
function wissel(vak) {
  let stop;
  return { zet(maak) { stop?.(); vak.innerHTML = ''; stop = maak(vak); }, stop: () => stop?.() };
}

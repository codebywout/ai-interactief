/* Gedeeld door de lessen over zoeken: gerichte grafen, de kaart van Roemenië en de 8-puzzel. */
const GRAAF = {
  punten: { S: [40, 150], a: [170, 28], b: [90, 70], c: [270, 60], d: [160, 105], e: [330, 125], h: [270, 180], p: [120, 215], q: [220, 235], r: [420, 205], f: [450, 110], G: [450, 30] },
  bogen: { S: 'd3 e9 p1', a: '', b: 'a2', c: 'a2', d: 'b1 c8 e2', e: 'h8 r2', h: 'p4 q4', p: 'q15', q: '', r: 'f1', f: 'c3 G2', G: '' },
};
/* Klein voorbeeld waarin early stopping het duurdere pad geeft */
const KLEIN = { punten: { S: [40, 110], A: [170, 34], G: [300, 110] }, bogen: { S: 'G5 A1', A: 'G3', G: '' } };
const uitgaand = (g, x) => g.bogen[x].split(' ').filter(Boolean).map(t => [t[0], +t.slice(1)]);
const padKost = (g, p) => [...p].slice(1).reduce((s, x, i) => s + uitgaand(g, p[i]).find(b => b[0] === x)[1], 0);
const pijlPad = p => [...p].join(' → ');

/* o.punt(x) geeft een klasse, o.pad een pad dat dik getekend wordt, o.klik maakt knopen aanklikbaar */
/* h toont de heuristic bij elke knoop; bij(x) geeft een eigen tekst en gaat voor */
function gerichteGraaf(g, { punt = () => '', pad = '', klik, h, bij } = {}) {
  const tekst = bij || (h ? x => `h = ${h[x]}` : null);
  const P = g.punten, b = Math.max(...Object.values(P).map(p => p[0])) + (tekst ? 40 : 24), hoog = Math.max(...Object.values(P).map(p => p[1])) + (tekst ? 40 : 22), laag = Math.max(...Object.values(P).map(p => p[1])), top = tekst ? Math.min(0, Math.min(...Object.values(P).map(p => p[1])) - 38) : 0; // h staat boven de knoop, en onder de knopen op de laagste rij
  let l = '', w = '';
  for (const x in P) for (const [y, k] of uitgaand(g, x)) {
    const [ax, ay] = P[x], [cx, cy] = P[y], d = Math.hypot(cx - ax, cy - ay), ux = (cx - ax) / d, uy = (cy - ay) / d, px = cx - ux * 18, py = cy - uy * 18, q = pad.includes(x + y) ? 'dik' : '';
    l += `<path class="boog ${q}" d="M${ax + ux * 17} ${ay + uy * 17}L${px - ux * 7} ${py - uy * 7}"/><path class="pijl ${q}" d="M${px} ${py}L${px - ux * 10 - uy * 5} ${py - uy * 10 + ux * 5}L${px - ux * 10 + uy * 5} ${py - uy * 10 - ux * 5}Z"/>`;
    w += `<text class="gewicht" x="${(ax + cx) / 2}" y="${(ay + cy) / 2}">${k}</text>`;
  }
  const k = Object.keys(P).map(x => `<g class="punt ${punt(x)}${klik ? ' klik' : ''}" ${klik ? `role="button" tabindex="0" data-x="${x}" aria-label="Toestand ${x}"` : ''} transform="translate(${P[x]})"><circle r="16"/><text>${x}</text>${tekst?.(x) ? `<text class="hw" y="${P[x][1] === laag ? 28 : -26}">${tekst(x)}</text>` : ''}</g>`).join('');
  return `<svg class="beeld" style="max-width:${b}px" viewBox="0 ${top} ${b} ${hoog - top}" role="${klik ? 'group' : 'img'}" aria-label="Gerichte graaf met kosten">${l}${w}${k}</svg>`;
}
/* Kleurt een zoekstap op de graaf of de kaart: nu, de frontier (kan, of nieuw als het pad net gemaakt is), te duur (weg) en het pad erheen (langs).
   Leiden er meer paden naar een knoop, dan telt het beste volgens v, of het eerste als er geen v is.
   v(pad) is het getal waarop je sorteert en naam zijn letter. Buiten de frontier tonen we h, als die er is. */
function zoekStand({ nu, klaar, wacht = [], nieuw = [], weg = [], v, naam = '', h, is = ' = ' }) {
  const beste = {}, duur = {}, eind = nu.at(-1), t = p => v ? `${naam ? naam + is : ''}${v(p)}` : '';
  wacht.forEach(p => { const x = p.at(-1); if (!beste[x] || v && v(p) < v(beste[x])) beste[x] = p; });
  weg.forEach(p => { duur[p.at(-1)] = p; });
  return {
    punt: x => x === eind ? `${klaar ? 'doel ' : ''}nu gemerkt` : duur[x] ? 'fout gemerkt' : beste[x] ? `gemerkt ${nieuw.includes(beste[x]) ? 'nieuw' : 'kan'}` : nu.includes(x) ? 'langs' : '',
    bij: x => x === eind ? t(nu) : duur[x] || beste[x] ? t(duur[x] || beste[x]) : h ? `h${is}${h[x]}` : '',
  };
}
/* Zet een blokje achter het getal of de naam van elke knoop met klasse gemerkt. De breedte hangt van het lettertype af, dus meten we ze. */
function naamblokjes(el) {
  [...el.querySelectorAll('.gemerkt :is(.stadnaam,.hw)')].map(t => [t, t.getBBox()]).forEach(([t, r]) => {
    const v = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    Object.entries({ class: 'blokje', x: r.x - 4, y: r.y - 1, width: r.width + 8, height: r.height + 2, rx: 4 }).forEach(([k, w]) => v.setAttribute(k, w));
    t.before(v);
  });
}
/* Eén rustige kaart voor elke zoekdemo: vaste regels (Nu, Frontier; nieuwe paden zijn groen) boven de figuren.
   Een regel is [naam, blokjes, tekst] en een blokje [tekst, klasse]: nu, nieuw, doel, weg, klaar of leeg (= wacht).
   Boom en regels delen die kleuren, dus er is geen legende nodig. */
const standHtml = (rijen, max = 9) => rijen.map(([naam, blok = [], t = '']) => `<dt>${naam}</dt><dd>${blok.slice(0, max).map(([x, cls = '']) => `<span class="${cls}">${x}</span>`).join('')}${blok.length > max ? `<small>en nog ${blok.length - max}</small>` : ''}${t ? `<small>${t}</small>` : ''}</dd>`).join('');
/* beelden: { sleutel: titel }. o.vorm: 'rij' (naast elkaar), 'stapel' of 'naast' (regels naast één figuur) */
function zoekblad(root, beelden, { vorm = 'rij', max } = {}) {
  const balk = add(root, '<div></div>'), el = add(root, `<section class="vak zoekblad ${vorm}"><div data-kop></div><dl class="stand bogen" aria-live="polite"></dl><div class="beelden">${Object.entries(beelden).map(([k, t]) => `<div>${t ? `<h3 class="kopje">${t}</h3>` : ''}<div data-beeld="${k}"></div></div>`).join('')}</div></section>`), dl = $('.stand', el);
  return {
    balk, el, kop: $('[data-kop]', el), beeld: k => $(`[data-beeld="${k}"]`, el), zet: rijen => { dl.innerHTML = standHtml(rijen, max); },
  };
}

/* Knop Voorspel in de kop van een zoekblad: kies zelf welk pad nu aan de beurt is.
   st = stappen met pad en na (de frontier na de stap); label(p) is de tekst op een blokje, gelijk(p, q) een gelijke stand, hint de uitleg bij een fout.
   Roep teken(i) op na elke zet(), en geef de stopfunctie van de speler door met stuur(). */
function voorspel(b, st, { label = p => p, gelijk = () => false, hint }) {
  const vak = add(b.kop, '<div class="rij voorspel"><button type="button" aria-pressed="false">Voorspel</button><span class="zacht" role="status"></span></div>'), knop = $('button', vak), uit = $('span', vak);
  const VRAAG = 'Welk pad in de frontier is nu aan de beurt? Klik erop.', RUST = 'Voer het algoritme zelf uit.';
  let aan = false, i = 0, naar, juist = '';
  const zeg = (t, c = 'zacht') => { uit.innerHTML = t; uit.className = c; };
  const teken = n => {
    i = n; const q = st[n + 1];
    if (!aan) return;
    zeg(q ? juist || VRAAG : `${juist ? 'Juist. ' : ''}Het doel is bereikt.`, juist ? 'ja' : 'zacht'); juist = '';
    const dt = [...b.el.querySelectorAll('.stand dt')].find(d => d.textContent === 'Frontier');
    if (q && dt) dt.nextElementSibling.innerHTML = [...st[n].na].sort().map(p => `<button type="button" data-p="${p}">${label(p)}</button>`).join('');
  };
  knop.addEventListener('click', () => { aan = !aan; knop.setAttribute('aria-pressed', aan); if (!aan) zeg(RUST); naar(aan && !st[i + 1] ? 0 : i); });
  b.el.addEventListener('click', e => {
    const k = e.target.closest('.stand [data-p]'); if (!k) return;
    const p = k.dataset.p, q = st[i + 1].pad;
    if (p === q || gelijk(p, q)) { juist = p === q ? 'Juist. En nu?' : `Juist, gelijke stand. Hier gaat ${label(q)} eerst. En nu?`; naar(i + 1); $('.stand [data-p]', b.el)?.focus({ preventScroll: true }); }
    else { k.className = 'mis'; zeg(`Nog niet. ${hint}`, 'nee'); }
  });
  zeg(RUST);
  return { teken, stuur: stop => { naar = stop.naar; return stop; } };
}
/* Early en late stopping naast elkaar, stap voor stap. Heeft de graaf een h, dan sorteren we op g + h, anders op kost. */
function vergelijkStop(root, g) {
  const f = p => padKost(g, p) + (g.h ? g.h[p.at(-1)] : 0), doel = p => p.at(-1) === 'G', blok = (p, cls) => [`${p} ${g.h ? `${padKost(g, p)}+${g.h[p.at(-1)]}=` : ''}${f(p)}`, cls];
  const loop = laat => {
    let F = ['S']; const st = [{ na: [], rijen: [['Frontier', [blok('S')]]] }];
    while (F.length) {
      const [pad, ...rest] = F;
      if (laat && doel(pad)) { st.push({ pad, klaar: pad, na: [], rijen: [['Nu', [blok(pad, 'doel')]]] }); break; }
      const kids = uitgaand(g, pad.at(-1)).map(([x]) => pad + x).sort((a, b) => f(a) - f(b)), raak = !laat && kids.find(doel);
      F = [...rest, ...kids].sort((a, b) => f(a) - f(b));
      const rijen = [['Nu', [blok(pad, 'nu')], [laat && 'eindigt niet in G', !kids.length && 'geen nieuwe paden'].filter(Boolean).join(', ')]];
      if (!raak) rijen.push(['Frontier', F.map(p => blok(p, kids.includes(p) ? 'nieuw' : '')), !kids.length ? '' : !laat ? 'groen: getest, niet in G' : kids.some(doel) ? 'G is erbij, maar nog niet getest' : '']);
      st.push({ pad, klaar: raak, na: raak ? [] : F, kids, rijen }); if (raak) break;
    }
    return st;
  };
  const S = [['Early stopping', 'Test een pad zodra je het maakt.', loop(false)], ['Late stopping', 'Test een pad pas als het aan de beurt is.', loop(true)]], [E, L] = S.map(s => s[2]), k = st => padKost(g, st.at(-1).klaar), n = Math.max(E.length, L.length);
  const balk = add(root, '<div></div>'), z = add(root, `<section class="vak zoekblad"><div class="twee">${S.map(([t, u]) => `<div class="spel"><div><h2>${t}</h2><p class="zacht" style="margin:0">${u}</p></div><div data-g></div><dl class="stand bogen" style="min-height:104px"></dl></div>`).join('')}</div></section>`);
  return speler(balk, n, i => z.querySelectorAll('.spel').forEach((el, m) => {
    const st = S[m][2], s = st[Math.min(i, st.length - 1)], p = s.klaar || s.pad || 'S';
    $('[data-g]', el).innerHTML = gerichteGraaf(g, { pad: p, ...zoekStand({ nu: p, klaar: s.klaar, wacht: s.na, nieuw: s.kids, v: f, naam: g.h ? 'f' : 'g', h: g.h }) }); naamblokjes(el);
    $('.stand', el).innerHTML = standHtml([...s.rijen, ...(s.klaar ? [['Klaar', s.klaar === s.pad ? [] : [blok(s.klaar, 'doel')], `${s.klaar === s.pad ? '' : 'eindigt in G: stop, '}kost <b>${k(st)}</b>${k(st) > k(L) ? `, maar ${L.at(-1).klaar} kost ${k(L)}` : ', het goedkoopste pad'}`]] : [])]);
  }), 3200);
}
/* Alle paden vanuit S, als vaste plaatsen voor de zoekboom */
function volledigeBoom(g) {
  const ouders = new Map(), ga = (p, o) => { ouders.set(p, o); uitgaand(g, p.at(-1)).forEach(([x]) => ga(p + x, p)); };
  ga('S', null);
  return plan(ouders, 42, 10, 58);
}

/* Les 2 · De wegenkaart van Roemenië uit het boek, met eigen plaatsing. Elke stad heeft als sleutel haar eerste letter. */
const STAD = { A: 'Arad', B: 'Boekarest', C: 'Craiova', D: 'Drobeta', E: 'Eforie', F: 'Fagaras', G: 'Giurgiu', H: 'Hirsova', I: 'Iasi', L: 'Lugoj', M: 'Mehadia', N: 'Neamt', O: 'Oradea', P: 'Pitesti', R: 'Rimnicu Vilcea', S: 'Sibiu', T: 'Timisoara', U: 'Urziceni', V: 'Vaslui', Z: 'Zerind' };
const ROEMENIE = {
  punten: { O: [120, 30], Z: [84, 88], A: [50, 150], T: [56, 262], L: [150, 306], M: [156, 362], D: [150, 418], S: [218, 190], F: [350, 200], R: [254, 254], C: [282, 430], P: [382, 318], B: [500, 366], G: [462, 434], U: [586, 336], H: [690, 336], E: [728, 410], V: [662, 224], I: [612, 140], N: [516, 100] },
  randen: ['OZ71', 'ZA75', 'OS151', 'AS140', 'AT118', 'TL111', 'LM70', 'MD75', 'DC120', 'SF99', 'SR80', 'RP97', 'RC146', 'CP138', 'PB101', 'FB211', 'BG90', 'BU85', 'UH98', 'HE86', 'UV142', 'VI92', 'IN87'],
};
/* Plaats van de naam bij elke stad, zodat hij geen weg of afstand bedekt: [dx, dy, uitlijning] */
const LI = [-14, 0, 'end'], RE = [14, 0, 'start'], ONDER = [0, 23, 'middle'], BOVEN = [0, -21, 'middle'];
ROEMENIE.naam = { O: LI, Z: LI, A: LI, T: LI, L: RE, M: RE, D: LI, S: [6, -20, 'start'], F: BOVEN, R: LI, C: ONDER, P: [2, -20, 'start'], B: [4, 23, 'start'], G: ONDER, U: ONDER, H: BOVEN, E: ONDER, V: RE, I: RE, N: BOVEN };
/* Afstand in vogelvlucht naar Boekarest */
ROEMENIE.h = { A: 366, B: 0, C: 160, D: 242, E: 161, F: 176, G: 77, H: 151, I: 226, L: 244, M: 241, N: 234, O: 380, P: 100, R: 193, S: 253, T: 329, U: 80, V: 199, Z: 374 };
/* Het stukje Sibiu – Boekarest */
const SIBIU = { punten: { S: [60, 50], F: [230, 60], R: [110, 140], P: [250, 210], B: [400, 262] }, randen: ['SF99', 'SR80', 'RP97', 'PB101', 'FB211'], naam: { S: LI, F: BOVEN, R: LI, P: [-4, 23, 'end'], B: ONDER } };
/* punt(x) geeft een klasse, pad wordt dik getekend, bij(x) geeft een getal achter de naam, klik maakt steden aanklikbaar */
function kaartSvg(g, { punt = () => '', pad = '', bij = () => '', klik } = {}) {
  const P = g.punten, b = Math.max(...Object.values(P).map(p => p[0])) + 56, h = Math.max(...Object.values(P).map(p => p[1])) + 40, x0 = -46, dik = opPad(pad);
  const l = randen(g).map(([x, y, c]) => `<line class="rand ${dik(x + y)}" x1="${P[x][0]}" y1="${P[x][1]}" x2="${P[y][0]}" y2="${P[y][1]}"/><text class="gewicht" x="${(P[x][0] + P[y][0]) / 2}" y="${(P[x][1] + P[y][1]) / 2}">${c}</text>`).join('');
  const k = Object.keys(P).map(x => `<g class="punt stad ${punt(x)}${klik ? ' klik' : ''}" ${klik ? `role="button" tabindex="0" data-x="${x}" aria-label="${STAD[x]}"` : ''} transform="translate(${P[x]})"><circle class="raak" r="24"/><circle r="9"/><text class="stadnaam" x="${g.naam[x][0]}" y="${g.naam[x][1]}" style="text-anchor:${g.naam[x][2]}">${STAD[x]}${bij(x) !== '' ? ` <tspan>${bij(x)}</tspan>` : ''}</text></g>`).join('');
  return `<div class="schuif"><svg class="beeld gewogen wegen" style="max-width:${(b - x0) * 1.15}px;--min:${Math.round((b - x0) * .74)}px" viewBox="${x0} 0 ${b - x0} ${h}" role="${klik ? 'group' : 'img'}" aria-label="Wegenkaart met afstanden in mijl">${l}${k}</svg></div>`;
}
const groep = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');
const som = (b, d) => Array.from({ length: d + 1 }, (_, i) => b ** i).reduce((x, y) => x + y);
/* Grote getallen leesbaar: 12 345 of 1,2 · 10¹³ */
const groot = v => { if (v < 1e7) return groep(Math.round(v)); const e = Math.floor(Math.log10(v)), m = v / 10 ** e; return `${m < 1.05 ? '' : `${komma(m, 1)} · `}10<sup>${e}</sup>`; };

/* bord = tekst van 9 cijfers, rij per rij; 0 is het lege vakje */
const PUZZELS = { kort: ['283164705', '123804765'], lang: ['724506831', '012345678'] };
const naastElkaar = (i, j) => Math.abs((i / 3 | 0) - (j / 3 | 0)) + Math.abs(i % 3 - j % 3) === 1;
const schuif = (b, i) => { const l = b.indexOf('0'), t = [...b]; if (!naastElkaar(i, l)) return null; t[l] = t[i]; t[i] = '0'; return t.join(''); };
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
/* Rekentijd in seconden als leesbare tekst */
const duur = s => s < 1 ? 'minder dan 1 seconde' : s < 100 ? `${komma(s, 0)} seconden` : s < 6000 ? `${komma(s / 60, 0)} minuten` : s < 172800 ? `${komma(s / 3600, 0)} uur` : s < 3.15e7 ? `${komma(s / 86400, 0)} dagen` : s < 3.15e9 ? `${komma(s / 3.156e7, 1)} jaar` : `${groot(s / 3.156e7)} jaar`;

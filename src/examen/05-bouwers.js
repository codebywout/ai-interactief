/* Vragen die uit gegevens opgebouwd worden. De antwoorden en de uitleg worden berekend, niet overgetypt. */

/* ---- Zoeken: g = { punten, randen }, h1 en h2 = heuristics ---- */
function korter(g, doel = 'G') { const d = Object.fromEntries(Object.keys(g.punten).map(x => [x, x === doel ? 0 : Infinity])); for (let n = 0; n < 20; n++) for (const [a, b, c] of randen(g)) { d[a] = Math.min(d[a], d[b] + c); d[b] = Math.min(d[b], d[a] + c); } return d; }
/* Paden uitbreiden tot het doel aan de beurt is; prioriteit(pad) bepaalt de volgorde, bij gelijke stand alfabetisch */
function zoekPad(g, prioriteit) {
  let f = ['S']; const volgorde = [];
  while (f.length) {
    f.sort((a, b) => prioriteit(a) - prioriteit(b) || (a < b ? -1 : 1)); const p = f.shift(); volgorde.push(p);
    if (p.at(-1) === 'G') return { p, volgorde };
    f.push(...buren(g, p.at(-1)).filter(([x]) => !p.includes(x)).map(([x]) => p + x));
  }
}
const padPijl = p => [...p].join(' → ');
const beweeg = (g, h) => randen(g).flatMap(([a, b, c]) => [[a, b, c], [b, a, c]]).find(([a, b, c]) => h[a] > h[b] + c);
function zoekvraag(id, g, h1, h2, extra = []) {
  const K = Object.keys(g.punten), d = korter(g), A = h => zoekPad(g, p => kost(g, p) + h[p.at(-1)]), bfs = zoekPad(g, p => p.length).p, ucs = zoekPad(g, p => kost(g, p)).p, a1 = A(h1), a2 = A(h2);
  const hoog = h => K.find(x => h[x] > d[x]), adm = (h, n) => wa(`h<sub>${n}</sub> is admissible.`, !hoog(h), hoog(h) ? `In ${hoog(h)} is h<sub>${n}</sub> gelijk aan ${h[hoog(h)]}, maar de echte afstand tot G is ${d[hoog(h)]}.` : `In elke knoop is h<sub>${n}</sub> hoogstens de echte afstand tot G (${K.map(x => `${x}: ${d[x]}`).join(', ')}).`);
  const con = (h, n) => { const r = beweeg(g, h); return wa(`h<sub>${n}</sub> is consistent.`, !r, r ? `Van ${r[0]} naar ${r[1]} kost ${r[2]}, maar ${h[r[0]]} &gt; ${r[2]} + ${h[r[1]]}.` : 'Op elke verbinding geldt h(x) ≤ kost + h(y), in beide richtingen.'); };
  return { id, titel: 'Zoeken in een graaf', html: `<p>S is de start en G is het doel. Bij elke verbinding staat de kost, en je kan ze in beide richtingen volgen. Een pad bezoekt geen knoop twee keer. Bij gelijke stand gaat het pad dat alfabetisch eerst komt voor. Je test een pad pas als het aan de beurt is (late stopping).</p>${graafSvg(g)}${tabel(['', ...K], [['h<sub>1</sub>', ...K.map(x => h1[x])], ['h<sub>2</sub>', ...K.map(x => h2[x])]], { cls: 'smal vast20' })}`,
    delen: [
      vul('Welk pad vindt breadth-first search?', [['Pad', bfs, padPijl(bfs)]], 1, 'Breadth-first search neemt het pad met de minste stappen en kijkt niet naar de kosten.'),
      vul('Welk pad vindt uniform-cost search, en wat kost het?', [['Pad', ucs, padPijl(ucs)], ['Kost', kost(g, ucs)]], 2, 'Uniform-cost search vindt altijd een goedkoopste pad, als geen enkele kost negatief is.'),
      vul('Welk pad vindt A* met h<sub>1</sub>, en wat kost het?', [['Pad', a1.p, padPijl(a1.p)], ['Kost', kost(g, a1.p)]], 2, () => `A* werkt deze paden na elkaar uit, met f = g + h<sub>1</sub>: ${a1.volgorde.map(p => `${p} (${kost(g, p) + h1[p.at(-1)]})`).join(', ')}.`),
      adm(h1, 1), con(h1, 1), adm(h2, 2), con(h2, 2),
      wa('A* met h<sub>2</sub> vindt in deze graaf een optimaal pad.', kost(g, a2.p) === d.S, `A* met h<sub>2</sub> vindt ${padPijl(a2.p)} met kost ${kost(g, a2.p)}. Het goedkoopste pad kost ${d.S}.`), ...extra] };
}
/* ---- Rooster met letters: welke vakjes werkt een strategie uit vóór het doel? ---- */
function roosterZoek(R, soort) {
  const plek = {}; R.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '#') plek[c] = [x, y]; }));
  const bu = c => Object.keys(plek).filter(k => Math.abs(plek[k][0] - plek[c][0]) + Math.abs(plek[k][1] - plek[c][1]) === 1).sort(), h = c => Math.abs(plek[c][0] - plek.Z[0]) + Math.abs(plek[c][1] - plek.Z[1]);
  const uit = [], ga = c => { uit.push(c); if (c === 'Z') return true; return bu(c).some(k => !uit.includes(k) && ga(k)); };
  if (soort === 'dfs') ga('A');
  else { const f = ['A'], gezien = new Set(f); while (f.length) { if (soort === 'greedy') f.sort((a, b) => h(a) - h(b) || (a < b ? -1 : 1)); const c = f.shift(); uit.push(c); if (c === 'Z') break; bu(c).forEach(k => { if (!gezien.has(k)) { gezien.add(k); f.push(k); } }); } }
  return { uit, h };
}
function roostervraag(id, R) {
  const B = R[0].length, teken = (a, k, juist) => `<div class="schuif"><table class="veld20">${R.map(r => `<tr>${[...r].map(c => c === '#' ? '<td class="muur" aria-label="muur"></td>' : `<td><button type="button" data-w="${c}" aria-pressed="${a.includes(c)}" class="${k ? juist.includes(c) ? a.includes(c) ? 'juist' : 'mist' : a.includes(c) ? 'fout' : '' : a.includes(c) ? 'gekozen' : ''}"${k ? ' disabled' : ''}>${c}</button></td>`).join('')}</tr>`).join('')}</table></div>`;
  const deelVan = (soort, v) => { const { uit, h } = roosterZoek(R, soort); return { t: 'figuur', v, p: 2, juist: uit, toon: uit.join(', '), teken: (a, k) => teken(a, k, uit), uitleg: soort === 'greedy' ? `Dat is ook de volgorde. De afstanden tot Z zijn ${uit.map(c => `${c}: ${h(c)}`).join(', ')}.` : 'Dat is ook de volgorde.' }; };
  return { id, titel: 'Bezochte vakjes in een rooster', html: `<p>Je start in A en het doel is Z. Je kan naar links, rechts, boven en onder, maar niet door een donker vakje. Elk vakje komt hoogstens één keer aan de beurt. Bij gelijke stand gaat de letter die alfabetisch eerst komt voor. Het zoeken stopt als Z aan de beurt is.</p><p>Duid bij elke strategie alle vakjes aan die aan de beurt komen, ook A en Z.</p>`, delen: [deelVan('bfs', 'Breadth-first search'), deelVan('dfs', 'Depth-first search'), deelVan('greedy', 'Greedy best-first search, met de Manhattan distance tot Z als heuristic')] };
}
/* ---- Minimax en alpha-beta ---- */
function boomvraag(id, T, p = [2, 3]) {
  const { N, pl } = Spel.vlak(T), { st, weg } = Spel.alfabeta(N), B = Spel.bladeren(N), juist = B.filter(b => weg.has(b)), vorm = b => N.get(b).kids ? Spel.isMax(b) ? 'max' : 'min' : '', w = Spel.waarde(T);
  const teken = (a, k) => boomSvg(pl, new Map([...N].map(([b, n]) => [b, { cls: n.kids ? '' : `${a.includes(b) ? 'weg' : ''} ${k && a.includes(b) !== juist.includes(b) ? 'afgekeurd' : ''}`, attr: n.kids || k ? '' : `data-w="${b}" role="button" tabindex="0" aria-pressed="${a.includes(b)}" aria-label="Blad ${n.blad}"`, tekst: [n.kids ? '' : n.blad] }])), { min: 560, vorm, aria: 'Game tree' });
  return { id, titel: 'Minimax en alpha-beta pruning', html: '<p>Een driehoek naar boven is een MAX-knoop, een driehoek naar beneden een MIN-knoop. Je bekijkt de takken van links naar rechts.</p>', delen: [
    { t: 'figuur', v: 'Klik op alle bladeren die alpha-beta pruning niet bekijkt.', p: p[1], juist, toon: `bladeren ${juist.map(b => `${B.indexOf(b) + 1}`).join(', ')}, van links geteld`, teken, uitleg: () => `${st.filter(s => s.snoei).map(s => `<br>${s.tekst.replace('<b>Snoei.</b> ', '')}`).join('')}` },
    vul('Wat is de minimax value van de wortel?', [['Waarde', w, `${w}`]], p[0], () => `De kinderen van de wortel zijn ${lijst(T.map(k => `${Spel.waarde(k, false)}`))}. MAX kiest het grootste.`)] };
}
/* ---- Expectiminimax: MAX kiest een kansknoop, daarna speelt MIN. T = { a: [[kans, [bladeren]], …] } ---- */
function kansvraag(id, T, extra) {
  const ouders = new Map([['r', null]]), kn = new Map([['r', { cls: '', tekst: [''] }]]), kans = {}, zet = (k, o, t, p) => { ouders.set(k, o); kn.set(k, { cls: '', tekst: [t] }); if (p) kans[k] = p; };
  Object.entries(T).forEach(([a, l]) => { zet(a, 'r', '', a); l.forEach(([p, b], i) => { zet(a + i, a, '', komma(p)); b.forEach((w, j) => zet(a + i + j, a + i, w)); }); });
  const ev = Object.entries(T).map(([a, l]) => [a, l.reduce((s, [p, b]) => s + p * Math.min(...b), 0), l.map(([p, b]) => `${komma(p)} · ${Math.min(...b)}`).join(' + ')]), best = ev.toSorted((x, y) => y[1] - x[1])[0];
  return { id, titel: 'Expectiminimax', html: `<p>MAX kiest een actie. Daarna beslist het toeval, met de kans die bij elke tak staat. Ten slotte kiest MIN een blad.</p>${boomSvg(plan(ouders, 32, 8, 62), kn, { min: 420, aria: 'Game tree met kansknopen', vorm: k => k === 'r' ? 'max' : k.length === 1 ? 'kans' : k.length === 2 ? 'min' : '', tak: k => kans[k] || '' })}`, delen: [
    vul('Wat is de waarde van elke kansknoop?', ev.map(([a, v]) => [a, v, komma(v)]), 3, ev.map(([a, v, t]) => `${a}: ${t} = ${komma(v)}`).join('. ') + '.'),
    { t: 'kies', v: 'Welke actie kiest MAX?', opties: ev.map(e => e[0]), juist: ev.indexOf(best), p: 1, uitleg: `${best[0]} heeft de hoogste verwachte waarde, ${komma(best[1])}.` }, ...extra] };
}
/* ---- Arc consistency: C = [['A', '>', 'B'], …] ---- */
const REL = { '>': (a, b) => a > b, '<': (a, b) => a < b, '≠': (a, b) => a !== b, '=': (a, b) => a === b }, OMG = { '>': '<', '<': '>', '≠': '≠', '=': '=' };
function maakAC(D, C) {
  const dom = structuredClone(D), pijlen = C.flatMap(([a, r, b]) => [[a, r, b], [b, OMG[r], a]]), log = [], weg = []; let bezig = true;
  while (bezig) { bezig = false; for (const [a, r, b] of pijlen) { const uit = dom[a].filter(x => !dom[b].some(y => REL[r](x, y))); if (!uit.length) continue; bezig = true; dom[a] = dom[a].filter(x => !uit.includes(x)); weg.push(...uit.map(x => a + x)); log.push(`${a} → ${b}: schrap ${lijst(uit.map(String))} uit ${a}, want daarbij past geen enkele waarde van ${b}.`); } }
  return { dom, log, weg };
}
const oplossingen = (D, C) => Object.entries(D).reduce((l, [x, w]) => l.flatMap(m => w.map(v => ({ ...m, [x]: v }))), [{}]).filter(m => C.every(([a, r, b]) => REL[r](m[a], m[b])));
function acvraag(id, D, C, extra = [], p = 4) {
  const { dom, log, weg } = maakAC(D, C), n = oplossingen(D, C).length;
  return { id, titel: 'Arc consistency', html: `<p>Elke variabele begint met het domain {${Object.values(D)[0].join(', ')}}. De constraints zijn ${lijst(C.map(([a, r, b]) => `<b>${a} ${r.replace('>', '&gt;').replace('<', '&lt;')} ${b}</b>`))}.</p>`, delen: [
    { t: 'streep', v: 'Maak alle arcs consistent. Klik op de waarden die wegvallen.', rijen: D, weg, p, uitleg: () => `Een mogelijke volgorde:<br>${log.join('<br>')}<br>Een andere volgorde geeft hetzelfde resultaat.` },
    vul('Hoeveel oplossingen heeft deze CSP?', [['Aantal', n, `${n}`]], 2, () => `${n === 1 ? 'De enige oplossing is' : 'De oplossingen zijn'} ${oplossingen(dom, C).map(m => `(${Object.values(m).join(', ')})`).join(', ')}, in de volgorde (${Object.keys(D).join(', ')}).`), ...extra] };
}
/* ---- Bayesian networks ---- */
function parameters(net, n = {}) { const k = x => n[x] || 2, l = Object.keys(net.punten).sort().map(x => [x, (k(x) - 1) * ouders(net, x).reduce((p, o) => p * k(o), 1)]); return { l, som: l.reduce((s, x) => s + x[1], 0) }; }
function dsep(net, x, y, w) {
  const P = paden(net, x, y).map(p => [p, blokkade(net, p, w)]), op = P.find(p => !p[1]);
  return wa(`${x} ⊥⊥ ${y}${w.length ? ` | ${w.join(', ')}` : ''}`, !op, op ? `Het pad ${padTekst(net, op[0])} is open.` : P.length ? P.map(([p, b]) => `${padTekst(net, p)} is geblokkeerd in ${b.m}${b.bots ? ', een collider waarvan je niets weet' : ''}.`).join(' ') : 'Er is geen pad tussen de twee.');
}
/* ---- Naive Bayes: rijen = [[waarde per attribute…, klasse]] ---- */
function nbvraag(id, verhaal, attr, rijen, nieuw, klas, p = [1, 3, 2], extra = []) {
  const [ja, nee] = klas, R = k => rijen.filter(r => r.at(-1) === k), tel = (k, i) => R(k).filter(r => r[i] === nieuw[i]).length, n = rijen.length;
  const prod = k => nieuw.reduce((v, _, i) => v * tel(k, i) / R(k).length, R(k).length / n), a = prod(ja), b = prod(nee), som = k => `P(${k}) · ${nieuw.map(v => `P(${v} | ${k})`).join(' · ')} = ${br(R(k).length, n)} · ${nieuw.map((_, i) => br(tel(k, i), R(k).length)).join(' · ')} = ${alsBreuk(prod(k), 500)}`;
  return { id, titel: 'Naive Bayes', html: `<p>${verhaal}</p>${tabel([...attr], rijen, { cls: 'smal' })}<p>Er komt een nieuw voorbeeld: <b>${nieuw.join(', ')}</b>. Schat alle kansen door te tellen (maximum likelihood), zonder smoothing.</p>`, delen: [
    vul('Wat zijn de kansen op elke klasse, zonder iets over het voorbeeld te weten?', klas.map(k => [`P(${k}) =`, R(k).length / n]), p[0], 'Tel hoe vaak elke klasse voorkomt.'),
    vul('Welke voorwaardelijke kansen heb je nodig?', klas.flatMap(k => nieuw.map((v, i) => [`P(${v} | ${k}) =`, tel(k, i) / R(k).length])), p[1], 'Kijk telkens enkel naar de rijen van die klasse.'),
    vul(`Wat is P(${ja} | ${nieuw.join(', ')}) volgens naive Bayes?`, [['Kans', a / (a + b), alsBreuk(a / (a + b), 500)]], p[2], `${som(ja)}. ${som(nee)}. Deel het eerste getal door de som van de twee.`), ...extra] };
}
/* ---- MDP: M = { toestand: { actie: [[kans, s′, reward], …] } } ---- */
const qWaarde = (M, U, g, s, a) => M[s][a].reduce((t, [p, z, r]) => t + p * (r + g * U[z]), 0);
const viStap = (M, U, g) => Object.fromEntries(Object.keys(M).map(s => [s, Math.max(...Object.keys(M[s]).map(a => qWaarde(M, U, g, s, a)))]));
const qSom = (M, U, g, s, a) => `${M[s][a].map(([p, z, r]) => `${p === 1 ? '' : `${komma(p)} · `}(${komma(r)} + ${komma(g)} · ${komma(U[z])})`).join(' + ')} = ${komma(qWaarde(M, U, g, s, a), 4)}`;
function mdpvraag(id, verhaal, M, g, extra = [], rondes = 2) {
  const S = Object.keys(M), U = [Object.fromEntries(S.map(s => [s, 0]))]; for (let i = 0; i < 300; i++) U.push(viStap(M, U[i], g));
  const best = s => Object.keys(M[s]).toSorted((a, b) => qWaarde(M, U[300], g, s, b) - qWaarde(M, U[300], g, s, a))[0];
  const ronde = i => vul(`Wat zijn U<sub>${i}</sub>(s) na ${i === 1 ? 'één ronde' : i === 2 ? 'twee rondes' : `${i} rondes`} value iteration?`, S.map(s => [`U<sub>${i}</sub>(${s}) =`, U[i][s], komma(U[i][s], 4)]), 2, () => S.map(s => Object.keys(M[s]).map(a => `Q(${s}, ${a}) = ${qSom(M, U[i - 1], g, s, a)}`).join('<br>')).join('<br>') + '<br>Neem in elke toestand het maximum.');
  return { id, titel: 'Value iteration', html: `<p>${verhaal}</p>${tabel(['Toestand', 'Actie', 'Volgende toestand', 'Kans', 'Reward'], S.flatMap(s => Object.entries(M[s]).flatMap(([a, l]) => l.map(([p, z, r]) => [s, a, z, komma(p), komma(r)]))), { cls: 'smal' })}<p>De discount factor γ is ${komma(g)}. Value iteration begint met U<sub>0</sub>(s) = 0 in elke toestand.</p>`, delen: [...Array.from({ length: rondes }, (_, i) => ronde(i + 1)),
    vul('Wat is de optimal policy?', S.map(s => [`π*(${s}) =`, best(s)]), 2, () => `De utilities gaan naar ${S.map(s => `U(${s}) ≈ ${komma(U[300][s], 2)}`).join(' en ')}. Daarmee is ${S.map(s => Object.keys(M[s]).map(a => `Q(${s}, ${a}) ≈ ${komma(qWaarde(M, U[300], g, s, a), 2)}`).join(', ')).join(', ')}.`), ...extra] };
}
/* ---- Bigram model ---- */
function bigram(zinnen) {
  const T = zinnen.map(z => ['<bos>', ...z.split(' '), '<eos>']), paar = (a, b) => T.reduce((s, t) => s + t.filter((x, i) => x === b && t[i - 1] === a).length, 0), na = a => T.reduce((s, t) => s + t.slice(0, -1).filter(x => x === a).length, 0), uni = a => T.flat().filter(x => x === a).length, V = [...new Set(T.flat())];
  const zin = ['<bos>']; while (zin.at(-1) !== '<eos>' && zin.length < 12) { const l = V.map(b => [b, paar(zin.at(-1), b)]).sort((a, b) => b[1] - a[1]); if (l[0][1] === l[1][1]) throw new Error(`Gelijke stand na ${zin.at(-1)}`); zin.push(l[0][0]); }
  return { paar, na, uni, N: T.flat().length, zin, fac: zin.slice(1).map((b, i) => [paar(zin[i], b), na(zin[i])]) };
}
const tok = t => t.replace(/</g, '&lt;').replace(/>/g, '&gt;');
function lmvraag(id, zinnen, [x, y], extra = []) {
  const m = bigram(zinnen), N = m.fac.length, P = m.fac.reduce((s, [a, b]) => s * a / b, 1), pp = P ** (-1 / N), bi = m.paar(x, y) / m.na(x), un = m.uni(y) / m.N;
  return { id, titel: 'Bigram model', html: `<p>Je leert een bigram model uit deze zinnen:</p><ul>${zinnen.map(z => `<li>${tok(`<bos> ${z} <eos>`)}</li>`).join('')}</ul>`, delen: [
    vul('Welke zin krijg je met greedy next-token prediction? Schrijf enkel de woorden.', [['Zin', m.zin.slice(1, -1).join(' ')]], 2, `Kies telkens het token dat het vaakst volgt: ${m.fac.map(([a, b], i) => `P(${tok(m.zin[i + 1])} | ${tok(m.zin[i])}) = ${a}/${b}`).join(', ')}.`),
    vul(`Wat is de perplexity van die zin? Neem N = ${N}: alle tokens behalve ${tok('<bos>')}. Je mag ook een uitdrukking invullen, zoals (5/2)^(1/3).`, [['Perplexity', pp, `(${alsBreuk(1 / P, 500)})^(1/${N}) ≈ ${komma(pp, 2)}`]], 2, `De kans van de zin is ${m.fac.map(([a, b]) => br(a, b)).join(' · ')} = ${alsBreuk(P, 500)}. De perplexity is P<sup>−1/${N}</sup>.`),
    vul(`Neem linear interpolation met λ<sub>2</sub> = ½ (bigram) en λ<sub>1</sub> = ½ (unigram). Wat is P′(${y} | ${x})? Tel ${tok('<bos>')} en ${tok('<eos>')} mee als gewone tokens.`, [['Kans', (bi + un) / 2, alsBreuk((bi + un) / 2, 2000)]], 2, `Bigram: ${m.paar(x, y)}/${m.na(x)}. Unigram: ${m.uni(y)}/${m.N}, want er zijn ${m.N} tokens. Neem het gemiddelde.`), ...extra] };
}
/* ---- Resolution: een bewijstabel uit clauses en stappen ---- */
function bewijsOpl(basis, stappen) {
  const { cl, uit } = bewijs(basis, stappen);
  if (cl.at(-1).k.length + cl.at(-1).l.length) throw new Error('Het bewijs eindigt niet met de empty clause.');
  return '<p>Delen twee clauses een variabele, dan krijgt ze in één van beide eerst een nieuwe naam, zoals x′ of x₁.</p>' + tabel(['', 'Clause', 'Waar komt ze vandaan?'], cl.map((c, i) => { const u = uit[i - basis.length]; return [i + 1, L20(schrijfClause(c)), u ? `${u.b ? `resolution van ${u.i} en ${u.j}` : `factoring van ${u.i}`}${u.m.length ? `, ${L20(schrijfMgu(u.m))}` : ''}` : 'gegeven']; }));
}

/* Les 5 · Propositielogica: rekenwerk. Een literal is 'A' of '¬A', een clause is een lijst literals. */
const neg = l => l[0] === '¬' ? l.slice(1) : `¬${l}`;
const letter = l => l[0] === '¬' ? l.slice(1) : l;
const toonC = c => c.length ? c.join(' ∨ ') : '□';
const leesS = t => t.split(', ').map(c => c.split(' '));
const lettersS = S => [...new Set(S.flat().map(letter))].sort();
const inBlokken = (S, k = () => '') => S.length ? `<div class="clauses">${S.map((c, i) => `<span class="${c.length ? k(c, i) : 'mis'}">${toonC(c)}</span>`).join('')}</div>` : '<p class="zacht" style="margin:0">Geen clauses meer over: alles is waar.</p>';
/* Vul x in: ware clauses vallen weg, onware literals ook */
const vulIn = (S, x, w) => S.filter(c => !c.includes(w ? x : `¬${x}`)).map(c => c.filter(l => l !== (w ? `¬${x}` : x)));

/* ---- Formules: herschrijven naar CNF. Een formule is { x } of { op, a, b } ---- */
const F1 = (op, a, b) => ({ op, a, b }), niet = a => ({ op: '¬', a });
const plat = (f, op) => f.op === op ? [...plat(f.a, op), ...plat(f.b, op)] : [f];
const los = f => !!f.x || f.op === '¬';
const toonF = f => f.x || (f.op === '¬' ? `¬${los(f.a) ? toonF(f.a) : `(${toonF(f.a)})`}` : f.op === '∧' || f.op === '∨' ? plat(f, f.op).map(g => los(g) ? toonF(g) : `(${toonF(g)})`).join(` ${f.op} `) : [f.a, f.b].map(g => los(g) ? toonF(g) : `(${toonF(g)})`).join(` ${f.op} `));
const overal = (f, r) => f.x ? f : r(f.b ? F1(f.op, overal(f.a, r), overal(f.b, r)) : niet(overal(f.a, r)));
const zonderDubbel = f => overal(f, g => g.op === '⇔' ? F1('∧', F1('⇒', g.a, g.b), F1('⇒', g.b, g.a)) : g);
const zonderPijl = f => overal(f, g => g.op === '⇒' ? F1('∨', niet(g.a), g.b) : g);
const nietBinnen = (f, n = false) => f.x ? (n ? niet(f) : f) : f.op === '¬' ? nietBinnen(f.a, !n) : F1(n ? (f.op === '∧' ? '∨' : '∧') : f.op, nietBinnen(f.a, n), nietBinnen(f.b, n));
const verdeel = f => {
  if (los(f)) return f; const a = verdeel(f.a), b = verdeel(f.b); if (f.op === '∧') return F1('∧', a, b);
  if (a.op === '∧') return F1('∧', verdeel(F1('∨', a.a, b)), verdeel(F1('∨', a.b, b)));
  if (b.op === '∧') return F1('∧', verdeel(F1('∨', a, b.a)), verdeel(F1('∨', a, b.b)));
  return F1('∨', a, b);
};
const alsClauses = f => plat(f, '∧').map(c => plat(c, '∨').map(toonF));
const altijdWaar = c => c.some(l => c.includes(neg(l)));
const zelfdeC = (a, b) => a.length === b.length && a.every(l => b.includes(l));
const opkuis = S => S.map(c => [...new Set(c)]).filter(c => !altijdWaar(c)).filter((c, i, r) => r.findIndex(d => zelfdeC(c, d)) === i);
/* Alle stappen naar CNF: [{ naam, uitleg, tekst }], plus de clauses */
function naarCnf(tekst) {
  let f = lees(tekst); const st = [{ naam: 'De formule', tekst: toonF(f), uitleg: 'Dit is de formule waarmee we beginnen.' }];
  const zet = (naam, uitleg, g) => { const t = toonF(g); st.push({ naam, uitleg, tekst: t, zelfde: t === st.at(-1).tekst }); f = g; };
  zet('1. Weg met ⇔', 'Schrijf <code>a ⇔ b</code> als <code>(a ⇒ b) ∧ (b ⇒ a)</code>.', zonderDubbel(f));
  zet('2. Weg met ⇒', 'Schrijf <code>a ⇒ b</code> als <code>¬a ∨ b</code>.', zonderPijl(f));
  zet('3. Duw ¬ naar binnen', 'Gebruik De Morgan en schrap double negations, tot elke ¬ vlak voor een atom staat.', nietBinnen(f));
  zet('4. Verdeel ∨ over ∧', 'Schrijf <code>a ∨ (b ∧ c)</code> als <code>(a ∨ b) ∧ (a ∨ c)</code>.', verdeel(f));
  const S0 = alsClauses(f), S = opkuis(S0), t = S.length ? S.map(c => S.length > 1 && c.length > 1 ? `(${toonC(c)})` : toonC(c)).join(' ∧ ') : 'waar';
  st.push({ naam: '5. Vereenvoudig', uitleg: 'Schrap dubbele literals, dubbele clauses en clauses waarin een atom én zijn negation staan, want zo’n clause is altijd waar.', tekst: t, zelfde: t === st.at(-1).tekst });
  return { st, S };
}
/* Tekstveld voor een formule, met knoppen voor de tekens. toon(f, tekst) mag een fout gooien. */
function formuleVeld(root, id, begin, toon, max = 5, vb = []) {
  const el = add(root, `<div class="spel" style="margin-top:12px">${vb.length ? '<div class="rij" data-vb></div>' : ''}<label for="${id}">Formule</label><input type="text" id="${id}" class="mono" value="${begin}" autocomplete="off" spellcheck="false" maxlength="90"><div class="rij">${[...'¬∧∨⇒⇔()'].map(c => `<button type="button" data-c="${c}" aria-label="Voeg ${c} in">${c}</button>`).join('')}</div><div class="bericht laat onzicht" style="min-height:42px" role="status"></div><div data-uit></div></div>`), veld = $('input', el);
  const teken = () => { const b = $('.bericht', el), uit = $('[data-uit]', el); try { const f = lees(veld.value); if (letters(f).length > max) throw Error(`Gebruik hoogstens ${max} verschillende atoms.`); const h = toon(f, veld.value); b.classList.add('onzicht'); uit.innerHTML = h; } catch (e) { b.classList.remove('onzicht'); b.innerHTML = `<div>${e.message}</div>`; uit.innerHTML = ''; } el.querySelectorAll('[data-vb] button').forEach((k, i) => { k.className = vb[i][1] === veld.value ? 'gekozen' : ''; }); };
  if (vb.length) $('[data-vb]', el).innerHTML = vb.map(([n], i) => `<button type="button" data-n="${i}">${n}</button>`).join('');
  veld.addEventListener('input', teken);
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.c) { veld.setRangeText(b.dataset.c, veld.selectionStart, veld.selectionEnd, 'end'); veld.focus(); } else if (b.dataset.n) veld.value = vb[b.dataset.n][1]; else return; teken(); });
  teken();
  if (vb.length) { let was; Vast.plan({ anker: veld, n: vb.length, doe: k => { was ??= veld.value; veld.value = vb[k][1]; teken(); }, herstel: () => { veld.value = was; was = null; teken(); } }); }
  return { teken, el };
}

/* ---- Resolutie ---- */
const botsend = (a, b) => a.filter(l => b.includes(neg(l)));
const resolvent = (a, b, l) => [...new Set([...a.filter(x => x !== l), ...b.filter(x => x !== neg(l))])];
/* Zoekt een weerlegging: kleinste clauses eerst. Geeft de afgeleide clauses in volgorde: [{ c, van: [i, j] }] of null */
function weerleg(S) {
  const alle = S.map(c => ({ c })), klaar = [], wacht = alle.map((_, i) => i);
  while (wacht.length) {
    wacht.sort((i, j) => alle[i].c.length - alle[j].c.length || i - j); const i = wacht.shift();
    for (const j of klaar) for (const l of botsend(alle[j].c, alle[i].c)) {
      const c = resolvent(alle[j].c, alle[i].c, l); if (altijdWaar(c) || alle.some(q => zelfdeC(q.c, c))) continue;
      alle.push({ c, van: [j, i], op: letter(l) });
      if (!c.length) { const nodig = new Set(); (function ga(k) { if (nodig.has(k)) return; nodig.add(k); alle[k].van?.forEach(ga); })(alle.length - 1); const nr = new Map(S.map((_, k) => [k, k])), uit = []; [...nodig].filter(k => alle[k].van).sort((a, b) => a - b).forEach(k => { nr.set(k, S.length + uit.length); uit.push({ c: alle[k].c, van: alle[k].van.map(v => nr.get(v)), op: alle[k].op }); }); return uit; }
      wacht.push(alle.length - 1);
    }
    klaar.push(i);
  }
  return null;
}

/* ---- DPLL. o: { unit, puur, tel }. Geeft stappen, ouders en het aantal modellen per knoop ---- */
function dpll(S0, { unit = true, puur = false, tel = false, V = lettersS(S0) } = {}) {
  const st = [], boom = new Map(), modellen = {}; let knopen = 0;
  const ga = (id, o, S, m, vrij, stap) => {
    boom.set(id, o); knopen++; const s = { id, S, m, stap }; st.push(s);
    if (S.some(c => !c.length)) { s.uit = 'conflict'; modellen[id] = 0; return false; }
    if (!S.length) { s.uit = 'model'; s.vrij = vrij; modellen[id] = 2 ** vrij.length; return !tel; }
    const verder = (x, w, hoe, lit) => ga(`${id}/${x}${w}`, id, vulIn(S, x, w), { ...m, [x]: w }, vrij.filter(y => y !== x), { x, w, hoe, lit, voor: S });
    const een = unit && S.find(c => c.length === 1); let klaar;
    const zuiver = puur && !een && S.flat().find(l => !S.flat().includes(neg(l)));
    if (een) { const l = een[0], x = letter(l), w = +(l === x); klaar = verder(x, w, 'unit', l); modellen[id] = modellen[`${id}/${x}${w}`]; }
    else if (zuiver) { const x = letter(zuiver); klaar = verder(x, +(zuiver === x), 'zuiver', zuiver); }
    else { const x = tel ? vrij[0] : lettersS(S)[0]; klaar = verder(x, 1, 'splits') || verder(x, 0, 'splits'); if (tel) { modellen[id] = modellen[`${id}/${x}1`] + modellen[`${id}/${x}0`]; st.push({ id, S, m, op: true }); } }
    return klaar;
  };
  const sat = ga('r', null, S0, {}, V); return { st, boom, modellen, knopen, sat: tel ? modellen.r > 0 : sat };
}
/* Snelle versie op getallen (literal +i of -i); telt de aanroepen */
function dpllSnel(S) {
  let n = 0; const m = [];
  const ga = S => {
    n++;
    for (;;) { if (S.some(c => !c.length)) return false; const e = S.find(c => c.length === 1); if (!e) break; S = zet(S, e[0]); }
    if (!S.length) return true;
    const t = new Map(); let b, bn = 0; for (const c of S) for (const l of c) { const k = (t.get(Math.abs(l)) || 0) + 1; t.set(Math.abs(l), k); if (k > bn) { bn = k; b = Math.abs(l); } }
    for (const l of [b, -b]) { const l0 = m.length; if (ga(zet(S, l))) return true; m.length = l0; }
    return false;
  };
  const zet = (S, l) => { m.push(l); const uit = []; for (const c of S) if (!c.includes(l)) uit.push(c.includes(-l) ? c.filter(x => x !== -l) : c); return uit; };
  const sat = ga(S); return { sat, n, m: sat ? m : null };
}
/* Toevalsgetallen met een vast begin, zodat een demo herhaalbaar is */
const dobbel = z => () => { z = (z + 0x6D2B79F5) | 0; let t = Math.imul(z ^ (z >>> 15), 1 | z); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/* Wat een keuze doet met de clauses: ware clauses weg, onware literals weg */
function gevolg({ x, w, voor }) {
  const ja = w ? x : `¬${x}`, nee = neg(ja), waar = voor.filter(c => c.includes(ja)), kort = voor.filter(c => !c.includes(ja) && c.includes(nee)), code = c => `<code>${toonC(c)}</code>`;
  return tabel(null, [[`Waar door <code>${ja}</code>, dus weg`, waar.map(code).join('<br>') || 'geen'], [`<code>${nee}</code> is onwaar en valt weg`, kort.map(c => `${code(c)} wordt ${code(c.filter(l => l !== nee))}`).join('<br>') || 'nergens']]) + '<div style="height:12px"></div>';
}
/* Stappen van DPLL tonen: boom links, clauses rechts */
function toonDpll(root, S0, o = {}) {
  const r = dpll(S0, o), P = plan(r.boom, 62, 14, 60), W = { unit: 'unit', zuiver: 'zuiver', splits: 'splits' };
  const klaarTot = new Map(); r.st.forEach((s, i) => { if (o.tel && (s.uit || s.op)) klaarTot.set(s.id, i); });
  if (o.tel) for (const id of [...r.boom.keys()].reverse()) if (!klaarTot.has(id)) klaarTot.set(id, Math.max(...[...klaarTot].filter(([k]) => k.startsWith(`${id}/`)).map(q => q[1])));
  return stapblad(root, r.st.map((s, i) => {
    const t0 = !s.stap ? (s.op ? '' : 'Begin met alle clauses. Nog geen enkel atom heeft een waarde.') : s.stap.hoe === 'unit' ? `<b>Unit propagation.</b> <code>${s.stap.lit}</code> is de enige literal in een clause. Die clause kan enkel waar worden met ${s.stap.x} = ${s.stap.w}.` : s.stap.hoe === 'zuiver' ? `<b>Pure symbol.</b> Enkel <code>${s.stap.lit}</code> komt voor, nooit <code>${neg(s.stap.lit)}</code>. Neem ${s.stap.x} = ${s.stap.w}.` : s.stap.w ? `<b>Splits</b> op ${s.stap.x}. Probeer ${s.stap.x} = 1.` : `<b>Keer terug</b> naar ${s.stap.x} en probeer ${s.stap.x} = 0.`;
    const t = s.op ? `<b>Tel op:</b> ${r.modellen[`${s.id}/${splitsOp(r, s.id)}1`]} + ${r.modellen[`${s.id}/${splitsOp(r, s.id)}0`]} = <b>${r.modellen[s.id]}</b>.` : `${t0}${s.uit === 'conflict' ? ` In de clause <code>${s.stap ? s.stap.w ? `¬${s.stap.x}` : s.stap.x : '□'}</code> blijft geen literal over. Dat is een empty clause, dus een <b>conflict</b>${o.tel ? ', dus 0 modellen' : ''}.` : s.uit === 'model' ? ` Alle clauses zijn waar${s.vrij.length ? `. ${lijst(s.vrij)} ${s.vrij.length > 1 ? 'mogen' : 'mag'} nog 0 of 1 zijn` : ''}: <b>${o.tel ? `${2 ** s.vrij.length} ${s.vrij.length ? 'modellen' : 'model'}` : 'gelukt'}</b>.` : ''}`;
    const slot = !o.tel && !r.sat && i === r.st.length - 1 ? ' Alle keuzes zijn geprobeerd, dus de formule is <b>unsatisfiable</b>.' : '';
    return { ...s, t: t + slot, soort: s.uit === 'conflict' ? 'laat' : s.uit || (o.tel && s.op && s.id === 'r') ? 'goed' : '', rest: `${s.stap ? gevolg(s.stap) : ''}<p class="kopje">Wat overblijft</p>${inBlokken(s.S)}` };
  }), {
    min: 90, tempo: 2400, fig: (i, s) => {
      const kn = new Map(); r.st.slice(0, i + 1).forEach(q => { if (q.op) return; const op = s.id === q.id || s.id.startsWith(`${q.id}/`), tel = o.tel && klaarTot.get(q.id) <= i; kn.set(q.id, { cls: q.id === s.id ? (q.uit === 'conflict' ? 'nu mis' : q.uit === 'model' ? 'doel' : 'nu') : q.uit === 'conflict' ? 'afgekeurd' : q.uit === 'model' ? 'doel' : op ? 'wacht' : 'klaar', lijn: op ? 'pad' : '', tekst: [q.stap ? `${q.stap.x} = ${q.stap.w}` : 'begin', o.tel ? (tel ? `${r.modellen[q.id]}` : '…') : q.stap ? W[q.stap.hoe] : `${q.S.length} clauses`] }); });
      return boomSvg(P, kn, { schaal: 1.25, min: Math.min(P.breed, 460), aria: 'Search tree van DPLL' });
    },
  });
}
const splitsOp = (r, id) => letterVan([...r.boom].find(([, o]) => o === id)[0]), letterVan = id => id.split('/').at(-1).slice(0, -1);

/* Termen, unificatie en clauses in eersteordelogica. Een term is { f, a: [termen] }. u tot z zijn variabelen. */
const isVar = t => !t.a.length && /^[u-z][0-9₀-₉′]*$/.test(t.f);
function leesTerm(tekst) {
  const s = tekst.replace(/\s+/g, ''); let i = 0;
  const term = () => {
    const m = /^[A-Za-z][A-Za-z0-9′-]*/.exec(s.slice(i)); if (!m) throw new Error(i < s.length ? `“${s[i]}” verwacht ik daar niet` : 'de term is niet af');
    i += m[0].length; const a = [];
    if (s[i] === '(') { do { i++; a.push(term()); } while (s[i] === ','); if (s[i] !== ')') throw new Error('er ontbreekt een haakje )'); i++; }
    return { f: m[0], a };
  };
  const t = term(); if (i < s.length) throw new Error(`“${s[i]}” verwacht ik daar niet`); return t;
}
const schrijfTerm = t => t.f + (t.a.length ? `(${t.a.map(schrijfTerm).join(',')})` : '');
const vervang = (t, v, w) => isVar(t) ? (t.f === v ? w : t) : { f: t.f, a: t.a.map(x => vervang(x, v, w)) };
const bevat = (t, v) => t.f === v && !t.a.length || t.a.some(x => bevat(x, v));
const gelijk = (s, t) => schrijfTerm(s) === schrijfTerm(t);

/* Het algoritme met vijf gevallen. Geeft alle stappen: { eq: [[s, t]], geval, wie, t, stop } */
function unificeer(s, t) {
  let eq = [[s, t]]; const st = [{ eq, t: 'Start met één vergelijking: de twee termen moeten gelijk worden.' }], w = schrijfTerm;
  for (let n = 0; n < 60; n++) {
    let stap;
    for (let i = 0; i < eq.length && !stap; i++) {
      const [a, b] = eq[i], rest = x => [...eq.slice(0, i), ...x, ...eq.slice(i + 1)], C = x => `<code>${x}</code>`;
      if (!isVar(a) && isVar(b)) stap = { geval: 1, eq: rest([[b, a]]), t: `${C(w(b))} is een variabele en staat rechts. Draai om.` };
      else if (isVar(a) && gelijk(a, b)) stap = { geval: 2, eq: rest([]), t: `${C(`${w(a)} = ${w(b)}`)} zegt niets. Schrap ze.` };
      else if (isVar(a) && bevat(b, a.f)) stap = { geval: 3, eq, stop: true, t: `${C(w(a))} zit in ${C(w(b))}. Geen enkele waarde maakt die gelijk: <b>er is geen mgu</b>.` };
      else if (isVar(a) && eq.some((q, j) => j !== i && (bevat(q[0], a.f) || bevat(q[1], a.f)))) stap = { geval: 4, eq: eq.map((q, j) => j === i ? q : q.map(x => vervang(x, a.f, b))), t: `Vervang ${C(w(a))} in alle andere vergelijkingen door ${C(w(b))}.` };
      else if (!isVar(a)) stap = a.f === b.f && a.a.length === b.a.length ? { geval: 5, eq: rest(a.a.map((x, j) => [x, b.a[j]])), t: a.a.length ? `Allebei beginnen ze met ${C(a.f)}. Vergelijk dus de delen één voor één.` : `${C(a.f)} is gelijk aan ${C(b.f)}. Schrap ze.` }
        : { geval: 5, eq, stop: true, t: `${C(w(a))} en ${C(w(b))} beginnen met een ander symbool (${C(a.f)} en ${C(b.f)}). Die worden nooit gelijk: <b>er is geen mgu</b>.` };
      if (stap) stap.wie = i;
    }
    if (!stap) { st.at(-1).klaar = true; break; }
    st.at(-1).straks = stap.wie; st.push(stap); eq = stap.eq; if (stap.stop) break;
  }
  return st;
}
const mguVan = (s, t) => { const u = unificeer(s, t).at(-1); return u.stop ? null : u.eq; };
const schrijfMgu = m => `{${m.map(([v, w]) => `${schrijfTerm(v)}/${schrijfTerm(w)}`).join(', ')}}`;

/* Clause "A | B <- C & D" */
const leesClause = s => { const [k, l = ''] = s.split('<-'), d = (x, t) => x.split(t).map(y => y.trim()).filter(y => y && y !== 'false' && y !== 'true').map(leesTerm); return { k: d(k, '|'), l: d(l, '&') }; };
const clauseMap = (c, f) => ({ k: c.k.map(f), l: c.l.map(f) });
const schrijfClause = (c, streep = () => false) => { const o = z => (x, i) => streep(z, i) ? `<u>${schrijfTerm(x)}</u>` : schrijfTerm(x); return `${c.k.map(o('k')).join(' ∨ ') || 'false'} ←${c.l.length ? ` ${c.l.map(o('l')).join(' ∧ ')}` : ' true'}`; };
const hernoem = (c, s) => { const h = t => isVar(t) ? { f: t.f + s, a: [] } : { f: t.f, a: t.a.map(h) }; return s ? clauseMap(c, h) : c; };
const pasToe = (c, m) => clauseMap(c, x => m.reduce((t, [v, w]) => vervang(t, v.f, w), x));
const zonderDubbels = c => { const u = l => l.filter((x, i) => l.findIndex(y => gelijk(x, y)) === i); return { k: u(c.k), l: u(c.l) }; };

/* Bewijs door weerlegging. stap { r: [i, j], p, h: [achtervoegsel i, achtervoegsel j], d } of { f: i, z: 'k' | 'l', p }; i en j zijn nummers in de lijst */
function bewijs(basis, stappen) {
  const cl = basis.map(leesClause), uit = [];
  for (const s of stappen) {
    if (s.r) {
      const [i, j] = s.r, a = hernoem(cl[i - 1], s.h?.[0] || ''), b = hernoem(cl[j - 1], s.h?.[1] || '');
      for (const [za, zb] of [['k', 'l'], ['l', 'k']]) for (let x = 0; x < a[za].length; x++) for (let y = 0; y < b[zb].length; y++) {
        if (uit.at(-1)?.s === s || a[za][x].f !== s.p || b[zb][y].f !== s.p) continue;
        const m = mguVan(b[zb][y], a[za][x]); if (!m) continue;
        const zonder = (l, q, ex = []) => [...l.slice(0, q), ...ex, ...l.slice(q + 1)];
        let n = za === 'k' ? { k: [...zonder(a.k, x), ...b.k], l: zonder(b.l, y, a.l) } : { k: [...a.k, ...zonder(b.k, y)], l: zonder(a.l, x, b.l) };
        n = pasToe(n, m); if (s.d) n = zonderDubbels(n);
        uit.push({ s, i, j, a, b, sa: (z, q) => z === za && q === x, sb: (z, q) => z === zb && q === y, m, n });
      }
    } else {
      const i = s.f, a = cl[i - 1], l = a[s.z];
      zoek: for (let x = 0; x < l.length; x++) for (let y = x + 1; y < l.length; y++) {
        const m = l[x].f === s.p && l[y].f === s.p && (mguVan(l[y], l[x])); if (!m) continue;
        uit.push({ s, i, a, sa: (z, q) => z === s.z && (q === x || q === y), m, n: zonderDubbels(pasToe(a, m)) }); break zoek;
      }
    }
    if (uit.at(-1)?.s !== s) throw new Error(`Bewijsstap mislukt: ${JSON.stringify(s)}`);
    cl.push(uit.at(-1).n);
  }
  return { cl, uit };
}
/* Tabbladinhoud: vertaaltabel en daarna het bewijs */
function bewijsTab({ inleiding, zinnen, basis, doel, stappen, slot }) {
  const { cl, uit } = bewijs(basis, stappen), n0 = basis.length;
  const kaart = (c, s, nr, k = '') => `<div class="clausekaart ${k}"><small>${nr}</small><code>${schrijfClause(c, s)}</code></div>`;
  return root => {
    vak(root, 'De vertaling', `${inleiding ? `<p>${inleiding}</p>` : ''}${tabel(['Zin', 'In logica', 'Normal form'], zinnen.map(([z, l, n]) => [z, `<code>${l}</code>`, n.map(i => `<code>${i}. ${schrijfClause(cl[i - 1])}</code>`).join('<br>')]), { cls: 'bewijstabel', rij: i => i === zinnen.length - 1 ? 'hier' : '' })}`);
    const st = [{ t: `<b>Doel:</b> uit deze ${n0} zinnen <code>false ← true</code> afleiden. Dan is het omgekeerde van de vraag onmogelijk, en dus de vraag bewezen.`, fig: `<h2>Start</h2><div class="afl">${doel}</div>` }];
    uit.forEach((u, k) => {
      const nr = n0 + k + 1, eind = k === uit.length - 1, sub = u.m.length ? `<code>${schrijfMgu(u.m)}</code>` : 'niets te vervangen';
      st.push({ soort: eind ? 'goed' : '', k, u, nr, t: u.b ? `<b>Resolution</b> van ${u.i} en ${u.j}. De onderstreepte delen worden gelijk (${sub}) en vallen weg.${u.s.d ? ' Wat er twee keer staat, schrijf je één keer.' : ''}${u.s.u ? ` In woorden: ${u.s.u}` : ''}${eind ? ` <b>${slot}</b>` : ''}` : `<b>Factoring</b> in ${u.i}: de onderstreepte delen worden gelijk (${sub}), dus één volstaat.${u.s.u ? ` In woorden: ${u.s.u}` : ''}`,
        fig: `<h2>${u.b ? 'Resolution' : 'Factoring'}</h2><div class="afl"><div class="ouders">${kaart(u.a, u.sa, `zin ${u.i}`)}${u.b ? kaart(u.b, u.sb, `zin ${u.j}`) : ''}</div><div class="pijlneer"><span>${u.m.length ? schrijfMgu(u.m) : '{ }'}</span></div>${kaart(u.n, () => false, `zin ${nr}`, eind ? 'klaar' : 'nieuw')}</div>` });
    });
    for (const [i, s] of st.entries()) s.rest = `<ol class="afleiding">${cl.slice(0, n0 + i).map((c, k) => `<li class="${i && k === n0 + i - 1 ? 'nu' : s.u && (k + 1 === s.u.i || k + 1 === s.u.j) ? 'bron' : ''}"><code>${schrijfClause(c)}</code></li>`).join('')}</ol>`;
    return stapblad(root, st, { tempo: 4200 });
  };
}

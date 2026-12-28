/* First-order logic: formules lezen, schrijven, uitrekenen en omzetten naar clausal form.
   Een formule is { q: '∀' | '∃', x, a }, { op, a, b } of { t: term } (een atom). Termen: zie termen.js. */
const Fol = (() => {
  const LAAG = [['⇔', (a, b) => a === b], ['⇒', (a, b) => !a || b], ['∨', (a, b) => a || b], ['∧', (a, b) => a && b]], REKEN = Object.fromEntries(LAAG), STERK = { '⇔': 0, '⇒': 1, '∨': 2, '∧': 3 };
  const varNaam = s => /^[u-z][0-9₀-₉′]*$/.test(s);
  function lees(tekst) {
    const s = tekst.replace(/<=>|<->|↔/g, '⇔').replace(/=>|->|→/g, '⇒').replace(/&&?|\^/g, '∧').replace(/\|\|?/g, '∨').replace(/[!~]/g, '¬').replace(/\b(alle|forall)\b/gi, '∀').replace(/\b(er|exists)\b/gi, '∃').replace(/\[/g, '(').replace(/\]/g, ')');
    const tok = s.match(/[A-Za-z][A-Za-z0-9₀-₉′_]*|\S/gu) || []; let i = 0;
    const eet = t => tok[i] === t && ++i, moet = (t, m) => { if (!eet(t)) throw Error(m); }, naam = () => /^[A-Za-z]/.test(tok[i] || '');
    const term = () => { if (!naam()) throw Error(tok[i] ? `“${tok[i]}” verwacht ik daar niet` : 'de formule is niet af'); const f = tok[i++], a = []; if (eet('(')) { do a.push(term()); while (eet(',')); moet(')', 'er ontbreekt een haakje )'); } return { f, a }; };
    const klein = () => {
      if (eet('¬')) return { op: '¬', a: klein() };
      if (tok[i] === '∀' || tok[i] === '∃') { const q = tok[i++]; if (!varNaam(tok[i] || '')) throw Error(`na ${q} hoort een variabele, een letter van u tot z`); const x = [tok[i++]]; while (eet(',')) x.push(tok[i++]); let a = klein(); x.reverse().forEach(v => { a = { q, x: v, a }; }); return a; }
      if (eet('(')) { const a = laag(0); moet(')', 'er ontbreekt een haakje )'); return a; }
      const t = term(); if (eet('=')) return { t: { f: '=', a: [t, term()] } };
      if (!t.a.length && varNaam(t.f)) throw Error(`${t.f} is een variabele en dus geen formule`);
      return { t };
    };
    const laag = n => { if (n === 4) return klein(); const op = LAAG[n][0]; let a = laag(n + 1); while (eet(op)) { const b = op === '⇒' ? laag(n) : laag(n + 1); a = { op, a, b }; } return a; };
    const f = laag(0); if (i < tok.length) throw Error(`“${tok[i]}” verwacht ik daar niet`); return f;
  }
  /* va(naam, gebonden) schrijft een variabele; zo kan je ze aanklikbaar maken */
  function schrijf(f, va = x => x, env = []) {
    const term = t => !t.a.length && varNaam(t.f) ? va(t.f, env.includes(t.f)) : t.f + (t.a.length ? `(${t.a.map(term).join(',')})` : '');
    if (f.t) return f.t.f === '=' ? `${term(f.t.a[0])} = ${term(f.t.a[1])}` : term(f.t);
    const S = g => schrijf(g, va, env), los = g => g.t?.f === '=' || g.op && g.op !== '¬';
    if (f.q) { const b = schrijf(f.a, va, [...env, f.x]); return `${f.q}${f.x}${f.a.q ? '' : ' '}${los(f.a) ? `(${b})` : b}`; }
    if (f.op === '¬') return `¬${los(f.a) ? `(${S(f.a)})` : S(f.a)}`;
    const om = (g, r) => g.op && g.op !== '¬' && (STERK[g.op] < STERK[f.op] || f.op === '⇒' || f.op === '⇔' || r && g.op === f.op) || g.q && !r ? `(${S(g)})` : S(g);
    return `${om(f.a)} ${f.op} ${om(f.b, true)}`;
  }
  /* M = { D, c: { A: ding }, f: { g: (…) => ding }, P: { Rood: (…) => waar } } */
  function reken(f, M, env = {}) {
    const term = t => !t.a.length ? t.f in env ? env[t.f] : M.c[t.f] : M.f[t.f](...t.a.map(term));
    if (f.t) { const a = f.t.a.map(term); return f.t.f === '=' ? a[0] === a[1] : !!M.P[f.t.f](...a); }
    if (f.q) return M.D[f.q === '∀' ? 'every' : 'some'](d => reken(f.a, M, { ...env, [f.x]: d }));
    return f.op === '¬' ? !reken(f.a, M, env) : REKEN[f.op](reken(f.a, M, env), reken(f.b, M, env));
  }
  const bouw = (f, g) => f.t ? f : f.q ? { ...f, a: g(f.a) } : f.op === '¬' ? { op: '¬', a: g(f.a) } : { op: f.op, a: g(f.a), b: g(f.b) };
  const niet = a => ({ op: '¬', a }), en = (a, b) => ({ op: '∧', a, b }), of = (a, b) => ({ op: '∨', a, b });
  const wisselVar = (f, x, w) => f.t ? { t: vervang(f.t, x, w) } : f.q && f.x === x ? f : bouw(f, g => wisselVar(g, x, w));
  const namen = (f, uit = new Set()) => { const T = t => { uit.add(t.f); t.a.forEach(T); }; if (f.t) T(f.t); else { if (f.q) uit.add(f.x); namen(f.a, uit); if (f.b) namen(f.b, uit); } return uit; };
  const vrij = (f, env = []) => f.t ? (function T(t) { return !t.a.length ? varNaam(t.f) && !env.includes(t.f) ? [t.f] : [] : t.a.flatMap(T); })(f.t) : f.q ? vrij(f.a, [...env, f.x]) : [...vrij(f.a, env), ...(f.b ? vrij(f.b, env) : [])];

  const zonderPijl = f => { const Z = zonderPijl; if (f.op === '⇔') return en(of(niet(Z(f.a)), Z(f.b)), of(niet(Z(f.b)), Z(f.a))); if (f.op === '⇒') return of(niet(Z(f.a)), Z(f.b)); return bouw(f, Z); };
  const naarBinnen = f => {
    const N = naarBinnen; if (f.op !== '¬') return bouw(f, N); const g = f.a; if (g.t) return f;
    if (g.op === '¬') return N(g.a); if (g.q) return { q: g.q === '∀' ? '∃' : '∀', x: g.x, a: N(niet(g.a)) };
    return { op: g.op === '∧' ? '∨' : '∧', a: N(niet(g.a)), b: N(niet(g.b)) };
  };
  const vrijeNaam = (lijst, er) => lijst.find(n => !er.has(n)) || (i => { while (er.has(lijst[0] + i)) i++; return lijst[0] + i; })(1);
  const eigenNamen = f => { const er = namen(f), had = new Set(), om = []; const ga = f => { if (!f.q) return bouw(f, ga); let { x, a } = f; if (had.has(x)) { const y = vrijeNaam(['z', 'w', 'v', 'u', 'y', 'x'], er); er.add(y); a = wisselVar(a, x, { f: y, a: [] }); om.push([x, y]); x = y; } had.add(x); return { q: f.q, x, a: ga(a) }; }; return [ga(f), om]; };
  /* Quantifiers vooraan. Waar je mag kiezen, komt ∃ eerst: dan hangt de Skolem function van minder variabelen af. */
  const vooraan = f => {
    if (f.q) { const [p, m] = vooraan(f.a); return [[[f.q, f.x], ...p], m]; } if (f.t || f.op === '¬') return [[], f];
    const [p, a] = vooraan(f.a), [q, b] = vooraan(f.b), uit = []; while (p.length || q.length) uit.push((p.length && (p[0][0] === '∃' || !q.length || q[0][0] !== '∃') ? p : q).shift()); return [uit, { op: f.op, a, b }];
  };
  const metPrefix = (p, m) => p.reduceRight((a, [q, x]) => ({ q, x, a }), m);
  const verdeel = f => { if (f.op === '∧') return en(verdeel(f.a), verdeel(f.b)); if (f.op !== '∨') return f; const a = verdeel(f.a), b = verdeel(f.b); return a.op === '∧' ? en(verdeel(of(a.a, b)), verdeel(of(a.b, b))) : b.op === '∧' ? en(verdeel(of(a, b.a)), verdeel(of(a, b.b))) : of(a, b); };
  const platte = (f, op) => f.op === op ? [...platte(f.a, op), ...platte(f.b, op)] : [f];
  const samen = l => l.reduce(of);
  /* De negen stappen van het formularium: [{ f: tekst of lijst, … }] en de clauses in implicative normal form */
  function clausaal(f) {
    const S = schrijf, uit = [{ f: S(f) }], f1 = zonderPijl(f), f2 = naarBinnen(f1), [f3, om] = eigenNamen(f2), [pre, m] = vooraan(f3), f4 = metPrefix(pre, m);
    uit.push({ f: S(f1) }, { f: S(f2) }, { f: S(f3), om }, { f: S(f4) });
    const er = namen(f4), sk = []; let m5 = m; const alle = [];
    for (const [q, x] of pre) if (q === '∀') alle.push(x); else { const n = vrijeNaam(alle.length ? ['f', 'g', 'h', 'k'] : ['A', 'B', 'C', 'D'], er), t = { f: n, a: alle.map(v => ({ f: v, a: [] })) }; er.add(n); sk.push([x, schrijfTerm(t), [...alle]]); m5 = wisselVar(m5, x, t); }
    const P = pre.filter(p => p[0] === '∀'), m6 = verdeel(m5), cl = platte(m6, '∧').map(c => platte(c, '∨'));
    uit.push({ f: S(metPrefix(P, m5)), sk }, { f: S(metPrefix(P, m6)) }, { f: S(m6) }, { f: cl.map(c => S(samen(c))) });
    const had = new Set(), her = []; const klaar = cl.map((c, i) => { const v = [...new Set(c.flatMap(l => vrij(l)))]; let d = c; v.filter(x => had.has(x)).forEach(x => { const y = `${x[0]}${'₀₁₂₃₄₅₆₇₈₉'[i + 1] || i + 1}`; her.push([x, y, i + 1]); d = d.map(l => wisselVar(l, x, { f: y, a: [] })); }); v.forEach(x => had.add(x)); return d; });
    uit.push({ f: klaar.map(c => S(samen(c))), her });
    return { stappen: uit, clauses: klaar.map(c => ({ k: c.filter(l => l.t).map(l => l.t), l: c.filter(l => l.op).map(l => l.a.t) })), tussen: [f, f1, f2, f3, f4], skolem: metPrefix(P, m5), functies: sk };
  }
  /* Een clause met ∨ en ¬, zonder pijl */
  const alsOf = c => [...c.l.map(t => `¬${schrijfTerm(t)}`), ...c.k.map(schrijfTerm)].join(' ∨ ') || '□';

  /* Unificatie met de disagreement set, zoals in het formularium. Stappen: { a, b, D: [t1, t2], s, v, t, fout } */
  const verschil = (a, b) => { if (a.f !== b.f || a.a.length !== b.a.length) return [a, b]; for (let i = 0; i < a.a.length; i++) { const d = verschil(a.a[i], b.a[i]); if (d) return d; } return null; };
  function unify(a, b) {
    const st = []; let s = [];
    for (;;) {
      const D = verschil(a, b), stap = { a, b, s, D }; st.push(stap); if (!D) return { st, s };
      const [v, t] = isVar(D[0]) ? D : [D[1], D[0]];
      if (!isVar(v) || bevat(t, v.f)) { stap.fout = isVar(v) ? 'occurs' : 'botst'; return { st, s: null }; }
      stap.v = v; stap.t = t; s = [...s.map(([x, w]) => [x, vervang(w, v.f, t)]), [v, t]]; a = vervang(a, v.f, t); b = vervang(b, v.f, t);
    }
  }
  /* Substituties: [[variabele, term]]. Alle vervangingen gebeuren tegelijk. */
  const pas = (t, s) => { const p = isVar(t) && s.find(([v]) => v.f === t.f); return p ? p[1] : { f: t.f, a: t.a.map(x => pas(x, s)) }; };
  const naElkaar = (s1, s2) => [...s1.map(([v, t]) => [v, pas(t, s2)]), ...s2.filter(([v]) => !s1.some(([w]) => w.f === v.f))].filter(([v, t]) => !gelijk(v, t));

  /* Resolution en factoring op clauses { k, l }. Variabelen in het resultaat heten weer x, y, z, … */
  const varsVan = c => { const r = []; const T = t => isVar(t) ? r.includes(t.f) || r.push(t.f) : t.a.forEach(T); [...c.k, ...c.l].forEach(T); return r; };
  const net = c => { const v = varsVan(c), L = 'xyzwvu', o = Object.fromEntries(v.map((x, i) => [x, i < 6 ? L[i] : `x${i}`])), T = t => isVar(t) ? { f: o[t.f], a: [] } : { f: t.f, a: t.a.map(T) }; return zonderDubbels(clauseMap(c, T)); };
  const zonder = (l, i) => l.filter((_, j) => j !== i);
  function resolventen(a, b0) {
    const b = varsVan(a).some(x => varsVan(b0).includes(x)) ? hernoem(b0, '′') : b0, uit = [], proef = (p, q, om) => p.k.forEach((s, i) => q.l.forEach((t, j) => { const { s: m } = unify(s, t); if (m) { const c = net(pasToe({ k: [...zonder(p.k, i), ...q.k], l: [...p.l, ...zonder(q.l, j)] }, m)); if (!uit.some(u => schrijfClause(u.c) === schrijfClause(c))) uit.push({ c, m, p: s.f, om }); } }));
    proef(a, b); proef(b, a); return uit;
  }
  function factoren(c) { const uit = []; for (const z of ['k', 'l']) c[z].forEach((s, i) => c[z].forEach((t, j) => { if (j <= i || s.f !== t.f) return; const { s: m } = unify(s, t); if (m) { const d = net(pasToe(c, m)); if (!uit.some(u => schrijfClause(u.c) === schrijfClause(d))) uit.push({ c: d, m, p: s.f }); } })); return uit; }
  const altijdWaar = c => c.k.some(s => c.l.some(t => gelijk(s, t)));
  return { lees, schrijf, reken, vrij, clausaal, alsOf, unify, pas, naElkaar, net, resolventen, factoren, altijdWaar };
})();

/* Game trees voor de zelfstudie over games en oefenzitting 3: minimax en alpha-beta pruning.
   Een boom is een geneste lijst met getallen als bladeren. De wortel is MAX, daarna wisselen MIN en MAX elkaar af. */
const Spel = (() => {
  const isMax = id => id.length % 2 === 0;
  const waarde = (t, max = true) => Array.isArray(t) ? Math[max ? 'max' : 'min'](...t.map(k => waarde(k, !max))) : t;
  const orden = (t, max = true) => Array.isArray(t) ? t.map(k => orden(k, !max)).sort((a, b) => (max ? -1 : 1) * (waarde(a, !max) - waarde(b, !max))) : t;
  /* id van een knoop = de rangnummers van de takken ernaartoe */
  function vlak(T, b = 27, gap = 5) {
    const N = new Map(), ouders = new Map();
    const ga = (t, id) => { ouders.set(id, id ? id.slice(0, -1) : null); const n = Array.isArray(t) ? { kids: t.map((_, i) => id + i) } : { blad: t }; N.set(id, n); if (n.kids) t.forEach((k, i) => ga(k, id + i)); };
    ga(T, ''); return { N, pl: plan(ouders, b, gap, 56) };
  }
  const bladeren = N => [...N].filter(([, n]) => !n.kids).map(([id]) => id);
  const rol = id => isMax(id) ? 'MAX' : 'MIN';


  /* Van onder naar boven: { st: stappen, pad: het spel als beide spelers perfect spelen } */
  function minimax(N) {
    const v = {}, st = [{ t: 'Begin onderaan. Elk blad heeft al een score.', v: {} }];
    bladeren(N).forEach(id => { v[id] = N.get(id).blad; });
    for (let d = Math.max(...[...N].filter(([, n]) => n.kids).map(([id]) => id.length)); d >= 0; d--) for (const [id, n] of N) if (id.length === d) {
      const w = n.kids.map(k => v[k]); v[id] = Math[isMax(id) ? 'max' : 'min'](...w);
      st.push({ id, v: { ...v }, t: `${w.length > 1 ? `${rol(id)} kiest het ${isMax(id) ? 'grootste' : 'kleinste'} van ${lijst(w)}` : `${rol(id)} heeft hier maar één kind en neemt die waarde over`}: <b>${v[id]}</b>.` });
    }
    let pad = ''; while (N.get(pad).kids) pad = N.get(pad).kids.find(k => v[k] === v[pad]);
    return { st, pad };
  }
  function mmKnopen(N, s) {
    const kn = new Map();
    for (const [id, n] of N) kn.set(id, { cls: id === s.id ? (s.pad ? 'doel' : 'nu') : s.id !== undefined && id && id.slice(0, -1) === s.id ? 'wacht' : '', tekst: [n.kids ? String(s.v[id] ?? '') : n.blad], lijn: s.pad?.startsWith(id) ? 'pad' : '' });
    return kn;
  }

  /* Alfa-bèta, depth-first van links naar rechts. teken is '' voor een exacte waarde, '≤' of '≥' voor een grens. */
  function alfabeta(N) {
    const st = [], v = {}, t = {}, klaar = {}, weg = new Set(), gezien = new Set();
    const zet = (id, tekst, x = {}) => st.push({ id, tekst, v: { ...v }, t: { ...t }, weg: new Set(weg), gezien: new Set(gezien), ...x });
    const schrap = id => { weg.add(id); N.get(id).kids?.forEach(schrap); };
    const ga = id => {
      const n = N.get(id), max = isMax(id);
      for (let i = 0; i < n.kids.length; i++) {
        const k = n.kids[i], m = N.get(k), laatste = i === n.kids.length - 1;
        if (m.kids) ga(k); else { v[k] = m.blad; t[k] = ''; }
        gezien.add(k);
        const oud = v[id], beter = oud === undefined || (max ? v[k] > oud : v[k] < oud);
        if (beter) v[id] = v[k];
        klaar[id] = laatste;
        // exact als een van de beste kinderen exact is, anders erft de knoop de grens van dat kind
        const top = n.kids.slice(0, i + 1).filter(q => v[q] === v[id]);
        t[id] = laatste ? (top.some(q => t[q] === '') ? '' : t[top[0]]) : max ? '≥' : '≤';
        const wat = m.kids ? `Het ${rol(k)}-kind geeft ${t[k]}${v[k]}` : `Bekijk blad ${v[k]}`;
        zet(id, `${wat}. ${beter ? `${rol(id)} heeft nu <b>${t[id]}${v[id]}</b>.` : `${rol(id)} blijft op <b>${t[id]}${v[id]}</b>${t[id] ? '' : ', nu zeker'}.`}`, { blad: m.kids ? null : k });
        if (laatste) break;
        // de scherpste grens bij een voorouder van de andere speler
        const voor = [...Array(id.length)].map((_, d) => id.slice(0, d)).filter(a => isMax(a) !== max && v[a] !== undefined);
        const a = voor.sort((p, q) => (max ? 1 : -1) * (v[p] - v[q]) || q.length - p.length)[0];
        if (a !== undefined && (max ? v[id] >= v[a] : v[id] <= v[a])) {
          const rest = n.kids.slice(i + 1), voorN = weg.size; rest.forEach(schrap);
          const b = [...weg].slice(voorN).filter(q => !N.get(q).kids).length, diep = id.length - a.length > 1;
          zet(id, `<b>Snoei.</b> ${diep ? 'Hogerop' : 'De ouder'}, ${rol(a)}, heeft al ${max ? '≤' : '≥'}${v[a]}. Deze ${rol(id)}-knoop is ${t[id]}${v[id]} en kan dat niet meer verbeteren. ${b === 1 ? 'Eén blad valt' : `${b} bladeren vallen`} weg.${diep ? ' Omdat de grens niet van de ouder zelf komt, heet dit een <b>deep cut-off</b>.' : ''}`, { snoei: true, met: a });
          break;
        }
      }
    };
    ga(''); return { st, weg };
  }
  function abKnopen(N, s, eind) {
    const kn = new Map();
    for (const [id, n] of N) {
      const w = s.weg.has(id), cls = w ? 'afgekeurd' : id === s.id ? (eind ? 'doel' : 'nu') : id === s.met || id === s.blad ? 'nieuw' : s.v[id] !== undefined ? 'wacht' : '';
      kn.set(id, { cls, lijn: w ? 'stippel' : id && id === s.blad ? 'pad' : '', tekst: [n.kids ? (s.v[id] === undefined ? '' : s.t[id] + s.v[id]) : n.blad] });
    }
    return kn;
  }

  return { isMax, waarde, orden, vlak, bladeren, rol, minimax, mmKnopen, alfabeta, abKnopen };
})();

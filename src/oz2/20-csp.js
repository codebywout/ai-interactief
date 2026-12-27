/* Gedeeld door de CSP-opgaven.
   csp = { vars, dom, unair: { B: [test, 'B ≠ 1'] }, binair: [['A', 'B', (a, b) => a !== b, 'A ≠ B'], …] } */
const past = (csp, x, vx, y, vy) => { const c = csp.binair.find(b => (b[0] === x && b[1] === y) || (b[0] === y && b[1] === x)); return !c || (c[0] === x ? c[2](vx, vy) : c[2](vy, vx)); };
const eis = (csp, x, y) => csp.binair.find(b => (b[0] === x && b[1] === y) || (b[0] === y && b[1] === x))[3];
const begin = csp => Object.fromEntries(csp.vars.map(v => [v, csp.dom.filter(w => !csp.unair[v] || csp.unair[v][0](w))]));
const set = l => l.length ? `{${l.join(',')}}` : '∅';

/* Constraintgraaf met de domeinen als vakjes.
   doms: wat er nog in zit; o.weg: wat deze stap verdwijnt; o.toe: toewijzing; o.rand(xy): klasse; o.punt(x); o.klik: vakjes klikbaar */
function netwerk(csp, doms, o = {}) {
  const P = { A: [130, 92], B: [350, 92], C: [130, 222], D: [350, 222] }, toe = o.toe || {};
  let l = '', t = '', k = '';
  for (const [x, y, , naam] of csp.binair) {
    const cls = o.rand?.(x + y) || '', schuin = P[x][0] !== P[y][0] && P[x][1] !== P[y][1], q = schuin ? 0.27 : 0.5;
    l += `<line class="rand ${cls}" x1="${P[x][0]}" y1="${P[x][1]}" x2="${P[y][0]}" y2="${P[y][1]}"/>`;
    t += `<text class="eis ${cls}" x="${P[x][0] + (P[y][0] - P[x][0]) * q}" y="${P[x][1] + (P[y][1] - P[x][1]) * q}">${naam}</text>`;
  }
  for (const v of csp.vars) {
    const [x, y] = P[v], links = x < 200, boven = y < 150, n = csp.dom.length;
    if (csp.unair[v]) t += `<text class="eis ${o.unair?.(v) || ''}" x="${x + (links ? -26 : 26)}" y="${y}" style="text-anchor:${links ? 'end' : 'start'}">${csp.unair[v][1]}</text>`;
    k += `<g class="punt vierkant ${o.punt?.(v) || ''}" transform="translate(${x},${y})"><rect x="-18" y="-18" width="36" height="36" rx="4"/><text>${v}</text></g>`;
    csp.dom.forEach((w, i) => {
      const cls = toe[v] === w ? 'kies' : o.weg?.[v]?.includes(w) ? 'weg' : doms[v].includes(w) ? '' : 'uit', vx = x + (i - (n - 1) / 2) * 27, vy = y + (boven ? -42 : 42);
      k += `<g class="waarde ${cls}${o.klik ? ' klik' : ''}" transform="translate(${vx},${vy})"${o.klik ? ` data-v="${v}" data-w="${w}" role="button" tabindex="0" aria-pressed="${toe[v] === w}" aria-label="${v} is ${w}"` : ''}><rect x="-12" y="-12" width="24" height="24" rx="4"/><text>${w}</text>${cls === 'weg' || cls === 'uit' ? '<path d="M-8 8L8-8"/>' : ''}</g>`;
    });
  }
  return `<svg class="beeld csp" style="max-width:440px" viewBox="56 32 372 250" ${o.klik ? 'role="group"' : 'role="img"'} aria-label="Constraintgraaf met domeinen">${l}${t}${k}</svg>`;
}
/* Zelf invullen, met directe controle van alle voorwaarden */
function cspSpel(root, csp, uitleg, klaarTekst) {
  const t = add(root, `<section class="vak spel"><h2 style="margin:0">Probeer het zelf</h2><p style="margin:0">${uitleg}</p><div data-n></div><div class="bericht" role="status"></div><div class="rij"><button type="button" data-leeg>Wissen</button></div></section>`);
  let toe = {};
  const vol = Object.fromEntries(csp.vars.map(v => [v, csp.dom]));
  const teken = () => {
    const un = csp.vars.filter(v => toe[v] && csp.unair[v] && !csp.unair[v][0](toe[v])), bi = csp.binair.filter(([x, y, f]) => toe[x] && toe[y] && !f(toe[x], toe[y])), n = Object.keys(toe).length;
    const focus = document.activeElement?.closest?.('[data-w]')?.dataset;
    $('[data-n]', t).innerHTML = netwerk(csp, vol, { toe, klik: true, unair: v => toe[v] ? (un.includes(v) ? 'fout' : 'ok') : '', rand: r => { const [x, y] = r; return toe[x] && toe[y] ? (bi.some(b => b[0] + b[1] === r) ? 'fout' : 'ok') : ''; } });
    if (focus) $(`[data-v=${focus.v}][data-w="${focus.w}"]`, t)?.focus();
    const fout = [...un.map(v => csp.unair[v][1]), ...bi.map(b => b[3])], klaar = n === csp.vars.length && !fout.length;
    $('.bericht', t).className = `bericht${fout.length ? ' laat' : klaar ? ' goed' : ''}`;
    $('.bericht', t).innerHTML = `<div>${fout.length ? `Geschonden: ${lijst(fout.map(f => `<b>${f}</b>`))}.` : klaar ? klaarTekst(toe) : n ? 'Tot nu toe klopt alles.' : 'Klik op een getal om het toe te wijzen.'}</div>`;
  };
  const kies = e => { const g = e.target.closest('[data-w]'); if (!g) return; const { v, w } = g.dataset; if (toe[v] === +w) delete toe[v]; else toe[v] = +w; g.focus?.(); teken(); };
  t.addEventListener('click', e => { if (e.target.closest('[data-leeg]')) { toe = {}; teken(); } else kies(e); });
  t.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('[data-w]')) { e.preventDefault(); kies(e); } });
  teken();
}
/* Forward checking na x = w: wat verdwijnt er uit de domeinen van de nog vrije variabelen? */
function filter(csp, doms, toe, x) {
  const na = { ...doms, [x]: [toe[x]] }, weg = {};
  for (const y of csp.vars) if (!(y in toe)) { const uit = doms[y].filter(w => !past(csp, x, toe[x], y, w)); if (uit.length) { weg[y] = uit; na[y] = doms[y].filter(w => !uit.includes(w)); } }
  return { na, weg, leeg: csp.vars.filter(y => !na[y].length) };
}
const wegTekst = weg => lijst(Object.entries(weg).map(([y, l]) => `${lijst(l)} uit ${y}`));

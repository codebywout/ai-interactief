/* Les 2 · Zoeken 1. De gerichte graaf uit de les, met kosten. Een pad is een tekst zoals 'SdeG'. */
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
function gerichteGraaf(g, { punt = () => '', pad = '', klik } = {}) {
  const P = g.punten, b = Math.max(...Object.values(P).map(p => p[0])) + 24, h = Math.max(...Object.values(P).map(p => p[1])) + 22;
  let l = '', w = '';
  for (const x in P) for (const [y, k] of uitgaand(g, x)) {
    const [ax, ay] = P[x], [cx, cy] = P[y], d = Math.hypot(cx - ax, cy - ay), ux = (cx - ax) / d, uy = (cy - ay) / d, px = cx - ux * 18, py = cy - uy * 18, q = pad.includes(x + y) ? 'dik' : '';
    l += `<path class="boog ${q}" d="M${ax + ux * 17} ${ay + uy * 17}L${px - ux * 7} ${py - uy * 7}"/><path class="pijl ${q}" d="M${px} ${py}L${px - ux * 10 - uy * 5} ${py - uy * 10 + ux * 5}L${px - ux * 10 + uy * 5} ${py - uy * 10 - ux * 5}Z"/>`;
    w += `<text class="gewicht" x="${(ax + cx) / 2}" y="${(ay + cy) / 2}">${k}</text>`;
  }
  const k = Object.keys(P).map(x => `<g class="punt ${punt(x)}${klik ? ' klik' : ''}" ${klik ? `role="button" tabindex="0" data-x="${x}" aria-label="Toestand ${x}"` : ''} transform="translate(${P[x]})"><circle r="16"/><text>${x}</text></g>`).join('');
  return `<svg class="beeld" style="max-width:${b}px" viewBox="0 0 ${b} ${h}" role="${klik ? 'group' : 'img'}" aria-label="Gerichte graaf met kosten">${l}${w}${k}</svg>`;
}
/* Alle paden vanuit S, als vaste plaatsen voor de zoekboom */
function volledigeBoom(g) {
  const ouders = new Map(), ga = (p, o) => { ouders.set(p, o); uitgaand(g, p.at(-1)).forEach(([x]) => ga(p + x, p)); };
  ga('S', null);
  return plan(ouders, 42, 10, 58);
}

/* Les 7 · het voorbeeldnetwerk (een internetstoring op kot), een groter netwerk voor d-separation, en het hidden Markov model van de kotgenoot */
const L7 = t => `<code class="lf">${t}</code>`, pc = (v, n = 0) => `${komma(v * 100, n)} %`, SOM = x => `Σ<sub>${x}</sub> `;
const IN = {
  punten: { S: [130, 30], K: [290, 30], M: [50, 115], G: [210, 115], L: [210, 200] },
  namen: { S: 'Storing', K: 'Kabel los', G: 'Geen internet', M: 'Melding', L: 'Lou belt' }, pijlen: ['S>G', 'K>G', 'S>M', 'G>L'],
  kans: { S: () => .05, K: () => .1, G: w => w.S ? w.K ? .99 : .95 : w.K ? .9 : .02, M: w => w.S ? .8 : .01, L: w => w.G ? .7 : .05 },
};
const INK = ['S', 'K', 'G', 'M', 'L'], IK = IN.kans;
/* Kans van één rij uit de tabel van x, bij de wereld w */
const cel = (x, w) => w[x] ? IK[x](w) : 1 - IK[x](w), kl = (x, waar) => `${waar ? '' : '¬'}${x.toLowerCase()}`;
const DS = { punten: { A: [40, 30], B: [170, 30], F: [300, 30], C: [105, 105], D: [235, 105], E: [105, 180], G: [235, 180], H: [105, 255] }, pijlen: ['A>C', 'B>C', 'B>D', 'F>D', 'C>E', 'D>G', 'E>H'] };
const DSK = Object.keys(DS.punten).sort();
/* Afleiding: [[regel, waarom]] */
const afleiding7 = r => tabel(null, r.map(([a, b], i) => [L7(`${i ? '= ' : ''}${a}`), b]));
const padOpen = p => q => p?.some((v, j) => j && (`${p[j - 1]}>${v}` === q || `${v}>${p[j - 1]}` === q)) ? 'mis' : '';
/* Waarom is een pad open of geblokkeerd? */
const padUitleg = (net, p, w) => { const b = blokkade(net, p, w), n = x => net.namen?.[x] ?? x; if (b) return b.bots ? `${n(b.m)} is een collider, en ${n(b.m)} en de afstammelingen ervan zitten niet in de evidence.` : `${n(b.m)} zit in de evidence en is geen collider.`; const c = p.slice(1, -1).filter((q, i) => ouders(net, q).includes(p[i]) && ouders(net, q).includes(p[i + 2])); return c.length ? `De collider ${lijst(c.map(n))} laat door, want ${c.length > 1 ? 'telkens zit die knoop' : 'die knoop zit'} zelf of een afstammeling in de evidence.` : 'Er is geen collider, en geen enkele knoop onderweg zit in de evidence.'; };

/* De kotgenoot: hidden state g (gamet) of w (werkt), je hoort geluid (1) of niets (0) */
const HM = { S: ['g', 'w'], naam: { g: 'gamet', w: 'werkt' }, start: { g: .5, w: .5 }, T: { g: { g: .7, w: .3 }, w: { g: .2, w: .8 } }, geluid: { g: .9, w: .2 } };
const uitH = (v, s) => v ? HM.geluid[s] : 1 - HM.geluid[s], perS = f => Object.fromEntries(HM.S.map(s => [s, f(s)])), somS = f => HM.S.reduce((q, s) => q + f(s), 0);
const normS = o => { const n = somS(s => o[s]); return perS(s => o[s] / n); };
const alfa7 = V => { const a = [perS(s => uitH(V[0], s) * HM.start[s])]; for (let t = 1; t < V.length; t++) a.push(perS(s => uitH(V[t], s) * somS(r => HM.T[r][s] * a[t - 1][r]))); return a; };
const terug7 = (V, voeg) => { const b = [perS(() => 1)]; for (let t = V.length - 1; t > 0; t--) { const n = b[0]; b.unshift(perS(s => voeg(HM.S.map(r => uitH(V[t], r) * HM.T[s][r] * n[r])))); } return b; };
const beta7 = V => terug7(V, l => l.reduce((p, q) => p + q, 0)), mu7 = V => terug7(V, l => Math.max(...l));
const beste7 = f => HM.S.reduce((a, b) => f(b) > f(a) ? b : a);
const viterbi7 = V => { const m = mu7(V), h = [beste7(s => uitH(V[0], s) * HM.start[s] * m[0][s])]; for (let t = 1; t < V.length; t++) h.push(beste7(s => uitH(V[t], s) * HM.T[h[t - 1]][s] * m[t][s])); return h; };
const hNet = (V, nu = [], ok = []) => { const n = V.length, p = {}, m = {}, a = []; for (let t = 1; t <= n; t++) { p[`H${t}`] = [50 + 115 * (t - 1), 30]; p[`V${t}`] = [50 + 115 * (t - 1), 110]; m[`H${t}`] = `H${'₀₁₂₃₄₅'[t]}`; m[`V${t}`] = V[t - 1] === null ? `V${'₀₁₂₃₄₅'[t]}` : V[t - 1] ? 'geluid' : 'stil'; a.push(`H${t}>V${t}`); if (t > 1) a.push(`H${t - 1}>H${t}`); } return netSvg({ punten: p, namen: m, pijlen: a }, { punt: x => nu.includes(x) ? 'nu' : ok.includes(x) ? 'ok' : x[0] === 'V' && V[x[1] - 1] !== null ? 'weet' : '', aria: 'Hidden Markov model' }); };

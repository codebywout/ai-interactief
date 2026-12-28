/* Les 8 · gedeeld: de vier playlists, netwerken leren uit data en het EM algorithm */
const L8 = t => `<code class="lf">${t}</code>`, pr8 = (v, n = 0) => `${komma(v * 100, n)} %`, som8 = l => l.reduce((a, b) => a + b, 0), idx8 = '₀₁₂₃₄₅₆₇';
const afl8 = r => tabel(null, r.map(([a, b], i) => [L8(`${i ? '= ' : ''}${a}`), b]));
/* Playlists: het aandeel rocknummers en de prior. Een reeks nummers is een lijst met 1 (rock) en 0 (pop). */
const PL = { rock: [.1, .4, .7, 1], prior: [.2, .4, .3, .1] };
const lik8 = d => PL.rock.map(r => d.reduce((p, x) => p * (x ? r : 1 - r), 1));
const post8 = (d, prior = PL.prior) => { const v = lik8(d).map((l, i) => l * prior[i]), s = som8(v); return v.map(x => x / s); };
const top8 = l => l.reduce((b, x, i) => x > l[b] + 1e-12 ? i : b, 0), voorspel8 = p => som8(p.map((x, i) => x * PL.rock[i]));
const muziek8 = v => v ? 'rock' : 'pop';

/* Een boolean netwerk leren. net = { punten, pijlen, volg: ['R', 'L'] }. Een rij is { R: 1, L: null }, met null voor een ontbrekende waarde.
   th = { R: p, L1: p, L0: p }: de kans op 1, met de waarden van de ouders achter de naam. */
const sl8 = (net, x, w) => x + ouders(net, x).map(o => +w[o]).join('');
const kans8 = (net, th, w) => net.volg.reduce((p, x) => { const t = th[sl8(net, x, w)]; return p * (w[x] ? t : 1 - t); }, 1);
const params8 = net => net.volg.flatMap(x => { const o = ouders(net, x), n = 2 ** o.length; return Array.from({ length: n }, (_, i) => { const v = {}; o.forEach((q, j) => { v[q] = (n - 1 - i) >> (o.length - 1 - j) & 1; }); return { x, v, k: sl8(net, x, v) }; }); });
const aanvul8 = (net, r) => { const m = net.volg.filter(x => r[x] === null); return Array.from({ length: 2 ** m.length }, (_, i) => { const w = { ...r }; m.forEach((x, j) => { w[x] = 1 - (i >> (m.length - 1 - j) & 1); }); return w; }); };
/* E-step: elke rij wordt een lijst aanvullingen met hun gewicht g. n = hoe vaak de rij voorkomt */
const eStap8 = (net, th, D) => D.flatMap((r, i) => { const a = aanvul8(net, r), p = a.map(w => kans8(net, th, w)), s = som8(p); return a.map((w, j) => ({ w, i, g: p[j] / s, n: r.n || 1, vast: a.length === 1 })); });
const past8 = (w, v) => Object.keys(v).every(k => +w[k] === v[k]);
const mStap8 = (net, C, th) => Object.fromEntries(params8(net).map(({ x, v, k }) => { const c = C.filter(c => past8(c.w, v)), n = som8(c.map(c => c.g * c.n)); return [k, n ? som8(c.filter(c => c.w[x]).map(c => c.g * c.n)) / n : th[k]]; }));
const logL8 = (net, th, D) => som8(D.map(r => (r.n || 1) * Math.log(som8(aanvul8(net, r).map(w => kans8(net, th, w))))));
const em8 = (net, th, D, n) => { const u = [th]; for (let i = 0; i < n; i++) u.push(mStap8(net, eStap8(net, u[i], D), u[i])); return u; };
const tel8 = (net, D) => mStap8(net, eStap8(net, Object.fromEntries(params8(net).map(p => [p.k, .5])), D), {});
/* Datatabel. klas(w, x, i) geeft de klasse van een cel */
const data8 = (net, D, klas = () => '', kop = [], extra = () => []) => `<table class="smal data"><tr>${[...net.volg, ...kop].map(k => `<th scope="col">${k}</th>`).join('')}</tr>${D.map((r, i) => `<tr>${net.volg.map(x => `<td class="${klas(r, x, i)}">${r[x] ?? '?'}</td>`).join('')}${extra(r, i).map(t => `<td>${t}</td>`).join('')}</tr>`).join('')}</table>`;
/* Kleur de rijen die meetellen voor parameter p: blauw = voorwaarde klopt, groen = 1, rood = 0 */
const klas8 = p => (w, x) => !p ? '' : !past8(w, p.v) ? 'dof' : x === p.x ? (w[x] ? 'ok' : 'mis') : x in p.v ? 'nu' : '';
const rijen8 = (k, t) => t.split(' ').map(r => Object.fromEntries([...k].map((x, i) => [x, r[i] === '?' ? null : +r[i]])));

/* Regen en een huisgenoot die te laat komt */
const RL = { punten: { R: [80, 30], L: [80, 120] }, pijlen: ['R>L'], volg: ['R', 'L'], namen: { R: 'Regen', L: 'Te laat' } };
const naam8 = { R: 'λ₀', L1: 'λ₁', L0: 'λ₂' };
/* Vorm van Beta(a, b): de hoogte bij x, met de top op 1 */
const beta8 = (a, b) => { const X = Array.from({ length: 401 }, (_, i) => Math.min(.9999, Math.max(.0001, i / 400))), l = X.map(x => (a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x)), t = Math.max(...l); return X.map((x, i) => [x, Math.exp(l[i] - t)]); };

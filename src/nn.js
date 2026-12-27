/* Klein neuraal netwerk om 2D-punten in twee klassen te verdelen. Gedeeld door oefenzitting 10 en 12. */
const NN_KENMERK = { x1: ['X₁', p => p[0]], x2: ['X₂', p => p[1]], x1k: ['X₁²', p => p[0] ** 2], x2k: ['X₂²', p => p[1] ** 2] };
const NN_ACT = { tanh: [Math.tanh, v => 1 - v * v], relu: [x => Math.max(0, x), v => v > 0 ? 1 : 0], lineair: [x => x, () => 1] };
function nnData(soort, ruis, n = 200) {
  const u = (a, b) => a + Math.random() * (b - a), g = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random()), D = [];
  for (let i = 0; i < n; i++) {
    const t = i % 2 ? 1 : -1;
    if (soort === 'groepen') { const s = Math.sqrt(.5 + ruis * 7); D.push([[2 * t + s * g(), 2 * t + s * g()], t]); }
    else if (soort === 'cirkels') { const r = t > 0 ? u(0, 2.5) : u(3.5, 5), a = u(0, 2 * Math.PI), p = [r * Math.sin(a), r * Math.cos(a)], q = [p[0] + u(-5, 5) * ruis, p[1] + u(-5, 5) * ruis]; D.push([p, Math.hypot(...q) < 2.5 ? 1 : -1]); }
    else { const r = i / n * 5, a = 1.75 * i / n * 2 * Math.PI + (t > 0 ? 0 : Math.PI); D.push([[r * Math.sin(a) + u(-1, 1) * ruis, r * Math.cos(a) + u(-1, 1) * ruis], t]); }
  }
  for (let i = n - 1; i; i--) { const j = Math.floor(Math.random() * (i + 1)); [D[i], D[j]] = [D[j], D[i]]; }
  return { train: D.slice(0, n / 2), test: D.slice(n / 2) };
}
/* maten: [aantal kenmerken, verborgen lagen…, 1]. Uitvoer gaat altijd door tanh. */
class Netje {
  constructor(maten, act) { this.act = act; this.lagen = maten.slice(1).map((n, l) => [...Array(n)].map(() => ({ b: .1, w: [...Array(maten[l])].map(() => Math.random() - .5) }))); }
  vooruit(x) { const u = [x]; this.lagen.forEach((L, l) => { const f = l === this.lagen.length - 1 ? Math.tanh : NN_ACT[this.act][0]; u.push(L.map(k => f(k.w.reduce((s, w, i) => s + w * u[l][i], k.b)))); }); return u; }
  /* één pas over de data, in groepjes van 10 */
  epoch(D, lr) {
    for (let i = 0; i < D.length; i += 10) {
      const gr = this.lagen.map(L => L.map(k => ({ b: 0, w: k.w.map(() => 0) }))), B = D.slice(i, i + 10);
      for (const [x, t] of B) {
        const u = this.vooruit(x); let d = [(u.at(-1)[0] - t) * (1 - u.at(-1)[0] ** 2)];
        for (let l = this.lagen.length - 1; l >= 0; l--) {
          d.forEach((e, n) => { gr[l][n].b += e; u[l].forEach((v, k) => { gr[l][n].w[k] += e * v; }); });
          if (l) d = u[l].map((v, k) => NN_ACT[this.act][1](v) * d.reduce((s, e, n) => s + e * this.lagen[l][n].w[k], 0));
        }
      }
      this.lagen.forEach((L, l) => L.forEach((k, n) => { k.b -= lr / B.length * gr[l][n].b; k.w = k.w.map((w, j) => w - lr / B.length * gr[l][n].w[j]); }));
    }
  }
  verlies(D) { return D.reduce((s, [x, t]) => s + .5 * (this.vooruit(x).at(-1)[0] - t) ** 2, 0) / D.length; }
}
const NN_VRAGEN = [
  ['Start', { data: 'groepen', ruis: 0, lr: .03, act: 'tanh', lagen: [4, 2], ken: ['x1', 'x2'] }, 'Druk op Trainen en kijk hoe de grens ontstaat.', [
    ['Wat tonen de plaatjes in de neuronen?', 'Wat het neuron antwoordt voor elk punt van het vlak: blauw is positief, oranje is negatief.'],
    ['Wat betekenen kleur en dikte van de lijnen?', 'De kleur is het teken van het gewicht (blauw positief, oranje negatief). De dikte is hoe groot het is.'],
    ['Druk op Nieuwe gewichten en train opnieuw. Krijg je hetzelfde?', 'Meestal niet. De startgewichten zijn willekeurig, en gradient descent belandt in één van meerdere lokale minima.'],
    ['Wat gebeurt er met de vormen als je lagen toevoegt?', 'De eerste laag maakt enkel rechte lijnen. De tweede combineert die tot hoeken en bochten.']]],
  ['Twee groepen', { data: 'groepen', ruis: 0, lr: .03, act: 'tanh', lagen: [], ken: ['x1', 'x2'] }, 'Lineair scheidbare data, zonder verborgen lagen.', [
    ['Hoeveel verborgen lagen heb je minstens nodig?', '<b>Geen.</b> De uitvoer is een gewogen som van de invoer. Dat geeft een rechte grens, en die volstaat hier.'],
    ['Zet de ruis op 50. Haal je nog testverlies 0?', 'Nee. De twee groepen overlappen nu, dus geen enkele rechte scheidt ze perfect.'],
    ['Helpen extra kenmerken hier?', 'Meestal niet. Het netwerk kan er meer mee, en leert dan ook de ruis van de trainingsdata. Dat heet <b>overfitting</b>. Op de testdata wordt het dan slechter.'],
    ['Wat doen 2 lagen van 4 neuronen met ruis 50?', 'Het trainingsverlies daalt, maar het testverlies stijgt na een tijd. Dat is overfitting door te veel capaciteit.']]],
  ['Cirkels', { data: 'cirkels', ruis: 0, lr: .03, act: 'relu', lagen: [], ken: ['x1', 'x2'] }, 'Een groep binnenin en een ring errond, met ReLU.', [
    ['Hoe goed werkt het zonder verborgen lagen?', 'Slecht. Eén rechte kan een kern niet van een ring scheiden. De lijnen worden dun: de kenmerken helpen niet.'],
    ['En met 2 lagen van 4 neuronen?', 'Goed. Hier is de extra capaciteit wel nodig, en er is weinig overfitting.'],
    ['Wat als je de activatie lineair maakt?', 'Dan heb je weer een rechte grens. Een gewogen som van lineaire functies is opnieuw lineair. De niet-lineaire activatie geeft het netwerk zijn kracht.'],
    ['Wat doet de leersnelheid: 0,0001, 0,1 en 10?', 'Met 0,0001 gaat het heel traag. Met 0,1 gaat het vlot. Met 10 zijn de stappen te groot: de training ontspoort.'],
    ['Hoe weinig neuronen volstaan voor een testverlies onder 0,01?', '<b>Eén laag met 3 neuronen.</b> Elk neuron geeft een rechte rand. Met minder dan drie randen kun je de kern niet rondom insluiten.'],
    ['Gebruik enkel X₁² en X₂². Wat verandert er?', 'De grens wordt symmetrisch rond beide assen, want een kwadraat kent geen teken. En je hebt <b>geen verborgen laag</b> meer nodig: X₁² + X₂² is de afstand tot het midden in het kwadraat, en daar volstaat één grenswaarde. Blijft het verlies rond 1 hangen? Dan waren de startgewichten ongelukkig. Klik op Nieuwe gewichten.']]],
  ['Spiralen', { data: 'spiralen', ruis: 0, lr: .03, act: 'tanh', lagen: [8, 8], ken: ['x1', 'x2'] }, 'Het moeilijkste geval. Dit kan honderden epochs duren.', [
    ['Wat kun je proberen?', 'Meer neuronen of lagen, extra kenmerken zoals X₁² en X₂², of een andere activatie. Verander telkens één ding en kijk wat het doet.']]]];
function speeltuin(root) {
  const inst = { ...NN_VRAGEN[0][1], lagen: [4, 2] }; let D, net, ep, reeks, bezig = false, raf = 0, klaar = false;
  const kaart = vak(root, 'Speeltuin', '<p>Het netwerk leert blauwe punten (+1) van oranje punten (−1) te onderscheiden. Dit is een kleine eigen versie van <a href="https://playground.tensorflow.org" target="_blank" rel="noopener">TensorFlow Playground</a>.</p>');
  const reg = add(root, '<section class="vak"><div class="nnopties"></div></section>'), opt = $('.nnopties', reg);
  const z = add(root, '<div class="zoek breed beeldeerst"><section class="vak"><div class="schuif"><canvas class="nnnet" width="1120" height="640" role="img" aria-label="Het netwerk met per neuron wat het berekent"></canvas></div></section><section class="vak stapkaart"><div class="rij"><button type="button" class="p" data-a="speel"></button><button type="button" data-a="stap">1 epoch</button><button type="button" data-a="nieuw">Nieuwe gewichten</button></div><p class="cijfers" style="margin:0"></p><canvas class="nnuit" width="480" height="480" role="img" aria-label="Uitvoer van het netwerk en de punten"></canvas><div class="nnverlies"></div></section></div>');
  const vr = add(root, '<section class="vak"></section>');
  const X = p => inst.ken.map(k => NN_KENMERK[k][1](p));
  const kleur = v => { const t = Math.max(-1, Math.min(1, v)) || 0, a = Math.abs(t), c = t > 0 ? [15, 108, 189] : [222, 125, 30]; return c.map(k => Math.round(240 + (k - 240) * (.12 + .88 * a))); };
  const nieuw = () => { net = new Netje([inst.ken.length, ...inst.lagen, 1], inst.act); ep = 0; reeks = []; meet(); };
  const herlaad = () => { D = nnData(inst.data, inst.ruis); nieuw(); };
  const set = q => D[q].map(([p, t]) => [X(p), t]);
  const meet = () => { const a = net.verlies(set('train')), b = net.verlies(set('test')); reeks.push([ep, a, b]); };
  const R = 24, rooster = [...Array(R * R)].map((_, i) => [((i % R) + .5) / R * 12 - 6, 6 - (Math.floor(i / R) + .5) / R * 12]);
  function plaat(ctx, w, x, y, s) { const im = new ImageData(R, R); w.forEach((v, i) => { const c = kleur(v); im.data.set([...c, 255], i * 4); }); const o = plaat.c ??= Object.assign(document.createElement('canvas'), { width: R, height: R }); o.getContext('2d').putImageData(im, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(o, x, y, s, s); }
  function teken() {
    if (klaar) return;
    const stijl = getComputedStyle(root), inkt = stijl.getPropertyValue('--inkt'), U = rooster.map(p => net.vooruit(X(p)));
    const c = $('.nnnet', z), smal = c.clientWidth < 480; if (c.width !== (smal ? 700 : 1120)) c.width = smal ? 700 : 1120;
    const ctx = c.getContext('2d'), M = [inst.ken.length, ...inst.lagen, 1], S = 68, W = c.width, H = c.height, px = l => (smal ? 56 : 100) + l * (W - (smal ? 160 : 230)) / (M.length - 1), py = (l, n) => H / 2 + (n - (M[l] - 1) / 2) * Math.min(76, (H - 40) / Math.max(...M));
    ctx.clearRect(0, 0, W, H);
    net.lagen.forEach((L, l) => L.forEach((k, n) => k.w.forEach((w, i) => { const x0 = px(l) + S, y0 = py(l, i), x1 = px(l + 1), y1 = py(l + 1, n); ctx.strokeStyle = `rgb(${kleur(Math.sign(w))})`; ctx.globalAlpha = .85; ctx.lineWidth = Math.max(.6, Math.min(14, Math.abs(w) * 5)) || .6; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo((x0 + x1) / 2, y0, (x0 + x1) / 2, y1, x1, y1); ctx.stroke(); })));
    ctx.globalAlpha = 1; ctx.fillStyle = inkt; ctx.font = '600 24px "Segoe UI Variable","Segoe UI",sans-serif'; ctx.textBaseline = 'middle';
    M.forEach((m, l) => { for (let n = 0; n < m; n++) { const y = py(l, n), sch = l === 0 ? (inst.ken[n].endsWith('k') ? 25 : 5) : inst.act === 'tanh' || l === M.length - 1 ? 1 : 3; plaat(ctx, U.map(u => u[l][n] / sch), px(l), y - S / 2, S); ctx.strokeStyle = inkt; ctx.lineWidth = 2; ctx.strokeRect(px(l), y - S / 2, S, S); if (!l) { ctx.textAlign = 'right'; ctx.fillText(NN_KENMERK[inst.ken[n]][0], px(l) - 14, y); } if (l === M.length - 1) { ctx.textAlign = 'center'; ctx.fillText('uitvoer', px(l) + S / 2, y + S / 2 + 22); } } });
    const u = $('.nnuit', z), k = u.getContext('2d'); plaat(k, U.map(q => q.at(-1)[0]), 0, 0, 480);
    for (const [q, r] of [['test', 5], ['train', 7]]) for (const [p, t] of D[q]) { const a = (p[0] + 6) * 40, b = (6 - p[1]) * 40; k.beginPath(); k.arc(a, b, r, 0, 7); k.fillStyle = t > 0 ? '#0c3b5e' : '#a34e00'; k.fill(); k.strokeStyle = '#fff'; k.lineWidth = q === 'test' ? 1 : 2.5; k.stroke(); }
    const [, a, b] = reeks.at(-1), f = v => Number.isFinite(v) ? komma(v) : 'ontspoord', max = Math.max(.1, ...reeks.map(r => Math.max(r[1], r[2]) || 0).filter(Number.isFinite));
    $('.cijfers', z).innerHTML = `Epoch <b>${ep}</b> · training <b style="color:var(--stam-d)">${f(a)}</b> · test <b class="nee">${f(b)}</b>`;
    const dun = reeks.filter((_, i) => i % Math.ceil(reeks.length / 150) === 0 || i === reeks.length - 1).filter(r => Number.isFinite(r[1] + r[2]));
    $('.nnverlies', z).innerHTML = lijnSvg([['', dun.map(r => [r[0], r[1]])], ['twee-', dun.map(r => [r[0], r[2]])]], { x: [0, Math.max(10, ep)], y: [0, max], b: 360, h: 130, xt: [0, Math.max(10, ep)], yt: [0, max], xl: 'epochs', yl: 'verlies', aria: 'Verlies per epoch' });
    $('[data-a=speel]', z).innerHTML = bezig ? ico('pauze') + 'Pauze' : ico('speel') + 'Trainen';
  }
  const doe = n => { const T = set('train'); for (let i = 0; i < n; i++) { net.epoch(T, inst.lr); ep++; if (ep < 100 || ep % 5 === 0) meet(); } };
  const lus = () => { if (!bezig || klaar) return; doe(inst.lagen.length > 1 ? 2 : 3); teken(); raf = requestAnimationFrame(lus); };
  const sel = (n, t, o) => `<label>${t}<select data-s="${n}">${o.map(([v, l]) => `<option value="${v}"${String(inst[n]) === String(v) ? ' selected' : ''}>${l}</option>`).join('')}</select></label>`;
  function opties() {
    opt.innerHTML = sel('data', 'Data', [['groepen', 'Twee groepen'], ['cirkels', 'Cirkels'], ['spiralen', 'Spiralen']]) + sel('ruis', 'Ruis', [[0, '0'], [.1, '10'], [.25, '25'], [.5, '50']]) + sel('lr', 'Leersnelheid', [[.0001, '0,0001'], [.001, '0,001'], [.01, '0,01'], [.03, '0,03'], [.1, '0,1'], [.3, '0,3'], [1, '1'], [10, '10']]) + sel('act', 'Activatie', [['tanh', 'Tanh'], ['relu', 'ReLU'], ['lineair', 'Lineair']])
      + `<div><span class="kopje">Kenmerken</span><div class="rij">${Object.entries(NN_KENMERK).map(([k, [n]]) => `<button type="button" data-k="${k}" class="${inst.ken.includes(k) ? 'gekozen' : ''}" aria-pressed="${inst.ken.includes(k)}">${n}</button>`).join('')}</div></div><div><span class="kopje">Verborgen lagen</span><span class="nnlaag"><button type="button" data-laag="-1" aria-label="Laag weg"${inst.lagen.length ? '' : ' disabled'}>−</button><b>${inst.lagen.length}</b><button type="button" data-laag="1" aria-label="Laag erbij"${inst.lagen.length === 4 ? ' disabled' : ''}>+</button></span></div><div><span class="kopje">Neuronen per laag</span><div class="rij" style="gap:8px 20px;min-height:var(--knop)">${inst.lagen.map((n, i) => `<span class="nnlaag"><button type="button" data-l="${i}" data-d="-1" aria-label="Laag ${i + 1}: neuron minder"${n === 1 ? ' disabled' : ''}>−</button><b>${n}</b><button type="button" data-l="${i}" data-d="1" aria-label="Laag ${i + 1}: neuron meer"${n === 8 ? ' disabled' : ''}>+</button></span>`).join('') || 'geen'}</div></div>`;
  }
  reg.addEventListener('change', e => { const s = e.target.dataset.s; if (!s) return; inst[s] = ['data', 'act'].includes(s) ? e.target.value : +e.target.value; if (s === 'data' || s === 'ruis') herlaad(); else if (s === 'act') nieuw(); teken(); });
  reg.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const { k, l, d, laag } = b.dataset;
    if (k) { const n = inst.ken.includes(k) ? inst.ken.filter(x => x !== k) : Object.keys(NN_KENMERK).filter(x => x === k || inst.ken.includes(x)); if (!n.length) return; inst.ken = n; }
    else if (laag) inst.lagen = +laag > 0 ? [...inst.lagen, 4] : inst.lagen.slice(0, -1); else inst.lagen = inst.lagen.map((n, i) => i === +l ? n + +d : n);
    const f = [...opt.querySelectorAll('button')].indexOf(b); nieuw(); opties(); [...opt.querySelectorAll('button')][f]?.focus(); teken();
  });
  z.addEventListener('click', e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'speel') { bezig = !bezig; teken(); lus(); } if (a === 'stap') { doe(1); teken(); } if (a === 'nieuw') { nieuw(); teken(); } });
  add(kaart, '<p class="kopje">Deel van de opgave</p>');
  keuze(kaart, 'Deel van de opgave', NN_VRAGEN.map((v, i) => [i, v[0]]), 0, i => { const v = NN_VRAGEN[i]; Object.assign(inst, v[1], { lagen: [...v[1].lagen], ken: [...v[1].ken] }); bezig = false; opties(); herlaad(); teken(); vr.innerHTML = `<h2>Vragen bij “${v[0]}”</h2><p>${v[2]}</p>${v[3].map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}`; });
  return () => { klaar = true; cancelAnimationFrame(raf); };
}

/* Opgave 6 · Q-learning met kenmerken */
(() => {
  const N = ['basis (altijd 1)', 'nabijheid van het doel', 'richting obstakel (0 of 1)'], W0 = [.5, 1, -.5];
  const punt = (w, f) => w.reduce((s, x, i) => s + x * f[i], 0), h = v => v < 0 ? `(${komma(v)})` : komma(v);
  function bouw(root) {
    const k = vak(root, 'Opgave', '<p>Er zijn te veel toestanden om voor elk een Q-waarde te bewaren. Beschrijf een toestand en actie daarom met enkele <b>kenmerken</b> φ (phi). Q is dan een gewogen som: <code>Q = w₁·φ₁ + w₂·φ₂ + w₃·φ₃</code>. Je leert enkel de gewichten w.</p><p>Is de uitkomst beter of slechter dan verwacht, dan pas je elk gewicht aan: <code>wᵢ ← wᵢ + α · δ · φᵢ</code>, met α = 0,1. δ (delta) is de <b>fout</b>: doel min schatting. Het doel is r + 0,9 · max Q(s′, ·), met s′ de volgende toestand.</p>');
    const z = add(root, '<div class="twee"><section class="vak"></section><section class="vak"></section></div>'), o = add(root, '<section class="vak"></section>');
    const toon = v => {
      const f = [1, v.f1, v.f2], q = punt(W0, f), d = v.r + .9 * v.m - q, w = W0.map((x, i) => x + .1 * d * f[i]), t = [1, 1, 0];
      z.children[0].innerHTML = `<h2>1. Schatting en fout</h2><p class="som">Q = ${W0.map((x, i) => `${h(x)}·${komma(f[i])}`).join(' + ')} = <b>${komma(q)}</b></p><p class="som">δ = ${komma(v.r)} + 0,9·${komma(v.m)} − ${h(q)} = <b>${komma(d)}</b></p><h3>3. Nieuwe schatting</h3><p class="som">Q = ${w.map((x, i) => `${h(x)}·${komma(f[i])}`).join(' + ')} = <b>${komma(punt(w, f))}</b></p><p>Het doel was ${komma(v.r + .9 * v.m)}. De schatting schuift dus in de juiste richting.</p>`;
      z.children[1].innerHTML = `<h2>2. Nieuwe gewichten</h2>${tabel(['Kenmerk', 'φ', 'Oud', 'Nieuw'], N.map((n, i) => [n, komma(f[i]), komma(W0[i]), [`${komma(w[i])} ${w[i] > W0[i] + 1e-9 ? '▲' : w[i] < W0[i] - 1e-9 ? '▼' : ''}`, w[i] > W0[i] + 1e-9 ? 'ok' : w[i] < W0[i] - 1e-9 ? 'mis' : '']]))}<p style="margin-top:8px">α · δ = ${komma(.1 * d)}. Elk gewicht verandert met dat getal maal zijn kenmerk.</p>`;
      o.innerHTML = `<h2>5. Een plek waar de agent nooit was</h2><p>Een andere toestand heeft φ = (1, 1, 0). Haar Q-waarde gaat van <b>${komma(punt(W0, t))}</b> naar <b>${komma(punt(w, t))}</b>, zonder dat de agent er kwam. Ze deelt immers kenmerken met de bezochte toestand: ervaring geldt ook voor wat erop lijkt. Het nadeel: toestanden met dezelfde kenmerken kun je niet uit elkaar houden.</p>`;
    };
    const r = regelaars(k, [['f1', 'φ₂, nabijheid', 0, 4, .5, 2], ['f2', 'φ₃, obstakel', 0, 1, 1, 1], ['r', 'beloning r', -10, 5, 1, 1], ['m', 'max Q(s′, ·)', 0, 8, .5, 4]], toon); toon(r.v);
    add(k, '<div class="rij" style="margin-top:10px"><button type="button" data-r="1">Waarden van de opgave</button><button type="button" data-r="-8">Extra: slechte afloop (r = −8)</button></div>').addEventListener('click', e => { const q = e.target.closest('[data-r]')?.dataset.r; if (q) r.zet({ f1: 2, f2: 1, m: 4, r: +q }); });
    vragen(root, '4. Een vreemd effect', [['Het derde gewicht moet obstakels bestraffen. Toch wordt het minder negatief. Waarom?', 'δ is positief: het ging beter dan verwacht. Elk actief kenmerk krijgt een deel van de eer. De update weet niet welk kenmerk er echt voor zorgde.'], ['Is dat erg?', 'Op zich niet. Naar obstakels lopen loopt meestal slecht af. Dat geeft een negatieve δ, en die duwt het gewicht weer omlaag. Probeer “slechte afloop” hierboven.']]);
  }
  registerOpgave({ id: 'oz9-benaderen', zitting: 9, nr: '6', titel: 'Q-learning met kenmerken', tabs: [{ id: 'gewichten', titel: 'Gewichten leren', bouw }] });
})();

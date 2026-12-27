/* Opgave 2 · Koken: regels, voorwaarts en achterwaarts redeneren */
(() => {
  const R = [
    ['brood', ['bloem', 'water'], 'Voor brood heb je bloem en water nodig.'],
    ['ontbijt', ['brood', 'confituur'], 'Als je brood en confituur hebt, heb je ontbijt.'],
    ['confituur', ['aardbeien', 'suiker'], 'Voor confituur heb je aardbeien en suiker nodig.'],
    ['taart', ['aardbeien', 'suiker', 'bloem', 'water'], 'Een taart vraagt aardbeien, suiker, bloem en water.'],
    ['limonade', ['aardbeien', 'suiker', 'water'], 'Limonade kan je maken met aardbeien, suiker en water.'],
    ['dessert', ['taart', 'limonade'], 'Limonade met taart is een dessert.'],
  ];
  const regel = ([k, l]) => `${k} ← ${l.join(' ∧ ')}`;
  const P = { bloem: [70, 30], water: [210, 30], suiker: [350, 30], aardbeien: [490, 30], brood: [70, 130], taart: [210, 130], limonade: [350, 130], confituur: [490, 130], dessert: [280, 215], ontbijt: [280, 290] };
  /* cls(naam) kleurt een vak, r is de regel die nu gebruikt wordt */
  function net(cls, r) {
    const lijnen = R.flatMap(q => q[1].map(l => { const [a, b] = P[l], [c, d] = P[q[0]], zij = q[0] === 'ontbijt'; return { dik: q === r, s: zij ? `M${a} ${b + 15}V${d}H${c + (a < c ? -52 : 52)}` : `M${a} ${b + 15}L${c} ${d - 15}` }; })).sort((x, y) => x.dik - y.dik);
    return `<div class="schuif"><svg class="beeld" style="max-width:580px;min-width:440px" viewBox="0 0 560 312" role="img" aria-label="Welke ingrediënten en gerechten waarvoor nodig zijn">${lijnen.map(l => `<path class="boog${l.dik ? ' dik' : ''}" d="${l.s}"/>`).join('')}${Object.entries(P).map(([n, [x, y]]) => `<g class="punt ${cls(n)}" transform="translate(${x},${y})"><rect x="-50" y="-15" width="100" height="30" rx="4"/><text>${n}</text></g>`).join('')}</svg></div>`;
  }
  const regels = r => `<ul class="regels">${R.map(q => `<li class="${q === r ? 'nu' : ''}">${regel(q)}</li>`).join('')}</ul>`;

  function logica(root) {
    add(root, `<section class="vak"><h2>Naar propositielogica</h2><p>Schrijf elke zin als een regel <b>gevolg ← voorwaarde ∧ voorwaarde</b>. Lees “←” als “als”. Klik op een zin voor het antwoord.</p>${R.map(q => `<details><summary>${q[2]}</summary><p><code>${regel(q)}</code></p></details>`).join('')}<div class="rij" style="margin-top:12px"><button type="button">Toon alles</button></div></section>
      <section class="vak"><h2>Waarom die richting?</h2><p>“Voor brood heb je bloem en water <i>nodig</i>” klinkt als <code>brood ⇒ bloem ∧ water</code>. De modeloplossing bedoelt hier een recept: met bloem en water <b>kan</b> je brood maken. Enkel zo kan je straks afleiden wat je kan klaarmaken.</p></section>`);
    $('button', root).addEventListener('click', () => root.querySelectorAll('details').forEach(d => { d.open = true; }));
  }
  function voorwaarts(root) {
    let feit = ['bloem', 'water', 'aardbeien', 'suiker'];
    const st = [{ feit, t: 'Begin met wat je hebt: bloem, water, aardbeien en suiker.' }];
    for (let ronde = 1, nieuw = true; nieuw; ronde++) {
      nieuw = false;
      for (const r of R) if (!feit.includes(r[0]) && r[1].every(l => feit.includes(l))) {
        feit = [...feit, r[0]]; nieuw = true;
        st.push({ feit, r, t: `Je hebt ${lijst(r[1])}. Voeg <b>${r[0]}</b> toe.${r[0] === 'ontbijt' ? ' <b>Bewezen:</b> je kan ontbijten.' : ''}` });
      }
    }
    add(root, '<section class="vak"><h2>Voorwaarts redeneren</h2><p>Vertrek van de feiten. Zijn alle voorwaarden van een regel bekend, voeg dan het gevolg toe. Loop de regels van boven naar onder af en begin opnieuw, tot je <b>ontbijt</b> hebt.</p></section>');
    const balk = add(root, '<div></div>'), z = add(root, '<div class="zoek beeldeerst"><section class="vak" data-n></section><section class="vak stapkaart"><div class="bericht" aria-live="polite"></div><div data-r></div><div class="bogen" data-f></div></section></div>');
    return speler(balk, st.length, i => {
      const s = st[i], eind = i === st.length - 1;
      $('[data-n]', z).innerHTML = net(n => s.r?.[0] === n ? (eind ? 'doel' : 'nu') : s.feit.includes(n) ? 'op' : '', s.r);
      $('.bericht', z).className = `bericht${eind ? ' goed' : ''}`; $('.bericht', z).innerHTML = `<div>${s.t}${eind ? ' Taart, limonade en dessert waren daar niet voor nodig: voorwaarts redeneren kent het doel niet.' : ''}</div>`;
      $('[data-r]', z).innerHTML = regels(s.r);
      $('[data-f]', z).innerHTML = s.feit.map(n => `<span class="${n === s.r?.[0] ? 'nieuw' : ''}">${n}</span>`).join('');
    });
  }
  function achterwaarts(root) {
    const FEIT = ['taart', 'aardbeien', 'suiker', 'water'], st = [{ doel: ['dessert'], ok: [], t: 'Je wil dessert bewijzen. Neem aan dat het <b>niet</b> kan: <code>false ← dessert</code>. Leid je daaruit <code>false</code> af, dan was die aanname fout.' }];
    let doel = ['dessert'], ok = [];
    while (doel.length) {
      const [d, ...rest] = doel, r = FEIT.includes(d) ? null : R.find(q => q[0] === d);
      doel = r ? [...r[1], ...rest] : rest; if (!r) ok = [...ok, d];
      st.push({ d, r, doel, ok, t: r ? `<b>${d}</b> is geen feit. Vervang het door de voorwaarden van zijn regel: ${lijst(r[1])}.` : `<b>${d}</b> is een feit: schrap het.${doel.length ? '' : ' Er blijft niets over, dus we hebben <code>false ←</code>. Dat is een tegenspraak. <b>Bewezen:</b> je kan een dessert maken.'}` });
    }
    add(root, `<section class="vak"><h2>Achterwaarts redeneren</h2><p>Vertrek van het doel en vraag je telkens af wat je daarvoor nodig hebt. Je hebt nu <b>taart, aardbeien, suiker en water</b>.</p></section>`);
    const balk = add(root, '<div></div>'), z = add(root, '<div class="zoek beeldeerst"><section class="vak" data-n></section><section class="vak stapkaart"><div class="bericht" style="min-height:100px" aria-live="polite"></div><ol class="afleiding"></ol></section></div>');
    $('.afleiding', z).style.minHeight = `${st.length * 28}px`;
    return speler(balk, st.length, i => {
      const s = st[i], eind = i === st.length - 1;
      $('[data-n]', z).innerHTML = net(n => s.doel.includes(n) ? 'nu' : s.ok.includes(n) || eind && n === 'dessert' ? 'doel' : FEIT.includes(n) ? 'op' : '', s.r);
      $('.bericht', z).className = `bericht${eind ? ' goed' : ''}`; $('.bericht', z).innerHTML = `<div>${s.t}</div>`;
      $('.afleiding', z).innerHTML = st.slice(0, i + 1).map((q, k) => `<li class="${k === i ? 'nu' : ''}"><code>false ← ${q.doel.join(' ∧ ')}</code></li>`).join('');
    }, 3000);
  }
  registerOpgave({ id: 'oz4-koken', zitting: 4, nr: '2', titel: 'Koken', tabs: [{ id: 'logica', titel: 'Naar logica', bouw: logica }, { id: 'voorwaarts', titel: 'Voorwaarts', bouw: voorwaarts }, { id: 'achterwaarts', titel: 'Achterwaarts', bouw: achterwaarts }] });
})();

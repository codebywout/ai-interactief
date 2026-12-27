/* Les 5 · deel 1: redeneren in de Wumpuswereld */
const GROT = { put: ['31', '43', '34'], wumpus: '13', goud: '33' };
const VAKKEN = [4, 3, 2, 1].flatMap(r => [1, 2, 3, 4].map(k => `${k}${r}`));
const naast = v => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [+v[0] + a, +v[1] + b]).filter(([a, b]) => a > 0 && a < 5 && b > 0 && b < 5).map(p => p.join(''));
const waarneming = v => ({ wind: naast(v).some(b => GROT.put.includes(b)), stank: naast(v).includes(GROT.wumpus), goud: v === GROT.goud });
/* Wat volgt er uit wat we zagen? Ga alle mogelijke werelden af. */
function besluit(was) {
  const W = Object.fromEntries(was.map(v => [v, waarneming(v)])), rand = VAKKEN.filter(v => !was.includes(v) && naast(v).some(b => was.includes(b))), put = {}, monster = {}; let n = 0;
  for (let m = 0; m < 1 << rand.length; m++) { const P = rand.filter((_, i) => m >> i & 1); if (was.every(v => W[v].wind === naast(v).some(b => P.includes(b)))) { n++; P.forEach(v => { put[v] = (put[v] || 0) + 1; }); } }
  const plaatsen = VAKKEN.filter(p => !was.includes(p) && was.every(v => W[v].stank === naast(v).includes(p))); plaatsen.forEach(p => { monster[p] = 1; });
  return Object.fromEntries(VAKKEN.filter(v => !was.includes(v)).map(v => {
    const isRand = rand.includes(v), p = isRand ? (!put[v] ? 0 : put[v] === n ? 2 : 1) : 1, w = !monster[v] ? 0 : plaatsen.length === 1 ? 2 : 1;
    return [v, { put: p, wumpus: w, veilig: !p && !w, zeker: p === 2 || w === 2 }];
  }));
}
deel(5, 1, 'wumpus', 'Een agent die redeneert', {
  lead: 'Een zoekalgoritme probeert dingen uit. Een agent met kennis kan besluiten trekken over dingen die hij nooit gezien heeft.',
  bron: 'Russell &amp; Norvig §7.1–7.2 · Slides 05',
  bouw(root) {
    tekst(root, `<h2>De Wumpuswereld</h2>
      <p>Je staat in een donkere grot van 4 bij 4 vakjes. Ergens ligt goud. Er zijn ook putten, en in één vakje woont een monster: de <b>Wumpus</b>. Stap je in een put of bij de Wumpus, dan ben je dood.</p>
      <p>Je ziet niets, maar je merkt wel iets:</p>
      <ul><li><b>Wind</b>: er is een put in een vakje hiernaast.</li><li><b>Stank</b>: de Wumpus zit in een vakje hiernaast.</li><li><b>Glinstering</b>: het goud ligt hier.</li></ul>
      <p>“Hiernaast” is links, rechts, boven of onder, niet schuin.</p>
      <h2>Zoek het goud</h2><p>Klik op een vakje naast een vakje waar je al was. Vakje (1,1) staat linksonder. Neem enkel vakjes waarvan je zeker bent.</p>`);
    const el = add(root, `<section class="vak spel">${spelkop('De grot')}<div data-k></div><div data-b></div><div class="bericht" role="status"></div><div class="rij spelvoet"><button type="button" data-opnieuw>Opnieuw</button></div></section>`); let was = ['11'], hulp = 'nee', dood = '';
    const teken = t => {
      const B = besluit(was), hier = was.at(-1), w = waarneming(hier), klaar = hier === GROT.goud;
      $('[data-b]', el).innerHTML = `<div class="grot">${VAKKEN.map(v => {
        const in_ = was.includes(v), n = waarneming(v), kan = !in_ && !dood && !klaar && naast(v).some(x => was.includes(x)), b = B[v];
        const txt = v === dood ? (v === GROT.wumpus ? 'Wumpus!' : 'put!') : in_ ? [n.wind && 'wind', n.stank && 'stank', n.goud && 'goud'].filter(Boolean).join('<br>') || 'niets' : hulp === 'ja' ? (b.veilig ? 'veilig' : b.wumpus === 2 ? 'Wumpus' : b.put === 2 ? 'put' : b.put && b.wumpus ? 'put of Wumpus?' : b.put ? 'put?' : 'Wumpus?') : '';
        return `<button type="button" data-v="${v}" class="${v === dood ? 'dood' : in_ ? 'was' : hulp === 'ja' ? (b.veilig ? 'veilig' : b.zeker ? 'zeker' : '') : ''}${v === hier && !dood ? ' hier' : ''}" ${kan ? '' : 'aria-disabled="true"'} aria-label="Vakje ${v[0]},${v[1]}${txt ? `: ${txt.replace(/<br>/g, ' en ')}` : ''}"><small>${v[0]},${v[1]}</small><span>${txt}</span></button>`;
      }).join('')}</div>`;
      $('[data-opnieuw]', el).disabled = was.length < 2 && !dood;
      meld(el, dood ? 'laat' : klaar ? 'goed' : '', t || (klaar ? 'Je hebt het goud, enkel door na te denken.' : `Je bent in (${hier[0]},${hier[1]}). ${w.wind && w.stank ? 'Je voelt wind en ruikt stank.' : w.wind ? 'Je voelt <b>wind</b>.' : w.stank ? 'Je ruikt <b>stank</b>.' : 'Je merkt niets.'}`), '', `${was.length} van 16 bezocht`);
    };
    keuze($('[data-k]', el), 'Toon wat je kan besluiten', [['nee', 'Besluiten verbergen'], ['ja', 'Besluiten tonen']], 'nee', h => { hulp = h; teken(); });
    el.addEventListener('click', e => {
      if (e.target.closest('[data-opnieuw]')) { was = ['11']; dood = ''; return teken(); }
      const b = e.target.closest('.grot [data-v]'); if (!b || b.getAttribute('aria-disabled')) return; const v = b.dataset.v, wist = besluit(was)[v];
      if (GROT.put.includes(v) || v === GROT.wumpus) { dood = v; teken(wist.zeker ? 'Dood. Dit kon je weten: het volgde uit wat je al gezien had.' : 'Dood. Je wist niet zeker of dit vakje veilig was.'); } else { was = [...was.filter(x => x !== v), v]; teken(wist.veilig || v === GROT.goud ? '' : `Je bent in (${v[0]},${v[1]}). Dat was een gok: je kon nog niet weten of het veilig was.`); }
      $(`[data-v="${v}"]`, el).focus({ preventScroll: true });
    });
    tekst(root, `<h2>Wat deed je precies?</h2>
      <p>In (2,1) voel je wind. Er is dus een put in (2,2) of (3,1). In (1,2) voel je geen wind, dus (2,2) heeft geen put. Samen: de put zit in <b>(3,1)</b>.</p>
      <p>Je hebt die put nooit gezien. Je combineerde twee waarnemingen op verschillende plaatsen met de regels van de grot. Dat is redeneren.</p>
      ${kader('Kennisbank (knowledge base, KB)', '<p>Een verzameling zinnen die de agent voor waar aanneemt: de regels van de wereld en wat hij waarnam. Hij kan er een zin aan toevoegen (<b>tell</b>) en vragen of iets eruit volgt (<b>ask</b>).</p>')}
      <h2>Zeg wat je weet, niet wat je moet doen</h2>
      <p>De kennis staat los van het algoritme dat ermee redeneert. Verandert de wereld, dan pas je enkel de zinnen aan. Dat heet een <b>declaratieve</b> aanpak.</p>
      <p>Daarvoor heb je een taal nodig waarin elke zin een precieze betekenis heeft. In deze les is dat <b>propositielogica</b>.</p>
      ${kader('Kan een taalmodel dit niet?', '<p>De slides tonen een studie waarin een taalmodel leerde redeneren met eenvoudige regels. Het haalde bijna 100 % op vragen zoals in de training. Maakte men de vragen op een andere manier, dan ging het vaak fout. Het had patronen geleerd, niet de redenering.</p>', 'vb')}`);
    check(root, 'Je merkt niets in (1,1). Wat weet je over (1,2) en (2,1)?', [
      ['Allebei veilig', 'Een put zou wind geven, en de Wumpus stank.'], ['Geen put, maar misschien de Wumpus', 'Dan zou je stank ruiken in (1,1).'], ['Nog niets', 'Ook niets merken is een waarneming.'],
    ], 0);
  },
});

/* Extra · Monte Carlo tree search. De cursus heeft hierover geen opgave, dus de oefeningen zijn zelf gemaakt. */
(() => {
  const { over, zettenVan, toeval, ucb1, maakMcts } = Mcts, C = 1.4, START = 7, WIE = ['Blauw', 'Rood'];
  const EXTRA = '<p class="zacht">Extra: deze oefening staat niet in de oefenzitting en is zelf gemaakt.</p>';
  const LES = id => `<a href="#games-${id}">de zelfstudie</a>`;
  const kids = (K, id) => ['1', '2'].map(z => id + z).filter(k => K.has(k));
  const volledig = (K, id) => zettenVan(over(START, id)).every(z => K.has(id + z));
  const naam = id => `“neem ${id.at(-1)}”`, speler_ = w => `<b>${WIE[w].toLowerCase()}</b>`;
  const plaats = ids => plan(new Map(ids.sort().map(id => [id, id ? id.slice(0, -1) : null])), 50, 10, 70);
  /* kn(id) geeft { cls, lijn, klik } */
  const teken = (P, K, kn, aria) => boomSvg(P, new Map([...K.keys()].sort().map(id => {
    const { w, n } = K.get(id), o = kn(id);
    return [id, { cls: o.cls || '', lijn: o.lijn || '', tekst: [`${w}/${n}`, `${over(START, id)} over`], attr: o.klik ? `data-x="${id}" role="button" tabindex="0" aria-label="${id ? `Na ${[...id].map(z => `neem ${z}`).join(', ')}` : 'Wortel'}: ${w}/${n}"` : '' }];
  })), { hk: 40, min: 300, schaal: 1.15, marge: 52, rijen: [0, 1, 2, 3].map(d => WIE[d % 2]), tak: id => id.at(-1) || '', aria }).replace('role="img"', 'role="group"');
  const BREED = 5; // elke opgave heeft evenveel kolommen en rijen, zodat er niets verspringt
  const past = P => Math.round((P.breed - 4 + 10) / 60) === BREED && Math.max(...Object.values(P.plek).map(q => q.d)) === 3;
  const REGELS = 'Er zijn 7 lucifers. Blauw en rood nemen om de beurt 1 of 2 lucifers. Wie de laatste neemt, wint. Blauw is aan zet.';
  const LEES = 'In elke knoop staat <b>gewonnen playouts / alle playouts</b>, en daaronder hoeveel lucifers er nog liggen. Links staat wie er in die rij aan zet is. Het getal op een lijn is het aantal lucifers dat die speler neemt.';
  const ucbTekst = (K, id, o) => { const { w, n } = K.get(id); return `${naam(id)}: ${w}/${n} + 1,4 · √(ln ${o} / ${n}) = <b>${komma(ucb1(w, n, o, C), 2)}</b>`; };

  /* ---- Eén ronde ---- */
  function maakRonde(zaad) {
    for (; ; zaad = Math.floor(Math.random() * 1e9)) {
      const rnd = toeval(zaad), m = maakMcts(START, rnd), q = 7 + Math.floor(rnd() * 5);
      for (let i = 0; i < q; i++) m.ronde();
      const K = m.foto(), r = m.ronde(); if (!r.nieuw || r.blad.length < 1 || !r.zetten.length) continue;
      let duidelijk = true;
      for (let d = 0; d < r.blad.length; d++) { const id = r.blad.slice(0, d), u = kids(K, id).map(k => ucb1(K.get(k).w, K.get(k).n, K.get(id).n, C)); if (u.length > 1 && Math.abs(u[0] - u[1]) < .03) duidelijk = false; }
      const P = plaats([...K.keys(), r.nieuw]); if (duidelijk && past(P)) return { K, r, P };
    }
  }
  function ronde(root) {
    add(root, `<section class="vak"><h2>Opgave</h2><p>${REGELS}</p><p>${LEES}</p><p>Voer één ronde van MCTS uit. Gebruik UCB1 met C&nbsp;=&nbsp;1,4 als selection policy. Weet je niet meer hoe dat gaat? Kijk in ${LES('mcts')}.</p>${EXTRA}</section>`);
    const el = add(root, `<section class="vak spel ruim3">${spelkop('Voer de ronde uit')}<div data-b></div><div class="bericht" role="status"></div><div class="rij"><button type="button" class="p" data-a="doe" style="min-width:200px"></button></div>${spelvoet({ terug: false, los: false, extra: '<button type="button" data-a="nieuw">Andere opgave</button>' })}</section>`);
    let O, nu, fase, plus, K;
    const zeg = (soort, t) => {
      const pad = d => d.length <= nu.length && nu.startsWith(d), hier = $('.schuif', el)?.scrollLeft || 0;
      $('[data-b]', el).innerHTML = teken(O.P, K, id => {
        const kind = fase === 0 && id && id.slice(0, -1) === nu, op = pad(id);
        return { cls: fase ? (plus.has(id) ? 'doel' : op ? 'wacht' : '') : id === nu ? 'nu' : kind ? 'wacht' : '', lijn: id && op ? 'pad' : '', klik: kind || fase === 1 && op };
      }, 'Boom van MCTS. De blauwe knopen kan je aanklikken.');
      $('.schuif', el).scrollLeft = hier;
      const b = $('[data-a=doe]', el); b.textContent = fase ? 'Controleer' : 'Voeg hier een kind toe'; b.disabled = fase === 2;
      $('[data-opnieuw]', el).disabled = !fase && !nu && !soort;
      meld(el, soort, t);
    };
    const begin = () => { nu = ''; fase = 0; plus = new Set(); K = new Map([...O.K].map(([k, v]) => [k, { ...v }])); zeg('', '<b>Selection.</b> Je staat in de wortel. Klik op het kind dat UCB1 kiest, of voeg hier een kind toe.'); };
    const klik = id => {
      if (fase === 1) {
        const k = K.get(id); if (plus.has(id)) { plus.delete(id); k.w--; } else { plus.add(id); k.w++; }
        return zeg('', WINT());
      }
      if (fase || id.slice(0, -1) !== nu || !id) return;
      if (!volledig(K, nu)) return zeg('laat', 'Van deze knoop staan nog niet alle kinderen in de boom. Selection stopt dan hier.');
      const o = K.get(nu).n, k = kids(K, nu), u = k.map(q => ucbTekst(K, q, o)).join('<br>'), goed = O.r.blad.startsWith(id);
      if (goed) nu = id;
      zeg(goed ? 'goed' : 'laat', `${goed ? `Juist, ${naam(id)} heeft de hoogste UCB1.` : 'Dat kind heeft niet de hoogste UCB1.'}<br>${u}${goed ? '<br>Hoe ga je hier verder?' : ''}`);
    };
    const WINT = () => `<b>Simulation.</b> ${O.r.zetten.map(([w, k]) => `${WIE[w]} neemt ${k}`).join(', ')}. ${WIE[O.r.wint]} neemt de laatste lucifer en wint.<br><b>Back-propagation.</b> Elke knoop op het pad kreeg al 1 playout bij. Klik op de knopen die ook 1 gewonnen playout bij krijgen.`;
    const doe = () => {
      if (!fase) {
        if (volledig(K, nu)) return zeg('laat', 'Alle kinderen van deze knoop staan al in de boom. Kies met UCB1 een van die kinderen.');
        nu = O.r.nieuw; K.set(nu, { w: 0, n: 0 }); for (let d = 0; d <= nu.length; d++) K.get(nu.slice(0, d)).n++;
        fase = 1; return zeg('', WINT());
      }
      const juist = [...Array(nu.length + 1)].map((_, d) => nu.slice(0, d)).every(id => plus.has(id) === (1 - id.length % 2 === O.r.wint));
      if (juist) { fase = 2; return zeg('goed', `<b>De ronde is klaar.</b> ${WIE[O.r.wint]} won. Een knoop telt de winst van de speler die de zet ernaartoe deed, dus enkel de knopen na een zet van ${speler_(O.r.wint)} krijgen een gewonnen playout bij. De wortel hoort bij rood, want rood deed de vorige zet.`); }
      zeg('laat', `Nog niet juist. ${WIE[O.r.wint]} won. Een knoop telt de winst van de speler die de zet <b>naar</b> die knoop deed. In een rij waar blauw aan zet is, was dat dus rood.`);
    };
    opKnoop($('[data-b]', el), klik);
    el.addEventListener('click', e => { if (e.target.closest('[data-opnieuw]')) return begin(); const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'doe') doe(); if (a === 'nieuw') { O = maakRonde(Math.floor(Math.random() * 1e9)); begin(); } });
    O = maakRonde(3); begin();
  }

  /* ---- UCB1 berekenen ---- */
  function ucb(root) {
    add(root, `<section class="vak"><h2>Opgave</h2><p>Een knoop heeft drie kinderen: A, B en C. Bereken voor elk kind UCB1 met C&nbsp;=&nbsp;1,4, en rond af op twee cijfers na de komma. Welk kind kiest selection?</p><p class="formule">UCB1(n) = ${frac('U(n)', 'N(n)')} + C · √( ${frac('ln N(ouder)', 'N(n)')} )</p><p>U(n) is het aantal gewonnen playouts van kind n, en N(n) het aantal playouts. N(ouder) is het aantal playouts van de ouder.</p>${EXTRA}</section>`);
    const el = add(root, `<section class="vak spel ruim2 hoog">${spelkop('Bereken UCB1', '<span class="zacht" data-o></span>')}<div data-t></div><div class="bericht" role="status"></div><div class="rij"><button type="button" class="p" data-a="check">Controleer</button><button type="button" data-a="toon">Toon uitwerking</button><button type="button" data-a="nieuw">Andere getallen</button></div></section>`);
    let R, o; const L = ['A', 'B', 'C'], u = r => ucb1(r[0], r[1], o, C), beste = () => L[R.map(u).reduce((b, x, i, a) => x > a[b] ? i : b, 0)];
    const zet = r => {
      R = r; o = R.reduce((s, q) => s + q[1], 0); $('[data-o]', el).textContent = `Ouder: ${o} playouts`;
      $('[data-t]', el).innerHTML = tabel(['Kind', 'U/N', 'UCB1'], R.map(([w, n], i) => [`<b>${L[i]}</b>`, `${w}/${n}`, `<input type="text" inputmode="decimal" autocomplete="off" aria-label="UCB1 van kind ${L[i]}" style="max-width:120px">`]), { cls: 'meet vast3' });
      meld(el, '', 'Vul de drie waarden in.');
    };
    const check = () => {
      const v = [...el.querySelectorAll('input')].map(x => x.value.trim() === '' ? NaN : +x.value.trim().replace(',', '.')), ok = v.map((x, i) => Math.abs(x - u(R[i])) < .0101);
      el.querySelectorAll('input').forEach((x, i) => { x.style.borderColor = Number.isNaN(v[i]) ? '' : ok[i] ? 'var(--goed)' : 'var(--laat)'; x.setAttribute('aria-invalid', !ok[i]); });
      const mis = L.filter((_, i) => !ok[i]);
      meld(el, mis.length ? 'laat' : 'goed', mis.length ? `Nog niet juist: ${lijst(mis)}. Gebruik de natuurlijke logaritme (ln), en neem de wortel van de hele breuk.` : `<b>Juist.</b> Selection kiest <b>kind ${beste()}</b>, want dat heeft de hoogste UCB1.`);
    };
    el.addEventListener('click', e => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'check') check();
      if (a === 'toon') meld(el, '', `${R.map(([w, n], i) => `${L[i]}: ${w}/${n} + 1,4 · √(ln ${o} / ${n}) = ${komma(w / n, 2)} + ${komma(C * Math.sqrt(Math.log(o) / n), 2)} = <b>${komma(u(R[i]), 2)}</b>`).join('<br>')}<br>Selection kiest <b>kind ${beste()}</b>.`);
      if (a === 'nieuw') { let r, x; do { r = L.map(() => { const n = 4 + Math.floor(Math.random() * 27); return [1 + Math.floor(Math.random() * (n - 1)), n]; }); o = r.reduce((s, q) => s + q[1], 0); x = r.map(u).sort((p, q) => q - p); } while (x[0] - x[1] < .05); zet(r); }
    });
    el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) check(); });
    zet([[14, 20], [6, 12], [5, 8]]);
    quiz(root, 'Wat verandert er?', [
      { v: 'Je neemt C = 0. Welk kind kiest selection dan?', juist: 0, opties: [['Het kind met het hoogste percentage', 'De tweede term valt weg, dus enkel exploitation blijft over.'], ['Het kind met de minste playouts', 'Dat gebeurt bij een heel grote C, want dan telt vooral exploration.'], ['Een willekeurig kind', 'De eerste term, U(n)/N(n), blijft wel tellen.']] },
      { v: 'Kind A krijgt in deze ronde geen playout, maar B wel. Wat gebeurt er met UCB1 van A?', juist: 1, opties: [['Het blijft gelijk', 'N(A) blijft gelijk, maar N(ouder) stijgt met 1.'], ['Het stijgt een beetje', 'N(ouder) stijgt, dus de tweede term van A wordt groter. Zo komt elk kind ooit weer aan de beurt.'], ['Het daalt een beetje', 'N(ouder) staat in de teller. Als die stijgt, stijgt UCB1.']] },
      { v: 'Kind A wint een playout. Kan UCB1 van A daardoor dalen?', juist: 0, opties: [['Ja', `Het percentage stijgt, maar de exploration daalt omdat N(A) stijgt. Van 5/8 naar 6/9, met een ouder van 40 naar 41 playouts, gaat UCB1 van ${komma(ucb1(5, 8, 40, C), 2)} naar ${komma(ucb1(6, 9, 41, C), 2)}.`], ['Nee', 'Het percentage stijgt wel, maar N(A) stijgt ook. Daardoor wordt de tweede term kleiner.']] },
    ]);
  }

  /* ---- Vind de fout ---- */
  function maakFout(zaad) {
    for (; ; zaad = Math.floor(Math.random() * 1e9)) {
      const rnd = toeval(zaad), m = maakMcts(START, rnd), q = 8 + Math.floor(rnd() * 5);
      for (let i = 0; i < q; i++) m.ronde();
      const K = m.foto(), P = plaats([...K.keys()]), kan = [...K.keys()].filter(id => id && kids(K, id).length); if (!past(P) || kan.length < 3) continue;
      const x = kan[Math.floor(rnd() * kan.length)], echt = { ...K.get(x) }, n = echt.n + (rnd() < .5 ? 1 : -1); if (n < Math.max(1, echt.w)) continue;
      K.get(x).n = n; return { K, P, x, echt };
    }
  }
  function fout(root) {
    add(root, `<section class="vak"><h2>Opgave</h2><p>${REGELS} Deze boom ontstond met MCTS, maar in één knoop staat een fout aantal <b>playouts</b>. Welke knoop is dat?</p><p>${LEES}</p><details><summary>Tip</summary><p>Elke knoop kreeg zijn eerste playout toen hij zelf nieuw was. Elke latere playout ging door naar een van zijn kinderen. Een knoop met kinderen heeft dus <b>1 playout meer</b> dan zijn kinderen samen. Enkel de wortel heeft er evenveel, want die was er al van in het begin.</p></details>${EXTRA}</section>`);
    const el = add(root, `<section class="vak spel ruim2">${spelkop('Klik op de foute knoop')}<div data-b></div><div class="bericht" role="status"></div><div class="rij"><button type="button" data-a="nieuw">Andere boom</button></div></section>`);
    let O, mis, klaar;
    const zeg = (soort, t) => { const hier = $('.schuif', el)?.scrollLeft || 0; $('[data-b]', el).innerHTML = teken(O.P, O.K, id => ({ cls: klaar && id === O.x ? 'doel' : mis.has(id) ? 'afgekeurd' : klaar ? '' : 'wacht', klik: !klaar }), 'Boom van MCTS met één fout'); $('.schuif', el).scrollLeft = hier; meld(el, soort, t); };
    const begin = z => { O = maakFout(z); mis = new Set(); klaar = false; zeg('', 'Vergelijk het aantal playouts van een knoop met dat van zijn kinderen.'); };
    opKnoop($('[data-b]', el), id => {
      if (klaar) return;
      if (id === O.x) {
        const k = kids(O.K, id).map(q => O.K.get(q).n), was = O.K.get(id).n; klaar = true; O.K.get(id).n = O.echt.n;
        return zeg('goed', `<b>Juist.</b> Hier stond ${O.echt.w}/${was}, maar het moet <b>${O.echt.w}/${O.echt.n}</b> zijn. ${k.length > 1 ? `De kinderen hebben samen ${k.join(' + ')} = ${k.reduce((a, b) => a + b)} playouts` : `Het enige kind heeft ${aantal(k[0], 'playout', 'playouts')}`}, en de knoop had er zelf 1 toen hij nieuw was.`);
      }
      mis.add(id);
      zeg('laat', !kids(O.K, id).length ? 'Deze knoop heeft geen kinderen om mee te vergelijken. Zoek een knoop waarvan het aantal niet past bij zijn kinderen.' : id === O.x.slice(0, -1) ? 'Het aantal past hier niet bij de kinderen, maar de fout zit in een van die kinderen. Zoek het kind dat ook niet past bij zijn eigen kinderen.' : 'Het aantal van deze knoop past bij dat van zijn kinderen. Hier zit de fout dus niet.');
    });
    el.addEventListener('click', e => { if (e.target.closest('[data-a]')) begin(Math.floor(Math.random() * 1e9)); });
    begin(5);
  }

  /* ---- Begrip ---- */
  function begrip(root) {
    const T = [['A', 44, 60], ['B', 8, 10], ['C', 3, 10]], o = 80, u = T.map(([, w, n]) => ucb1(w, n, o, C));
    vak(root, 'Opgave', `<p>De tijd van MCTS is op. De wortel heeft drie kinderen:</p>${tabel(['Zet', 'Gewonnen', 'Playouts', 'Percentage'], T.map(([k, w, n]) => [`<b>${k}</b>`, w, n, `${komma(100 * w / n, 0)} %`]), { cls: 'smal meet' })}${EXTRA}`);
    quiz(root, 'Vragen bij de tabel', [
      { v: 'Welke zet speelt MCTS nu?', juist: 0, opties: [['A', 'A heeft de meeste playouts. Selection koos A vaak omdat die zet goed bleef.'], ['B', 'B heeft een hoger percentage, maar met 10 playouts kan dat geluk zijn.'], ['C', 'C heeft het laagste percentage en weinig playouts.']] },
      { v: 'Stel dat er toch nog tijd is voor één ronde. Welk kind kiest UCB1 met C&nbsp;=&nbsp;1,4?', juist: 1, opties: [['A', `UCB1 is ${komma(u[0], 2)} voor A, maar ${komma(u[1], 2)} voor B.`], ['B', `UCB1 is ${komma(u[0], 2)} voor A, ${komma(u[1], 2)} voor B en ${komma(u[2], 2)} voor C.`], ['C', `UCB1 is ${komma(u[2], 2)} voor C, maar ${komma(u[1], 2)} voor B. Ze hebben evenveel playouts, en B wint vaker.`]] },
    ]);
    quiz(root, 'Juist of fout?', [
      ['De zetten die in de simulation gespeeld worden, komen in de boom.', 1, 'Enkel het nieuwe kind uit de expansion komt in de boom. Van de playout onthoud je enkel wie won.'],
      ['MCTS heeft een evaluation function nodig.', 1, 'Een playout loopt tot het einde van het spel, en daar zeggen de regels wie wint.'],
      ['In elke ronde stijgt het aantal playouts van de wortel met 1.', 0, 'Elk pad begint in de wortel, dus back-propagation eindigt daar altijd.'],
      ['Als blauw de playout wint, stijgt het aantal gewonnen playouts in elke knoop op het pad.', 1, 'Dat stijgt enkel in de knopen na een zet van blauw. De andere knopen tellen de winst van rood.'],
      ['MCTS kan een zet missen die het spel meteen beslist.', 0, 'De playouts zijn toevallig en de boom groeit niet overal. Als een zet weinig playouts krijgt, kan het gevaar onopgemerkt blijven.'],
    ].map(([v, juist, uitleg]) => ({ v, juist, uitleg, opties: [['Juist'], ['Fout']] })));
    vragen(root, 'Leg uit in eigen woorden', [
      ['Waarom speelt MCTS de zet met de meeste playouts, en niet die met de hoogste UCB1?', 'UCB1 is hoog bij weinig playouts. Dat is nuttig om te kiezen wat je nog wil onderzoeken. Op het einde onderzoek je niets meer, en wil je de zet waarover je het zekerst bent.'],
      ['Een spel heeft 50 zetten per stelling en duurt 100 ply. Hoeveel stellingen bekijkt één playout, en hoeveel bladeren heeft de hele game tree?', 'Een playout kiest in elke stelling één zet, dus hij bekijkt ongeveer 100 stellingen. De hele game tree heeft ongeveer 50<sup>100</sup> bladeren. Daarom kan je wel veel playouts doen, maar niet de hele boom doorlopen.'],
      ['Waarom kunnen willekeurige playouts een slechte zet goed doen lijken?', 'Stel dat een zet bijna altijd wint, behalve na één sterk antwoord van de tegenspeler. In een willekeurige playout komt dat antwoord weinig voor, dus het percentage is hoog. Een goede tegenspeler vindt het antwoord wel. Meer rondes helpen: in de boom kiest selection voor de tegenspeler steeds vaker dat sterke antwoord.'],
      ['Hoe kan je MCTS verbeteren met kennis over het spel?', 'Je kan een betere playout policy gebruiken, die vaker goede zetten kiest. Je kan een playout ook vroeger stoppen en de stelling dan schatten met een evaluation function (early playout termination).'],
    ]);
  }
  registerOpgave({ id: 'oz3-mcts', zitting: 3, nr: '2.4', titel: 'Monte Carlo tree search (extra)', tabs: [{ id: 'ronde', titel: 'Eén ronde', bouw: ronde }, { id: 'ucb', titel: 'UCB1', bouw: ucb }, { id: 'fout', titel: 'Vind de fout', bouw: fout }, { id: 'begrip', titel: 'Begrip', bouw: begrip }] });
})();

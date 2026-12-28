/* Zelfstudie · deel 7 tot 10: Monte Carlo tree search */
const proc = (w, n) => n ? `${komma(100 * w / n, 0)} %` : '–';
deel('games', 7, 'playouts', 'Schatten door te spelen: playouts', {
  lead: 'Voor sommige spellen bestaat er geen goede evaluation function. Je kan een stelling dan schatten door het spel vanaf daar vaak uit te spelen.',
  bron: 'Russell &amp; Norvig §5.4',
  bouw(root) {
    tekst(root, `<h2>Waar alpha-beta tekortschiet</h2>
      <p>Go wordt gespeeld op een groot bord van 19 bij 19. Alpha-beta heeft daar twee problemen:</p>
      <ul><li><b>Er zijn te veel zetten.</b> In het begin zijn het er 361. Zelfs met pruning geraak je dan maar 4 of 5 ply diep.</li><li><b>Je kan een stelling moeilijk schatten.</b> Het aantal stenen zegt weinig, en tot laat in het spel kan bijna alles nog veranderen.</li></ul>
      <h2>Speel het spel gewoon uit</h2>
      <p>Aan het einde van een spel heb je geen schatting nodig: de regels zeggen wie gewonnen heeft. Speel dus vanaf een stelling veel spellen uit, en tel hoe vaak je wint.</p>
      ${kader('Playout', '<p>Eén spel dat de computer vanaf een stelling helemaal uitspeelt, met zetten voor beide spelers. Dit heet ook een <b>simulation</b> of <b>rollout</b>. De waarde van een stelling is de gemiddelde utility van haar playouts. Kan je enkel winnen of verliezen, dan is dat het percentage gewonnen playouts.</p>')}
      ${kader('Pure Monte Carlo search', '<p>Doe voor elke mogelijke zet evenveel playouts. Speel de zet met het hoogste percentage. De naam verwijst naar het casino van Monte Carlo, omdat het algoritme toeval gebruikt.</p>')}
      <h2>Probeer het</h2>
      <p>Er zijn 7 lucifers. Je neemt er 1 of 2, en wie de laatste neemt, wint. <b class="punt0">Blauw</b> is aan zet. Blauw kan twee zetten doen: neem 1 of neem 2. Welke is de beste?</p>
      <p>Met “10 playouts per zet” speelt de computer 10 spellen uit die beginnen met “neem 1”, en 10 die beginnen met “neem 2”. Na die eerste zet kiezen beide spelers <b>willekeurig</b>. De tabel telt hoe vaak blauw wint. Klik je opnieuw, dan komen de nieuwe playouts erbij.</p>`);
    const el = add(root, `<section class="vak spel">${spelkop('Playouts bij lucifers')}<div class="rij"><button type="button" data-n="1">1 playout per zet</button><button type="button" data-n="10">10 playouts per zet</button><button type="button" data-n="1000">1000 playouts per zet</button></div><div data-t></div><div class="bericht" role="status"></div>${spelvoet({ terug: false, los: false })}</section>`);
    let T, vorig;
    const speel = z => { let r = 7 - z, wie = 1; const l = [z]; while (r) { const k = r > 1 && Math.random() < .5 ? 2 : 1; l.push(k); r -= k; wie = 1 - wie; } return [l, 1 - wie]; }; // wie: wie aan zet is; de vorige nam de laatste
    const teken = () => {
      const n = T[1][1], beste = T[1][0] === T[2][0] ? 0 : T[1][0] > T[2][0] ? 1 : 2;
      $('[data-t]', el).innerHTML = tabel(['Zet van blauw', 'Playouts', 'Gewonnen', 'Percentage'], [1, 2].map(z => [`Neem ${z}`, groep(T[z][1]), groep(T[z][0]), `<b>${proc(...T[z])}</b>`]), { cls: 'smal vast4 meet' });
      $('[data-opnieuw]', el).disabled = !n;
      meld(el, '', !n ? 'Er zijn nog geen playouts.' : `Laatste playout, met het aantal lucifers per beurt: ${vorig[0].map((k, i) => `<span class="punt${i % 2}">${k}</span>`).join(', ')}. ${WIE[vorig[1]]} nam de laatste en wint.`, n ? beste ? `Nu is “neem ${beste}” de beste zet` : 'Nu zijn beide zetten even goed' : '');
    };
    const begin = () => { T = { 1: [0, 0], 2: [0, 0] }; teken(); };
    el.addEventListener('click', e => { if (e.target.closest('[data-opnieuw]')) return begin(); const b = e.target.closest('[data-n]'); if (!b) return; for (let i = 0; i < +b.dataset.n; i++) for (const z of [1, 2]) { vorig = speel(z); T[z][1]++; T[z][0] += vorig[1] === 0; } teken(); });
    begin();
    tekst(root, `<p>Na enkele playouts kan het resultaat nog helemaal fout zijn. Na duizenden zit “neem 1” rond 59&nbsp;% en “neem 2” rond 44&nbsp;%. Neem 1 is ook echt de beste zet: er blijven er dan 6 over, een veelvoud van 3.</p>
      <h2>Willekeurig spelen is niet goed spelen</h2>
      <p>Met willekeurige playouts leer je welke zet het beste is <b>als beide spelers willekeurig spelen</b>. Dat is niet altijd de beste zet tegen een goede speler. Neem dit voorbeeld, waarin MIN na elke zet drie antwoorden heeft:</p>`);
    add(root, `<section class="vak">${tabel(['Zet van MAX', 'Scores na de antwoorden van MIN', 'Gemiddeld', 'Minimax'], [['A', '+1, +1, −1', '<b>0,33</b>', '−1'], ['B', '0, 0, 0', '0', '<b>0</b>']], { cls: 'smal' })}</section>`);
    tekst(root, `<p>Willekeurige playouts kiezen A. Een goede tegenspeler vindt het ene antwoord dat −1 geeft, dus B is beter.</p>
      ${kader('Playout policy', '<p>De regel die in een playout de zetten kiest. Een goede playout policy kiest vaker goede zetten. Je kan ze zelf bedenken, zoals “bekijk bij schaken eerst zetten die een stuk slaan”, of ze laten leren door een neural network dat tegen zichzelf speelt.</p>')}`);
    check(root, 'Waarom heeft een playout geen evaluation function nodig?', [
      ['Omdat hij pas stopt als het spel gedaan is', 'De regels van het spel geven dan de echte uitslag.'], ['Omdat hij maar enkele zetten diep gaat', 'Een gewone playout gaat net door tot het einde.'], ['Omdat hij alle zetten bekijkt', 'Een playout kiest in elke stelling maar één zet.'],
    ], 0);
  },
});

deel('games', 8, 'mcts', 'Monte Carlo tree search', {
  lead: 'Pure Monte Carlo search verspilt playouts aan slechte zetten. Monte Carlo tree search onthoudt de resultaten in een boom en speelt vaker de zetten die goed lijken.',
  bron: 'Russell &amp; Norvig §5.4',
  bouw(root) {
    tekst(root, `<h2>Een boom die groeit</h2>
      <p>Monte Carlo tree search (<b>MCTS</b>) begint met enkel de wortel: de stelling waarin je nu een zet moet kiezen. In elke ronde komt er één knoop bij en speelt het algoritme één playout. In elke knoop staan twee getallen:</p>
      <p class="formule"><b>gewonnen playouts / alle playouts</b> die door deze knoop gingen</p>
      ${kader('Voor wie tellen we?', '<p>Een knoop telt de winst van de speler die de zet <b>naar</b> die knoop deed. Is blauw aan zet, dan tonen de kinderen dus hoe vaak <b>blauw</b> won. Zo kan elke speler gewoon het kind kiezen dat voor hem het beste is.</p>', 'let')}
      <h2>Vier stappen per ronde</h2>
      <ol><li><b>Selection.</b> Begin in de wortel en kies telkens een kind, tot je bij een knoop komt waarvan nog niet alle kinderen in de boom staan. De regel waarmee je kiest, heet de <b>selection policy</b>. Die zie je in het volgende deel.</li><li><b>Expansion.</b> Voeg één nieuw kind toe aan die knoop, met 0/0.</li><li><b>Simulation.</b> Speel vanaf het nieuwe kind één playout. De zetten van die playout komen <b>niet</b> in de boom.</li><li><b>Back-propagation.</b> Ga van het nieuwe kind terug naar de wortel. Tel in elke knoop 1 playout bij, en 1 gewonnen playout als de speler van die knoop won.</li></ol>
      <h2>Stap voor stap</h2>
      <p>We spelen lucifers met 7 stuks, en blauw is aan zet. Er zijn al 9 rondes gespeeld. Onder de breuk staat hoeveel lucifers er nog liggen. Links staat wie er in die rij aan zet is. Het getal op een lijn is het aantal lucifers dat die speler neemt.</p>`);
    const m = maakMcts(7, toeval(9)); for (let i = 0; i < 9; i++) m.ronde();
    const st = [{ t: 'De boom na 9 rondes. De twee kinderen van de wortel zijn de zetten van blauw: neem 1 of neem 2.', K: m.foto() }];
    for (let q = 10; q < 12; q++) {
      const voor = m.foto(), r = m.ronde(), na = m.foto(), pad = [...Array(r.id.length + 1)].map((_, d) => r.id.slice(0, d)), nul = new Map(voor); if (r.nieuw) nul.set(r.nieuw, { w: 0, n: 0 });
      const kop = n => `<span class="zacht">Ronde ${q}</span><br><b>${n}.</b> `, naam = id => `“neem ${id.at(-1)}”`;
      st.push({ K: voor, pad: r.blad, nu: r.blad, t: `${kop('Selection')}De selection policy kiest ${lijst([...r.blad].map(z => `“neem ${z}”`))}. Van deze knoop staan nog niet alle kinderen in de boom, dus hier stopt ze.` });
      st.push({ K: nul, pad: r.id, nieuw: r.nieuw, t: `${kop('Expansion')}Het kind ${naam(r.id)} komt erbij, met 0/0.` });
      st.push({ K: nul, pad: r.id, nu: r.id, t: `${kop('Simulation')}${r.zetten.length ? `Speel willekeurig verder: ${r.zetten.map(([w, k]) => `<span class="punt${w}">${WIE[w].toLowerCase()} neemt ${k}</span>`).join(', ')}.` : 'Er liggen geen lucifers meer.'} <b>${WIE[r.wint]} wint.</b>` });
      st.push({ K: na, pad: r.id, op: pad, t: `${kop('Back-propagation')}Elke knoop op het pad krijgt 1 playout bij. De knopen na een zet van ${WIE[r.wint].toLowerCase()} krijgen ook 1 gewonnen playout bij.`, soort: 'goed' });
    }
    const alle = [...st.at(-1).K.keys()].sort(), P = plan(new Map(alle.map(id => [id, id ? id.slice(0, -1) : null])), 50, 10, 70), diep = Math.max(...alle.map(id => id.length));
    const a = stapblad(root, st.map(s => ({ t: s.t, soort: s.soort, fig: boomSvg(P, new Map(alle.filter(id => s.K.has(id)).map(id => { const { w, n } = s.K.get(id); return [id, { cls: id === s.nieuw ? 'nieuw' : id === s.nu ? 'nu' : s.op?.includes(id) ? 'wacht' : '', lijn: id && s.pad?.startsWith(id) ? 'pad' : '', tekst: [`${w}/${n}`, `${over(7, id)} over`] }]; })), { hk: 40, min: 330, schaal: 1.15, marge: 52, rijen: Array.from({ length: diep + 1 }, (_, d) => WIE[d % 2]), tak: id => id.at(-1) || '', aria: 'Boom van Monte Carlo tree search' }) })), { breed: 'breed', min: 190 });
    tekst(root, `<p>De wortel telt de winst van rood, want rood deed de vorige zet. De kinderen van de wortel tellen de winst van blauw.</p>
      <h2>Wanneer stop je?</h2>
      <p>Je herhaalt deze rondes tot de tijd op is. Daarna speel je de zet met de <b>meeste playouts</b>, en niet die met het hoogste percentage. Een zet met 2 van 3 gewonnen heeft 67&nbsp;%, maar dat kan geluk zijn. Een zet met 65 van 100 is veel zekerder.</p>
      <p>De selection policy geeft goede zetten steeds meer playouts. De zet met de meeste playouts heeft daarom bijna altijd ook het hoogste percentage.</p>`);
    check(root, 'Blauw wint een playout. In welke knopen op het pad stijgt het aantal gewonnen playouts?', [
      ['In alle knopen', 'Alle knopen krijgen een playout bij, maar niet allemaal een gewonnen playout.'], ['In de knopen na een zet van blauw', 'Een knoop telt de winst van de speler die de zet ernaartoe deed.'], ['Enkel in het nieuwe kind', 'Het resultaat gaat helemaal terug tot in de wortel.'],
    ], 1);
    return a;
  },
});

deel('games', 9, 'ucb', 'Welke knoop kies je? UCB1', {
  lead: 'De selection policy moet kiezen tussen een zet die goed lijkt en een zet die je nog nauwelijks geprobeerd hebt. UCB1 geeft beide een plaats in één formule.',
  bron: 'Russell &amp; Norvig §5.4',
  bouw(root) {
    tekst(root, `<h2>Twee wensen</h2>
      <ul><li><b>Exploitation:</b> kies de zet die tot nu toe het vaakst won.</li><li><b>Exploration:</b> kies een zet met weinig playouts, omdat je daar nog weinig over weet.</li></ul>
      <p>Doe je enkel aan exploitation, dan geef je een goede zet die eerst pech had nooit een tweede kans. Doe je enkel aan exploration, dan verspil je playouts aan slechte zetten.</p>
      <h2>De formule</h2>
      <p>Bereken UCB1 voor elk kind n en kies het kind met de <b>hoogste</b> waarde.</p>
      <div class="kader"><b>UCB1</b><p class="formule">UCB1(n) = ${frac('U(n)', 'N(n)')} + C · √( ${frac('ln N(ouder)', 'N(n)')} )</p><ul><li>U(n): de som van de utilities van alle playouts door n. Bij winnen of verliezen is dat het aantal gewonnen playouts.</li><li>N(n): het aantal playouts door n.</li><li>N(ouder): het aantal playouts door de ouder van n.</li><li>C: een constante die je zelf kiest.</li></ul></div>
      <p>De eerste term is de <b>exploitation</b>: het percentage gewonnen playouts. De tweede term is de <b>exploration</b>. Die is groot als n weinig playouts heeft, omdat N(n) in de noemer staat. Een kind zonder playouts krijgt altijd voorrang.</p>
      <h2>Verander C</h2>
      <p>De ouder heeft 50 playouts, verdeeld over drie kinderen.</p>`);
    const Kd = [['A', 18, 26], ['B', 10, 16], ['C', 3, 8]], z = demo(root, 'Welk kind wordt gekozen?'), u = add(z, '<div style="margin-top:12px"></div>');
    const g = regelaars(z, [['c', 'C', 0, 3, .1, 1.4]], ({ c }) => {
      const r = Kd.map(([k, w, n]) => [k, w, n, w / n, c * Math.sqrt(Math.log(50) / n)]), t = r.reduce((p, q) => q[3] + q[4] > p[3] + p[4] ? q : p)[0];
      u.innerHTML = tabel(['Kind', 'U/N', 'Exploitation', 'Exploration', 'UCB1'], r.map(([k, w, n, x, y]) => [`<b>${k}</b>`, `${w}/${n}`, komma(x, 3), komma(y, 3), `<b>${komma(x + y, 3)}</b>`]), { cls: 'smal meet', rij: i => r[i][0] === t ? 'hier' : '' }) + `<div class="bericht" style="margin-top:12px"><div>UCB1 kiest <b>kind ${t}</b>. ${{ A: 'Het heeft het hoogste percentage, en C is klein: dit is vooral exploitation.', B: 'Het wint iets minder dan A, maar het heeft minder playouts.', C: 'Het heeft het laagste percentage, maar ook de minste playouts: dit is vooral exploration.' }[t]}</div></div>`;
    }, 1); g.zet({}); z.append(u);
    tekst(root, `<h2>Eén berekening uitgewerkt</h2><p>Voor kind A, met C = 1,4:</p>
      <p class="formule">${frac('18', '26')} + 1,4 · √( ${frac('ln 50', '26')} ) = ${komma(18 / 26, 3)} + 1,4 · ${komma(Math.sqrt(Math.log(50) / 26), 3)} = <b>${komma(ucb1(18, 26, 50, 1.4), 3)}</b></p>
      <p>De theorie raadt C = √2 ≈ 1,4 aan. In de praktijk probeer je meerdere waarden en hou je de beste.</p>
      <h2>Wat gebeurt er na veel rondes?</h2>
      <p>Krijgt een kind veel playouts, dan wordt zijn exploration klein en telt bijna enkel nog het percentage. MCTS met UCB1 als selection policy heet <b>UCT</b> (upper confidence bounds applied to trees). Laat het hier rekenen op 7 lucifers:</p>`);
    const el = add(root, `<section class="vak spel">${spelkop('MCTS aan het werk')}<div class="rij"><button type="button" data-n="1">1 ronde</button><button type="button" data-n="10">10 rondes</button><button type="button" data-n="100">100 rondes</button></div><div data-t></div><div class="bericht" role="status"></div>${spelvoet({ terug: false, los: false })}</section>`);
    let m;
    const teken = () => {
      const o = m.K.get('').n, k = ['1', '2'].map(q => m.K.get(q) || { w: 0, n: 0 }), i = k[0].n === k[1].n ? -1 : k[0].n > k[1].n ? 0 : 1;
      $('[data-t]', el).innerHTML = tabel(['Zet van blauw', 'Playouts', 'Gewonnen', 'UCB1'], k.map((q, j) => [`Neem ${j + 1}`, `<b>${groep(q.n)}</b>`, proc(q.w, q.n), q.n ? komma(ucb1(q.w, q.n, o, 1.4), 3) : '–']), { cls: 'smal vast4 meet' });
      $('[data-opnieuw]', el).disabled = !o;
      meld(el, '', !o ? 'De boom heeft enkel de wortel.' : i < 0 ? 'Beide zetten hebben evenveel playouts.' : `“Neem ${i + 1}” heeft de meeste playouts. Die zet zou MCTS nu spelen.`, `${aantal(m.K.size, 'knoop', 'knopen')} in de boom`, aantal(o, 'ronde', 'rondes'));
    };
    const begin = () => { m = maakMcts(7, Math.random); teken(); };
    el.addEventListener('click', e => { if (e.target.closest('[data-opnieuw]')) return begin(); const b = e.target.closest('[data-n]'); if (!b || m.K.get('').n >= 1e5) return; for (let i = 0; i < +b.dataset.n; i++) m.ronde(); teken(); });
    begin();
    tekst(root, `<p>Na enkele honderden rondes gaan bijna alle playouts naar “neem 1”. Het percentage van die zet stijgt ook boven de 59&nbsp;% uit deel 7, richting 100&nbsp;%. De boom leert namelijk ook welke zetten daarna goed zijn, en speelt dus niet meer willekeurig.</p>`);
    check(root, 'Kind X heeft 5/10 en kind Y heeft 50/100. Welk kind kiest UCB1, met C groter dan 0?', [
      ['X', 'Het percentage is gelijk, maar X heeft minder playouts en dus een grotere exploration.'], ['Y', 'Y is zekerder, maar net daarom is zijn exploration kleiner.'], ['Dat maakt niet uit', 'De exploitation is gelijk, maar de exploration niet.'],
    ], 0);
  },
});

deel('games', 10, 'vergelijken', 'Alpha-beta of MCTS?', {
  lead: 'Beide algoritmes kiezen een zet door vooruit te kijken. Welk van de twee beter werkt, hangt af van het spel.',
  bron: 'Russell &amp; Norvig §5.4',
  bouw(root) {
    tekst(root, `<h2>Hoe ver kom je met hetzelfde werk?</h2>
      <p>Stel dat een spel 32 zetten per stelling heeft en 100 ply duurt. Je hebt tijd om een miljard (10<sup>9</sup>) stellingen te bekijken.</p>`);
    add(root, `<section class="vak">${tabel(['Algoritme', 'Wat lukt er?', 'Waarom?'], [['<b>Minimax</b>', '6 ply diep', '32<sup>6</sup> ≈ 10<sup>9</sup>'], ['<b>Alpha-beta</b>, beste volgorde', '12 ply diep', '32<sup>12/2</sup> ≈ 10<sup>9</sup>'], ['<b>MCTS</b>', '10 miljoen playouts', '10<sup>9</sup> / 100, want een playout telt 100 stellingen']])}</section>`);
    tekst(root, `<p>Een playout kiest in elke stelling maar één zet. De tijd voor een playout groeit dus <b>lineair</b> met de lengte van het spel, en niet exponentieel.</p>
      <h2>Vergelijking</h2>`);
    add(root, `<section class="vak">${tabel(['', 'Alpha-beta', 'MCTS'], [['<b>Schat een stelling met</b>', 'Een evaluation function', 'Het gemiddelde van playouts'], ['<b>Veel zetten per stelling</b>', 'Moeilijk, want je geraakt niet diep', 'Gaat beter, want het bekijkt vooral goede zetten'], ['<b>Fout in de schatting</b>', 'Eén foute waarde kan de keuze veranderen', 'Eén slechte playout valt weg in het gemiddelde'], ['<b>Nieuw spel</b>', 'Je moet eerst een evaluation function bedenken', 'De regels van het spel volstaan'], ['<b>Eén zet die alles beslist</b>', 'Ziet die zeker, als hij binnen de diepte ligt', 'Kan die missen, door het toeval']])}</section>`);
    tekst(root, `<p>MCTS heeft nog een nadeel. Soms ziet een mens meteen wie zal winnen, maar duurt het nog veel zetten. Een playout moet die dan toch allemaal spelen.</p>
      <h2>Combineren</h2>
      <p>Je kan een playout na een aantal zetten afbreken en de stelling dan schatten met een evaluation function, of ze een gelijkspel noemen. Dat heet <b>early playout termination</b>.</p>
      <p>AlphaZero gebruikt MCTS samen met een neural network. Dat netwerk leerde door tegen zichzelf te spelen, en zegt welke zetten veelbelovend zijn. Zo werkt MCTS ook goed voor schaken, waar men lang dacht dat alpha-beta beter was.</p>
      <p>Vooruit spelen, kijken wat het oplevert en daaruit leren welke zetten goed zijn: dat is een vorm van <b>reinforcement learning</b>. Je komt dat opnieuw tegen in <a href="#oz9-q">oefenzitting 9</a>.</p>`);
    quiz(root, 'Welk algoritme kies je?', [
      { v: 'Een nieuw bordspel met 200 zetten per beurt. Je kent enkel de regels.', juist: 1, opties: [['Alpha-beta', 'Je hebt geen evaluation function, en met 200 zetten geraak je niet diep.'], ['MCTS', 'Je hebt enkel de regels nodig, en MCTS kan om met veel zetten.']] },
      { v: 'Een spel met 5 zetten per beurt en een heel goede evaluation function. Eén foute zet kost je het spel.', juist: 0, opties: [['Alpha-beta', 'Je geraakt diep, en je mist binnen die diepte geen enkele beslissende zet.'], ['MCTS', 'MCTS kan die ene beslissende zet missen.']] },
    ]);
  },
});

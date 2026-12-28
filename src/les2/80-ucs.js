/* Les 2 · deel 10 en 11: uniform cost en bidirectioneel zoeken */
/* Uniform cost met late stopping, waarbij elke stad enkel haar beste pad houdt */
function ucsKaart(g, start, doel) {
  let frontier = [start]; const beste = { [start]: 0 }, klaar = [], st = [{ frontier, klaar: [], beste: { ...beste }, t: `Start in <b>${STAD[start]}</b>, met kost 0.` }];
  while (frontier.length) {
    const pad = frontier.shift(), x = pad.at(-1), k = kost(g, pad); klaar.push(x);
    if (x === doel) { st.push({ nu: pad, frontier: [...frontier], klaar: [...klaar], beste: { ...beste }, soort: 'goed', t: `<b>${STAD[x]}</b> staat vooraan, met kost ${k}. Alles wat nog komt, is minstens even duur. Klaar.` }); break; }
    const z = [];
    for (const [y, c] of buren(g, x)) {
      if (klaar.includes(y)) continue;
      const n = k + c, oud = beste[y];
      if (oud !== undefined && oud <= n) { z.push(`${STAD[y]} via hier kost ${n}. Dat is niet beter dan ${oud}.`); continue; }
      if (oud !== undefined) frontier = frontier.filter(p => p.at(-1) !== y);
      beste[y] = n; frontier.push(pad + y);
      z.push(oud !== undefined ? `<b>${STAD[y]}</b> kan voor ${k} + ${c} = ${n}. Dat is beter dan ${oud}, dus het oude pad valt weg.` : `${STAD[y]} kost ${k} + ${c} = ${n}.${y === doel ? ' Dat is het doel, maar we stoppen <b>nog niet</b>.' : ''}`);
    }
    frontier.sort((p, q) => kost(g, p) - kost(g, q));
    st.push({ nu: pad, frontier: [...frontier], klaar: [...klaar], beste: { ...beste }, t: `<b>${STAD[x]}</b> is het goedkoopst (${k}). ${z.join(' ')}` });
  }
  return st;
}
deel(2, 10, 'ucs', 'Uniform cost search', {
  lead: 'Hebben acties verschillende kosten, dan zegt het aantal stappen niet genoeg. Werk altijd het goedkoopste pad eerst uit.',
  bron: 'Russell &amp; Norvig §3.4.2 · Slides 02',
  bouw(root) {
    tekst(root, `<h2>Het idee</h2>
      <p>Breadth-first breidt uit in lagen van gelijke <b>diepte</b>. Uniform cost breidt uit in lagen van gelijke <b>kost</b>. De frontier is gesorteerd op <b>g(n)</b>: de kost van het pad van de start tot n. Buiten AI heet dit het algoritme van <b>Dijkstra</b>.</p>
      <h2>Voorbeeld: van Sibiu naar Boekarest</h2>
      <p>Er zijn twee wegen. Via Fagaras zijn het 2 stappen, via Rimnicu Vilcea en Pitesti zijn het er 3. Het getal naast een stad is de beste kost tot nu toe.</p>`);
    const st = ucsKaart(SIBIU, 'S', 'B').map(s => ({ ...s, fig: kaartSvg(SIBIU, { pad: s.nu || '', bij: x => s.beste[x] ?? '', punt: x => x === s.nu?.at(-1) ? (s.soort ? 'doel nu' : 'nu') : s.klaar.includes(x) ? 'op' : s.frontier.some(p => p.at(-1) === x) ? 'kan' : '' }), rest: `<h3 class="kopje">Frontier</h3><div class="bogen">${s.frontier.map(p => `<span>${STAD[p.at(-1)]} ${kost(SIBIU, p)}</span>`).join('') || '<span>leeg</span>'}</div>` }));
    const stop = stapblad(root, st, { min: 100 });
    tekst(root, `<p>Na Fagaras kennen we al een weg van 310 mijl. Toch zoeken we verder, want Pitesti staat op 177. Zo vinden we de weg van 278 mijl. Met early stopping was het 310 geworden.</p>
      ${kader('Waarom is het goedkoopste pad gevonden?', '<p>Staat het doel vooraan, dan zijn alle andere paden in de frontier minstens even duur. Langer worden ze nooit goedkoper. Er kan dus niets beters meer komen.</p>')}
      <h2>Op de graaf uit de les</h2>
      <p>Het getal bij elk pad is de kost. Het goedkoopste pad in de frontier is telkens als eerste aan de beurt.</p>`);
    const stop2 = zoekDemo(root, 'ucs');
    tekst(root, `<h2>Omlopen of erdoor?</h2>
      <p>In dit park kost een stap naar een leeg vakje 1, naar <b>gras</b> 4 en naar <b>water</b> 10. Vergelijk beide strategieën. Teken daarna zelf gras, water en muren.</p>`);
    const stop3 = doolhof(root, { kaart: PARK, soorten: ['ucs', 'bfs'], terrein: true });
    tekst(root, '<p>Breadth-first telt enkel stappen en loopt recht door het water. Uniform cost neemt een omweg met meer stappen, maar een lagere kost.</p>');
    oordeel(root, [['Complete?', 'Ja', 'Als b eindig is en elke stap minstens ε kost, met ε &gt; 0.'], ['Optimal?', 'Ja', 'Met late stopping, onder dezelfde voorwaarde.'], ['Tijd', 'O(b<sup>1 + ⌊C*/ε⌋</sup>)', 'C* is de kost van de beste oplossing.'], ['Geheugen', 'O(b<sup>1 + ⌊C*/ε⌋</sup>)', 'De frontier houdt alle lagen bij.']]);
    tekst(root, `<h2>Die exponent, stap voor stap</h2>
      <p>De beste oplossing kost C*. Elke stap kost minstens ε. Een pad met kost C* heeft dus hoogstens C*/ε stappen. De haakjes ⌊ ⌋ betekenen: rond af naar beneden. De 1 komt erbij omdat we pas testen als we het doel uit de frontier halen.</p>
      <p>Voorbeeld: C* = 10 en ε = 2 geeft ⌊10/2⌋ + 1 = 6. De boom wordt dan hoogstens 6 lagen diep bekeken.</p>
      <p>Dat kan veel meer zijn dan b<sup>s</sup>. Uniform cost volgt soms eerst lange reeksen goedkope stappen voor het één duurdere stap probeert die meteen helpt.</p>
      <h2>Het nadeel</h2>
      <p>Uniform cost zoekt in <b>alle richtingen</b>. Het weet niet waar het doel ligt. Een heuristic lost dat op, in de volgende les.</p>`);
    check(root, 'Waarom moet elke stap minstens ε > 0 kosten?', [
      ['Anders kan het eindeloos gratis stappen blijven zetten', 'Een oneindige reeks stappen van kost 0 komt altijd voor het doel.'],
      ['Anders kan je de frontier niet sorteren', 'Sorteren kan ook met kosten 0.'],
      ['Anders is de tijd te kort', 'Kleine kosten maken het zoeken juist langer.'],
    ], 0);
    return [stop, stop2, stop3];
  },
});

deel(2, 11, 'bidirectioneel', 'Bidirectional search', {
  lead: 'Zoek tegelijk vooruit vanaf de start en achteruit vanaf het doel, tot beide elkaar raken.',
  bron: 'Russell &amp; Norvig §3.4.5',
  bouw(root) {
    tekst(root, '<h2>Waarom helpt dat?</h2><p>Twee kleine search trees zijn veel kleiner dan één grote. Elke kant gaat maar half zo diep: b<sup>s/2</sup> + b<sup>s/2</sup> in plaats van b<sup>s</sup>.</p>');
    const z = demo(root, 'Eén grote of twee kleine', '<p>Hier is b = 10.</p>'), u = add(z, '<div style="margin-top:12px"></div>');
    const toon = ({ s }) => {
      u.innerHTML = `<svg class="beeld cirkels" style="max-width:640px" viewBox="0 0 640 230" role="img" aria-label="Links één grote cirkel rond de start tot aan het doel, rechts twee kleine cirkels die elkaar in het midden raken"><circle class="ring" cx="120" cy="108" r="100"/><circle class="ring" cx="430" cy="108" r="50"/><circle class="ring twee-" cx="530" cy="108" r="50"/>${[[120, 'Start', 120], [220, 'Doel', 248], [430, 'Start', 430], [530, 'Doel', 530]].map(([x, t, tx]) => `<circle class="stip" cx="${x}" cy="108" r="5"/><text x="${tx}" y="${tx === x ? 128 : 108}">${t}</text>`).join('')}</svg>`
        + tabel(['Eén kant: 10<sup>s</sup>', 'Twee kanten: 2 · 10<sup>s/2</sup>', 'Verschil'], [[`<b>${groot(10 ** s)}</b>`, `<b>${groot(2 * 10 ** (s / 2))}</b>`, `${groot(10 ** s / (2 * 10 ** (s / 2)))} keer minder`]]);
    };
    const r = regelaars(z, [['s', 's (diepte oplossing)', 2, 14, 2, 10]], toon, 0); toon(r.v); z.append(u);
    tekst(root, `<h2>Wat heb je nodig?</h2>
      <ul><li>Je moet <b>achteruit</b> kunnen: van een toestand naar haar voorgangers.</li><li>Je moet het doel <b>kennen</b>. “Boekarest” kan. “Een bord waarop schaakmat staat” is moeilijk: er zijn te veel zulke borden.</li><li>Je moet twee frontiers en twee lijsten met bereikte toestanden bijhouden. Is een toestand langs beide kanten bereikt, dan heb je een oplossing.</li></ul>
      <p>De eerste ontmoeting is niet altijd de goedkoopste. Bij verschillende kosten moet je nog even verder zoeken voor je zeker bent.</p>
      <p>Met breadth-first langs beide kanten zijn tijd en geheugen <b>O(b<sup>s/2</sup>)</b>.</p>`);
    check(root, 'Voor welk probleem is bidirectional search het minst geschikt?', [
      ['Een route tussen twee bekende steden', 'Dat past goed: het doel is bekend en je kan achteruit rijden.'],
      ['De 8-puzzel met een vast doelbord', 'Dat past goed: elke zet kan je omkeren.'],
      ['Een bord met 8 dames die elkaar niet aanvallen', 'Je kent het doelbord niet. Dat is net wat je zoekt.'],
    ], 2);
  },
});

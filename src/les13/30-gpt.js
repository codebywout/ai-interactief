/* Les 13 · deel 7 tot 10: van n-grams naar GPT, attention, temperature, beam search */
deel(13, 7, 'gpt', 'Van n-grams naar GPT', {
  lead: 'Een large language model doet nog altijd hetzelfde: het <b>volgende stukje tekst</b> voorspellen. Maar het telt niet meer, het rekent met een neural network.',
  bron: 'Russell &amp; Norvig §24.4–24.5 · Slides 13',
  bouw(root) {
    tekst(root, `<h2>Dezelfde vraag, een ander antwoord</h2>
      <p>Een n-gram model zoekt in een tabel. Zag het precies deze woorden nooit, dan staat er niets. Een <b>large language model</b> (LLM) is een neural network. Het krijgt de vorige woorden als input, en geeft met een <a href="#les12-softmax">softmax</a> een kans voor elk mogelijk volgend woord. Het leert dat “kat” en “poes” op elkaar lijken, en kan dus ook iets zinnigs zeggen over zinnen die het nooit zag.</p>
      <p><b>GPT</b> is een bekende familie van zulke modellen. De letters staan voor:</p>
      <ul><li><b>Generative:</b> het maakt tekst.</li><li><b>Pre-trained:</b> het werd vooraf getraind op enorm veel tekst.</li><li><b>Transformer:</b> de soort neural network, zie deel 8.</li></ul>`);
    add(root, `<section class="vak">${tabel(['', 'n-gram', 'GPT'], [['<b>Voorspelt</b>', 'het volgende woord', 'het volgende token'], ['<b>Kijkt terug naar</b>', 'n − 1 woorden', 'duizenden tokens'], ['<b>Leert door</b>', 'te tellen', 'gradient descent'], ['<b>Nieuwe zinnen</b>', 'kans 0 zonder smoothing', 'kan gelijkaardige woorden gebruiken'], ['<b>Uitleg</b>', 'je kan de tellingen lezen', 'miljarden gewichten']])}</section>`);
    tekst(root, `<h2>Tokens in plaats van woorden</h2>
      <p>Een LLM werkt met <b>tokens</b>: stukjes tekst die vaak voorkomen. Een gewoon woord is meestal één token. Een zeldzaam woord wordt in stukken geknipt. Zo kan het model elk woord aan, ook een woord dat het nooit zag. Elk token krijgt een nummer, en die nummers zijn de input. De splitsing hieronder is een vereenvoudigd voorbeeld.</p>`);
    const T = { gewoon: [['De', ' kat', ' zit', ' op', ' de', ' mat'], 'Gewone woorden: elk woord is één token. De spatie hoort bij het token.'], zeldzaam: [['De', ' fiets', 'bel', 'ver', 'zam', 'elaar'], 'Een zeldzaam woord valt uiteen in stukken. Die stukken zijn niet altijd echte lettergrepen.'], fout: [['Ik', ' vi', 'nd', ' di', 't', ' lk', 'ek'], 'Een tikfout geeft veel kleine tokens, maar het model kan er wel mee verder.'] };
    const d = demo(root, 'Knip een zin in tokens', '<div class="keuzes11" data-k></div><div data-u></div>');
    keuze($('[data-k]', d), 'Zin', [['gewoon', 'Gewone zin'], ['zeldzaam', 'Zeldzaam woord'], ['fout', 'Tikfout']], 'gewoon', k => { const [l, t] = T[k]; $('[data-u]', d).innerHTML = `<p class="tokens13">${l.map((x, i) => `<span class="t${i % 3}">${x.replace(' ', '&nbsp;')}</span>`).join('')}</p><p><b>${l.length} tokens.</b> ${t}</p>`; });
    tekst(root, `<p>Dat verklaart enkele zwaktes. Een LLM ziet geen letters maar nummers. Letters tellen of rijmen is daardoor moeilijker dan je denkt, zeker in een taal die minder voorkomt in de tekst waaruit het leerde.</p>
      ${kader('Pre-training', '<p>Neem heel veel tekst van het internet. Verberg telkens het volgende token en laat het netwerk raden. De loss is de cross-entropy uit <a href="#les12-loss">les 12</a>: −ln van de kans op het juiste token. Niemand moet labels geven, want het juiste antwoord staat in de tekst.</p>')}
      <p>Perplexity en cross-entropy meten hetzelfde. Is de gemiddelde loss per token L, dan is de perplexity e<sup>L</sup>. Wie de loss verkleint, verkleint dus ook de perplexity.</p>`);
    check(root, 'Waarom kan een LLM een zin aanvullen die nergens op het internet staat?', [['Het zoekt de zin die er het meest op lijkt en kopieert die', 'Het model bewaart geen lijst van zinnen om in te zoeken.'], ['Het berekent kansen met een netwerk dat verbanden tussen woorden leerde', 'Gelijkaardige woorden leiden tot gelijkaardige voorspellingen.'], ['Het gebruikt Laplace smoothing']], 1);
  },
});

/* Verzonnen scores voor self-attention, telkens vanuit het laatste woord */
const ATT13 = { ziek: [['De', 'kat', 'at', 'de', 'vis', 'niet', 'want', 'ze', 'was', 'ziek'], [0, 3.6, .8, 0, 1.2, .4, .3, 1.2, .5, 1]], bedorven: [['De', 'kat', 'at', 'de', 'vis', 'niet', 'want', 'hij', 'was', 'bedorven'], [0, .8, 1, 0, 3.6, .4, .3, 1.2, .5, 1]] };
deel(13, 8, 'attention', 'Self-attention', {
  lead: 'Het model kiest zelf <b>welke vorige woorden</b> belangrijk zijn, ook als ze ver weg staan.',
  bron: 'Russell &amp; Norvig §24.4 · Slides 13',
  bouw(root) {
    tekst(root, `<h2>Wie is ziek?</h2>
      <p>“De kat at de vis niet, want ze was ziek.” Je weet dat “ziek” over de kat gaat. In “De kat at de vis niet, want hij was bedorven” gaat “bedorven” over de vis. Om zo’n zin te begrijpen, moet je woorden met elkaar verbinden die ver uit elkaar staan.</p>
      ${kader('Self-attention', '<p>Voor elk woord berekent het model een <b>score</b> met elk woord in de tekst. Een softmax maakt van die scores gewichten die optellen tot 1. Daarna neemt het model een gewogen gemiddelde van de vectoren van die woorden. Een woord met een groot gewicht telt zwaar mee.</p>')}
      <p>De scores staan niet vast. Het netwerk leert ze berekenen, met backpropagation. De getallen in dit voorbeeld zijn verzonnen, om het idee te tonen.</p>`);
    const d = demo(root, 'Waar kijkt het laatste woord naar?', '<div class="keuzes11" data-k></div><div data-u></div>');
    keuze($('[data-k]', d), 'Laatste woord', [['ziek', 'ziek'], ['bedorven', 'bedorven']], 'ziek', k => { const [w, s] = ATT13[k], a = softmaxT13(s, 1), top = a.indexOf(Math.max(...a)); $('[data-u]', d).innerHTML = `<div class="att13">${w.map((x, i) => `<span class="${i === top ? 'top' : ''}" style="--a:${Math.round(a[i] * 100)}%"><b>${x}</b><i></i><small>${g13(a[i], 2)}</small></span>`).join('')}</div><p style="margin-top:12px">“${w.at(-1)}” kijkt vooral naar “<b>${w[top]}</b>”.</p>`; });
    tekst(root, `<h2>Waarom is dat zo sterk?</h2>
      <ul><li>Een n-gram model zoekt een <b>exacte</b> rij woorden. Self-attention zoekt woorden die <b>nuttig</b> zijn, waar ze ook staan.</li><li>De vector van een woord verandert door zijn context. “Bank” krijgt een andere vector naast “geld” dan naast “park”.</li><li>Alle woorden kunnen tegelijk berekend worden. Dat gaat snel op een GPU.</li></ul>
      <h2>De transformer</h2>
      <p>Een <b>transformer</b> is een stapel gelijke blokken. In elk blok zit self-attention, gevolgd door een klein <a href="#les12-netwerk">multilayer perceptron</a>. GPT-3 heeft 96 zulke blokken.</p>
      <p>Self-attention kent zelf geen volgorde: het vergelijkt enkel paren woorden. Daarom telt men bij de vector van elk token een tweede vector op, die de <b>positie</b> aangeeft. En om tekst te maken, mag een token bij GPT enkel terugkijken. Anders zou het tijdens het leren het antwoord al zien.</p>`);
    check(root, 'Wat gebeurt er met de scores voor ze gewichten worden?', [['Ze gaan door een softmax', 'Zo zijn de gewichten positief en tellen ze op tot 1.'], ['Ze gaan door een ReLU'], ['De hoogste score wordt 1 en de rest 0', 'Ook andere woorden tellen nog een beetje mee.']], 0);
  },
});

deel(13, 9, 'temperature', 'Temperature', {
  lead: 'Met de <b>temperature</b> stel je in hoe voorspelbaar of verrassend het model schrijft.',
  bron: 'Slides 13 · Formularium 19',
  bouw(root) {
    tekst(root, `<h2>Altijd hetzelfde of telkens anders?</h2>
      <p>Het model geeft elk mogelijk volgend token een score x<sub>i</sub>. De softmax maakt er kansen van, en dan loot je een token. Je kan de scores eerst delen door een getal T, de temperature:</p>
      <p class="formule">p(x<sub>i</sub>) = e<sup>x<sub>i</sub>/T</sup> / Σ<sub>j</sub> e<sup>x<sub>j</sub>/T</sup></p>
      <p>Is T klein, dan worden de verschillen tussen de scores groter. Is T groot, dan worden ze kleiner. Een voorbeeld met verzonnen scores, na “Bij het ontbijt drink ik”:</p>`);
    const W = ['koffie', 'thee', 'melk', 'soep', 'verf'], x = [3, 2.4, 1.5, 0, -2], d = demo(root, 'Draai aan T'), u = add(d, '<div></div>');
    const toon = ({ tp }) => { const p = softmaxT13(x, tp); u.innerHTML = `${kansbalken(W.map((w, i) => [`${w} (${g13(x[i], 1)})`, p[i], g13(p[i], 3), i ? 'dof' : '']))}<p class="regel13" style="margin-top:12px">${tp === 0 ? 'T = 0: alle kans gaat naar de hoogste score.' : tp < 1 ? 'T < 1: waarschijnlijke woorden worden nog waarschijnlijker.' : tp === 1 ? 'T = 1: de gewone softmax van het model.' : tp < 4 ? 'T > 1: onwaarschijnlijke woorden krijgen meer kans.' : 'Hoge T: de kansen liggen dicht bij elkaar.'}</p>`; };
    toon(regelaars(d, [['tp', 'T', 0, 10, .1, 1]], toon, 1).v);
    add(root, `<section class="vak">${tabel(['T', 'Gevolg'], [['T&nbsp;→&nbsp;0', 'alles naar het waarschijnlijkste token: <b>greedy</b>'], ['T &lt; 1', 'veiliger en voorspelbaarder'], ['T = 1', 'de kansen van het model zelf'], ['T&nbsp;→&nbsp;∞', 'elk token even waarschijnlijk']])}</section>`);
    tekst(root, `<p>De formule kan je niet invullen voor T = 0, want dan deel je door 0. Men bedoelt daarmee de limiet: neem gewoon het token met de hoogste score.</p>
      <p>Gebruik een lage T als er één goed antwoord is, en een hogere T voor bijvoorbeeld een gedicht. In de praktijk geeft T = 0 niet altijd exact dezelfde tekst, en bij sommige nieuwe modellen kan je T niet meer instellen.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Twee tokens hebben scores 2 en 0. Wat gebeurt er met de kans van het eerste als T van 1 naar 2 gaat?', juist: 0, uitleg: `Ze zakt van ${g13(softmaxT13([2, 0], 1)[0], 2)} naar ${g13(softmaxT13([2, 0], 2)[0], 2)}.`, opties: [['Ze daalt'], ['Ze stijgt', 'Een hogere T maakt de kansen gelijker.'], ['Ze blijft gelijk']] },
      { v: 'Kan een andere T de volgorde van de tokens veranderen?', juist: 1, uitleg: 'Je deelt alle scores door hetzelfde positieve getal. De hoogste blijft de hoogste.', opties: [['Ja'], ['Nee']] },
    ]);
  },
});

/* Boom van beam search: plaats per rij woorden */
function boom13(B, C) {
  const inB = w => B.some(b => b.w.join(' ').startsWith(w.join(' ')) && b.w.length >= w.length && b.w.slice(0, w.length).join(' ') === w.join(' ')), diep = C[0].w.length, L = []; let l = '', k = '', y = 24;
  Object.entries(BOOM13).forEach(([w, [p, v]]) => { const b = Object.entries(v), y0 = y; b.forEach(([q, [r]]) => { L.push([[w, q], 330, y, r, w]); y += 44; }); L.push([[w], 178, (y0 + y - 44) / 2, p, null]); });
  const pl = Object.fromEntries(L.map(([w, x, yy]) => [w.join(' '), [x, yy]])), S = [44, (y - 44 + 24) / 2];
  L.forEach(([w, x, yy, p, o]) => { if (w.length > diep) return; const [ax, ay] = o ? pl[o] : S, a = inB(w); l += `<path class="boog ${a ? 'dik' : ''}" d="M${ax + (o ? 34 : 30)} ${ay}L${x - 40} ${yy}"/><text class="kans13" x="${(ax + x) / 2 - 3}" y="${(ay + yy) / 2}">${g13(p, 2)}</text>`; k += `<g class="punt ${a ? 'op' : 'dof'}" transform="translate(${x},${yy})"><rect x="-40" y="-15" width="80" height="30" rx="15"/><text>${w.at(-1)}</text></g>`; });
  return `<div class="schuif"><svg class="beeld keten13" style="max-width:460px;--min:290px" viewBox="0 0 380 ${y - 20}" role="img" aria-label="Boom met mogelijke vervolgen">${l}${k}<g class="punt nu" transform="translate(${S})"><rect x="-32" y="-15" width="64" height="30" rx="15"/><text>Ik ga</text></g></svg></div>`;
}
deel(13, 10, 'beam', 'Greedy en beam search', {
  lead: 'Het beste volgende woord leidt niet altijd tot de beste <b>zin</b>.',
  bron: 'Russell &amp; Norvig §24.3.2 en §4.1.3 · Slides 13',
  bouw(root) {
    tekst(root, `<h2>Een zoekprobleem</h2>
      <p>Je zoekt de zin met de hoogste kans. Alle zinnen uitproberen kan niet, want na elk woord kunnen duizenden tokens volgen. Dat is een zoekboom, zoals in <a href="#les2-zoekboom">les 2</a>.</p>
      <ul><li><b>Greedy search</b> neemt telkens het waarschijnlijkste woord en kijkt nooit terug.</li><li><b>Beam search</b> houdt na elke stap de <b>k</b> beste rijen woorden over. k heet de <i>beam width</i>.</li></ul>
      <h2>Vul aan: “Ik ga …”</h2>
      <p>De kansen staan op de lijnen. De kans van een rij woorden is het product van de kansen onderweg.</p>`);
    const G = beam13(1), B = beam13(2), rij = (L, k) => tabel(['Rij woorden', 'Kans', ''], L.C.slice(0, 6).map((c, i) => [c.w.join(' '), `<b>${g13(c.p, 3)}</b>`, [i < k ? 'blijft' : 'weg', i < k ? 'ok' : 'dof']]).concat(Array(Math.max(0, 6 - L.C.length)).fill(['&nbsp;', '', ''])), { cls: 'smal' });
    const stop = stapblad(root, [
      { t: '<b>Greedy, stap 1.</b> “naar” heeft de hoogste kans. De rest vergeten we.', fig: boom13(G[0].B, G[0].C), rest: rij(G[0], 1) },
      { t: '<b>Greedy, stap 2.</b> “huis” is het beste vervolg. Resultaat: “Ik ga naar huis”, met kans 0,5 · 0,4 = <b>0,2</b>.', fig: boom13(G[1].B, G[1].C), rest: rij(G[1], 1) },
      { t: '<b>Beam search met k = 2, stap 1.</b> We houden er twee over: “naar” en “met”.', fig: boom13(B[0].B, B[0].C), rest: rij(B[0], 2) },
      { t: '<b>Beam search, stap 2.</b> Breid beide uit. “Ik ga met vrienden” heeft kans 0,4 · 0,9 = <b>0,36</b>, en wint.', soort: 'goed', fig: boom13(B[1].B, B[1].C), rest: rij(B[1], 2) }], { min: 96 });
    tekst(root, `<p>Greedy koos “naar”, want 0,5 is meer dan 0,4. Maar na “met” volgt een woord dat bijna zeker is. Beam search zag dat, omdat het “met” nog had bewaard.</p>
      <ul><li>Met k = 1 is beam search hetzelfde als greedy search.</li><li>Een grotere k kost meer rekenwerk, en vindt meestal een betere zin.</li><li>Ook beam search geeft <b>geen garantie</b>. De beste zin kan beginnen met een woord dat al vroeg uit de beste k valt.</li></ul>
      <p>Lange zinnen hebben een kleinere kans. Beam search verkiest daarom vaak korte zinnen. Men lost dat op door rekening te houden met de lengte, zoals bij perplexity.</p>`);
    check(root, 'Twee starts: A (0,6) met beste vervolg 0,3, en B (0,4) met beste vervolg 0,5. Wat kiest beam search met k = 2?', [['A, met kans 0,18', 'Vergelijk met B: 0,4 · 0,5.'], ['B, met kans 0,2', '0,4 · 0,5 = 0,2 is meer dan 0,6 · 0,3 = 0,18.'], ['B, met kans 0,9', 'Vermenigvuldig de kansen.']], 1);
    add(root, '<section class="vak"><h2>Oefen verder</h2><p>In <a href="#oz11-genereren">oefenzitting 11</a> gebruik je greedy en beam search met een bigram model.</p></section>');
    return stop;
  },
});

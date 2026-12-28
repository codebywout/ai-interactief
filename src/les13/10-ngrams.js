/* Les 13 · deel 1 tot 4: language models en n-grams */
deel(13, 1, 'taalmodel', 'Wat is een language model?', {
  lead: 'Een <b>language model</b> zegt voor elke tekst hoe waarschijnlijk hij is.',
  bron: 'Russell &amp; Norvig §23.1–23.1.1 · Slides 13',
  bouw(root) {
    tekst(root, `<h2>Welke zin klinkt beter?</h2>
      <p>Vergelijk “de kat ligt in de zetel” met “kat de zetel in ligt de”. Je weet meteen welke zin normaal Nederlands is. Een language model drukt dat uit in kansen: de eerste zin krijgt een veel hogere kans dan de tweede.</p>
      ${kader('Language model', '<p>Een language model is een <b>kansverdeling over teksten</b>. Voor elke rij woorden geeft het een kans P(w₁, w₂, …, w<sub>N</sub>). w<sub>j</sub> is het woord op plaats j, en N is het aantal woorden.</p>')}
      <p>Dat is nuttig voor veel taken:</p>
      <ul><li><b>Voorspellen:</b> welk woord komt er waarschijnlijk na “Ik neem de trein naar”?</li><li><b>Verbeteren:</b> bedoelde iemand “ik wordt” of “ik word”?</li><li><b>Schrijven:</b> kies telkens een waarschijnlijk volgend woord, en er ontstaat een tekst.</li></ul>
      <h2>Het eenvoudigste model: unigrams</h2>
      <p>Tel hoe vaak elk woord voorkomt, en vergeet de volgorde. Dat heet een <b>unigram model</b>. Het doet alsof elk woord onafhankelijk is van de andere:</p>
      <p class="formule">P(w₁, …, w<sub>N</sub>) = P(w₁) · P(w₂) · … · P(w<sub>N</sub>)</p>
      <p>Je kan er teksten mee indelen, met <a href="#les8-naivebayes">naive Bayes</a>. Neem reviews van films. Je telt apart hoe vaak elk woord voorkomt in positieve en in negatieve reviews. De getallen hieronder zijn verzonnen.</p>`);
    const W = { saai: [.002, .02], grappig: [.02, .004], traag: [.003, .015], prachtig: [.015, .001], film: [.05, .05] }, aan = new Set(['grappig', 'film']);
    const d = demo(root, 'Kies de woorden van de review', '<p>+ is een positieve review en − is een negatieve. Vooraf zijn beide even waarschijnlijk: P(+) = P(−) = 0,5.</p>'), kn = add(d, `<div class="rij" style="margin-bottom:12px">${Object.keys(W).map(w => `<button type="button" data-w="${w}">${w}</button>`).join('')}</div>`), u = add(d, '<div></div>');
    const teken = () => { kn.querySelectorAll('button').forEach(b => { const a = aan.has(b.dataset.w); b.className = a ? 'gekozen' : ''; b.setAttribute('aria-pressed', a); }); const p = [0, 1].map(k => [...aan].reduce((q, w) => q * W[w][k], .5)), P = p[0] / (p[0] + p[1]); u.innerHTML = `${tabel(['Woord', 'P(woord | +)', 'P(woord | −)'], Object.entries(W).map(([w, [a, b]]) => [aan.has(w) ? `<b>${w}</b>` : `<span class="zacht">${w}</span>`, [komma(a, 3), aan.has(w) ? '' : 'dof'], [komma(b, 3), aan.has(w) ? '' : 'dof']]), { cls: 'gelijk10 smal' })}<div style="height:12px"></div>${kansbalken([['positief', P, null, 'goed'], ['negatief', 1 - P, null, 'dof']])}`; };
    kn.addEventListener('click', e => { const w = e.target.closest('button')?.dataset.w; if (!w) return; if (!aan.delete(w)) aan.add(w); teken(); }); teken();
    tekst(root, `<p>Je vermenigvuldigt 0,5 met de kansen van alle gekozen woorden. Daarna deel je door de som, zodat beide kansen samen 1 zijn. Het woord “film” verandert niets, want het komt in beide soorten even vaak voor.</p>
      <p>Om tekst te <b>maken</b> is een unigram model slecht. Het kiest elk woord los van het vorige, en geeft iets als “de les in de drinkt student”.</p>`);
    check(root, 'Wat zegt een unigram model over “hond bijt man” en “man bijt hond”?', [['De eerste zin is waarschijnlijker', 'Het model ziet de volgorde niet.'], ['Ze zijn even waarschijnlijk', 'Je vermenigvuldigt dezelfde drie kansen.'], ['De tweede zin is waarschijnlijker', 'Het model ziet de volgorde niet.']], 1);
  },
});

deel(13, 2, 'bigrams', 'Tellen welk woord volgt', {
  lead: 'Kijk naar het <b>vorige</b> woord, en tel wat er meestal op volgt.',
  bron: 'Russell &amp; Norvig §23.1.2 · Slides 13',
  bouw(root) {
    tekst(root, `<h2>Zoals je gsm-toetsenbord</h2>
      <p>Je toetsenbord stelt telkens drie woorden voor. Een eenvoudig toetsenbord telt daarvoor welke woorden vaak na elkaar komen.</p>
      ${kader('n-gram', '<p>Een <b>n-gram</b> is een rij van n woorden die na elkaar staan. Voor n = 1, 2 en 3 zegt men <b>unigram</b>, <b>bigram</b> en <b>trigram</b>.</p>')}
      <p>In “de kat slaapt” zitten twee bigrams: “de kat” en “kat slaapt”. We zetten er ook een teken voor het begin en het einde bij: &lt;bos&gt; (<i>begin of sentence</i>) en &lt;eos&gt; (<i>end of sentence</i>). Zo leert het model ook hoe een zin begint en wanneer hij stopt. In de slides heten ze &lt;start&gt; en &lt;end&gt;.</p>
      <h2>Vier zinnen</h2>
      <p>Dit is ons <b>corpus</b>, de tekst waaruit het model leert. Klik op een woord. Groen is wat erop volgt.</p>`);
    let w = 'de'; const z = add(root, '<section class="vak"></section>'), rijen = [BOS, 'de', 'kat', 'ziet', 'hond', 'vogel', 'een', 'slaapt'];
    const teken = () => { const o = Object.entries(BM.T[w]).sort((a, b) => b[1] - a[1]), n = BM.n(w);
      z.innerHTML = `<h2>Wat volgt op “${esc13(w)}”?</h2>${BM.Z.map(s => `<p class="zin">${s.map((t, i) => t === EOS ? `<span class="${s[i - 1] === w ? 'volgt' : ''}">${esc13(t)}</span>` : `<button type="button" data-w="${esc13(t)}" class="${t === w ? 'dit' : s[i - 1] === w ? 'volgt' : ''}">${esc13(t)}</button>`).join(' ')}</p>`).join('')}<div style="height:10px"></div>${tabel(['Volgend woord', 'Aantal', 'Kans'], [0, 1, 2].map(i => o[i] ? [esc13(o[i][0]), o[i][1], `<b>${o[i][1]}/${n}</b>`] : ['&nbsp;', '', '']), { cls: 'smal gelijk10' })}<p style="margin-top:10px">“${esc13(w)}” komt ${n} keer voor.</p>`; };
    z.addEventListener('click', e => { const b = e.target.closest('[data-w]'); if (!b) return; const i = [...z.querySelectorAll('[data-w]')].indexOf(b); w = b.dataset.w; teken(); z.querySelectorAll('[data-w]')[i].focus({ preventScroll: true }); });
    let was; Vast.plan({ anker: z, n: rijen.length, doe: k => { was ??= w; w = rijen[k]; teken(); }, herstel: () => { w = was; was = null; teken(); } }); teken();
    tekst(root, `${kader('Van aantal naar kans', '<p class="formule">P(w<sub>j</sub> | w<sub>j−1</sub>) = aantal(w<sub>j−1</sub> w<sub>j</sub>) / aantal(w<sub>j−1</sub>)</p><p>Deel hoe vaak het <b>paar</b> voorkomt door hoe vaak het <b>eerste woord</b> voorkomt. Dit is maximum likelihood uit <a href="#les8-tellen">les 8</a>.</p>')}
      <p>Bijvoorbeeld: “de” komt 6 keer voor, en 3 keer volgt “kat”. Dus P(kat | de) = 3/6 = 1/2. De kansen na eenzelfde woord tellen altijd op tot 1.</p>`);
    check(root, 'Wat is P(een | ziet) in dit corpus?', [['1/3', '“ziet” komt 3 keer voor, en één keer volgt “een”.'], ['1', 'Dat is het aantal keer dat “ziet een” voorkomt.'], ['1/22', 'Deel door het aantal keer “ziet”, niet door alle woorden.']], 0);
  },
});

/* Markov chain van het corpus: plaats van de woorden */
const MP13 = { [BOS]: [40, 50], de: [150, 50], kat: [290, 50], slaapt: [398, 50], vogel: [44, 176], hond: [150, 176], ziet: [290, 176], een: [290, 292], [EOS]: [90, 292] };
function keten13(pad = []) {
  const hw = x => Math.max(20, x.length * 4.3 + 11), H = 17; let l = '', t = '', k = '';
  Object.entries(BM.T).forEach(([a, o]) => Object.keys(o).forEach(b => { const q = pad.some(p => p[0] === a && p[1] === b) ? 'goed' : '', [ax, ay] = MP13[a], [bx, by] = MP13[b], kr = a === 'slaapt';
    if (kr) { l += `<path class="boog ${q}" d="M398 67V336H90V318"/><path class="pijl ${q}" d="M90 310l-5 10h10Z"/>`; t += `<text class="kans13" x="398" y="230">1</text>`; return; }
    const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d, r = x => Math.min((hw(x) + 1) / Math.abs(ux || 1e-9), (H + 1) / Math.abs(uy || 1e-9)), s = r(a), e = r(b), px = bx - ux * e, py = by - uy * e;
    l += `<path class="boog ${q}" d="M${ax + ux * s} ${ay + uy * s}L${px - ux * 7} ${py - uy * 7}"/><path class="pijl ${q}" d="M${px} ${py}L${px - ux * 10 - uy * 5} ${py - uy * 10 + ux * 5}L${px - ux * 10 + uy * 5} ${py - uy * 10 - ux * 5}Z"/>`; t += `<text class="kans13" x="${(ax + ux * s + px) / 2}" y="${(ay + uy * s + py) / 2}">${br13(BM.tel(a, b), BM.n(a))}</text>`; }));
  const aan = new Set(pad.flat()); Object.entries(MP13).forEach(([x, [a, b]]) => { k += `<g class="punt ${pad.length && x === pad.at(-1)[1] ? 'nu' : aan.has(x) ? 'op' : ''}" transform="translate(${a},${b})"><rect x="${-hw(x)}" y="${-H}" width="${2 * hw(x)}" height="${2 * H}" rx="${H}"/><text>${esc13(x)}</text></g>`; });
  return `<div class="schuif"><svg class="beeld keten13" style="max-width:520px;--min:300px" viewBox="0 20 440 326" role="img" aria-label="Markov chain van het corpus">${l}${t}${k}</svg></div>`;
}
deel(13, 3, 'markov', 'De kans van een hele zin', {
  lead: 'Vermenigvuldig de kans van elk woord, <b>gegeven het vorige</b>.',
  bron: 'Russell &amp; Norvig §23.1.2 · Slides 13 · Formularium 19',
  bouw(root) {
    tekst(root, `<h2>Eerst exact</h2>
      <p>Met de chain rule uit <a href="#les7-kansen">les 7</a> schrijf je de kans van een zin als een product. Voor elk woord neem je de kans gegeven <b>alle</b> vorige woorden:</p>
      <p class="formule">P(de, kat, slaapt) = P(de) · P(kat | de) · P(slaapt | de, kat)</p>
      <p>Bij lange zinnen gaat dat mis. Het begin van een zin van 20 woorden komt meestal nergens in je corpus voor. Dan kan je niets tellen.</p>
      ${kader('Markov-aanname', '<p>Een n-gram model kijkt enkel naar de laatste <b>n − 1</b> woorden, en vergeet de rest:</p><p class="formule">P(w<sub>j</sub> | w<sub>1:j−1</sub>) = P(w<sub>j</sub> | w<sub>j−n+1:j−1</sub>)</p><p>w<sub>1:j−1</sub> betekent: de woorden 1 tot en met j − 1. Een bigram model (n = 2) kijkt dus enkel naar het vorige woord, een trigram model naar de vorige twee.</p>')}
      <h2>“de kat ziet de vogel”</h2>
      <p>Deze zin staat <b>niet</b> in het corpus van deel 2. Het bigram model kan hem toch een kans geven. Elke pijl hieronder heeft de kans om van het ene woord naar het volgende te gaan. Zo’n figuur heet een <b>Markov chain</b>.</p>`);
    const S = stukken13('de kat ziet de vogel'); let p = 1; const rijen = S.map(([v, w]) => { p *= BM.P(w, v); return [v, w, br13(BM.tel(v, w), BM.n(v)), `1/${Math.round(1 / p)}`, p]; }); rijen.forEach(r => { r[3] = r[4] === 1 ? '1' : Number.isInteger(Math.round(1e6 / r[4]) / 1e6) ? `1/${Math.round(1 / r[4])}` : br13(Math.round(r[4] * 54), 54); });
    const stop = stapblad(root, S.map(([v, w], i) => ({ t: `Van “${esc13(v)}” naar “${esc13(w)}”: kans <b>${rijen[i][2]}</b>.${i === 5 ? ' De zin is af.' : ''}`, soort: i === 5 ? 'goed' : '', fig: keten13(S.slice(0, i + 1)), rest: tabel(['Stap', 'Kans', 'Product'], rijen.map((r, j) => j <= i ? [`${esc13(r[0])} → ${esc13(r[1])}`, r[2], `<b>${r[3]}</b>`] : ['&nbsp;', '', '']), { cls: 'smal' }) })), { min: 60 });
    tekst(root, `<p>De kans van de zin is 1/27 ≈ ${g13(1 / 27)}. Vergeet de laatste stap naar &lt;eos&gt; niet: zonder die stap reken je de kans uit dat een zin zo <b>begint</b>.</p>
      <h2>Lange producten</h2><p>Bij een lange tekst wordt het product zo klein dat een computer het afrondt tot 0. Daarom telt men in de praktijk logaritmes op: ln(a · b) = ln a + ln b.</p>`);
    quiz(root, 'Reken zelf', [
      { v: 'Wat is P(“de kat slaapt”) in dit model?', juist: 1, uitleg: '1 · 1/2 · 1/3 · 1 = 1/6.', opties: [['1/4', 'De zin is één van de vier in het corpus, maar het model vermenigvuldigt bigrams.'], ['1/6'], ['1/2']] },
      { v: 'Hoeveel vorige woorden ziet een 4-gram model?', juist: 1, uitleg: 'n − 1 = 3.', opties: [['4'], ['3'], ['1', 'Dat is een bigram model.']] },
    ]);
    return stop;
  },
});

deel(13, 4, 'genereren', 'Zelf zinnen maken', {
  lead: 'Kies telkens een volgend woord volgens de kansen, en het model <b>schrijft</b>.',
  bron: 'Russell &amp; Norvig §23.1.2 · Slides 13',
  bouw(root) {
    tekst(root, `<h2>Van tellen naar schrijven</h2>
      <p>Begin bij &lt;bos&gt;. Loot een volgend woord volgens de kansen, en ga zo verder tot je &lt;eos&gt; trekt. Een model dat telkens het volgende woord toevoegt op basis van de vorige, heet <b>autoregressive</b>.</p>
      <p>Hieronder leerde het model uit ${CORPUS13.length} zinnen over studenten, een prof en hun buren. Een ★ betekent dat de zin letterlijk in het corpus staat.</p>`);
    let n = 2, zaad = 3; const d = demo(root, 'Laat het model schrijven', '<div class="keuzes11" data-k></div><div data-u></div><div class="rij" style="margin-top:12px"><button type="button" data-n>Nieuwe zinnen</button></div>'), uit = $('[data-u]', d);
    const uitleg = { 1: 'Elk woord staat los van de vorige. Dit is geen zin.', 2: 'Elk paar woorden klopt, maar de zin als geheel vaak niet.', 3: 'De zinnen klinken beter. Ze lijken ook sterk op het corpus.' };
    const teken = () => { const u = rng13(zaad), l = Array.from({ length: 4 }, () => maak13(n, u, 12)); uit.innerHTML = `<ol class="zinnen13">${l.map(s => `<li>${s}${CORPUS13.includes(s) ? ' ★' : ''}</li>`).join('')}</ol><p>${uitleg[n]}</p>`; };
    keuze($('[data-k]', d), 'Model', [[1, 'Unigram'], [2, 'Bigram'], [3, 'Trigram']], 2, v => { n = +v; teken(); });
    $('[data-n]', d).addEventListener('click', () => { zaad++; teken(); });
    tekst(root, `<h2>Waarom geen heel grote n?</h2>
      <p>Met een grotere n onthoudt het model meer context. Maar het aantal mogelijke n-grams groeit enorm. Met een woordenschat van 10 000 woorden zijn er:</p>`);
    add(root, `<section class="vak">${tabel(['n', 'Mogelijke n-grams'], [['1', '10⁴'], ['2', '10⁸'], ['3', '10¹²'], ['5', '10²⁰']], { cls: 'smal gelijk10' })}</section>`);
    tekst(root, `<p>De meeste daarvan zie je nooit, hoeveel tekst je ook verzamelt. Dat heet <b>sparsity</b>. Is n te groot, dan kan het model enkel nog stukken van het corpus overschrijven. Dat is overfitting, zoals in <a href="#les11-overfitting">les 11</a>.</p>
      <h2>Wat een n-gram model nooit leert</h2>
      <p>In “de sleutels van de oude kast in de gang <b>zijn</b> weg” hoort “zijn” bij “sleutels”, acht woorden eerder. Een trigram model ziet enkel “de gang”, en verwacht misschien “is”. De tekst is dus van dichtbij vlot, maar als geheel vaak onzin.</p>`);
    check(root, 'Je kiest altijd het woord met de hoogste kans in het corpus van deel 2. Wat gebeurt er?', [['Je krijgt “de kat slaapt”', 'Na “kat” is “ziet” waarschijnlijker (2/3).'], ['Je krijgt “de kat ziet de kat ziet …” zonder einde', 'Na “ziet” volgt weer “de”, en dan opnieuw “kat”.'], ['Je krijgt elke keer een andere zin', 'Zonder loten krijg je altijd dezelfde tekst.']], 1);
    add(root, '<section class="vak"><h2>Oefen verder</h2><p>In oefenzitting 11 maak je zelf een <a href="#oz11-bigrammen">bigram model</a> en bereken je <a href="#oz11-schaars">hoeveel tekst je nodig hebt</a>.</p></section>');
  },
});

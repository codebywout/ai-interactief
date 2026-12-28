/* Les 13 · deel 5 en 6: smoothing en perplexity */
deel(13, 5, 'smoothing', 'Smoothing: geen kans 0', {
  lead: 'Wat je nooit zag, is daarom nog niet <b>onmogelijk</b>. Smoothing geeft het toch een kleine kans.',
  bron: 'Russell &amp; Norvig §23.1.4 · Slides 13 · Formularium 19',
  bouw(root) {
    const V = BM.V.length, u = BM.uni('slaapt');
    tekst(root, `<h2>“de hond slaapt”</h2>
      <p>Dat is een gewone zin. Maar in het corpus van deel 2 volgt “slaapt” nooit op “hond”. Dus is P(slaapt | hond) = 0/2 = 0. Eén factor 0 maakt de kans van de hele zin 0. Dat is te streng.</p>
      <p>Er is nog een probleem. Zeldzame n-grams zie je maar één of twee keer, en dan hangt de geschatte kans vooral van toeval af. <b>Smoothing</b> maakt de kansen gelijkmatiger. Er zijn drie manieren.</p>
      <h2>1. Laplace: doe er één bij</h2>
      <p>Doe alsof je elk mogelijk paar één keer extra zag.</p>
      <p class="formule">P(w<sub>j</sub> | w<sub>j−1</sub>) = (aantal(w<sub>j−1</sub> w<sub>j</sub>) + 1) / (aantal(w<sub>j−1</sub>) + |V|)</p>
      <p>|V| is de grootte van de <b>woordenschat</b>: het aantal verschillende woorden dat kan volgen. Je telt bij elk van die woorden 1 op, dus moet de noemer met |V| stijgen. Zo blijft de som 1. Hier is |V| = ${V}: zeven woorden en &lt;eos&gt;. Na “hond”:</p>`);
    add(root, `<section class="vak">${tabel(['Volgend woord', 'Zonder smoothing', 'Laplace'], ['ziet', EOS, 'slaapt', 'kat'].map(w => [esc13(w), br13(BM.tel('hond', w), 2), `<b>${BM.tel('hond', w) + 1}/${2 + V}</b>`]).concat([['4 andere woorden', '0', `elk 1/${2 + V}`]]), { cls: 'gelijk10' })}</section>`);
    tekst(root, `<p>P(slaapt | hond) is nu 1/10. Het nadeel zie je ook: “ziet” zakt van 1/2 naar 2/10. Bij een grote woordenschat gaat bijna alle kans naar paren die je nooit zag.</p>
      <h2>2. Backoff: kijk minder ver terug</h2>
      <p>Zag je de trigram nooit of bijna nooit, gebruik dan de bigram. Zag je die ook niet, gebruik dan de unigram. Voor P(slaapt | de, hond) kijk je dus naar P(slaapt | hond), en als dat 0 is naar P(slaapt).</p>
      <h2>3. Linear interpolation: neem een mengsel</h2>
      <p>Gebruik altijd alle modellen samen, elk met een gewicht λ (lambda):</p>
      <p class="formule">P′(w<sub>j</sub> | w<sub>j−2</sub>, w<sub>j−1</sub>) = λ₃ P(w<sub>j</sub> | w<sub>j−2</sub>, w<sub>j−1</sub>) + λ₂ P(w<sub>j</sub> | w<sub>j−1</sub>) + λ₁ P(w<sub>j</sub>)</p>
      <p>De gewichten tellen op tot 1. Je kiest ze met een validation set. Hieronder mengen we enkel de bigram en de unigram, dus λ₁ = 1 − λ₂.</p>`);
    const d = demo(root, 'Meng bigram en unigram'), uit = add(d, '<div></div>'), W = ['ziet', EOS, 'slaapt', 'de'];
    const toon = ({ lb }) => { uit.innerHTML = `${tabel(['Na “hond”', 'Bigram', 'Unigram', 'Mengsel'], W.map(w => [esc13(w), br13(BM.tel('hond', w), 2), `${BM.uni(w)}/${BM.N}`, `<b>${g13(lb * BM.P(w, 'hond') + (1 - lb) * BM.uni(w) / BM.N)}</b>`]), { cls: 'gelijk10 smal' })}<p class="regel13" style="margin-top:10px">P′(slaapt | hond) = ${g13(lb, 1)} · 0 + ${g13(1 - lb, 1)} · ${u}/${BM.N} = <b>${g13((1 - lb) * u / BM.N)}</b></p>`; };
    toon(regelaars(d, [['lb', 'λ₂ (bigram)', 0, 1, .1, .5]], toon, 1).v);
    tekst(root, `<p>Het corpus telt ${BM.N} tokens die je moet voorspellen: alle woorden en vier keer &lt;eos&gt;. We tellen &lt;bos&gt; niet mee, want dat voorspel je nooit. Sommige opgaven tellen het <b>wel</b> mee. Lees dat dus goed na.</p>
      <h2>Woorden die niet bestaan</h2><p>Een woord dat niet in het corpus staat, is <b>out-of-vocabulary</b>. Vaak vervangt men zulke woorden door één speciaal woord, &lt;unk&gt; (<i>unknown</i>), en geeft men dat ook een kans.</p>`);
    quiz(root, 'Reken zelf', [
      { v: 'Woord x komt 6 keer voor, en 2 keer volgt y. De woordenschat telt 14 woorden. Wat is P(y | x) met Laplace?', juist: 0, uitleg: '(2 + 1) / (6 + 14) = 3/20.', opties: [['3/20'], ['2/6', 'Dat is zonder smoothing.'], ['3/7', 'Tel |V| op in de noemer, niet 1.']] },
      { v: 'Met λ₂ = λ₁ = ½, P(y | x) = 0,4 en P(y) = 0,1: wat is P′(y | x)?', juist: 2, uitleg: '½ · 0,4 + ½ · 0,1 = 0,25.', opties: [['0,04', 'Tel op in plaats van te vermenigvuldigen.'], ['0,5'], ['0,25']] },
    ]);
  },
});

deel(13, 6, 'perplexity', 'Perplexity: hoe verrast is het model?', {
  lead: 'Perplexity meet hoe goed een model een tekst voorspelt. <b>Lager</b> is beter.',
  bron: 'Slides 13 · Formularium 19',
  bouw(root) {
    tekst(root, `<h2>Lange teksten zijn altijd onwaarschijnlijk</h2>
      <p>Elke stap vermenigvuldigt met een getal van hoogstens 1. Hoe langer een tekst, hoe kleiner dus zijn kans. Je kan de kans van een korte en een lange zin daarom niet eerlijk vergelijken. Je wil een <b>gemiddelde per woord</b>.</p>
      ${kader('Perplexity', '<p class="formule">PP(X) = P(X)<sup>−1/N</sup></p><p>X is de tekst en N is het aantal voorspelde woorden. Je neemt dus de N-de machtswortel van 1/P(X).</p>')}
      <h2>Hoe lees je dat getal?</h2>
      <p>Stel dat een model bij elk woord twijfelt tussen 10 woorden die even waarschijnlijk zijn. Elke kans is dan 1/10. Voor een tekst van N woorden is P = (1/10)<sup>N</sup>, en PP = 10. Een perplexity van 10 betekent dus: het model twijfelt gemiddeld alsof het uit <b>10 even goede woorden</b> moet kiezen. Hoe lang de tekst is, maakt niet uit.</p>`);
    const d = demo(root, 'Zinnen vergelijken', '<p>We gebruiken het bigram model van deel 2. N telt &lt;eos&gt; mee en &lt;bos&gt; niet.</p><div class="keuzes11" data-k></div><div data-u></div>');
    const Z = ['de kat slaapt', 'de kat ziet de vogel', 'de hond slaapt'];
    keuze($('[data-k]', d), 'Zin', Z.map((z, i) => [i, z]), 0, i => { const S = stukken13(Z[i]), p = kansZin13(Z[i]), n = S.length; $('[data-u]', d).innerHTML = `${tabel(['Stap', 'Kans'], Array.from({ length: 6 }, (_, j) => S[j] ? [`${esc13(S[j][0])} → ${esc13(S[j][1])}`, [`<b>${br13(BM.tel(...S[j]), BM.n(S[j][0]))}</b>`, BM.tel(...S[j]) ? '' : 'mis']] : ['&nbsp;', '']), { cls: 'smal gelijk10' })}<p style="margin-top:10px">${p ? `P = 1/${Math.round(1 / p)} en N = ${n}. PP = ${Math.round(1 / p)}<sup>1/${n}</sup> = <b>${g13(perp13(p, n), 2)}</b>` : 'P = 0. De perplexity is <b>oneindig</b>. Hier heb je smoothing nodig.'}</p>`; });
    tekst(root, `<p>De tweede zin heeft een veel kleinere kans dan de eerste (1/27 tegenover 1/6). De perplexity verschilt weinig, want die houdt rekening met de lengte.</p>
      <h2>Modellen vergelijken</h2>
      <p>Neem een tekst die geen van de modellen gezien heeft, en bereken voor elk model de perplexity. Het model met de laagste waarde voorspelt die tekst het best. Op de tekst waaruit een model leerde, is de perplexity te rooskleurig.</p>
      ${kader('Let op met N', '<p>Er zijn verschillende afspraken. In het voorbeeld in de slides is N het aantal gewone woorden. Vaak telt men ook &lt;eos&gt; mee, zoals hier. Dan is N gelijk aan het aantal factoren in het product. Kijk altijd wat de opgave vraagt.</p>', 'let')}`);
    quiz(root, 'Reken zelf', [
      { v: 'Een zin heeft kans 1/16 en N = 4. Wat is de perplexity?', juist: 1, uitleg: '16<sup>1/4</sup> = 2.', opties: [['4', 'Neem de vierdemachtswortel van 16, niet 16 / 4.'], ['2'], ['16']] },
      { v: 'Model A heeft perplexity 40 en model B 90, op dezelfde nieuwe tekst. Welk model is beter?', juist: 0, uitleg: 'A is minder verrast door de tekst.', opties: [['A'], ['B', 'Een hogere perplexity betekent meer verrassing.'], ['Dat hangt af van de lengte van de tekst', 'Perplexity is al per woord, en de tekst is dezelfde.']] },
    ]);
  },
});

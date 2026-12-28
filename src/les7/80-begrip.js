/* Les 7 · deel 19: begrip toetsen */
deel(7, 19, 'begrip', 'Begrip toetsen', {
  lead: 'Een Bayesian network is een compacte joint distribution. Je leest er independence uit af, en je berekent er kansen mee.',
  bron: 'Les 7 herhaald',
  bouw(root) {
    add(root, `<section class="vak"><h2>Samenvatting</h2>${tabel(['Vraag', 'Hoe pak je het aan?'], [['<b>Hoeveel parameters?</b>', 'tel 2<sup>k</sup> op voor elke boolean knoop met k ouders'], ['<b>Joint distribution?</b>', 'één factor per knoop: P(x | ouders)'], ['<b>Netwerk maken?</b>', 'oorzaken eerst, en enkel rechtstreekse invloeden'], ['<b>X ⊥ Y | Z?</b>', 'zijn alle paden geblokkeerd?'], ['<b>P(X | e)?</b>', 'schrap irrelevante variabelen, werk de hidden variables één voor één weg, en normaliseer'], ['<b>Toestand nu?</b>', 'filtering met α'], ['<b>Toestand vroeger?</b>', 'smoothing met α · β'], ['<b>Beste pad?</b>', 'Viterbi met μ']])}</section>`);
    const wo = [['Waar'], ['Onwaar']];
    quiz(root, 'Waar of onwaar in het netwerk van de internetstoring?', [['K', 'M', []], ['K', 'M', ['L']], ['K', 'M', ['L', 'S']], ['M', 'L', ['G']]].map(([x, y, w]) => { const p = paden(IN, x, y)[0], d = !!blokkade(IN, p, w); return { v: `${IN.namen[x]} ⊥ ${IN.namen[y]}${w.length ? ` | ${w.map(q => IN.namen[q]).join(', ')}` : ''}`, juist: d ? 0 : 1, uitleg: `Het pad is ${padTekst(IN, p)}. ${padUitleg(IN, p, w)}`, opties: wo }; }), `<span class="zacht">Storing → Geen internet, Kabel los → Geen internet, Storing → Melding, Geen internet → Lou belt</span>`);
    quiz(root, 'Meerkeuze', [
      { v: 'Een boolean knoop heeft drie boolean ouders. Hoeveel parameters heeft die knoop?', juist: 1, uitleg: 'De tabel heeft 2³ rijen, met één getal per rij.', opties: [['3'], ['8'], ['16', 'De kans op onwaar volgt uit de kans op waar, dus die tel je niet mee.']] },
      { v: 'Je voegt een pijl toe aan een netwerk. Wat verandert er?', juist: 0, uitleg: 'Een ontbrekende pijl is een aanname. Met een extra pijl neem je minder aan, en heb je meer parameters nodig.', opties: [['Het netwerk kan minstens evenveel verdelingen voorstellen'], ['Het netwerk kan minder verdelingen voorstellen']] },
      { v: 'Wanneer is een variabele irrelevant voor een query?', juist: 2, uitleg: 'Haar som staat dan achteraan en is 1.', opties: [['Als ze independent is van een van de evidence variables'], ['Als ze geen ouders heeft', 'Zo’n knoop kan een oorzaak van de query zijn.'], ['Als ze geen query of evidence is, en ook geen voorouder daarvan']] },
      { v: 'Wat geeft α(h<sub>t</sub>) in een HMM?', juist: 0, uitleg: 'Na normaliseren krijg je P(h<sub>t</sub> | v tot en met t).', opties: [['De kans op h<sub>t</sub> samen met alle waarnemingen tot en met t'], ['De kans op alle waarnemingen na t'], ['De kans van het beste pad']] },
      { v: 'Waarom is inference in een HMM efficiënt?', juist: 1, uitleg: 'Tussen elke twee knopen is er maar één pad.', opties: [['Omdat je de toestand kent'], ['Omdat het netwerk een polytree is'], ['Omdat er maar twee toestanden zijn', 'Een HMM mag meer toestanden hebben.']] },
    ]);
    vragen(root, 'Leg uit in eigen woorden', [
      ['Wat is explaining away?', 'Twee oorzaken hebben niets met elkaar te maken, maar kunnen hetzelfde gevolg hebben. Zie je het gevolg, dan worden beide waarschijnlijker. Weet je daarna dat de ene oorzaak er is, dan daalt de kans op de andere weer.'],
      ['Waarom teken je pijlen van oorzaak naar gevolg?', 'Dan heeft elke knoop weinig ouders nodig. In een andere volgorde zijn er meer pijlen nodig om dezelfde verdeling voor te stellen, en dus meer parameters.'],
      ['Waarom maakt de volgorde bij variable elimination uit, als het antwoord toch hetzelfde is?', 'Elke variabele die je wegwerkt, geeft een nieuwe factor. In een slechte volgorde krijgt die veel variabelen, en zijn grootte is exponentieel in dat aantal.'],
      ['Wat is het verschil tussen filtering en smoothing?', 'Filtering schat de toestand van nu met alle waarnemingen tot nu. Smoothing schat een vroegere toestand, en gebruikt ook de waarnemingen die daarna kwamen.'],
    ]);
    add(root, '<section class="vak"><h2>Verder oefenen</h2><p>In oefenzitting 6: <a href="#oz6-kerncentrale">de kerncentrale</a>, <a href="#oz6-asbest">asbest en roken</a>, <a href="#oz6-auto">de defecte auto</a>, <a href="#oz6-dseparatie">d-separation</a>, <a href="#oz6-mails">mails</a>, <a href="#oz6-eliminatie">variable elimination</a> en <a href="#oz6-lisp">Freds LISP-dilemma</a>. In oefenzitting 7: <a href="#oz7-eliminatie">kies de volgorde</a>, <a href="#oz7-smoothing">filtering en smoothing</a> en <a href="#oz7-weer">het weer</a>.</p></section>');
  },
});

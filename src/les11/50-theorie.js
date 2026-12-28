/* Les 11 · deel 12 en 13: PAC learning, decision lists */
const nodig11 = (e, d, lnH) => Math.ceil((Math.log(1 / d) + lnH) / e - 1e-9);
deel(11, 12, 'pac', 'Waarom leren werkt', {
  lead: 'Je kent f niet. Toch kan je berekenen hoeveel voorbeelden je nodig hebt om er <b>waarschijnlijk</b> dicht bij te zitten.',
  bron: 'Russell &amp; Norvig §19.5 · Slides 11',
  bouw(root) {
    tekst(root, `<h2>Een slechte hypothesis valt door de mand</h2>
      <p>Een hypothesis heeft 20 % van alle gevallen fout. Hoe groot is de kans dat ze toch een reeks voorbeelden volledig juist heeft? Per voorbeeld is dat 0,8. Voor 10 voorbeelden is het 0,8<sup>10</sup> ≈ ${komma(.8 ** 10, 2)}, en voor 50 voorbeelden nog maar ${komma(.8 ** 50, 6)}. Een slechte hypothesis maakt dus vrij snel een fout, en dan gooi je ze weg.</p>
      <p>Blijft een hypothesis na veel voorbeelden consistent, dan is ze waarschijnlijk niet slecht. Dat is het idee van <b>PAC learning</b>: <i>probably approximately correct</i>.</p>
      ${kader('Definities', '<ul><li><b>error(h)</b> is de kans dat h een nieuw voorbeeld fout heeft.</li><li>h is <b>approximately correct</b> als error(h) ≤ ε. Je kiest zelf een kleine ε (epsilon).</li><li><b>Probably</b> betekent: met kans minstens 1 − δ. Ook δ (delta) kies je zelf klein.</li></ul>')}
      <p>Er is één belangrijke aanname. De nieuwe voorbeelden komen uit <b>dezelfde kansverdeling</b> als de voorbeelden waaruit je leerde. Dat heet <b>stationarity</b>. We nemen ook aan dat f zelf in H zit.</p>
      <h2>De afleiding</h2><p>H<sub>bad</sub> is de verzameling van alle slechte hypotheses, met error &gt; ε. |H| is het aantal hypotheses in H. Hoe groot is de kans dat minstens één slechte hypothesis N voorbeelden overleeft?</p>`);
    const R = [['P(h<sub>b</sub> is juist op 1 voorbeeld) ≤ 1 − ε', 'Een slechte hypothesis h<sub>b</sub> heeft meer dan een deel ε fout.'], ['P(h<sub>b</sub> is juist op N voorbeelden) ≤ (1 − ε)<sup>N</sup>', 'De voorbeelden zijn onafhankelijk, dus vermenigvuldig je de kansen.'], ['P(één uit H<sub>bad</sub> overleeft) ≤ |H<sub>bad</sub>| (1 − ε)<sup>N</sup>', 'De kans dat minstens één overleeft, is hoogstens de som van alle kansen.'], ['… ≤ |H| (1 − ε)<sup>N</sup>', 'Je weet niet hoeveel slechte er zijn, maar zeker niet meer dan |H|.'], ['|H| (1 − ε)<sup>N</sup> ≤ |H| e<sup>−εN</sup> ≤ δ', 'Je wil dat deze kans hoogstens δ is. Omdat 1 − ε ≤ e<sup>−ε</sup>, volstaat het dat |H| e<sup>−εN</sup> ≤ δ.'], ['N ≥ 1/ε (ln 1/δ + ln |H|)', 'Neem de natuurlijke logaritme van beide kanten en los op naar N.']];
    const stop = stapblad(root, R.map(([, t], i) => ({ t, soort: i === R.length - 1 ? 'goed' : '', fig: `<h2>Afleiding</h2><div class="afleid">${R.slice(0, i + 1).map(([f], j) => `<div class="som ${j === i ? 'nu' : ''}">${f}</div>`).join('')}</div>` })), { min: 80 });
    tekst(root, `${kader('Sample complexity', '<p>Zie je minstens</p><p class="formule">N ≥ 1/ε (ln 1/δ + ln |H|)</p><p>voorbeelden, dan heeft een consistente hypothesis met kans minstens 1 − δ een error van hoogstens ε. Dit aantal heet de <b>sample complexity</b>.</p>')}`);
    const d = demo(root, 'Hoeveel voorbeelden?'), u = add(d, '<div></div>');
    const toon = ({ ep, dl, lh }) => { const n = nodig11(ep, dl, lh * Math.LN10); u.innerHTML = `<p class="formule">N ≥ 1/${komma(ep)} · (ln 1/${komma(dl)} + ln 10<sup>${lh}</sup>) → <b>${groot9(n)}</b> voorbeelden</p><p>Met kans minstens ${komma(100 - dl * 100, 0)} % heeft je hypothesis dan hoogstens ${komma(ep * 100, 0)} % fout.</p>`; };
    toon(regelaars(d, [['ep', 'ε', .01, .3, .01, .1], ['dl', 'δ', .01, .3, .01, .05], ['lh', 'log₁₀ |H|', 1, 30, 1, 6]], toon).v);
    tekst(root, `<ul><li>Halveer je <b>ε</b>, dan heb je dubbel zoveel voorbeelden nodig.</li><li><b>δ</b> en <b>|H|</b> staan in een logaritme. Duizend keer meer hypotheses kost je bij ε = 0,1 maar ${nodig11(.1, 1, Math.log(1000))} extra voorbeelden.</li></ul>`);
    quiz(root, 'Even controleren', [
      { v: 'Wat betekent δ = 0,05?', juist: 1, uitleg: 'Hoeveel h fout mag hebben, is ε.', opties: [['h heeft hoogstens 5 % fout', 'Dat is ε.'], ['De kans dat h toch slecht is, is hoogstens 5 %'], ['5 % van de data is noise']] },
      { v: 'Je leerde op foto’s van overdag en gebruikt het systeem ’s nachts. Geldt de garantie nog?', juist: 1, uitleg: 'De nieuwe voorbeelden komen uit een andere kansverdeling. Stationarity klopt niet meer.', opties: [['Ja, als N groot genoeg is'], ['Nee']] },
    ]);
    return stop;
  },
});

const LIJST11 = [['Weer = zon', e => e.Weer === 'zon', true], ['Afstand = lang', e => e.Afstand === 'lang', false], ['Haast = ja', e => e.Haast === 'ja', true], ['Weer = wolken', e => e.Weer === 'wolken', true]];
const lnfac11 = n => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
const lnkdl11 = (n, k) => { let c = 0; for (let i = 0; i <= k; i++) c += cmb11(2 * n, i); return c * Math.log(3) + lnfac11(c); };
deel(11, 13, 'lijsten', 'Decision lists', {
  lead: 'Laat je elke functie toe, dan heb je bijna alle voorbeelden nodig. Met een <b>kleinere hypothesis space</b> leer je sneller.',
  bron: 'Russell &amp; Norvig §19.5 en §19.5.1 · Slides 11',
  bouw(root) {
    tekst(root, `<h2>Alle Boolean functies toelaten</h2>
      <p>Met n Boolean attributes zijn er |H| = 2<sup>2<sup>n</sup></sup> functies. Dan is ln |H| = 2<sup>n</sup> ln 2, en groeit het aantal voorbeelden zoals 2<sup>n</sup>. Maar er bestaan ook maar 2<sup>n</sup> verschillende voorbeelden. Je moet ze dus bijna allemaal zien.</p>
      <p>Dat is logisch. Er is voor elk nieuw voorbeeld altijd een consistente functie die ja zegt, en een andere die nee zegt. Er zijn er zelfs evenveel van beide. Zonder extra voorkeur <b>generaliseer</b> je niet en ben je niet beter dan een opzoektabel.</p>
      <p>Je kan dat op drie manieren oplossen: gebruik voorkennis, verkies <b>eenvoudige</b> hypotheses, of beperk H tot functies die <b>makkelijk te leren</b> zijn. Een voorbeeld van dat laatste zijn decision lists.</p>
      ${kader('Decision list', '<p>Een <b>decision list</b> is een rij tests. Je overloopt ze van boven naar beneden. De eerste test die klopt, geeft het antwoord. Klopt er geen enkele, dan geldt het antwoord op het einde.</p><p>Elke test is een conjunctie van literals. In <b>k-DL</b> heeft elke test hoogstens k literals.</p>')}
      <p>Een literal is een attribute of de ontkenning ervan. Tegenover een boom is de structuur eenvoudiger, want er is maar één weg. De tests zelf mogen ingewikkelder zijn.</p>
      <h2>Een lijst leren</h2>
      <p>Zoek een test waarvan alle voorbeelden <b>dezelfde klasse</b> hebben. Zet hem in de lijst, schrap die voorbeelden en herhaal. Vind je geen zo’n test, dan mislukt het. We nemen opnieuw de twaalf dagen.</p>`);
    let E = [...E11]; const st = LIJST11.map(([n, f, k], i) => { const raak = E.filter(f), over = E.filter(e => !f(e)); const s = { n, k, raak, voor: E, over }; E = over; return s; });
    const lijst = m => `<ol class="regels">${st.slice(0, m).map((s, i) => `<li class="${i === m - 1 && m <= st.length ? 'nu' : ''}">Als <b>${s.n}</b>: ${FB11(s.k)}</li>`).join('')}${m > st.length ? '<li class="nu">Anders: bus</li>' : ''}</ol>`;
    const T = ['Bij zon is het altijd de fiets. Geen enkele andere test met één literal is al zuiver.', 'Nu de zonnige dagen weg zijn, is een lange afstand altijd de bus. In het begin was dat nog niet zo, door dag 3.', 'Van de overige dagen met haast is het altijd de fiets.', 'Er blijft één dag met wolken over, met de fiets.'];
    const stop = stapblad(root, [...st.map((s, i) => ({ t: `<b>${s.n}.</b> ${T[i]}`, fig: `<p class="kopje">Deze test dekt</p>${blok11(s.raak)}<p class="kopje" style="margin-top:12px">Dan blijven over</p>${blok11(s.over)}`, rest: lijst(i + 1) })), { t: 'De overige dagen zijn allemaal met de bus. Dat wordt het antwoord op het einde.', soort: 'goed', fig: `<p class="kopje">Laatste dagen</p>${blok11(E)}<p class="kopje" style="margin-top:12px">Dan blijven over</p>${blok11([])}`, rest: lijst(5) }], { min: 90 });
    const fl = ALLE11.filter(e => (LIJST11.find(l => l[1](e)) || [0, 0, false])[2] !== e.y).length;
    tekst(root, `<p>Elke test heeft maar één literal, dus deze lijst zit in 1-DL. Ze heeft ${fl ? `${fl} van de` : 'zelfs alle'} 36 situaties ${fl ? 'fout' : 'juist'}, terwijl de geleerde boom er ${ALLE11.filter(e => voorspel11(BOOM11, e) !== e.y).length} fout had. Dat is hier een meevaller. Op andere data kan een boom beter zijn.</p>
      <h2>Hoeveel voorbeelden zijn er nodig?</h2>
      <p>Conj(n, k) is de verzameling van alle conjuncties van hoogstens k literals uit n attributes. Het aantal is ongeveer Σ<sub>i ≤ k</sub> C(2n, i) = O(n<sup>k</sup>). C(2n, i) is het aantal manieren om i literals te kiezen uit de 2n mogelijke.</p>
      <p>Elke conjunctie staat in de lijst met antwoord ja, staat erin met antwoord nee, of staat er niet in. Dat zijn 3 mogelijkheden per conjunctie. De volgorde mag je ook nog kiezen:</p>
      <p class="formule">|k-DL(n)| ≤ 3<sup>c</sup> · c! met c = |Conj(n, k)|</p>
      <p>Daaruit volgt ln |H| = O(n<sup>k</sup> log n<sup>k</sup>). Het aantal voorbeelden groeit dus <b>polynomiaal</b> in n, en niet exponentieel.</p>`);
    add(root, `<section class="vak">${tabel(['n', 'Alle Boolean functies', '2-DL'], [10, 20, 30].map(n => [n, groot9(nodig11(.1, .05, 2 ** n * Math.LN2)), `<b>${groot9(nodig11(.1, .05, lnkdl11(n, 2)))}</b>`]))}<p class="zacht" style="margin-top:10px">Bovengrens voor N met ε = 0,1 en δ = 0,05.</p></section>`);
    tekst(root, `<p>Bij n = 10 is de grens voor 2-DL nog hoger, omdat 3<sup>c</sup> · c! een ruime schatting is. Bij grotere n wint 2-DL ruim.</p>
      <p>Elke decision tree van diepte hoogstens k kan je ook als k-DL schrijven: maak van elke weg een test. Zo’n ondiepe boom leer je dus ook met polynomiaal veel voorbeelden.</p>`);
    check(root, 'Waarom leer je sneller met een kleinere H?', [['Er zijn minder slechte hypotheses die toevallig passen', 'Daarom staat |H| in de formule.'], ['De voorbeelden zijn eenvoudiger'], ['f zit dan zeker in H', 'Net niet: door H te beperken kan je f kwijtraken.']], 0);
    return stop;
  },
});

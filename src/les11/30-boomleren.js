/* Les 11 · deel 6 tot 9: een boom leren uit voorbeelden */
const tabE11 = (E = E11, rij = () => '') => tabel(['', ...Object.keys(W11), 'Keuze'], E.map(e => [e.nr, ...Object.keys(W11).map(a => e[a]), `<span class="woord ${e.y ? 'plus' : 'min'}">${FB11(e.y)}</span>`]), { cls: 'smal', rij: i => rij(E[i]) });
const tak11 = (E, a) => `<div class="takken">${W11[a].map(v => { const D = E.filter(e => e[a] === v); return `<div class="tak"><b>${v}</b>${blok11(D)}<p>${D.length ? `${pm11(D)}${H11(D) ? '' : ': zuiver'}` : ''}</p></div>`; }).join('')}</div>`;
deel(11, 6, 'splitsen', 'Een boom leren', {
  lead: 'Kies een goede eerste vraag, verdeel de voorbeelden, en herhaal dat in elke tak.',
  bron: 'Russell &amp; Norvig §19.3.2 · Slides 11',
  bouw(root) {
    tekst(root, '<h2>Twaalf dagen</h2><p>Je kent de boom uit deel 3 nu niet. Je hebt enkel twaalf dagen genoteerd: zes keer de fiets en zes keer de bus.</p>');
    add(root, `<section class="vak">${tabE11()}</section>`);
    tekst(root, `<h2>Vanbuiten leren werkt niet</h2>
      <p>Je kan voor elke rij een aparte weg maken, met een test voor elk attribute. Die boom heeft alle twaalf dagen juist. Maar er zijn 3 · 3 · 2 · 2 = 36 situaties, en over de 24 andere zegt hij niets. Hij onthoudt enkel en <b>generaliseert</b> niet.</p>
      <p>Volgens Ockham’s razor zoek je de <b>kleinste</b> boom die bij de voorbeelden past. De allerkleinste vinden is helaas onhaalbaar veel werk. Daarom gebruik je een <b>greedy</b> aanpak: kies telkens de vraag die nu het beste lijkt, en kom daar niet op terug.</p>
      ${kader('Divide and conquer', '<ol><li>Kies het beste attribute.</li><li>Verdeel de voorbeelden volgens de waarde van dat attribute.</li><li>Herhaal dit in elke tak, met enkel de voorbeelden van die tak.</li></ol>')}
      <h2>Wat is een goede vraag?</h2><p>Een nummer met + is een dag met de fiets, en een nummer met − een dag met de bus. Kies een attribute en kijk hoe de twaalf dagen verdeeld worden.</p>`);
    const T = { Weer: 'Bij zon is het altijd de fiets. Die tak is klaar, en bij regen is het bijna altijd de bus.', Afstand: 'Geen enkele tak is klaar. Wel wijst elke tak een beetje in één richting.', Haast: 'Haast helpt een beetje, maar geen enkele tak is klaar.', Wind: 'Beide takken zijn nog altijd half om half. Je weet dus niets meer dan voordien.' };
    const d = demo(root, 'Kies de eerste test', '<div class="keuzes11" data-k></div><div data-u></div>'); keuze($('[data-k]', d), 'Attribute', Object.keys(W11).map(a => [a, a]), 'Wind', a => { $('[data-u]', d).innerHTML = `${tak11(E11, a)}<p style="margin-top:12px">${T[a]}</p>`; });
    tekst(root, `<p>Een tak is <b>zuiver</b> als al zijn voorbeelden tot dezelfde klasse behoren. Een ideale vraag geeft enkel zuivere takken. Een nutteloze vraag geeft takken met dezelfde verhouding als voordien. Weer lijkt hier de beste keuze. In de volgende delen maken we van dat gevoel een getal.</p>`);
    check(root, 'Een attribute verdeelt 5+ 5− in twee takken: 4+ 4− en 1+ 1−. Hoe goed is het?', [['Goed, want één tak is klein', 'De grootte telt niet. Kijk naar de verhouding.'], ['Nutteloos', 'In elke tak is het nog altijd half om half.'], ['Perfect', 'Dan zouden de takken zuiver zijn.']], 1);
  },
});

deel(11, 7, 'entropy', 'Hoeveel onzekerheid is er?', {
  lead: '<b>Entropy</b> meet in bits hoe onzeker je bent over een antwoord.',
  bron: 'Russell &amp; Norvig §19.3.3 · Slides 11 · Formularium 12',
  bouw(root) {
    tekst(root, `<h2>Wat is een weerbericht waard?</h2>
      <p>In een woestijn is het 99 % van de dagen droog. Een weerbericht vertelt je daar bijna nooit iets nieuws. Ergens waar het de helft van de dagen regent, is hetzelfde bericht veel nuttiger. Hoe <b>minder</b> je vooraf weet, hoe <b>meer</b> informatie het antwoord geeft.</p>
      ${kader('Entropy', '<p>Een vraag heeft mogelijke antwoorden v₁ tot v<sub>n</sub> met kansen P(v<sub>i</sub>). De <b>information content</b> of <b>entropy</b> is:</p><p class="formule">I(P(v₁), …, P(v<sub>n</sub>)) = Σ<sub>i</sub> −P(v<sub>i</sub>) log₂ P(v<sub>i</sub>)</p><p>Je meet ze in <b>bits</b>. Eén bit is de informatie in het antwoord op een ja-neevraag waarvan beide antwoorden even waarschijnlijk zijn.</p>')}
      <p>log₂ x is de macht waartoe je 2 moet verheffen om x te krijgen. Zo is log₂ ½ = −1 en log₂ ¼ = −2. Kansen zijn hoogstens 1, dus hun logaritme is nooit positief. Door het minteken wordt de entropy nooit negatief. Bij kans 0 reken je 0 · log₂ 0 = 0.</p>`);
    const d = demo(root, 'Twee antwoorden', '<p>De kans op ja is p.</p>'), u = add(d, '<div></div>'), kr = Array.from({ length: 101 }, (_, i) => [i / 100, I11(i / 100, 1 - i / 100)]);
    const toon = ({ pj }) => { const h = I11(pj, 1 - pj); u.innerHTML = `${lijnSvg([['', kr]], { x: [0, 1], y: [0, 1], xt: [0, .25, .5, .75, 1], yt: [0, .5, 1], xl: 'p', yl: 'bits', aria: 'Entropy per kans', extra: (X, Y) => `<path class="nu8" d="M${X(pj)} ${Y(0)}V${Y(h)}"/><circle class="pt8" cx="${X(pj)}" cy="${Y(h)}" r="6"/>` })}<p class="formule">I(${komma(pj)}; ${komma(1 - pj)}) = ${pj > 0 ? `−${komma(pj)} · (${komma(Math.log2(pj))})` : '0'} ${pj < 1 ? `− ${komma(1 - pj)} · (${komma(Math.log2(1 - pj))})` : '− 0'} = <b>${komma(h)}</b></p>`; };
    toon(regelaars(d, [['pj', 'p', 0, 1, .01, .5]], toon).v);
    tekst(root, `<ul><li>Bij p = 0,5 is de entropy het grootst: <b>1 bit</b>.</li><li>Bij p = 0 of p = 1 is ze <b>0</b>. Je kent het antwoord al.</li><li>Bij p = 0,99 is ze maar ${komma(I11(.99, .01), 2)}.</li></ul>
      <p>Met meer dan twee antwoorden kan de entropy boven 1 uitkomen. Vier even waarschijnlijke antwoorden geven 4 · (−¼ · (−2)) = <b>2 bits</b>. Je hebt dan ook twee ja-neevragen nodig om het antwoord te vinden.</p>
      <h2>Entropy van voorbeelden</h2>
      <p>In een groep met p positieve en n negatieve voorbeelden is p / (p + n) het deel positieve. De entropy van die groep is:</p>
      <p class="formule">I(p/(p+n), n/(p+n)) = −p/(p+n) log₂ p/(p+n) − n/(p+n) log₂ n/(p+n)</p>`);
    add(root, `<section class="vak">${tabel(['Groep', 'Berekening', 'Entropy'], [[6, 6], [1, 4], [3, 0]].map(([p, n]) => [`${p}+ ${n}−`, `I(${p}/${p + n}, ${n}/${p + n})`, `<b>${komma(I11(p / (p + n), n / (p + n)))}</b>`]), { cls: 'smal' })}</section>`);
    quiz(root, 'Even controleren', [
      { v: 'Welke groep heeft de grootste entropy?', juist: 1, uitleg: 'Half om half geeft 1 bit, hoe groot de groep ook is.', opties: [['9+ 1−'], ['2+ 2−'], ['0+ 50−', 'Een zuivere groep heeft entropy 0.']] },
      { v: 'Een zak heeft 8 knikkers, allemaal met een ander nummer. Je trekt er één. Hoeveel bits is het nummer waard?', juist: 1, uitleg: 'Acht even waarschijnlijke antwoorden: −log₂ ⅛ = 3.', opties: [['1'], ['3'], ['8']] },
    ]);
  },
});

deel(11, 8, 'gain', 'Information gain', {
  lead: 'Kies het attribute dat je onzekerheid het meest doet dalen. Die daling heet de <b>information gain</b>.',
  bron: 'Russell &amp; Norvig §19.3.3 · Slides 11 · Formularium 12',
  bouw(root) {
    tekst(root, `<h2>Voor en na de vraag</h2>
      <p>Voor je iets vraagt, heb je 6+ 6−. De entropy is 1 bit. Na de vraag naar het weer zit je in één van de drie takken. Bereken in elke tak de entropy, en neem het <b>gewogen gemiddelde</b>. Een tak met veel voorbeelden telt zwaarder.</p>
      ${kader('Information gain', '<p>Attribute A verdeelt de voorbeelden in groepen E₁ tot E<sub>v</sub>. Groep E<sub>i</sub> heeft p<sub>i</sub> positieve en n<sub>i</sub> negatieve voorbeelden. Na de test blijft gemiddeld over:</p><p class="formule">R(A) = Σ<sub>i</sub> (p<sub>i</sub> + n<sub>i</sub>)/(p + n) · I(p<sub>i</sub>/(p<sub>i</sub>+n<sub>i</sub>), n<sub>i</sub>/(p<sub>i</sub>+n<sub>i</sub>))</p><p>De winst is het verschil:</p><p class="formule">Gain(A) = I(p/(p+n), n/(p+n)) − R(A)</p>')}
      <p>R staat voor <i>remainder</i>, de rest die je nog niet weet.</p><h2>De gain van Weer</h2>`);
    const g = v => E11.filter(e => e.Weer === v), I = v => H11(g(v)), rij = (v, i) => [v, pm11(g(v)), `${g(v).length}/12`, `<b>${komma(I(v))}</b>`], tab = n => tabel(['Weer', 'Groep', 'Gewicht', 'Entropy'], W11.Weer.slice(0, n).map(rij), { cls: 'smal', rij: i => i === n - 1 && n < 4 ? 'hier' : '' });
    const stop = stapblad(root, [
      { t: '<b>Zon.</b> Drie dagen, altijd de fiets. De groep is zuiver, dus de entropy is 0.', fig: tak11(E11, 'Weer'), rest: tab(1) },
      { t: '<b>Wolken.</b> Vier dagen, half om half. De entropy is 1.', fig: tak11(E11, 'Weer'), rest: tab(2) },
      { t: '<b>Regen.</b> Vijf dagen, met één keer de fiets.', fig: tak11(E11, 'Weer'), rest: tab(3) + regels11([`I(1/5, 4/5) = −0,2 · log₂ 0,2 − 0,8 · log₂ 0,8 = <b>${komma(I('regen'))}</b>`]) },
      { t: 'Neem het gewogen gemiddelde en trek het af van de 1 bit waarmee je begon.', soort: 'goed', fig: tak11(E11, 'Weer'), rest: tab(4) + regels11([`R(Weer) = 3/12 · 0 + 4/12 · 1 + 5/12 · ${komma(I('regen'))} = <b>${komma(rest11(E11, 'Weer', W11))}</b>`, `Gain(Weer) = 1 − ${komma(rest11(E11, 'Weer', W11))} = <b>${komma(gain11(E11, 'Weer', W11))}</b>`]) }], { min: 80 });
    tekst(root, '<h2>Vergelijk alle attributes</h2>');
    const d = demo(root, 'Gain van elk attribute', '<div class="keuzes11" data-k></div><div data-u></div>'); keuze($('[data-k]', d), 'Attribute', Object.keys(W11).map(a => [a, a]), 'Afstand', a => { const V = W11[a].map(v => E11.filter(e => e[a] === v)); $('[data-u]', d).innerHTML = `${tak11(E11, a)}<div style="margin-top:12px">${regels11([`R(${a}) = ${V.map(D => `${D.length}/12 · ${komma(H11(D))}`).join(' + ')} = <b>${komma(rest11(E11, a, W11))}</b>`])}</div>${kansbalken(Object.keys(W11).map(b => [b, gain11(E11, b, W11), komma(gain11(E11, b, W11)), b === a ? '' : 'dof']))}`; });
    tekst(root, '<p>Weer heeft de grootste gain en wordt de wortel. Wind heeft gain 0: beide takken blijven half om half.</p>');
    const wacht = 1 - 6 / 12 * I11(2 / 6, 4 / 6);
    quiz(root, 'Reken zelf', [
      { v: 'Een groep van 6+ 6− wordt verdeeld in 0+ 2−, 4+ 0− en 2+ 4−. Wat is de gain? (I(⅓, ⅔) ≈ 0,918)', juist: 1, uitleg: `Enkel de derde groep is onzuiver: 1 − 6/12 · 0,918 ≈ ${komma(wacht)}.`, opties: [['0,459', 'Dat is R, wat er overblijft.'], [komma(wacht)], ['0,918']] },
      { v: 'Alle takken zijn zuiver. Wat is de gain?', juist: 2, uitleg: 'R(A) = 0, dus je wint alle onzekerheid die er was.', opties: [['0'], ['Altijd 1', 'Enkel als je met 1 bit begon.'], ['De entropy van voor de test']] },
    ]);
    return stop;
  },
});

deel(11, 9, 'algoritme', 'Het volledige algoritme', {
  lead: 'Herhaal het kiezen en verdelen in elke tak. In een tak zijn er vier mogelijke gevallen.',
  bron: 'Russell &amp; Norvig §19.3.2 · Slides 11',
  bouw(root) {
    tekst(root, '<h2>Wat doe je in een tak?</h2>');
    add(root, `<section class="vak">${tabel(['In deze tak zitten …', 'Wat doe je?'], [['<b>+ en −</b>, en er zijn nog attributes', 'Kies het attribute met de grootste gain en verdeel opnieuw.'], ['<b>enkel +</b> of <b>enkel −</b>', 'Klaar. Maak een blad met die klasse.'], ['<b>geen voorbeelden</b>', 'Deze waarde kwam nooit voor. Neem de meerderheid van de knoop erboven.'], ['<b>+ en −</b>, maar geen attributes meer', 'Dezelfde beschrijving heeft verschillende klassen. Neem de meerderheid in deze tak.']])}</section>`);
    tekst(root, `<p>Het laatste geval komt door <b>noise</b>: er staat een fout in de data. Het kan ook dat een belangrijk attribute ontbreekt.</p><h2>De boom voor de twaalf dagen</h2><p>Bij elke knoop staat hoeveel voorbeelden er zitten. Een vraagteken is een tak die nog niet klaar is.</p>`);
    const B = BOOM11, w = B.k.find(x => x[0] === 'wolken')[1], r = B.k.find(x => x[0] === 'regen')[1];
    const gt = E => A => tabel(['Attribute', 'Gain'], A.map(a => [a, komma(gain11(E, a, W11))]).map((x, i, l) => { const m = Math.max(...A.map(a => gain11(E, a, W11))); return [x[0], [`<b>${x[1]}</b>`, gain11(E, A[i], W11) === m ? 'ok' : '']]; }), { cls: 'smal' });
    const stop = stapblad(root, [
      { t: 'Alle twaalf dagen zitten in de wortel. <b>Weer</b> heeft de grootste gain.', fig: boomFig11(B, { stap: 0, tel: true }), rest: gt(B.E)(B.A) },
      { t: 'Bij zon zijn alle dagen positief. Dat wordt een blad. De twee andere takken zijn nog gemengd.', fig: boomFig11(B, { stap: 1, nu: 0, tel: true }), rest: '<p>Weer is gebruikt. In de takken blijven Afstand, Haast en Wind over.</p>' },
      { t: '<b>Wolken.</b> Bereken de gains opnieuw, met enkel deze vier dagen. Afstand is nu perfect.', fig: boomFig11(B, { stap: 2, nu: 1, tel: true }), rest: gt(w.E)(w.A) + '<p style="margin-top:10px">Er was geen dag met wolken en een korte afstand. De knoop erboven heeft 2+ 2−, een gelijke stand. Dan mag je loten. Hier werd het de fiets.</p>' },
      { t: '<b>Regen.</b> Haast verdeelt de vijf dagen perfect. Alle takken zijn klaar.', soort: 'goed', fig: boomFig11(B, { stap: 3, nu: 2, tel: true }), rest: gt(r.E)(r.A) }], { min: 80, breed: 'breed' });
    const mis = ALLE11.filter(e => voorspel11(B, e) !== e.y).length;
    tekst(root, `<h2>Vergelijk met de echte boom</h2>
      <p>De geleerde boom heeft alle twaalf dagen juist, met maar drie tests. De boom uit deel 3, waaruit de voorbeelden komen, heeft er vier. De geleerde boom is dus eenvoudiger.</p>
      <p>Hij is niet helemaal juist. Bij regen, haast en een <b>lange</b> afstand zegt hij fiets, terwijl het de bus moet zijn. Zo’n dag zat niet in de voorbeelden. In totaal heeft hij ${mis} van de 36 situaties fout.</p>
      <p>Wind staat er niet in. Het algoritme had dat attribute niet nodig, en in werkelijkheid speelt het ook geen rol.</p>
      ${kader('Let op', '<p>Het algoritme is greedy. Het vindt meestal een kleine boom, maar niet gegarandeerd de kleinste.</p>', 'let')}`);
    quiz(root, 'Welk geval?', [
      { v: 'In een tak zit 0+ 3−, en er zijn nog twee attributes.', juist: 0, uitleg: 'De tak is zuiver. De overige attributes heb je niet nodig.', opties: [['Maak een blad met −'], ['Verdeel verder']] },
      { v: 'In een tak zit 3+ 1−, en er zijn geen attributes meer.', juist: 1, uitleg: 'De meerderheid is positief.', opties: [['Kies het attribute met de grootste gain', 'Er zijn er geen meer.'], ['Maak een blad met +'], ['Kijk naar de knoop erboven', 'Dat doe je enkel bij een lege tak.']] },
      { v: 'Een tak is leeg. De knoop erboven heeft 2+ 5−.', juist: 1, uitleg: 'Je neemt de meerderheid van de knoop erboven.', opties: [['Maak een blad met +'], ['Maak een blad met −'], ['Laat de tak weg', 'Dan weet de boom niets te zeggen als deze waarde later toch voorkomt.']] },
    ]);
    add(root, '<section class="vak"><h2>Oefen verder</h2><p>In <a href="#oz10-boom">oefenzitting 10</a> leer je een boom voor woorden. Daar kies je de test met de meeste juiste voorbeelden, en niet met de gain.</p></section>');
    return stop;
  },
});

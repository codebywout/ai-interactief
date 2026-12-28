/* Zelfstudie · deel 1 en 2: een spel als zoekprobleem, en minimax */
deel('games', 1, 'spel', 'Zoeken met een tegenspeler', {
  lead: 'Bij een puzzel beslis jij alles. Bij een spel beslist je tegenspeler mee, en die wil dat jij verliest. Daarom heb je een andere manier van zoeken nodig.',
  bron: `${AVI} · Russell &amp; Norvig §5.1`,
  bouw(root) {
    tekst(root, `<h2>Speel eerst zelf</h2>
      <p>Er liggen 7 lucifers op tafel. Jij en de computer nemen om de beurt <b>1 of 2</b> lucifers. Wie de <b>laatste</b> lucifer neemt, wint. Jij begint.</p>`);
    const el = add(root, `<section class="vak spel">${spelkop('Lucifers')}<div data-l style="font-size:34px;line-height:1.4;letter-spacing:.3em;min-height:1.4em" role="img"></div><div class="rij"><button type="button" data-z="1">Neem 1</button><button type="button" data-z="2">Neem 2</button></div><div class="bericht" role="status"></div>${spelvoet({ terug: false, los: false })}</section>`);
    let r, laatste, uit;
    const teken = () => {
      $('[data-l]', el).textContent = '|'.repeat(r); $('[data-l]', el).setAttribute('aria-label', aantal(r, 'lucifer', 'lucifers'));
      el.querySelectorAll('[data-z]').forEach(b => { b.disabled = uit || +b.dataset.z > r; }); $('[data-opnieuw]', el).disabled = r === 7;
      meld(el, uit === 'jij' ? 'goed' : uit ? 'laat' : '', uit === 'jij' ? '<b>Jij wint.</b> Je liet de computer telkens een veelvoud van 3 over.' : uit ? '<b>De computer wint.</b> Hij nam de laatste lucifer. Probeer het opnieuw.' : laatste ? `De computer nam er ${laatste}. Jij bent aan zet.` : 'Jij bent aan zet.', '', aantal(r, 'lucifer over', 'lucifers over'));
    };
    const begin = () => { r = 7; laatste = 0; uit = ''; teken(); };
    el.addEventListener('click', e => {
      if (e.target.closest('[data-opnieuw]')) return begin();
      const b = e.target.closest('[data-z]'); if (!b || uit) return;
      r -= +b.dataset.z; if (!r) uit = 'jij'; else { laatste = r % 3 || 1; r -= laatste; if (!r) uit = 'pc'; } teken();
    });
    begin();
    tekst(root, `<h2>Waarom gewoon zoeken niet werkt</h2>
      <p>Je kan een spel schrijven als een zoekprobleem zoals in les 2: een toestand is wat er op tafel ligt en wie aan zet is, en een actie is een zet. Maar een algoritme zoals breadth-first search zoekt één pad naar het doel. Het kiest dan ook de zetten van je tegenspeler, en het kiest die zo dat <b>jij</b> wint. Een echte tegenspeler doet dat niet.</p>
      <p>Je zoekt dus geen pad, maar een zet die goed blijft <b>wat je tegenspeler ook doet</b>.</p>
      <h2>De onderdelen van een spel</h2>
      <p>De twee spelers heten <b>MAX</b> en <b>MIN</b>. MAX is de speler voor wie we rekenen.</p>`);
    add(root, `<section class="vak">${tabel(['Onderdeel', 'Betekenis', 'Bij lucifers'], [['<b>Toestand</b>', 'Alles wat je moet weten om verder te spelen', 'Het aantal lucifers, en wie aan zet is'], ['<b>Zetten</b>', 'Wat de speler die aan zet is, mag doen', '1 of 2 lucifers nemen'], ['<b>Terminal state</b>', 'Een toestand waarin het spel gedaan is', 'Er liggen 0 lucifers'], ['<b>Utility</b>', 'De score van een terminal state, bekeken door MAX', '+1 als MAX wint, −1 als MIN wint']])}</section>`);
    tekst(root, `${kader('Zero-sum game', '<p>Een spel waarin de winst van de ene speler precies het verlies van de andere is. Eén score volstaat dan voor beide spelers: MAX wil ze zo hoog mogelijk, MIN zo laag mogelijk.</p>')}
      <h2>De game tree</h2>
      <p>Een <b>game tree</b> toont alle manieren waarop het spel kan verlopen. Hieronder zijn er nog 4 lucifers en is MAX aan zet. Het getal in een knoop is het aantal lucifers. Onder een terminal state staat de utility. Links zie je wie in die rij aan zet is. Het getal op een lijn is het aantal lucifers dat die speler neemt.</p>`);
    add(root, `<section class="vak"><h2>Alle spellen met 4 lucifers</h2>${luciferBoom(4, id => over(4, id) ? {} : { cls: id.length % 2 ? 'wacht' : 'afgekeurd', onder: id.length % 2 ? '+1' : '−1' })}</section>`);
    tekst(root, `<p>In een blauw blad nam MAX de laatste lucifer, in een rood blad MIN. Eén zet van één speler heet een <b>ply</b>. Deze boom is dus 4 ply diep.</p>
      <h2>Hoe groot wordt zo’n boom?</h2>
      <p>Zijn er in elke toestand ongeveer b zetten, dan heeft de boom na d ply ongeveer <b>b<sup>d</sup></b> bladeren. Bij schaken is b ongeveer 35, bij Vier op een rij hoogstens 7.</p>`);
    const z = demo(root, 'Aantal bladeren'), u = add(z, '<div style="margin-top:12px"></div>');
    const g = regelaars(z, [['b', 'b', 2, 40, 1, 7], ['d', 'd', 1, 12, 1, 4]], ({ b, d }) => { u.innerHTML = tabel(['b<sup>d</sup>'], [[`<b>${groot(b ** d)}</b>`]]); }, 0); g.zet({}); z.append(u);
    check(root, 'Wat gaat er mis als je een spel oplost met breadth-first search?', [
      ['Het kiest zetten voor je tegenspeler die goed zijn voor jou', 'Het gevonden pad werkt enkel als je tegenspeler meehelpt.'], ['Het vindt nooit een pad naar winst', 'Het vindt vaak wel een pad, maar je tegenspeler zal dat pad niet volgen.'], ['Een spel heeft geen toestanden', 'Een spel heeft toestanden en zetten, net zoals een zoekprobleem.'],
    ], 0);
  },
});

deel('games', 2, 'minimax', 'Minimax', {
  lead: 'Minimax kiest de zet met de beste score, in de veronderstelling dat je tegenspeler ook altijd zijn beste zet doet.',
  bron: `${AVI} · Russell &amp; Norvig §5.2`,
  bouw(root) {
    tekst(root, `<h2>Het idee</h2>
      <p>MAX heeft drie zetten. Na elke zet mag MIN antwoorden, ook met drie zetten. De bladeren tonen de score voor MAX.</p>
      <p>De hoogste score in de boom is 10. Toch mag MAX daar niet zomaar voor gaan, want in die tak kiest MIN de 3. Reken daarom van <b>onder naar boven</b>: zoek eerst wat MIN in elke tak zou doen, en kies dan pas voor MAX.</p>`);
    const a = minimaxDemo(root, BASIS, 'MAX speelt dus de linkse zet. De dikke lijn toont het spel als beide spelers perfect spelen.');
    tekst(root, `${kader('Minimax-waarde', '<p>De score die MAX vanuit een knoop haalt als beide spelers vanaf daar perfect spelen.</p><ul><li>Terminal state: de utility.</li><li>MAX-knoop: het <b>grootste</b> van de kinderen.</li><li>MIN-knoop: het <b>kleinste</b> van de kinderen.</li></ul>')}
      <p>MAX krijgt hier <b>minstens</b> 5. Maakt MIN een fout, dan krijgt MAX evenveel of meer.</p>
      <h2>Toegepast op lucifers</h2>
      <p>Hier zijn er weer 4 lucifers. Onder elke knoop komt de minimax-waarde: +1 als MAX wint, −1 als MIN wint.</p>`);
    const v = {}, st = [{ t: 'De terminal states hebben al een waarde.' }], ids = [], ga = id => { ids.push(id); zettenVan(over(4, id)).forEach(z => ga(id + z)); }; ga('');
    ids.filter(id => !over(4, id)).forEach(id => { v[id] = id.length % 2 ? 1 : -1; }); st[0].v = { ...v };
    const pm = x => x > 0 ? '+1' : '−1';
    for (const id of ids.filter(q => over(4, q)).sort((p, q) => q.length - p.length)) {
      const k = zettenVan(over(4, id)).map(z => id + z), max = Spel.isMax(id); v[id] = Math[max ? 'max' : 'min'](...k.map(q => v[q]));
      st.push({ id, v: { ...v }, t: `${aantal(over(4, id), 'lucifer', 'lucifers')}, <b>${Spel.rol(id)}</b> is aan zet. ${k.length > 1 ? `${Spel.rol(id)} kiest het ${max ? 'grootste' : 'kleinste'} van ${lijst(k.map(q => pm(v[q])))}` : `${Spel.rol(id)} kan er maar 1 nemen`}: <b>${pm(v[id])}</b>.` });
    }
    const eind = st.at(-1); eind.t += ' MAX wint dus zeker, door 1 lucifer te nemen. MIN blijft dan met 3 zitten.'; eind.soort = 'goed';
    const b = stapblad(root, st.map((s, i) => ({ t: s.t, soort: s.soort, fig: luciferBoom(4, id => ({ onder: s.v[id] === undefined ? '' : pm(s.v[id]), cls: id === s.id ? (s === eind ? 'doel' : 'nu') : s.v[id] === undefined ? '' : s.v[id] > 0 ? 'wacht' : 'afgekeurd', lijn: s === eind && '1'.startsWith(id) ? 'pad' : '' })) })), { breed: 'breed', min: 120 });
    tekst(root, `<h2>Het algoritme</h2>
      <ol><li>Bouw de game tree tot op de terminal states.</li><li>Geef elke terminal state haar utility.</li><li>Geef de waarden laag per laag door naar boven: MAX neemt het grootste, MIN het kleinste.</li><li>Speel in de wortel de zet met de beste waarde.</li></ol>
      <p>Een computer doorloopt de boom <b>depth-first</b>. Zo moet hij maar één tak tegelijk onthouden.</p>`);
    oordeel(root, [['Complete?', 'Ja', 'Als de game tree eindig is.'], ['Optimal?', 'Ja', 'Tegen een tegenspeler die perfect speelt. Tegen een speler die fouten maakt, is er soms een zet die meer oplevert.'], ['Tijd', 'O(b<sup>m</sup>)', 'b is het aantal zetten per toestand, m de diepte van de hele boom.'], ['Geheugen', 'O(b · m)', 'Depth-first onthoudt één tak en de broers daarvan.']]);
    tekst(root, `<h2>Meer dan twee spelers</h2>
      <p>Met drie spelers volstaat één score niet meer. Elk blad krijgt dan één getal per speler, en elke speler kiest het kind met het hoogste <b>eigen</b> getal. In <a href="#oz3-drie-spelers">oefenzitting 3</a> reken je zo’n boom uit.</p>`);
    check(root, 'Onder een MAX-knoop staan twee MIN-knopen, met bladeren 1 en 20, en met bladeren 4 en 6. Welke zet kiest MAX?', [
      ['De tak met 1 en 20', 'MIN kiest daar de 1. MAX krijgt de 20 enkel als MIN een fout maakt.'], ['De tak met 4 en 6', 'MIN kiest daar 4, en in de andere tak 1. 4 is het grootste.'], ['Dat maakt niet uit', 'De takken zijn 1 en 4 waard, dus de tweede is beter.'],
    ], 1);
    return [a, b];
  },
});

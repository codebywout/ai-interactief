/* Les 1 · deel 4 en 5: agents en rationaliteit, met de stofzuigerwereld uit het boek */
const ACTIE = { L: 'Links', R: 'Rechts', Z: 'Zuigen', N: 'Niets' };
const REFLEX = { A0: 'R', A1: 'Z', B0: 'L', B1: 'Z' };
/* Toestand: { p: 'A' of 'B', v: { A: vuil?, B: vuil? } }. kies(waarneming, geheugen) geeft een actie.
   Eén punt per proper vakje na elke stap, min boete per verplaatsing. */
function stofzuig(kies, begin, T, boete = 0) {
  let s = structuredClone(begin), punten = 0; const st = [], weet = {};
  for (let t = 0; t < T; t++) {
    const w = s.p + +s.v[s.p]; weet[s.p] = s.v[s.p];
    const actie = kies(w, weet), na = structuredClone(s);
    if (actie === 'Z') { na.v[s.p] = false; weet[s.p] = false; } else if (actie === 'L') na.p = 'A'; else if (actie === 'R') na.p = 'B';
    punten += !na.v.A + !na.v.B - (actie === 'L' || actie === 'R' ? boete : 0);
    st.push({ s, w, actie, na, punten }); s = na;
  }
  return st;
}
const kamerSvg = s => `<svg class="beeld kamers" style="max-width:380px" viewBox="0 0 380 170" role="img" aria-label="De stofzuiger staat in ${s.p}. A is ${s.v.A ? 'vuil' : 'proper'}, B is ${s.v.B ? 'vuil' : 'proper'}.">${['A', 'B'].map((k, i) => `<rect class="kamer" x="${4 + i * 186}" y="4" width="186" height="162"/><text class="grijs" x="${24 + i * 186}" y="24" style="font-weight:600;font-size:16px">${k}</text>${s.v[k] ? [[60, 138], [84, 146], [108, 136], [132, 146], [96, 126]].map(([x, y]) => `<circle class="stof" cx="${x + i * 186}" cy="${y}" r="6"/>`).join('') : ''}`).join('')}<g class="schuift" style="transform:translateX(${s.p === 'A' ? 0 : 186}px)"><path class="slang" d="M120 74q34-6 26-46"/><rect class="zuiger" x="62" y="62" width="68" height="38" rx="14"/><circle class="wiel" cx="78" cy="102" r="8"/><circle class="wiel" cx="114" cy="102" r="8"/></g></svg>`;
const waarneming = w => `[${w[0]}, ${w[1] === '1' ? 'vuil' : 'proper'}]`;

deel(1, 4, 'agents', 'Agents en hun omgeving', {
  lead: 'Alles in dit vak is een agent: iets dat zijn omgeving waarneemt en erin handelt. Een robotstofzuiger maakt meteen duidelijk wat dat betekent.',
  bron: 'Russell &amp; Norvig §2.1 · Slides 01',
  bouw(root) {
    tekst(root, `<h2>Waarnemen en handelen</h2>
      <p>Een agent neemt waar met <b>sensors</b> en handelt met <b>actuators</b>. Bij jou zijn dat ogen en oren, en handen en benen. Bij een robot zijn het camera’s en motoren.</p>`);
    add(root, `<section class="vak">${LUS}</section>`);
    tekst(root, `<p>Wat de sensors op één moment doorgeven, heet een <b>percept</b>. Alles wat de agent tot nu toe heeft waargenomen, is de <b>percept sequence</b>.</p>
      <p>Een agent kan enkel reageren op wat hij al heeft waargenomen, en op kennis die hij vooraf kreeg. Meer heeft hij niet.</p>
      <h2>Voorbeeld: de stofzuigerwereld</h2>
      <p>Er zijn twee vakjes, A en B. Elk vakje is vuil of proper. De stofzuiger ziet in welk vakje hij staat en of het daar vuil is. Hij kan naar links, naar rechts, zuigen of niets doen.</p>
      <p>Een eenvoudige agent: is het vakje vuil, zuig dan. Anders ga je naar het andere vakje. Dat kan je in een tabel zetten.</p>`);
    const z = demo(root, 'Bouw je eigen agent', '<p>Kies voor elk percept een actie en speel het af. Beide vakjes zijn vuil en de stofzuiger start in A.</p>');
    const balk = add(z, '<div></div>'), r = add(z, '<div class="twee"><div data-k></div><div data-t></div></div>'), b = add(z, '<div class="bericht" role="status" style="margin-top:12px"></div>');
    const regels = { ...REFLEX }, begin = { p: 'A', v: { A: true, B: true } }; let st, nu = 0;
    $('[data-t]', r).innerHTML = tabel(['Percept', 'Actie'], Object.keys(regels).map(w => [`<code>${waarneming(w)}</code>`, `<select data-w="${w}" aria-label="Actie bij ${waarneming(w)}">${Object.entries(ACTIE).map(([k, n]) => `<option value="${k}"${k === regels[w] ? ' selected' : ''}>${n}</option>`).join('')}</select>`]), { cls: 'smal' });
    const reken = () => { st = stofzuig(w => regels[w], begin, 8); };
    const toon = i => {
      nu = i; const x = st[i], proper = i && !x.s.v.A && !x.s.v.B;
      $('[data-k]', r).innerHTML = kamerSvg(x.s);
      r.querySelectorAll('tr').forEach(tr => tr.classList.toggle('hier', $('select', tr)?.dataset.w === x.w));
      b.className = `bericht ${proper ? 'goed' : ''}`;
      b.innerHTML = `<div>De agent neemt <code>${waarneming(x.w)}</code> waar en kiest: <b>${ACTIE[x.actie].toLowerCase()}</b>.${proper ? ' Alles is proper.' : ''}</div>`;
    };
    reken(); const stop = speler(balk, 8, toon, 1300);
    r.addEventListener('change', e => { regels[e.target.dataset.w] = e.target.value; reken(); stop.naar(nu); });
    tekst(root, `<h2>Functie en programma</h2>
      <p>Zo’n tabel beschrijft het gedrag volledig: bij elke percept sequence hoort een actie. Dat is de <b>agent function</b>. Ze is een wiskundige beschrijving.</p>
      <p>Het <b>agent program</b> is de code die dat gedrag echt uitvoert. Voor onze stofzuiger is dat heel kort:</p>
      <pre class="codeblok">als vakje vuil is: zuig
anders als plaats = A: ga naar rechts
anders: ga naar links</pre>
      <p>Het verschil is belangrijk. De volledige tabel met alle mogelijke reeksen is oneindig lang, maar het programma telt drie regels.</p>`);
    check(root, 'Een stofzuiger herinnert zich waar hij al geweest is. Waarvan hangt zijn actie af?', [
      ['Enkel van het huidige percept', 'Dan zou zijn geheugen geen verschil maken.'],
      ['Van de hele percept sequence', 'Zijn geheugen vat de vroegere percepts samen.'],
      ['Van de echte toestand van beide vakjes', 'Die kent hij niet: hij ziet enkel het vakje waar hij staat.'],
    ], 1);
    return stop;
  },
});

deel(1, 5, 'rationaliteit', 'Wanneer is een agent rationeel?', {
  lead: 'Een rational agent doet het juiste. Maar “juist” hangt af van hoe je succes meet en van wat de agent kan weten.',
  bron: 'Russell &amp; Norvig §2.2 · Slides 01',
  bouw(root) {
    tekst(root, `<h2>Succes meten</h2>
      <p>We beoordelen een agent op de <b>gevolgen</b> van zijn gedrag. De <b>performance measure</b> geeft daar een score aan.</p>
      <p>Kies die maat zorgvuldig. Stel dat de stofzuiger een punt krijgt per hoeveelheid stof die hij opzuigt. Dan kan hij alles opzuigen, het weer uitstorten en opnieuw beginnen. Beter is: een punt voor elk proper vakje, op elk moment.</p>
      ${kader('Vuistregel', '<p>Beloon wat je in de omgeving wil bereiken, niet hoe je denkt dat de agent zich moet gedragen.</p>')}
      <h2>De definitie</h2>
      <p>Wat rationeel is, hangt af van vier dingen:</p>
      <ol><li>de performance measure;</li><li>wat de agent vooraf weet over de omgeving;</li><li>de acties die hij kan doen;</li><li>wat hij tot nu toe heeft waargenomen.</li></ol>
      ${kader('Rational agent', '<p>Kiest bij elke percept sequence de actie die de <b>verwachte</b> prestatie maximaliseert, op basis van die percepts en zijn prior knowledge.</p>')}
      <h2>Is onze stofzuiger rationeel?</h2>
      <p>Dat hangt af van hoe je punten geeft. Vergelijk twee agents:</p>
      <ul><li><b>Eenvoudig</b>: is het vakje vuil, dan zuigt hij. Anders rijdt hij naar het andere vakje. Hij onthoudt niets.</li><li><b>Met geheugen</b>: doet hetzelfde, maar stopt zodra hij weet dat A en B proper zijn.</li></ul>
      <p>Na <b>elke stap</b> tellen we de propere vakjes. Is enkel A proper, dan krijgt de agent 1 punt. Zijn A en B proper, dan krijgt hij er 2. Dat blijft elke stap zo, ook als hij niets doet.</p>`);
    const z = demo(root, 'Wie krijgt de meeste punten?', '<p>Beide vakjes zijn vuil en de agents starten in A. Kies eerst of rijden iets kost. Volg dan de punten stap voor stap.</p>');
    const begin = { p: 'A', v: { A: true, B: true } }, slim = (w, g) => w[1] === '1' ? 'Z' : g.A === false && g.B === false ? 'N' : REFLEX[w];
    const DUO = [['Eenvoudig', w => REFLEX[w]], ['Met geheugen', slim]], DOET = { L: 'rijdt naar A', R: 'rijdt naar B', Z: 'zuigt', N: 'doet niets' }, pt = n => n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0';
    let boete = 0, nu = 0, loop, balk, beeld, eind;
    const toon = i => {
      nu = i;
      beeld.innerHTML = loop.map((st, k) => {
        const x = st[i], s = x.na, rijdt = 'LR'.includes(x.actie);
        return `<div><h3 style="margin:0 0 6px">${DUO[k][0]}</h3>${kamerSvg(s).replace('max-width:380px', 'max-width:260px')}<p style="margin:8px 0 4px">Stap ${i + 1}: <b>${DOET[x.actie]}</b></p>${tabel(['Na deze stap', 'Punten'], [
          ...['A', 'B'].map(v => [`${v} is ${s.v[v] ? 'vuil' : 'proper'}`, pt(+!s.v[v])]),
          ...(boete ? [['Rijden', pt(rijdt ? -1 : 0)]] : []),
          ['<b>Totaal tot nu</b>', `<b>${x.punten}</b>`]], { cls: 'smal' })}</div>`;
      }).join('');
    };
    const reken = () => {
      loop = DUO.map(d => stofzuig(d[1], begin, 1000, boete));
      const p = loop.map(st => st.at(-1).punten), m = Math.max(...p);
      eind.innerHTML = `<h3 style="margin:0 0 6px">En na 1000 stappen?</h3><p style="margin:0 0 8px">Vanaf stap 4 is alles proper en gebeurt er elke stap hetzelfde.</p>${tabel(['Agent', 'Elke stap vanaf stap 4', 'Totaal'], loop.map((st, k) => [DUO[k][0], `${k ? 'stilstaan' : 'rijden'}: ${boete && !k ? '2 − 1 = ' : ''}<b>${pt(st[9].punten - st[8].punten)}</b>`, [p[k], p[k] === m ? 'ok' : '']]))}<p style="margin-top:10px">${boete ? '<b>De eenvoudige agent is niet rationeel.</b> Hij verliest elke stap een punt door nutteloos te rijden.' : '<b>Beide agents zijn even goed.</b> Nutteloos rijden kost hier niets. Kies hierboven “Rijden kost 1 punt” en kijk wat er verandert.'}</p>`;
    };
    const keuzeplek = add(z, '<div></div>'); balk = add(z, '<div style="margin-top:12px"></div>'); beeld = add(z, '<div class="twee" style="margin-top:12px"></div>'); eind = add(root, '<section class="vak"></section>');
    keuze(keuzeplek, 'Performance measure', [[0, 'Rijden is gratis'], [1, 'Rijden kost 1 punt']], 0, v => { boete = +v; reken(); toon(nu); });
    const stop = speler(balk, 8, toon, 1600);
    tekst(root, '<p>De agents bleven gelijk, enkel de performance measure veranderde. Vraag dus altijd: rationeel volgens welke maat?</p>');
    tekst(root, `<h2>Rationeel is niet alwetend</h2>
      <p>Je ziet een vriend aan de overkant. De straat is leeg, dus steek je over. Op dat moment valt er een deur van een vliegtuig op je. Was oversteken dom? Nee: je kon dat niet weten.</p>
      <p>Rationaliteit maximaliseert de <b>verwachte</b> prestatie. Perfectie maximaliseert de <b>echte</b> prestatie, en daarvoor moet je de toekomst kennen.</p>
      <p>Dat is geen excuus om niet te kijken. Oversteken zonder te kijken is wél irrationeel. Kijken is zelf een actie, die je percepts verbetert. Dat heet <b>information gathering</b>.</p>
      <h2>Leren en autonomy</h2>
      <p>Een rational agent leert ook uit wat hij waarneemt. Een mestkever doet dat niet. Neem je onderweg zijn mestbal af, dan gaat hij toch verder en sluit hij zijn nest af met een bal die er niet is.</p>
      <p>Een agent die enkel op de kennis van zijn ontwerper steunt, mist <b>autonomy</b>. Wat prior knowledge is wel nuttig: zonder kan hij in het begin enkel willekeurig handelen.</p>`);
    check(root, 'Een weerapp raadt je aan een paraplu mee te nemen, bij 90 % kans op regen. Het blijft droog. Was dat advies irrationeel?', [
      ['Ja, want de uitkomst was slecht', 'Dan verwar je de verwachte met de echte uitkomst.'],
      ['Nee, want het was de beste keuze met wat de app wist', 'Rationeel gaat over de verwachte prestatie.'],
      ['Dat kan je nooit weten', 'Toch wel: je beoordeelt de keuze op het moment dat ze gemaakt werd.'],
    ], 1);
    return stop;
  },
});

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
      <p>Een agent neemt waar met <b>sensoren</b> en handelt met <b>actuatoren</b>. Bij jou zijn dat ogen en oren, en handen en benen. Bij een robot zijn het camera’s en motoren.</p>`);
    add(root, `<section class="vak">${LUS}</section>`);
    tekst(root, `<p>Wat de sensoren op één moment doorgeven, heet een <b>waarneming</b> (percept). Alles wat de agent tot nu toe heeft waargenomen, is de <b>waarnemingsreeks</b>.</p>
      <p>Een agent kan enkel reageren op wat hij al heeft waargenomen, en op kennis die hij vooraf kreeg. Meer heeft hij niet.</p>
      <h2>Voorbeeld: de stofzuigerwereld</h2>
      <p>Er zijn twee vakjes, A en B. Elk vakje is vuil of proper. De stofzuiger ziet in welk vakje hij staat en of het daar vuil is. Hij kan naar links, naar rechts, zuigen of niets doen.</p>
      <p>Een eenvoudige agent: is het vakje vuil, zuig dan. Anders ga je naar het andere vakje. Dat kan je in een tabel zetten.</p>`);
    const z = demo(root, 'Bouw je eigen agent', '<p>Kies voor elke waarneming een actie en speel het af. Beide vakjes zijn vuil en de stofzuiger start in A.</p>');
    const balk = add(z, '<div></div>'), r = add(z, '<div class="twee"><div data-k></div><div data-t></div></div>'), b = add(z, '<div class="bericht" role="status" style="margin-top:12px"></div>');
    const regels = { ...REFLEX }, begin = { p: 'A', v: { A: true, B: true } }; let st, nu = 0;
    $('[data-t]', r).innerHTML = tabel(['Waarneming', 'Actie'], Object.keys(regels).map(w => [`<code>${waarneming(w)}</code>`, `<select data-w="${w}" aria-label="Actie bij ${waarneming(w)}">${Object.entries(ACTIE).map(([k, n]) => `<option value="${k}"${k === regels[w] ? ' selected' : ''}>${n}</option>`).join('')}</select>`]), { cls: 'smal' });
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
      <p>Zo’n tabel beschrijft het gedrag volledig: bij elke waarnemingsreeks hoort een actie. Dat is de <b>agentfunctie</b>. Ze is een wiskundige beschrijving.</p>
      <p>Het <b>agentprogramma</b> is de code die dat gedrag echt uitvoert. Voor onze stofzuiger is dat heel kort:</p>
      <pre class="codeblok">als vakje vuil is: zuig
anders als plaats = A: ga naar rechts
anders: ga naar links</pre>
      <p>Het verschil is belangrijk. De volledige tabel met alle mogelijke reeksen is oneindig lang, maar het programma telt drie regels.</p>`);
    check(root, 'Een stofzuiger herinnert zich waar hij al geweest is. Waarvan hangt zijn actie af?', [
      ['Enkel van de huidige waarneming', 'Dan zou zijn geheugen geen verschil maken.'],
      ['Van de hele waarnemingsreeks', 'Zijn geheugen vat de vroegere waarnemingen samen.'],
      ['Van de echte toestand van beide vakjes', 'Die kent hij niet: hij ziet enkel het vakje waar hij staat.'],
    ], 1);
    return stop;
  },
});

deel(1, 5, 'rationaliteit', 'Wanneer is een agent rationeel?', {
  lead: 'Een rationele agent doet het juiste. Maar “juist” hangt af van hoe je succes meet en van wat de agent kan weten.',
  bron: 'Russell &amp; Norvig §2.2 · Slides 01',
  bouw(root) {
    tekst(root, `<h2>Succes meten</h2>
      <p>We beoordelen een agent op de <b>gevolgen</b> van zijn gedrag. De <b>prestatiemaat</b> geeft daar een score aan.</p>
      <p>Kies die maat zorgvuldig. Stel dat de stofzuiger een punt krijgt per hoeveelheid stof die hij opzuigt. Dan kan hij alles opzuigen, het weer uitstorten en opnieuw beginnen. Beter is: een punt voor elk proper vakje, op elk moment.</p>
      ${kader('Vuistregel', '<p>Beloon wat je in de omgeving wil bereiken, niet hoe je denkt dat de agent zich moet gedragen.</p>')}
      <h2>De definitie</h2>
      <p>Wat rationeel is, hangt af van vier dingen:</p>
      <ol><li>de prestatiemaat;</li><li>wat de agent vooraf weet over de omgeving;</li><li>de acties die hij kan doen;</li><li>wat hij tot nu toe heeft waargenomen.</li></ol>
      ${kader('Rationele agent', '<p>Kiest bij elke waarnemingsreeks de actie die de <b>verwachte</b> prestatie maximaliseert, op basis van die waarnemingen en zijn voorkennis.</p>')}
      <h2>Is onze stofzuiger rationeel?</h2>
      <p>Dat hangt van de maat af. Vergelijk twee agents over 1000 stappen. Ze starten in A en beide vakjes zijn vuil. De eerste volgt de eenvoudige regels. De tweede onthoudt wat hij zag en stopt zodra alles proper is.</p>`);
    const z = demo(root, 'Zelfde agents, andere maat'), u = add(z, '<div style="margin-top:12px"></div>');
    const begin = { p: 'A', v: { A: true, B: true } }, slim = (w, g) => w[1] === '1' ? 'Z' : g.A === false && g.B === false ? 'N' : REFLEX[w];
    keuze(z, 'Prestatiemaat', [[0, '1 punt per proper vakje'], [1, 'Ook −1 per verplaatsing']], 0, v => {
      const p = [w => REFLEX[w], slim].map(f => stofzuig(f, begin, 1000, +v).at(-1).punten), m = Math.max(...p);
      u.innerHTML = tabel(['Agent', 'Punten na 1000 stappen'], [['Eenvoudig: blijft heen en weer rijden', [p[0], p[0] === m ? 'ok' : '']], ['Met geheugen: stopt als alles proper is', [p[1], p[1] === m ? 'ok' : '']]])
        + `<p style="margin-top:10px">${+v ? 'Nu is doorrijden een slecht idee. De eenvoudige agent is niet meer rationeel.' : 'Beide scoren even goed. Rijden kost niets, dus heen en weer rijden schaadt niet.'}</p>`;
    });
    z.append(u);
    tekst(root, `<h2>Rationeel is niet alwetend</h2>
      <p>Je ziet een vriend aan de overkant. De straat is leeg, dus steek je over. Op dat moment valt er een deur van een vliegtuig op je. Was oversteken dom? Nee: je kon dat niet weten.</p>
      <p>Rationaliteit maximaliseert de <b>verwachte</b> prestatie. Perfectie maximaliseert de <b>echte</b> prestatie, en daarvoor moet je de toekomst kennen.</p>
      <p>Dat is geen excuus om niet te kijken. Oversteken zonder te kijken is wél irrationeel. Kijken is zelf een actie, die je waarnemingen verbetert. Dat heet <b>informatie verzamelen</b>.</p>
      <h2>Leren en autonomie</h2>
      <p>Een rationele agent leert ook uit wat hij waarneemt. Een mestkever doet dat niet. Neem je onderweg zijn mestbal af, dan gaat hij toch verder en sluit hij zijn nest af met een bal die er niet is.</p>
      <p>Een agent die enkel op de kennis van zijn ontwerper steunt, mist <b>autonomie</b>. Wat voorkennis is wel nuttig: zonder kan hij in het begin enkel willekeurig handelen.</p>`);
    check(root, 'Een weerapp raadt je aan een paraplu mee te nemen, bij 90 % kans op regen. Het blijft droog. Was dat advies irrationeel?', [
      ['Ja, want de uitkomst was slecht', 'Dan verwar je de verwachte met de echte uitkomst.'],
      ['Nee, want het was de beste keuze met wat de app wist', 'Rationeel gaat over de verwachte prestatie.'],
      ['Dat kan je nooit weten', 'Toch wel: je beoordeelt de keuze op het moment dat ze gemaakt werd.'],
    ], 1);
  },
});

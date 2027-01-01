/* Startpagina en proefexamen op 60 punten */
const DUUR = 165 * 60; // seconden
const KLOK = s => `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
let proef;
const proefVragen = () => proef ??= (() => {
  const team = ['Lid(f(x),x) <- Team(x)', 'Kapitein(f(x)) <- Team(x)', 'Team(x) <- Lid(y,x) & Kapitein(y)', 'Draagt(x,Band) <- Kapitein(x)', 'Team(Rood) <-', '<- Lid(x,Rood) & Draagt(x,Band)'];
  const net = { punten: { A: [40, 30], B: [180, 30], C: [110, 105], D: [110, 180], E: [250, 105], F: [180, 255] }, pijlen: ['A>C', 'B>C', 'C>D', 'B>E', 'D>F', 'E>F'] }, t = parameters(net);
  const vier = w => Object.fromEntries([...'ABCD'].map(x => [x, [...w]]));
  return [
    zoekvraag('px-zoek', { punten: { S: [30, 110], A: [140, 40], B: [140, 180], C: [250, 110], D: [360, 40], E: [360, 180], G: [460, 110] }, randen: ['SA1', 'SB6', 'AC3', 'BC5', 'AD3', 'CD7', 'CE5', 'BE7', 'DG3', 'EG1', 'CG6'] }, { S: 6, A: 6, B: 5, C: 3, D: 2, E: 1, G: 0 }, { S: 7, A: 6, B: 11, C: 3, D: 1, E: 1, G: 0 }),
    boomvraag('px-boom', [[[10, 11], [12, 4]], [[9, 3, 1], [10, 2]], [[6, 3], [1, 8]]]),
    acvraag('px-ac', vier([1, 2, 3, 4]), [['A', '>', 'B'], ['B', '>', 'C'], ['C', '≠', 'D'], ['D', '>', 'A']]),
    { id: 'px-vertaal', titel: 'Zinnen vertalen', html: `<p>Gebruik de predicates ${L20('Winkel(x)')}, ${L20('Klant(x)')}, ${L20('Koopt(x,y)')} (x koopt iets in y) en ${L20('Kent(x,y)')} (x kent y).</p>`, delen: [
      open('Elke winkel heeft een klant die alle andere klanten van die winkel kent. Schrijf ook op dat het om andere klanten gaat, met ≠.', 2, `${L20('∀x (Winkel(x) ⇒ ∃y (Klant(y) ∧ Koopt(y,x) ∧ ∀z (Klant(z) ∧ Koopt(z,x) ∧ z ≠ y ⇒ Kent(y,z))))')}`),
      open('Geen enkele klant koopt in alle winkels.', 2, `${F20('¬∃x (Klant(x) ∧ ∀y (Winkel(y) ⇒ Koopt(x,y)))')}<br>Of: ${F20('∀x (Klant(x) ⇒ ∃y (Winkel(y) ∧ ¬Koopt(x,y)))')}`)] },
    { id: 'px-res', titel: 'Resolution', html: `<p>Gegeven is:</p><ol><li>${F20('∀x (Team(x) ⇔ ∃y (Lid(y,x) ∧ Kapitein(y)))')}</li><li>${F20('∀x (Kapitein(x) ⇒ Draagt(x,Band))')}</li><li>${F20('Team(Rood)')}</li></ol><p>Je wil bewijzen dat ${F20('∃x (Lid(x,Rood) ∧ Draagt(x,Band))')}.</p>`, delen: [
      open('Zet de drie formules en de negation van de conclusie om naar clauses.', 4, () => `Formule 1 geeft drie clauses: twee voor ⇒, met de Skolem function f, en één voor ⇐. Daarna volgen formule 2, formule 3 en de negation.${clausesOpl(team)}`),
      open('Leid de empty clause af.', 4, () => bewijsOpl(team, [{ r: [4, 6], p: 'Draagt', h: ['', '′'] }, { r: [1, 7], p: 'Lid', h: ['₁', ''] }, { r: [2, 8], p: 'Kapitein', d: 1 }, { r: [5, 9], p: 'Team' }]))] },
    { id: 'px-open', titel: 'Korte vragen', delen: [
      open('Leg in hoogstens vijf zinnen uit wat overfitting is, met een grafiek.', 2, () => overfitOpl()),
      open('Waarvoor dient een prior bij Bayesian learning, en wanneer maakt hij weinig verschil? Gebruik hoogstens drie zinnen.', 2, 'Een prior drukt uit hoe waarschijnlijk elke hypothese is voor je data ziet. Met weinig data voorkomt hij extreme schattingen, zoals een kans 0 of 1. Met veel data weegt de likelihood veel zwaarder, en dan maakt de prior bijna geen verschil meer, zolang hij geen enkele hypothese uitsluit.')] },
    lmvraag('px-lm', ['de trein rijdt', 'de trein rijdt niet', 'de trein stopt', 'een trein rijdt'], ['trein', 'stopt']),
    { id: 'px-net', titel: 'Bayesian network', html: `${netSvg(net, { min: 240 })}<p>Alle variabelen zijn boolean.</p>`, delen: [vul('Hoeveel onafhankelijke parameters heeft het netwerk?', [['Aantal', t.som, `${t.som}`]], 2, `${t.l.map(([x, n]) => `${x}: ${n}`).join(', ')}.`), dsep(net, 'A', 'B', ['D']), dsep(net, 'A', 'E', []), dsep(net, 'D', 'E', ['B'])] },
    nbvraag('px-nb', 'Je noteert van zes planten of ze groeien.', ['Licht', 'Water', 'Pot', 'Resultaat'], [['zon', 'veel', 'klei', 'groeit'], ['zon', 'veel', 'plastic', 'groeit'], ['zon', 'weinig', 'klei', 'groeit'], ['schaduw', 'veel', 'plastic', 'groeit'], ['zon', 'weinig', 'plastic', 'sterft'], ['schaduw', 'weinig', 'klei', 'sterft']], ['zon', 'weinig', 'klei'], ['groeit', 'sterft']),
    mdpvraag('px-mdp', 'De batterij van een robot is vol of leeg. De robot kan werken, wachten of laden.', { vol: { werken: [[.5, 'vol', 4], [.5, 'leeg', 4]], wachten: [[1, 'vol', 1]] }, leeg: { werken: [[1, 'leeg', 1]], laden: [[1, 'vol', 0]] } }, .5),
  ];
})();

registerOpgave({ id: 'ex-start', zitting: 20, nr: 1, titel: 'Zo oefen je', tabs: [{ id: 'overzicht', titel: 'Overzicht', bouw(root) {
  root.classList.add('handboek');
  vak(root, 'Hoe zien de vragen eruit?', '<p>De vragen zijn zelf bedacht, naar het voorbeeldexamen van januari 2025 en de oefentoets van november 2025. Het zijn dus geen echte examenvragen. Het voorbeeldexamen duurde 2 uur en 45 minuten, stond op 60 punten en was zonder rekenmachine.</p><ul><li><b>Waar of onwaar</b> heeft giscorrectie: een fout antwoord kost evenveel als een juist antwoord oplevert. Een leeg antwoord telt als 0. Klik nog eens op je keuze om ze weg te halen.</li><li><b>De score van een hele vraag</b> is nooit negatief.</li><li><b>Een getal</b> vul je in als breuk (3/7), als kommagetal (0,43) of als uitdrukking (√2).</li><li><b>Een open vraag</b> los je op papier op. Daarna vergelijk je met het modelantwoord en geef je jezelf punten.</li></ul><p>Oefen met het formularium ernaast. Je antwoorden blijven bewaard in deze browser.</p>');
  const rij = (naam, hash, V) => { const k = V.filter(q => Stand.van(q.id).klaar); return [`<a href="#${hash}">${naam}</a>`, `${k.length} van ${V.length}`, k.length ? `${pt(k.reduce((s, q) => s + scoreVan(q), 0))} van ${pt(k.reduce((s, q) => s + maxVan(q), 0))}` : '–']; };
  vak(root, 'Waar sta je?', tabel(['Onderwerp', 'Nagekeken', 'Punten'], [...THEMA.map(t => rij(t.titel, t.id, t.vragenVan())), rij('<b>Proefexamen</b>', 'ex-proef', proefVragen())], { cls: 'smal' }));
} }] });

registerOpgave({ id: 'ex-proef', zitting: 21, nr: 1, titel: 'Proefexamen', tabs: [{ id: 'examen', titel: 'Examen', bouw(root) {
  root.classList.add('handboek');
  const V = proefVragen(), top = V.reduce((s, q) => s + maxVan(q), 0), st = () => Stand.van('px'), kop = add(root, '<section class="vak" aria-label="Examen"></section>'), vr = add(root, '<div class="examen20"></div>'), voet = add(root, '<section class="vak" aria-label="Nakijken"></section>');
  let timer = 0, zeker = false;
  const klok = () => { const k = $('[data-klok]', kop); if (!k) return; const r = DUUR - Math.floor((Date.now() - st().begin) / 1000); k.textContent = r > 0 ? `Nog ${KLOK(r)}` : 'De tijd is om'; };
  const wis = '<button type="button" data-wis>Opnieuw beginnen</button>';
  const uitslag = () => {
    const s = V.reduce((t, q) => t + scoreVan(q), 0), nog = V.filter(openOver).length;
    kop.innerHTML = `<h2>Je haalt ${pt(s)} van de ${top} punten</h2><p>${nog ? `Bij ${aantal(nog, 'vraag moet', 'vragen moet')} je nog een open antwoord zelf verbeteren.` : 'Alles is verbeterd.'}</p>${tabel(['Vraag', 'Punten'], V.map((q, i) => [`${i + 1}. ${q.titel}${openOver(q) ? ' <span class="zacht">(nog te verbeteren)</span>' : ''}`, `${pt(scoreVan(q))} van ${pt(maxVan(q))}`]), { cls: 'smal' })}<div class="rij" style="margin-top:12px">${wis}</div>`;
  };
  const teken = () => {
    clearInterval(timer); zeker = false; const s = st();
    vr.innerHTML = ''; voet.hidden = true;
    if (!s.begin) { kop.innerHTML = `<h2>${V.length} vragen, ${top} punten, 2 uur en 45 minuten</h2><p>Neem papier en het formularium, maar geen rekenmachine. De uitleg zie je pas als je het hele examen nakijkt. De tijd loopt door als je de pagina sluit, en je antwoorden blijven bewaard.</p><button type="button" class="p" data-start>Start het examen</button>`; return; }
    V.forEach((q, i) => examenvraag(vr, q, i + 1, { examen: true, wijzig: () => { if (st().klaar) uitslag(); } }));
    if (s.klaar) return uitslag();
    kop.innerHTML = `<div class="rij spelkop"><h2>Proefexamen op ${top} punten</h2><b data-klok role="timer"></b></div><p>Vul alles in en kijk onderaan het examen na.</p>`;
    voet.hidden = false; voet.innerHTML = `<div class="rij"><button type="button" class="p" data-klaar>Kijk het examen na</button>${wis}</div>`;
    klok(); timer = setInterval(klok, 1000);
  };
  root.addEventListener('click', e => {
    const naarBoven = () => { kop.scrollIntoView({ block: 'start' }); };
    if (e.target.closest('[data-start]')) { st().begin = Date.now(); Stand.bewaar(); teken(); }
    if (e.target.closest('[data-klaar]')) { st().klaar = true; V.forEach(q => { Stand.van(q.id).klaar = true; }); Stand.bewaar(); teken(); naarBoven(); }
    const w = e.target.closest('[data-wis]');
    if (w && !zeker) { zeker = true; w.textContent = 'Zeker? Dit wist al je antwoorden'; } else if (w) { V.forEach(q => Stand.wis(q.id)); Stand.wis('px'); teken(); naarBoven(); }
  });
  teken();
  return () => clearInterval(timer);
} }] });

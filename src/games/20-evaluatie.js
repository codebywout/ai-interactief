/* Zelfstudie · deel 3: evaluation function */
const VAL = '523334425'; // kolommen, rood begint; de gulzige zet van blauw maakt vier op een rij mogelijk voor rood
deel('games', 3, 'evaluatie', 'Stoppen op tijd: evaluation functions', {
  lead: 'De meeste game trees zijn te groot om helemaal uit te rekenen. Dan stop je op een vaste diepte en schat je hoe goed elke stelling is.',
  bron: `${AVI} · Russell &amp; Norvig §5.3`,
  bouw(root) {
    tekst(root, `<h2>Niet tot het einde</h2>
      <p>Een spel schaken duurt vaak 80 ply of meer. Met 35 zetten per beurt kan geen enkele computer die hele boom doorlopen. Je past minimax daarom op twee plaatsen aan:</p>
      <ul><li>Je stopt op een vaste <b>diepte</b> in plaats van bij de terminal states.</li><li>De bladeren krijgen een <b>schatting</b> in plaats van een utility.</li></ul>
      ${kader('Evaluation function', '<p>Een functie die een stelling een getal geeft: hoog als ze goed is voor MAX, laag als ze goed is voor MIN. Ze moet snel te berekenen zijn en zo goed mogelijk passen bij de echte kans om te winnen.</p>')}
      <p>Dit lijkt op de heuristic van A*. Er is één verschil: een evaluation function hoeft niet admissible te zijn. Ze mag dus te hoog of te laag schatten.</p>
      <h2>Voorbeeld: Vier op een rij</h2>
      <p>Spelers laten om de beurt een schijf in een kolom vallen. Wie eerst vier schijven op een rij heeft (horizontaal, verticaal of schuin), wint. <b class="punt0">Blauw</b> is MAX en <b class="punt1">rood</b> is MIN. Bekijk elke lijn van vier vakjes op het bord waarin maar één kleur ligt:</p>`);
    add(root, `<section class="vak"><h2>Onze evaluation function</h2>${tabel(['In één lijn van vier', 'Blauw', 'Rood'], [['3 schijven en 1 leeg vakje', '+5', '−5'], ['2 schijven en 2 lege vakjes', '+1', '−1'], ['4 schijven: gewonnen', '+100', '−100']])}</section>`);
    tekst(root, `<p>Tel alles op. Zo’n som noemen we een <b>gewogen som</b>: elk kenmerk telt mee met een gewicht. Die gewichten kies je zelf, of je laat een computer ze leren uit gespeelde partijen. Bij schaken tel je bijvoorbeeld de stukken: een pion is 1 punt waard, een toren 5 en een koningin 9.</p>
      <h2>Eén score uitgerekend</h2>
      <p>Blauw heeft net een schijf in kolom 3 gelegd (met het witte cirkeltje). Hoeveel is deze stelling waard? Zoek alle lijnen die meetellen. Een lijn met schijven van beide kleuren telt niet mee, want daar kan niemand nog vier op een rij krijgen.</p>`);
    const b = speelUit(VAL), d1 = denk([...b], 1, 1), d2 = denk([...b], 1, 2), na = [...b], i1 = vrijeRij(na, d1.kolom); na[i1] = 1;
    const fout = [...na], r = denk([...na], -1, 1), i2 = vrijeRij(fout, r.kolom); fout[i2] = -1;
    const K = k => `kolom ${k + 1}`, kaart = html => `<div style="padding:4px">${html}</div>`;
    const som = LIJNEN.map(l => [l, l.filter(i => na[i] === 1).length, l.filter(i => na[i] === -1).length]);
    const D = [[1, 3, 5], [-1, 3, 5], [1, 2, 1], [-1, 2, 1]].map(([w, n, p]) => ({ w, n, p: w * p, L: som.filter(([, x, y]) => w > 0 ? x === n && !y : y === n && !x).map(q => q[0]) })), plus = v => v > 0 ? `+${v}` : getal(v);
    const wie = d => `<b class="punt${d.w > 0 ? 0 : 1}">${d.w > 0 ? 'blauw' : 'rood'}</b>`, tel = D.reduce((s, d) => s + d.L.length * d.p, 0);
    stapblad(root, D.map((d, j) => ({
      t: `Er ${d.L.length === 1 ? 'is <b>1 lijn</b>' : `zijn <b>${d.L.length} lijnen</b>`} met ${d.n} schijven van ${wie(d)} en ${d.n === 3 ? '1 leeg vakje' : '2 lege vakjes'}. ${d.L.length === 1 ? 'Die' : 'Elke lijn'} telt voor ${plus(d.p)}.${j === 3 ? ` Alles samen is deze stelling <b>${getal(tel)}</b> waard.` : ''}`, soort: j === 3 ? 'goed' : '',
      fig: kaart(vierSvg(na, { laatst: i1, lijnen: d.L })),
      rest: tabel(['Lijnen', 'Aantal', 'Punten'], [...D.map((q, i) => [`${q.n} van ${wie(q)}`, i > j ? '' : `${q.L.length} × ${plus(q.p)}`, i > j ? '' : plus(q.L.length * q.p)]), ['<b>Som</b>', '', j === 3 ? `<b>${getal(tel)}</b>` : '']], { cls: 'smal meet vast3 cijfers' }),
    })), { min: 120 });
    tekst(root, `<h2>Eén zet vooruit is niet genoeg</h2>
      <p>Dit is dezelfde stelling, maar nu moet blauw nog spelen. Onder elke kolom komt de waarde als blauw daar speelt.</p>`);
    const a = stapblad(root, [
      { t: 'Dit is de stelling. Blauw is aan zet.', fig: kaart(vierSvg(b)) },
      { t: `<b>Diepte 1.</b> Blauw probeert elke kolom en berekent telkens de score van het nieuwe bord. De hoogste is ${getal(d1.waarden[d1.kolom])}, in ${K(d1.kolom)}. Dat is de score die je hierboven uitrekende.`, fig: kaart(vierSvg(b, { waarden: d1.waarden, kies: d1.kolom })) },
      { t: `Blauw speelt ${K(d1.kolom)}. Nu ligt het vakje erboven net op de goede hoogte. Rood speelt daar en heeft <b>vier op een rij</b>.`, soort: 'laat', fig: kaart(vierSvg(fout, { laatst: i2, lijn: telLijnen(fout).lijn })) },
      { t: `<b>Diepte 2.</b> Nu speelt rood ook nog een zet, en pas daarna berekent blauw de score. Onder een kolom staat de <b>laagste</b> score die rood kan bereiken. ${K(d1.kolom).replace('k', 'K')} is nog maar ${getal(d2.waarden[d1.kolom])} waard. Blauw kiest ${K(d2.kolom)} en verliest niet meteen.`, soort: 'goed', fig: kaart(vierSvg(b, { waarden: d2.waarden, kies: d2.kolom })) },
    ], { min: 120 });
    tekst(root, `<p>Een zet die nu het beste lijkt, heet een <b>gulzige</b> zet (greedy). Hoe dieper je zoekt, hoe minder vaak zo’n zet je verrast. Dieper zoeken kost wel meer tijd.</p>
      <h2>Speel tegen de computer</h2>
      <p>Jij bent rood en begint. Kies hoeveel ply de computer vooruit kijkt, en klik op een kolom. Onder de kolommen zie je daarna de waarden waarmee de computer koos. Hij is blauw en neemt dus de hoogste waarde.</p>`);
    const el = add(root, `<section class="vak spel">${spelkop('Vier op een rij')}<div data-d></div><div data-b></div><div class="bericht" role="status"></div>${spelvoet({ los: false })}</section>`);
    let bord, hist, info, diep = 4;
    const leeg = () => { bord = Array(42).fill(0); hist = []; info = null; };
    const teken = () => {
      const t = telLijnen(bord), vol = bord.every(Boolean), klaar = t.wint || vol, focus = document.activeElement?.closest?.('.vier [data-x]')?.dataset.x;
      $('[data-b]', el).innerHTML = vierSvg(bord, { klik: !klaar, waarden: info?.waarden, kies: info?.kolom, laatst: info?.plek ?? -1, lijn: t.lijn });
      if (focus) $(`[data-x="${focus}"]`, el)?.focus({ preventScroll: true });
      $('[data-opnieuw]', el).disabled = $('[data-terug]', el).disabled = !hist.length;
      meld(el, t.wint < 0 ? 'goed' : t.wint ? 'laat' : '', t.wint < 0 ? '<b>Jij wint.</b> Laat de computer dieper kijken om het moeilijker te maken.' : t.wint ? '<b>De computer wint.</b>' : vol ? '<b>Gelijkspel.</b>' : info ? `De computer speelde kolom ${info.kolom + 1} en is nu klaar. Jij bent aan zet.` : 'Jij bent aan zet. Klik op een kolom.', info ? `${groep(info.teller.n)} stellingen geschat` : '', `Schatting nu: ${getal(schat(bord, t))}`);
    };
    leeg(); keuze($('[data-d]', el), 'Diepte van de computer', [['1', '1 ply'], ['2', '2 ply'], ['4', '4 ply'], ['6', '6 ply']], '4', v => { diep = +v; });
    opKnoop(el, x => {
      const i = vrijeRij(bord, +x); if (i < 0 || telLijnen(bord).wint) return;
      hist.push([[...bord], info]); bord[i] = -1; info = null;
      if (!telLijnen(bord).wint && !bord.every(Boolean)) { info = denk(bord, 1, diep); info.plek = vrijeRij(bord, info.kolom); bord[info.plek] = 1; }
      teken();
    });
    $('[data-opnieuw]', el).addEventListener('click', () => { leeg(); teken(); });
    $('[data-terug]', el).addEventListener('click', () => { [bord, info] = hist.pop(); teken(); });
    teken();
    tekst(root, `<h2>Enkel de volgorde telt</h2>
      <p>Minimax vergelijkt waarden, maar telt ze niet op. Verander je de bladeren 1, 2 en 3 in 1, 20 en 300, dan kiest minimax nog altijd dezelfde zet. De evaluation function moet de stellingen dus enkel in de juiste <b>volgorde</b> zetten. In deel 6 zie je dat dit niet meer klopt als het toeval meespeelt.</p>`);
    check(root, 'Je zoekt 6 ply diep in plaats van 4, met dezelfde evaluation function. Wat weet je?', [
      ['De gekozen zet is nu zeker de beste', 'Dat weet je enkel als je tot de terminal states zoekt. Nu hangt het nog altijd af van je schatting.'], ['Het duurt langer, en meestal kies je een betere zet', 'Je ziet meer gevolgen van elke zet, maar de bladeren blijven schattingen.'], ['Er verandert niets', 'Je schat nu andere stellingen, namelijk die van 2 ply later.'],
    ], 1);
    return a;
  },
});

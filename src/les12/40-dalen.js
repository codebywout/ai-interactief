/* Les 12 · deel 9 tot 11: gradient descent, learning rate, mini-batches */
const FD12 = Array.from({ length: 101 }, (_, i) => -4.3 + i * .086).map(u => [u, DAL12.f(u)]);
deel(12, 9, 'gradient', 'Gradient descent', {
  lead: 'Kijk welke kant de loss <b>daalt</b>, zet een kleine stap die kant op, en herhaal.',
  bron: 'Russell &amp; Norvig §19.6.2 en §21.1.2 · Slides 12',
  bouw(root) {
    const f = u => (u - 3) ** 2, P = daal12(u => 2 * (u - 3), 0, .2, 5), C = Array.from({ length: 61 }, (_, i) => -.16 + i * .1).filter(u => u < 5.5).map(u => [u, f(u)]);
    tekst(root, `<h2>Zoek het laagste punt</h2>
      <p>Leren is nu een zoekprobleem geworden: zoek de gewichten w met de kleinste loss L(w). We vergeten even waar L vandaan komt, en zoeken het minimum van een functie f(u) met één getal u.</p>
      <p>De <b>afgeleide</b> f′(u) is de helling van f op de plaats waar je staat.</p>
      <ul><li>Is de helling negatief, dan daalt f naar rechts. Maak u groter.</li><li>Is de helling positief, dan daalt f naar links. Maak u kleiner.</li></ul>
      <p>Je gaat dus altijd <b>tegen</b> de helling in. Is de helling groot, dan zet je een grote stap. Dicht bij het minimum is de helling klein, en worden de stappen vanzelf kleiner.</p>
      <p class="formule">u ← u − ε · f′(u)</p>
      <p>ε (epsilon) is de <b>learning rate</b>, een klein positief getal dat je zelf kiest. In les 10 heette de learning rate α, en was ε iets anders: de kans op een willekeurige actie.</p>
      <h2>Vijf stappen</h2>
      <p>Neem f(u) = (u − 3)². De afgeleide is f′(u) = 2(u − 3). We starten in u = 0 met ε = 0,2.</p>`);
    const fig = n => lijnSvg([['', C]], { x: [-.5, 5.5], y: [0, 10], xt: [0, 1, 2, 3, 4, 5], yt: [0, 5, 10], xl: 'u', yl: 'f(u)', aria: 'Gradient descent op een parabool', extra: (X, Y) => P.slice(0, n + 1).map((u, i) => `<circle class="pt8 ${i < n ? 'open' : ''}" cx="${X(u)}" cy="${Y(f(u))}" r="6"/>`).join('') });
    const stop = stapblad(root, P.map((u, n) => ({ t: n ? `<b>Stap ${n}.</b> ${n === 5 ? 'We zijn dicht bij het minimum u = 3. De stappen zijn nu klein.' : n === 1 ? 'De helling is negatief, dus u wordt groter.' : 'De helling is kleiner dan daarnet, dus de stap ook.'}` : '<b>Start</b> in u = 0.', soort: n === 5 ? 'goed' : '', fig: fig(n), rest: `<div class="som9">${n ? `<p>f′(${g12(P[n - 1])}) = 2 · (${g12(P[n - 1])} − 3) = <b>${g12(2 * (P[n - 1] - 3))}</b></p><p>u = ${g12(P[n - 1])} − 0,2 · (${g12(2 * (P[n - 1] - 3))}) = <b>${g12(u)}</b></p>` : '<p>u = 0</p><p>&nbsp;</p>'}<p>f(u) = ${g12(f(u))}</p></div>` })), { min: 80 });
    tekst(root, `<h2>Veel gewichten tegelijk</h2>
      <p>Een netwerk heeft niet één gewicht maar duizenden. Voor elk gewicht bereken je de <b>partiële afgeleide</b> ∂L/∂w<sub>i</sub>. Die zegt hoe de loss verandert als je enkel w<sub>i</sub> een klein beetje verandert. Alle partiële afgeleiden samen vormen de <b>gradient</b>, geschreven als ∇L.</p>
      ${kader('Gradient descent', '<ol><li>Kies startgewichten w.</li><li>Zolang de gradient niet bijna 0 is: w ← w − ε · ∇L(w).</li></ol>')}
      <h2>Waarom niet gewoon oplossen?</h2>
      <p>In een minimum is de gradient 0. Bij een parabool los je die vergelijking met de hand op. Voor een neural network bestaat er geen formule voor de oplossing. Daarom zoek je stap voor stap.</p>
      <h2>Lokaal of globaal</h2>
      <p>Een <b>globaal minimum</b> is het laagste punt van allemaal. Een <b>lokaal minimum</b> is enkel lager dan de punten vlak ernaast. Gradient descent ziet enkel de helling waar het staat, en kan dus in een lokaal minimum blijven steken.</p>`);
    const d = demo(root, 'Kies waar je start'), u = add(d, '<div></div>');
    const toon = ({ us }) => { const p = daal12(DAL12.df, us, .1, 40), e = p.at(-1), g = e < 0; u.innerHTML = `${lijnSvg([['', FD12]], { x: [-4.3, 4.3], y: [0, 9], xt: [-4, -2, 0, 2, 4], xl: 'u', yl: 'f(u)', aria: 'Functie met twee minima', extra: (X, Y) => p.map((v, i) => `<circle class="pt8 ${i ? '' : 'open'}" cx="${X(v)}" cy="${Y(DAL12.f(v))}" r="${i && i < 40 ? 3.5 : 7}"/>`).join('') })}<p>Je start in ${g12(us, 1)} (open cirkel) en eindigt in <b>${g12(e, 2)}</b>, waar f = ${g12(DAL12.f(e), 2)}. Dat is het <b>${g ? 'globale' : 'lokale'}</b> minimum.</p>`; };
    toon(regelaars(d, [['us', 'Start u', -4, 4, .2, 3.6]], toon, 1).v);
    tekst(root, `<p>Waar je eindigt, hangt dus af van je start. Bij grote netwerken valt dat probleem mee. Er zijn daar veel minima die ongeveer even goed zijn.</p>
      <p>Met veel gewichten kom je vooral <b>saddle points</b> tegen. De gradient is er 0, maar het is een minimum in de ene richting en een maximum in de andere, zoals op een paardenzadel. In de buurt ervan is de helling klein en ga je traag vooruit.</p>`);
    check(root, 'Je staat in u = 2 en de helling f′(2) is 4. De learning rate is 0,1. Wat is de nieuwe u?', [['2,4', 'Je gaat tegen de helling in.'], ['1,6', '2 − 0,1 · 4.'], ['−2', 'Je vergat de learning rate.']], 1);
    return stop;
  },
});

deel(12, 10, 'leersnelheid', 'De learning rate kiezen', {
  lead: 'Te klein is traag. Te groot springt over het minimum, en kan zelfs steeds <b>verder weg</b> gaan.',
  bron: 'Russell &amp; Norvig §19.6.2 en §21.4 · Slides 12',
  bouw(root) {
    tekst(root, '<h2>Eén dal, veel learning rates</h2><p>Hier is f(u) = u², met het minimum in 0. Je start in u = 4 en zet 12 stappen.</p>');
    const d = demo(root, 'Verander ε'), u = add(d, '<div></div>'), C = Array.from({ length: 81 }, (_, i) => -5 + i * .125).map(v => [v, v * v]);
    const toon = ({ le }) => { const p = daal12(v => 2 * v, 4, le, 12), e = p.at(-1), q = p.filter(v => Math.abs(v) <= 5), t = le < .1 ? 'De stappen zijn te klein. Je gaat de goede kant op, maar traag.' : le < .5 ? 'Je daalt vlot naar het minimum.' : le === .5 ? 'Je landt in één stap in het minimum. Dat lukt hier toevallig precies.' : le < .95 ? 'Je springt telkens over het minimum, maar komt wel dichter.' : le < 1 ? 'Je springt heen en weer en komt nauwelijks dichter.' : le === 1 ? 'Je springt eeuwig heen en weer tussen 4 en −4.' : 'Elke sprong is groter dan de vorige. Dat heet <b>divergeren</b>.';
      u.innerHTML = `${lijnSvg([['', C]], { x: [-5, 5], y: [0, 25], xt: [-4, -2, 0, 2, 4], xl: 'u', yl: 'f(u)', aria: 'Stappen met deze learning rate', extra: (X, Y) => `<path class="pad12" d="M${q.map(v => `${X(v).toFixed(1)} ${Y(v * v).toFixed(1)}`).join('L')}"/>${q.map((v, i) => `<circle class="pt8 ${i ? '' : 'open'}" cx="${X(v)}" cy="${Y(v * v)}" r="${i ? 4 : 7}"/>`).join('')}` })}<p>Na 12 stappen is u = <b>${g12(e, 3)}</b>. ${t}</p>`; };
    toon(regelaars(d, [['le', 'ε', .02, 1.1, .02, .1]], toon, 2).v);
    tekst(root, `<h2>Vlak en steil</h2>
      <p>De beste ε is niet overal dezelfde. Op een vlak stuk is de helling klein, en wil je een grote ε om vooruit te raken. In een smal, steil dal wil je een kleine ε om er niet over te springen.</p>
      <p>Met meer gewichten gebeurt dat zelfs tegelijk. Hieronder zie je een langgerekt dal van bovenaf. Elke ellips verbindt punten met dezelfde loss, en het minimum ligt in het midden. In de richting van w₂ is het dal steil, in de richting van w₁ is het vlak.</p>`);
    const d2 = demo(root, 'Een langgerekt dal'), u2 = add(d2, '<div></div>'), X = v => 230 + v * 22, Y = v => 90 - v * 22;
    const toon2 = ({ l2 }) => { const p = pad12(l2, 25), e = p.at(-1), q = []; for (const v of p) { if (Math.abs(v[1]) > 3.9) break; q.push(v); } u2.innerHTML = `<svg class="beeld dal12" style="max-width:560px" viewBox="0 0 460 180" role="img" aria-label="Pad van gradient descent in een langgerekt dal">${[2, 8, 18, 32, 50, 72].map(c => `<ellipse class="ring12" cx="230" cy="90" rx="${Math.sqrt(2 * c) * 22}" ry="${Math.sqrt(2 * c / 12) * 22}"/>`).join('')}<path class="pad12" d="M${q.map(v => `${X(v[0]).toFixed(1)} ${Y(v[1]).toFixed(1)}`).join('L')}"/>${q.map((v, i) => `<circle class="pt8 ${i ? '' : 'open'}" cx="${X(v[0])}" cy="${Y(v[1])}" r="${i ? 3 : 7}"/>`).join('')}<path class="kruis12" d="M224 90h12M230 84v12"/><text class="as" x="440" y="170">w₁ →</text><text class="as" x="24" y="14">w₂ ↑</text></svg><p>Na 25 stappen is de loss <b>${DAL2.f(e) > 1e4 ? 'meer dan 10 000' : g12(DAL2.f(e), 2)}</b>. ${l2 > 1 / 6 ? 'De steile richting divergeert.' : l2 > 1 / 12 + .001 ? 'Het pad zigzagt over de steile richting.' : 'In de vlakke richting gaat het traag.'}</p>`; };
    toon2(regelaars(d2, [['l2', 'ε', .01, .17, .01, .15]], toon2, 2).v);
    tekst(root, `<p>De steile richting bepaalt hoe groot ε mag zijn. In de vlakke richting is diezelfde ε eigenlijk te klein. Daarom duurt het lang.</p>
      <p>In de praktijk probeer je enkele waarden, bijvoorbeeld 0,1, 0,01 en 0,001. Je kijkt telkens hoe de loss daalt. Vaak maak je ε kleiner tijdens het leren, zodat je op het einde rustig in een minimum landt.</p>`);
    check(root, 'De loss springt op en neer en wordt steeds groter. Wat probeer je eerst?', [['Een kleinere learning rate', 'De stappen zijn te groot.'], ['Een grotere learning rate', 'Dan worden de sprongen nog groter.'], ['Langer trainen', 'De loss stijgt, dus langer trainen maakt het erger.']], 0);
  },
});

const BATCH12 = laat12(() => [512, 32, 1].map(B => [B, sgd12(B, .1, 4)])), RUIS12 = laat12(() => [1, 4, 16, 64].map(B => [B, ruis12(B)]));
deel(12, 11, 'sgd', 'Leren met kleine groepjes', {
  lead: 'Schat de gradient met een <b>klein groepje</b> voorbeelden. Dat is minder precies, maar veel sneller.',
  bron: 'Russell &amp; Norvig §19.6.2 en §21.4 · Slides 12',
  bouw(root) {
    const B = BATCH12(), R = RUIS12(), na = (b, t) => B.find(x => x[0] === b)[1].filter(p => p[0] <= t).at(-1)[1];
    tekst(root, `<h2>Een miljoen voorbeelden voor één stap</h2>
      <p>De loss is een som over alle voorbeelden. De gradient is dus ook een som over alle voorbeelden:</p>
      <p class="formule">∂L/∂w<sub>i</sub> = Σ<sub>n</sub> ∂L<sub>n</sub>/∂w<sub>i</sub></p>
      <p>L<sub>n</sub> is de loss van voorbeeld n. Met een miljoen voorbeelden moet je een miljoen keer rekenen voor je <b>één</b> stap kan zetten. Dat heet <b>batch gradient descent</b>, en het is traag.</p>
      <p>Denk aan een opiniepeiling. Je vraagt niet aan elke Belg wat hij of zij vindt. Een willekeurige groep van duizend mensen geeft al een goed idee. Zo kan je ook de gradient schatten.</p>
      ${kader('Stochastic gradient descent (SGD)', '<ol><li>Neem een willekeurig groepje van B voorbeelden: een <b>mini-batch</b>.</li><li>Bereken de gemiddelde gradient g van die B voorbeelden.</li><li>Pas de gewichten aan: w ← w − ε · g.</li><li>Herhaal met de volgende mini-batch.</li></ol><p>Heb je alle voorbeelden één keer gebruikt, dan is er een <b>epoch</b> voorbij. Schud de voorbeelden voor elke epoch opnieuw.</p>')}
      <h2>Hoe goed is de schatting?</h2>
      <p>We namen 512 voorbeelden en schatten telkens de gradient van één gewicht met B willekeurige voorbeelden. De spreiding zegt hoe ver zo’n schatting typisch van de echte waarde ligt.</p>`);
    add(root, `<section class="vak">${tabel(['B', 'Spreiding', 'Rekenwerk'], R.map(([b, s]) => [b, `<b>${g12(s, 2)}</b>`, `${b}×`]), { cls: 'gelijk10' })}</section>`);
    tekst(root, `<p>Voor een schatting die twee keer zo precies is, heb je <b>vier</b> keer zoveel voorbeelden nodig. De spreiding daalt met 1/√B. Grote groepen leveren dus steeds minder op voor hun werk. In de praktijk neemt men vaak B tussen 32 en 512.</p>
      <h2>Drie keer dezelfde data</h2>
      <p>Hier leert één linear unit uit 512 voorbeelden, telkens met ε = 0,1. Na één epoch hebben alle drie evenveel voorbeelden bekeken.</p>`);
    add(root, `<section class="vak"><ul class="sleutel"><li><i class="lijn8 rood8"></i>B = 512 (alles)</li><li><i class="nu"></i>B = 32</li><li><i class="lijn8 groen8"></i>B = 1</li></ul>${lijnSvg([['twee-', B[0][1]], ['drie', B[2][1]], ['', B[1][1]]], { x: [0, 4], y: [0, 4], xt: [0, 1, 2, 3, 4], yt: [0, 1, 2, 3, 4], xl: 'epochs', yl: 'gemiddelde loss', aria: 'Loss per epoch voor drie batchgroottes' })}${tabel(['B', 'Stappen per epoch', 'Loss na 1 epoch'], B.map(([b]) => [b, 512 / b, `<b>${g12(na(b, 1), 2)}</b>`]), { cls: 'gelijk10' })}</section>`);
    tekst(root, `<p>Met B = 512 zet je maar één stap per epoch. Met B = 1 zet je er 512, maar elke stap is onzeker. De loss blijft dan wat schommelen, ook dicht bij het minimum. Een mini-batch zit ertussen. Bovendien kan een GPU de voorbeelden van een mini-batch tegelijk verwerken.</p>`);
    quiz(root, 'Even controleren', [
      { v: 'Je hebt 6400 voorbeelden en B = 64. Hoeveel stappen zet je in 3 epochs?', juist: 1, uitleg: '6400 / 64 = 100 stappen per epoch, maal 3.', opties: [['100', 'Dat is één epoch.'], ['300'], ['192']] },
      { v: 'Je gaat van B = 16 naar B = 64. Wat gebeurt er met de spreiding van de gradient?', juist: 0, uitleg: 'Vier keer zoveel voorbeelden geeft een spreiding die √4 = 2 keer kleiner is.', opties: [['Ze wordt half zo groot'], ['Ze wordt vier keer kleiner', 'Ze daalt met 1/√B, niet met 1/B.'], ['Ze blijft gelijk']] },
    ]);
  },
});

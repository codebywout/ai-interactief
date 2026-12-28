/* Les 8 · deel 14 en 15: clusteren met een latent variable */
const CL = { punten: { T: [165, 30], A: [45, 120], G: [165, 120], V: [285, 120] }, pijlen: ['T>A', 'T>G', 'T>V'], volg: ['T', 'A', 'G', 'V'], namen: { T: 'Type', A: 'Avond', G: 'Gsm', V: 'Video' } };
const CD = [['111', 26], ['110', 9], ['101', 8], ['011', 7], ['100', 7], ['010', 8], ['001', 6], ['000', 29]].map(([r, n]) => ({ T: null, A: +r[0], G: +r[1], V: +r[2], n }));
const CS = { vb: { T: .5, A1: .6, A0: .4, G1: .6, G0: .4, V1: .6, V0: .4 }, om: { T: .5, A1: .4, A0: .6, G1: .4, G0: .6, V1: .4, V0: .6 }, half: { T: .5, A1: .5, A0: .5, G1: .5, G0: .5, V1: .5, V0: .5 } };
deel(8, 14, 'clusteren', 'Clusteren zonder labels', {
  lead: 'Een <b>latent variable</b> zie je in geen enkel voorbeeld. Met EM kan je er toch over leren, en zo groepen vinden in je data.',
  bron: 'Russell &amp; Norvig §20.3.2 · Slides 08',
  bouw(root) {
    tekst(root, `<h2>Twee soorten bezoekers</h2>
      <p>Van 100 bezoekers van een website weet je drie dingen: komen ze ’s avonds, gebruiken ze een gsm, en bekijken ze een video? Je vermoedt dat er twee types bezoekers zijn, maar niemand heeft een label.</p>
      <p>Het model is naive Bayes, met één verschil: de klasse “Type” ontbreekt in <b>elke</b> rij. Dat is unsupervised learning. Bezoekers in groepen verdelen die op elkaar lijken, heet <b>clustering</b>.</p>`);
    add(root, `<section class="vak"><div class="leer onder8">${netSvg(CL, { min: 280, punt: x => x === 'T' ? 'nu' : 'weet' })}<table class="smal data"><tr>${['T', 'A', 'G', 'V', 'aantal'].map(k => `<th scope="col">${k}</th>`).join('')}</tr>${CD.map(r => `<tr><td class="nu">?</td><td>${r.A}</td><td>${r.G}</td><td>${r.V}</td><td>${r.n}</td></tr>`).join('')}</table></div></section>`);
    tekst(root, `<h2>EM verdeelt de bezoekers</h2>
      <p>In de E-step krijgt elke bezoeker een kans op type 1 en een kans op type 2. Je gebruikt daarvoor de formule van naive Bayes:</p>
      <p class="formule">${L8('P(type | a, g, v) = α P(type) P(a | type) P(g | type) P(v | type)')}</p>
      <p>In de M-step telt elke bezoeker gedeeltelijk mee bij beide types.</p>`);
    const d = demo(root, 'Zoek de types'), k = add(d, '<div></div>'), v = add(d, '<div></div>');
    keuze(k, 'Begin', [['vb', 'Type 1 iets hoger'], ['om', 'Type 2 iets hoger'], ['half', 'Alles gelijk']], 'vb', b => {
      v.innerHTML = ''; const N = 20, R = em8(CL, CS[b], CD, N), h = add(v, '<div></div>'), u = add(v, '<div></div>');
      const toon = ({ r }) => { const t = R[r], p = CD.map(q => eStap8(CL, t, [q])[0].g); u.innerHTML = `<div class="twee">${tabel(['', 'Type 1', 'Type 2'], [['P(type)', komma(t.T, 2), komma(1 - t.T, 2)], ...['A', 'G', 'V'].map(x => [`P(${CL.namen[x].toLowerCase()} | type)`, komma(t[x + 1], 2), komma(t[x + 0], 2)])], { cls: 'smal gelijk8' })}<div><p class="kopje">Kans op type 1, voor elke soort bezoeker (A G V)</p>${kansbalken(CD.map((q, i) => [`${q.A} ${q.G} ${q.V}`, p[i], pr8(p[i])]))}</div></div>`; };
      toon(regelaars(h, [['r', 'Ronde', 0, N, 1, 0]], toon, 0).v);
    });
    tekst(root, `<p>Er ontstaat een groep die vaak ’s avonds met een gsm video’s bekijkt, en een groep die dat zelden doet. EM kent de betekenis van de groepen niet. Die geef je er zelf aan.</p>
      <ul><li><b>Type 2 iets hoger</b> geeft dezelfde groepen met verwisselde nummers. Dat is een ander optimum met dezelfde likelihood.</li><li><b>Alles gelijk</b> werkt niet. Beide types zijn dan identiek, dus elke bezoeker krijgt 50 % voor elk type. Na het tellen zijn de types opnieuw identiek. Begin bij een latent variable dus met kleine, willekeurige verschillen.</li></ul>`);
    check(root, 'Wat is het verschil met de spamfilter van deel 8?', [['Het netwerk heeft andere pijlen', 'Het is hetzelfde netwerk: de klasse is de ouder van elk attribuut.'], ['De klasse zit niet in de data', 'Bij spam kende je het label van elke mail en kon je gewoon tellen.'], ['De attributen zijn hier independent', 'Ook hier zijn ze dat enkel gegeven de klasse.']], 1);
  },
});

/* Mixture of Gaussians in één dimensie: { w, m, s } per component, met s de variantie */
const GX = [1.2, 1.6, 1.9, 2.1, 2.4, 2.6, 3.1, 3.4, 5.2, 5.9, 6.3, 6.6, 7, 7.1, 7.5, 8, 8.4, 9.1];
const nor8 = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s)) / Math.sqrt(2 * Math.PI * s);
const gE = (G, x) => { const p = G.map(g => g.w * nor8(x, g.m, g.s)), s = som8(p); return p.map(q => q / s); };
const gM = G => { const p = GX.map(x => gE(G, x)); return G.map((_, i) => { const n = som8(p.map(q => q[i])), m = som8(GX.map((x, j) => p[j][i] * x)) / n; return { w: n / GX.length, m, s: som8(GX.map((x, j) => p[j][i] * (x - m) ** 2)) / n }; }); };
const GR = [[{ w: .5, m: 4, s: 4 }, { w: .5, m: 6, s: 4 }]]; for (let i = 0; i < 30; i++) GR.push(gM(GR[i]));
deel(8, 15, 'gaussians', 'Mixture of Gaussians', {
  lead: 'Clusteren kan ook met getallen in plaats van met ja en nee. Elke groep krijgt dan een klokvormige verdeling.',
  bron: 'Russell &amp; Norvig §20.3.1',
  bouw(root) {
    tekst(root, `<h2>Getallen in groepen</h2>
      <p>Je meet hoelang ${GX.length} bezoekers op je site blijven. Je ziet twee groepjes: korte en lange bezoeken. Bij getallen beschrijf je een groep vaak met een <b>Gaussian</b> of normale verdeling. Die heeft de vorm van een klok, met twee parameters:</p>
      <ul><li>μ (mu) is het gemiddelde, de plaats van de top;</li><li>σ² (sigma kwadraat) is de variantie: hoe groter, hoe breder de klok.</li></ul>
      <p>Een <b>mixture of Gaussians</b> is een gewogen som van zulke klokken. Elke klok heet een <b>component</b>. Een bezoek ontstaat zo: kies eerst een component i, met kans w<sub>i</sub>, en trek dan een getal uit die klok.</p>
      <p class="formule">${L8('P(x) = Σ<sub>i</sub> P(C = i) P(x | C = i)')}</p>
      <p>De component C is een latent variable. Dus gebruik je EM.</p>
      ${kader('EM voor Gaussians', `<p><b>E-step.</b> Bereken voor elk punt x<sub>j</sub> de kans dat het bij component i hoort:</p><p class="formule">p<sub>ij</sub> = α P(x<sub>j</sub> | C = i) P(C = i)</p><p><b>M-step.</b> n<sub>i</sub> = Σ<sub>j</sub> p<sub>ij</sub> is het verwachte aantal punten van component i, en N is het totale aantal. Dan:</p><p class="formule">μ<sub>i</sub> = Σ<sub>j</sub> p<sub>ij</sub> x<sub>j</sub> / n<sub>i</sub></p><p class="formule">σ<sub>i</sub>² = Σ<sub>j</sub> p<sub>ij</sub> (x<sub>j</sub> − μ<sub>i</sub>)² / n<sub>i</sub></p><p class="formule">w<sub>i</sub> = n<sub>i</sub> / N</p>`)}
      <p>Dat zijn een gewoon gemiddelde en een gewone variantie, maar elk punt telt mee volgens zijn kans.</p>`);
    const d = demo(root, 'Twee klokken zoeken hun groep', '<p>De kleur van een punt toont bij welke klok het hoort. Paars ligt ertussen.</p>'), u = add(d, '<div></div>'), y1 = .3;
    const toon = ({ r }) => { const G = GR[r], c = g => Array.from({ length: 201 }, (_, i) => [i / 20, g.w * nor8(i / 20, g.m, g.s)]); u.innerHTML = `${lijnSvg([['', c(G[0])], ['twee-', c(G[1])]], { x: [0, 10], y: [0, y1], xt: [0, 2, 4, 6, 8, 10], xl: 'minuten op de site', aria: 'Twee Gaussians en de punten', extra: (X, Y) => GX.map(x => `<circle class="pt8" style="fill:color-mix(in srgb,var(--stam) ${Math.round(gE(G, x)[0] * 100)}%,var(--laat))" cx="${X(x)}" cy="${Y(0) - 7}" r="5"/>`).join('') })}${tabel(['', 'w', 'μ', 'σ²'], G.map((g, i) => [`<b>${['Blauw', 'Rood'][i]}</b>`, komma(g.w, 2), komma(g.m, 2), komma(g.s, 2)]), { cls: 'smal gelijk8' })}`; };
    toon(regelaars(d, [['r', 'Ronde', 0, GR.length - 1, 1, 0]], toon, 0).v);
    tekst(root, `${kader('Wat kan er misgaan?', '<ul><li>Een klok kan krimpen tot ze nog maar één punt bevat. Haar variantie gaat dan naar 0, en de likelihood naar oneindig.</li><li>Twee klokken kunnen samenvallen.</li><li>Je moet vooraf kiezen hoeveel componenten er zijn.</li></ul><p>Opnieuw beginnen met andere waarden helpt vaak, net als een prior op de parameters.</p>', 'let')}`);
    check(root, 'Een punt hoort met kans 0,3 bij blauw en 0,7 bij rood. Hoe telt het mee in het nieuwe gemiddelde van blauw?', [['Niet, want rood is waarschijnlijker', 'EM kiest geen groep, maar verdeelt het punt over beide.'], ['Met gewicht 0,3', 'Bij rood telt het mee met gewicht 0,7.'], ['Met gewicht 1', 'Dan zou het punt in totaal meer dan één keer meetellen.']], 1);
  },
});

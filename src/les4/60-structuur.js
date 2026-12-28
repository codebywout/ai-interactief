/* Les 4 · deel 11 tot 13: bomen, cutsets, boomdecompositie en symmetrie */
const BOOMCSP = { P: { A: [50, 40], B: [150, 90], C: [50, 190], D: [270, 90], E: [370, 40], F: [370, 190] }, rij: [...'ABCDEF'], ouder: { B: 'A', C: 'B', D: 'B', E: 'D', F: 'D' }, dom: { A: ['B', 'G'], B: ['B', 'G', 'R'], C: ['G'], D: ['B', 'G', 'R'], E: ['G'], F: ['B'] } };
function boomStappen() {
  const { rij, ouder, dom } = BOOMCSP, csp = { vars: rij, dom, randen: Object.entries(ouder).map(([k, o]) => [o, k]), ok: verschillend }, st = [{ D: dom, toe: {}, t: 'Kies een wortel, hier <b>A</b>. Zet de variabelen op een rij, met elke ouder voor haar kinderen: A, B, C, D, E, F.' }]; let D = dom; const toe = {};
  for (const k of [...rij].reverse().slice(0, -1)) { const o = ouder[k], uit = zonderSteun(csp, D, o, k); D = { ...D, [o]: D[o].filter(a => !uit.includes(a)) }; st.push({ D, uit, boog: [o, k], toe: {}, fase: 1, t: `<b>Achteruit.</b> Maak ${o} → ${k} consistent. ${uit.length ? `${k} kan enkel ${lijst(D[k].map(a => KLEUR[a]))} zijn, dus schrap dat uit ${o}.` : `Bij elke waarde van ${o} past er een in ${k}. Er verandert niets.`}` }); }
  for (const v of rij) { toe[v] = D[v].find(a => !ouder[v] || a !== toe[ouder[v]]); st.push({ D, toe: { ...toe }, nu: v, fase: 2, soort: v === 'F' ? 'goed' : '', t: `<b>Vooruit.</b> ${v} = ${KLEUR[toe[v]]}${ouder[v] ? `, want ${ouder[v]} is ${KLEUR[toe[ouder[v]]]}` : ''}.${v === 'F' ? ' Klaar, zonder terug te keren.' : ''}` }); }
  return st;
}
deel(4, 11, 'bomen', 'Problemen met een boomstructuur', {
  lead: 'Een CSP oplossen kan heel lang duren. Heeft de constraint graph geen lussen, dan kan het snel en hoef je nooit terug te keren.',
  bron: 'Russell &amp; Norvig §6.5 · Slides 04',
  bouw(root) {
    tekst(root, `<h2>Losse stukken</h2>
      <p>Tasmanië heeft in de constraint graph geen lijn naar een ander gebied. Je kan Tasmanië en het vasteland dus apart oplossen. Elk los stuk van de graaf heet een <b>connected component</b>.</p>
      <p>Dat maakt een groot verschil. Neem 80 variabelen met elk 2 waarden, verdeeld in 4 stukken van 20. Je computer bekijkt 10 miljoen assignments per seconde.</p>`);
    add(root, `<section class="vak">${tabel(['', 'Assignments', 'Tijd'], [['Alles samen', '2<sup>80</sup>', `ongeveer ${duur(2 ** 80 / 1e7)}`], ['Vier stukken', '4 · 2<sup>20</sup>', `${komma(4 * 2 ** 20 / 1e7, 1)} seconden`]])}</section>`);
    tekst(root, `<h2>Een boom</h2>
      <p>Een graaf met losse stukken komt niet vaak voor. Ook een <b>boom</b> is snel op te lossen. Een boom is een samenhangende graaf zonder lussen, dus tussen twee variabelen is er maar één weg.</p>
      ${kader('Stelling', '<p>Heeft de constraint graph geen lussen, dan los je de CSP op in <b>O(n · d²)</b>. In het algemeen is dat O(dⁿ). Hier is n het aantal variabelen en d het aantal waarden.</p>')}
      <h2>Het boomalgoritme</h2>
      <p>Kies één variabele als <b>wortel</b>, het beginpunt van de boom. Zijn twee variabelen verbonden, dan heet degene die het dichtst bij de wortel ligt de <b>ouder</b>, en de andere het <b>kind</b>.</p>
      <ol><li><b>Ordenen.</b> Zet de variabelen op een rij, met elke ouder voor haar kinderen.</li><li><b>Achteruit filteren.</b> Ga van de laatste variabele naar de tweede. Maak telkens de boog ouder → kind consistent.</li><li><b>Vooruit invullen.</b> Ga van de eerste variabele naar de laatste. Kies telkens een waarde die past bij de waarde van de ouder.</li></ol>
      <p>In dit voorbeeld moeten verbonden variabelen een verschillende kleur hebben.</p>`);
    const stop = stapblad(root, boomStappen().map(s => ({ t: s.t, soort: s.soort, fig: netCsp(BOOMCSP.P, Object.entries(BOOMCSP.ouder).map(([k, o]) => [o, k]), { boog: s.boog, punt: x => x === s.nu || x === s.boog?.[0] ? 'nu' : x === s.boog?.[1] ? 'op' : s.toe[x] ? 'ok' : '', onder: x => ({ dom: s.toe[x] ? [s.toe[x]] : s.D[x], weg: s.boog?.[0] === x ? s.uit : [] }) }) })), { min: 80, tempo: 2400 });
    tekst(root, `<h2>Waarom werkt het?</h2>
      <ul><li><b>Na stap 2 is elke boog ouder → kind consistent, en dat blijft zo.</b> Een consistente boog kan enkel inconsistent worden als het kind daarna nog een waarde verliest. Dat gebeurt niet, want je filtert het kind altijd voor je de ouder filtert.</li><li><b>Daarom loopt stap 3 nooit vast.</b> Voor elke waarde van de ouder heeft het kind nog een passende waarde.</li></ul>
      <p>Een boom met n variabelen heeft n − 1 lijnen. Een boog controleren kost hoogstens d<sup>2</sup> vergelijkingen. Samen is dat O(n · d<sup>2</sup>).</p>
      <p>Met een lus werkt dit niet. Een variabele kan dan twee ouders hebben. Een waarde moet bij beide ouders tegelijk passen, maar stap 2 controleert elke ouder apart.</p>
      <p>Later in de cursus zie je hetzelfde idee bij Bayesian networks.</p>`);
    check(root, 'Waarom filter je achteruit, van de bladeren naar de wortel?', [
      ['Omdat een kind dan al klaar is voor je zijn ouder filtert', 'Zo hoef je geen enkele boog twee keer te bekijken.'], ['Omdat de bladeren de meeste waarden hebben', 'De grootte van het domain speelt geen rol.'], ['Dat mag ook van voor naar achter', 'Dan kan een kind later nog waarden verliezen, en klopt de ouder niet meer.'],
    ], 0);
    return stop;
  },
});

/* Is de graaf zonder de variabelen in S zonder lussen? */
const zonderLus = (E, S) => { const p = {}, f = x => p[x] === undefined ? x : f(p[x]); return E.every(([a, b]) => { if (S.includes(a) || S.includes(b)) return true; const x = f(a), y = f(b); if (x === y) return false; p[x] = y; return true; }); };
const kleinsteSnede = (N, E) => { for (let k = 0; k <= N.length; k++) { const uit = []; (function ga(i, s) { if (s.length === k) { if (zonderLus(E, s)) uit.push(s); return; } for (let j = i; j < N.length; j++) ga(j + 1, [...s, N[j]]); })(0, []); if (uit.length) return uit; } };
const SNEDE = {
  au: ['Australië', PLEK, GRENZEN],
  vijf: ['Vijf variabelen', { A: [120, 40], B: [250, 40], C: [50, 125], D: [120, 210], E: [250, 210] }, ['AB', 'AC', 'AD', 'BE', 'CD', 'DE'].map(t => [...t])],
  groot: ['Dertien variabelen', { G: [40, 40], H: [120, 40], I: [200, 40], J: [280, 40], K: [360, 40], F: [40, 125], A: [120, 125], B: [240, 125], L: [360, 125], E: [40, 210], D: [120, 210], C: [200, 210], M: [360, 210] }, ['GH', 'HI', 'IJ', 'JK', 'GF', 'FE', 'ED', 'DC', 'GA', 'HA', 'IA', 'FA', 'EA', 'DA', 'CA', 'AB', 'IB', 'JB', 'KB', 'LB', 'MB', 'KL', 'LM', 'CB'].map(t => [...t])],
};
/* Cutset {SA} op Australië: van graaf met lussen tot oplossing */
function snedeStappen() {
  const rij = ['WA', 'NT', 'Q', 'NSW', 'V'], P = Object.fromEntries(Object.entries(PLEK).filter(([v]) => v !== 'T')), alle = ['B', 'G', 'R'], rest = ['G', 'R'], toe = { SA: 'B' };
  const fig = ({ D = () => ({ dom: rest }), weg = false, nu, boog } = {}) => netCsp(P, GRENZEN, { breed: 1.15, boog, onder: v => weg && v === 'SA' ? null : D(v), punt: v => v === nu ? 'nu' : v === 'SA' && weg ? 'dof' : '', rand: (a, b) => weg && (a === 'SA' || b === 'SA') ? 'weg' : '' });
  const st = [
    { t: 'De graaf heeft lussen, zoals WA – NT – SA. <b>Elke</b> lus gaat door SA. Haal je SA weg, dan zijn ze allemaal verbroken.', fig: fig({ D: () => ({ dom: alle }), nu: 'SA' }) },
    { t: 'Geef <b>SA = blauw</b>. Alle vijf andere gebieden grenzen aan SA, dus schrap blauw uit hun domains.', fig: fig({ D: v => v === 'SA' ? { dom: ['B'] } : { dom: rest, weg: ['B'] }, nu: 'SA' }) },
    { t: 'De gevolgen van SA zitten nu in de domains. SA mag dus weg. Wat overblijft, is een rij zonder lussen: een <b>boom</b>.', fig: fig({ weg: true }) },
    { t: '<b>Achteruit filteren.</b> Bij groen past rood, en omgekeerd. Elke boog is al consistent, dus er valt niets te schrappen.', fig: fig({ weg: true }) },
  ];
  rij.forEach((v, i) => { toe[v] = rest.find(a => a !== toe[rij[i - 1]]); const nu = { ...toe }; st.push({ t: `<b>Vooruit invullen.</b> ${v} = ${KLEUR[toe[v]]}${i ? `, want ${rij[i - 1]} is ${KLEUR[toe[rij[i - 1]]]}` : ''}.${i === rij.length - 1 ? ' Klaar. Tasmanië heeft geen buren en mag elke kleur krijgen.' : ''}`, soort: i === rij.length - 1 ? 'goed' : '', fig: fig({ weg: true, nu: v, D: x => ({ dom: nu[x] ? [nu[x]] : rest }) }) }); });
  return st;
}
deel(4, 12, 'cutset', 'Bijna een boom', {
  lead: 'De meeste constraint graphs zijn geen boom. Soms houd je wel een boom over als je enkele variabelen weghaalt. Dan kan je het boomalgoritme toch gebruiken.',
  bron: 'Russell &amp; Norvig §6.5.1 · Slides 04',
  bouw(root) {
    tekst(root, `<h2>Haal SA weg</h2>
      <p>Geef SA een kleur, bijvoorbeeld blauw, en schrap blauw bij alle buren. SA heeft dan geen invloed meer op de rest en mag uit de graaf. Wat overblijft, is een rij: WA – NT – Q – NSW – V. Dat is een boom.</p>
      <p>Vind je geen oplossing met SA = blauw, dan probeer je SA = rood en SA = groen.</p>`);
    const stop = stapblad(root, snedeStappen(), { min: 90, tempo: 3200 });
    tekst(root, `
      ${kader('Cutset', '<p>Een cutset is een groep variabelen waarvoor geldt: haal je ze weg, dan heeft de graaf geen lussen meer. Een cutset is <b>minimaal</b> als er opnieuw een lus ontstaat zodra je een van die variabelen terugzet.</p>')}
      ${kader('Cutset conditioning', '<p>Probeer elke consistente assignment voor de variabelen in de cutset. Filter telkens de domains van hun buren, en los de rest op met het boomalgoritme.</p>')}
      <h2>Zoek de cutset</h2><p>Klik op variabelen om ze weg te halen, tot er geen lussen meer zijn. Zulke vragen komen ook op examens.</p>`);
    const el = add(root, `<section class="vak spel">${spelkop('Verbreek alle lussen')}<div data-k></div><div data-g></div><div class="bericht" role="status"></div>${spelvoet({ terug: false })}</section>`); let P, E, S = [], klein;
    const teken = () => {
      const ok = zonderLus(E, S), min = ok && S.every(x => !zonderLus(E, S.filter(y => y !== x)));
      $('[data-g]', el).innerHTML = netCsp(P, E, { klik: 1, breed: 1.25, punt: x => S.includes(x) ? 'dof' : '', rand: (a, b) => S.includes(a) || S.includes(b) ? 'weg' : '' });
      $('[data-opnieuw]', el).disabled = !S.length; $('[data-los]', el).disabled = ok && S.length === klein[0].length; losKnop(el);
      meld(el, ok && min ? 'goed' : '', !ok ? (S.length ? 'Er is nog een lus.' : 'Welke variabele zit in de meeste lussen?') : !min ? 'Er zijn geen lussen meer, maar je kan nog een variabele terugzetten zonder dat er een lus ontstaat.' : S.length === klein[0].length ? `Dit is een kleinste cutset.${klein.length > 1 ? ` Er zijn er ${klein.length} van die grootte.` : ' Een andere even kleine is er niet.'}` : `Deze cutset is minimaal, maar er bestaat een kleinere, met ${aantal(klein[0].length, 'variabele', 'variabelen')}.`, `Cutset: {${S.join(', ')}}`);
    };
    keuze($('[data-k]', el), 'Graaf', Object.entries(SNEDE).map(([k, v]) => [k, v[0]]), 'au', k => { [, P, E] = SNEDE[k]; S = []; klein = kleinsteSnede(Object.keys(P), E); teken(); });
    opKnoop($('[data-g]', el), x => { S = S.includes(x) ? S.filter(y => y !== x) : [...S, x]; teken(); });
    $('.spelvoet', el).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S = b.hasAttribute('data-los') ? [...klein[0]] : []; teken(); });
    tekst(root, `<h2>Hoeveel werk?</h2>
      <p>Stel dat de cutset c variabelen telt, met elk d waarden. Dan zijn er d<sup>c</sup> assignments voor de cutset. Voor elk daarvan los je een boom op met de andere n − c variabelen:</p>
      <p class="formule">O(d<sup>c</sup> · (n − c) · d<sup>2</sup>)</p>`);
    const z = demo(root, 'Reken het na', '<p>Elke variabele heeft 2 waarden, en je computer doet 10 miljoen stappen per seconde.</p>'), u = add(z, '<div style="margin-top:12px"></div>');
    const r = regelaars(z, [['n', 'n (variabelen)', 10, 100, 10, 100], ['c', 'c (cutset)', 1, 40, 1, 20]], v => { const c = Math.min(v.c, v.n - 2), a = 2 ** v.n, b = 2 ** c * (v.n - c) * 4; u.innerHTML = tabel(['', 'Stappen', 'Tijd'], [['Alles proberen: d<sup>n</sup>', groot(a), duur(a / 1e7)], [`Met een cutset van ${c}`, groot(b), duur(b / 1e7)]]); }, 0); r.zet({}); z.append(u);
    tekst(root, '<p>De kleinste cutset vinden is zelf NP-hard. Dat betekent dat er geen algoritme bekend is dat het altijd snel kan. Er zijn wel algoritmes die snel een vrij kleine cutset vinden. Is de cutset groot, dan wint deze techniek weinig, want d<sup>c</sup> groeit exponentieel met c.</p>');
    check(root, 'Na het weghalen van de cutset blijven er twee losse bomen over. Is dat een probleem?', [
      ['Ja, er moet precies één boom overblijven', 'Losse stukken zijn net makkelijker.'], ['Nee, je lost ze apart op', 'Zoals Tasmanië en het vasteland. Enkel lussen zijn een probleem.'], ['Enkel als ze even groot zijn', 'De grootte maakt niet uit.'],
    ], 1);
  },
});

const ZAKKEN = [['WA', 'NT', 'SA'], ['NT', 'SA', 'Q'], ['SA', 'Q', 'NSW'], ['SA', 'NSW', 'V']];
const zakSvg = (toe, i) => `<div class="schuif"><svg class="beeld zakken" style="max-width:640px;--min:460px" viewBox="0 0 640 130" role="img" aria-label="Vier deelproblemen op een rij, met wat ze delen">${ZAKKEN.map((z, k) => `${k ? `<path class="rand" d="M${k * 160 - 20} 60h20"/><text class="grijs" x="${k * 160 - 10}" y="112" style="font-size:12px">${z.filter(v => ZAKKEN[k - 1].includes(v)).join(', ')}</text>` : ''}<rect class="zak${k === i ? ' nu' : ''}" x="${k * 160 + 1}" y="16" width="138" height="78" rx="8"/>${z.map((v, j) => `<g class="chip ${toe && k <= i ? `kl-${toe[v]}` : ''}" transform="translate(${k * 160 + 26 + j * 44},55)"><rect x="-19" y="-15" width="38" height="30" rx="4"/><text style="font-size:12px">${v}</text></g>`).join('')}`).join('')}</svg></div>`;
deel(4, 13, 'decompositie', 'Tree decomposition en symmetry', {
  lead: 'In plaats van variabelen weg te halen, kan je ze ook in groepen samennemen. Daarnaast kan je vermijden dat je oplossingen zoekt die enkel verschillen in de namen van de kleuren.',
  bron: 'Russell &amp; Norvig §6.5.2–6.5.3 · Slides 04',
  bouw(root) {
    tekst(root, `<h2>Grote variabelen</h2>
      <p>Verdeel de CSP in kleine groepen variabelen die elkaar overlappen. Zo’n groep, met haar constraints, heet een <b>subproblem</b>. Elk subproblem wordt één <b>grote variabele</b>. Haar waarden zijn de oplossingen van dat subproblem, zoals (rood, groen, blauw) voor (WA, NT, SA).</p>
      <p>Tussen twee subproblems geldt één constraint: <b>wat ze delen, moet gelijk zijn</b>. Vormen de subproblems samen een boom, dan kan je ze oplossen met het boomalgoritme. Zo’n verdeling heet een <b>tree decomposition</b>.</p>`);
    const T = { WA: 'R', NT: 'G', SA: 'B', Q: 'R', NSW: 'G', V: 'R' };
    const stop = stapblad(root, [
      { t: 'Er zijn vier subproblems van drie variabelen. Onder elke verbinding staat welke variabelen de twee subproblems delen.', fig: zakSvg(null, -1) },
      { t: `Kies een oplossing voor het eerste subproblem: (WA, NT, SA) = (rood, groen, blauw).`, fig: zakSvg(T, 0) },
      { t: 'Het tweede subproblem deelt NT = groen en SA = blauw met het eerste. Q is een buur van beide en moet dus rood zijn.', fig: zakSvg(T, 1) },
      { t: 'Het derde subproblem deelt SA = blauw en Q = rood met het tweede. NSW is een buur van beide en moet dus groen zijn.', fig: zakSvg(T, 2) },
      { t: 'Het vierde subproblem deelt SA = blauw en NSW = groen met het derde. V is een buur van beide en moet dus rood zijn. Alle variabelen hebben nu een waarde.', fig: zakSvg(T, 3), soort: 'goed' },
    ], { min: 76, breed: 'breed' });
    tekst(root, `<h2>Drie voorwaarden voor een tree decomposition</h2>
      <ol><li>Elke variabele zit in minstens één subproblem.</li><li>Elke constraint zit in minstens één subproblem.</li><li>Zit een variabele in twee subproblems, dan zit ze ook in alle subproblems ertussen.</li></ol>
      <p>De derde voorwaarde zorgt ervoor dat een variabele in elk subproblem dezelfde waarde krijgt. SA zit hier in alle vier de subproblems.</p>
      ${kader('Tree width', '<p>De breedte w van een tree decomposition is het aantal variabelen in het grootste subproblem, <b>min 1</b>. De tree width van een graaf is de kleinste breedte die mogelijk is.</p>')}
      <p>Hier is w = 3 − 1 = 2. Met een tree decomposition van breedte w los je de CSP op in <b>O(n · d<sup>w+1</sup>)</b>. De tree decomposition met de kleinste breedte vinden is NP-hard, maar er zijn methodes die in de praktijk goed werken.</p>`);
    add(root, `<section class="vak">${tabel(['', 'Cutset', 'Tree decomposition'], [['<b>Idee</b>', 'Variabelen weghalen', 'Variabelen samennemen'], ['<b>Tijd</b>', 'O(d<sup>c</sup> · (n − c) · d<sup>2</sup>)', 'O(n · d<sup>w+1</sup>), vaak sneller'], ['<b>Geheugen</b>', 'Weinig', 'Exponentieel in w']])}</section>`);
    tekst(root, `<h2>Symmetry</h2>
      <p>Maak in een oplossing alles wat rood is blauw, en alles wat blauw is rood. Dan heb je opnieuw een oplossing. Zoiets heet <b>symmetry</b>. Met d kleuren kan je de kleuren op d! manieren verwisselen, dus hier op 3! = 6 manieren. Kies een manier:</p>`);
    const z = demo(root, 'Zes keer dezelfde oplossing'), u = add(z, '<div class="twee" style="margin-top:12px"></div>'), K = ['R', 'G', 'B'], basis = { WA: 'R', NT: 'B', SA: 'G', Q: 'R', NSW: 'B', V: 'R', T: 'R' };
    keuze(z, 'Verwisseling', ['RGB', 'RBG', 'GRB', 'GBR', 'BRG', 'BGR'].map((p, i) => [p, `${i + 1}`]), 'RGB', p => { const t = Object.fromEntries(Object.entries(basis).map(([v, k]) => [v, p[K.indexOf(k)]])), rang = { B: 1, G: 2, R: 3 }, ok = rang[t.NT] < rang[t.SA] && rang[t.SA] < rang[t.WA]; u.innerHTML = `<div>${kaartAU(t, { breed: 280 })}</div><div><p>NT = ${KLEUR[t.NT]}, SA = ${KLEUR[t.SA]}, WA = ${KLEUR[t.WA]}</p><p>Alfabetisch: blauw &lt; groen &lt; rood.</p><p class="${ok ? 'ja' : 'nee'}">NT &lt; SA &lt; WA ${ok ? 'klopt: deze oplossing blijft' : 'klopt niet: deze valt weg'}.</p></div>`; }); z.append(u);
    tekst(root, `<p>De extra constraint NT &lt; SA &lt; WA heet een <b>symmetry-breaking constraint</b>: ze laat van elke groep gelijkwaardige oplossingen er maar één over. NT, SA en WA grenzen alle drie aan elkaar, dus ze hebben altijd drie verschillende kleuren. Daarom voldoet precies één van de zes oplossingen aan de extra constraint. Er zijn dan d! = 6 keer minder assignments om te doorzoeken.</p>
      ${kader('Kies de variabelen goed', '<p>De slides nemen WA &lt; SA &lt; Q. Dat kan hier niet: WA en Q grenzen allebei aan NT en SA, en hebben dus altijd <b>dezelfde</b> kleur. Met die constraint blijft er dus geen enkele oplossing over.</p>', 'let')}`);
    check(root, 'Een tree decomposition heeft subproblems met 2, 4 en 3 variabelen. Wat is haar breedte?', [
      ['4', 'Vergeet niet om er 1 af te trekken.'], ['3', 'Het grootste subproblem heeft 4 variabelen, min 1.'], ['9', 'Je telt de subproblems niet op. Je neemt het grootste.'],
    ], 1);
    return stop;
  },
});

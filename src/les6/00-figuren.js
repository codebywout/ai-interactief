/* Les 6 · gedeelde figuren: een wereld met vier dingen, een lijst formules, en een formule in negen stappen */
const F6 = t => Fol.schrijf(Fol.lees(t)), C6 = t => `<code class="lf">${t}</code>`;
const SUBS = '₀₁₂₃₄₅₆₇₈₉';
const dingSvg = ({ blok, rood }) => `<svg viewBox="0 0 44 44" aria-hidden="true" class="${rood ? 'rood' : 'blauw'}">${blok ? '<rect x="5" y="5" width="34" height="34" rx="3"/>' : '<circle cx="22" cy="22" r="18"/>'}</svg>`;
const dingNaam = ({ blok, rood }) => `${rood ? 'rood' : 'blauw'}${blok ? ' blok' : 'e bal'}`.replace('roode bal', 'rode bal').replace('roodbal', 'rode bal');
/* Rij met dingen. o.klik maakt ze aanklikbaar, o.nu licht er een op */
const dingen = (W, { klik, nu, namen = {} } = {}) => `<div class="dingen">${W.map((d, i) => { const in_ = `${dingSvg(d)}<b>d${SUBS[i + 1]}</b><small>${namen[i] || dingNaam(d)}</small>`; return klik ? `<button type="button" data-d="${i}" aria-label="d${i + 1}: ${dingNaam(d)}">${in_}</button>` : `<div class="${i === nu ? 'nu' : ''}">${in_}</div>`; }).join('')}</div>`;
/* Lijst met formules en hun waarde: [[formule, waar, uitleg]] */
const oordelen = L => L.map(([f, w, u]) => `<div class="vraagje"><p style="margin:0"><b class="${w ? 'ja' : 'nee'}">${w ? '✓ waar' : '✗ onwaar'}</b> &nbsp;<code style="white-space:normal">${f}</code></p><p class="zacht" style="margin:2px 0 0">${u}</p></div>`).join('');
const vier = ['11', '10', '01', '00'].map(s => ({ blok: s[0] === '1', rood: s[1] === '1' }));
const wereldM = W => ({ D: W.map((_, i) => i), c: { A: 0, B: 1 }, f: {}, P: { Blok: i => W[i].blok, Rood: i => W[i].rood } });
/* Klikbare wereld: elke klik geeft het volgende van vier dingen. uitleg(W) geeft de lijst voor oordelen() */
function wereld(root, titel, begin, uitleg) {
  const el = demo(root, titel, '<p>Klik op een ding om het te veranderen.</p><div data-w></div><div data-f style="margin-top:12px"></div>'); let W = begin.map(i => ({ ...vier[i] }));
  const teken = () => { $('[data-w]', el).innerHTML = dingen(W, { klik: true }); $('[data-f]', el).innerHTML = oordelen(uitleg(W)); };
  el.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return; const i = +b.dataset.d, k = vier.findIndex(v => v.blok === W[i].blok && v.rood === W[i].rood); W[i] = { ...vier[(k + 1) % 4] }; teken(); $(`[data-d="${i}"]`, el).focus({ preventScroll: true }); });
  let was; teken();
  Vast.plan({ anker: el, n: 16, doe: k => { was ??= W; W = [0, 1, 2, 3].map(j => ({ ...vier[k < 4 ? k : (k * (j + 1) + (k >> 2) * j) % 4] })); teken(); }, herstel: () => { W = was; was = null; teken(); } });
  return el;
}
/* Per formule: tegenvoorbeeld voor ∀, of getuige voor ∃ */
const keur = (W, q, tekst, los, nietGoed, wel) => { const M = wereldM(W), f = Fol.lees(tekst), blokIn = q === '∃' && f.a.op === '⇒', ok = (_, d) => Fol.reken(f.a, M, { [f.x]: d }) === (q === '∃'), los_ = blokIn ? W.findIndex(x => !x.blok) : -1, i = los_ >= 0 ? los_ : W.findIndex(ok), w = Fol.reken(f, M), d = i < 0 ? '' : `d${SUBS[i + 1]}`; return [Fol.schrijf(f), w, q === '∀' ? w ? los : `${d} is een ${dingNaam(W[i])}. ${nietGoed}` : w ? `${d} is een ${dingNaam(W[i])}. ${wel}` : los]; };

/* De negen stappen van het formularium */
const NEGEN = ['Werk ⇔ en ⇒ weg', 'Breng ¬ naar binnen', 'Geef elke quantifier een eigen variabele', 'Zet alle quantifiers vooraan', 'Skolemize: werk ∃ weg', 'Verdeel ∨ over ∧', 'Laat ∀ weg', 'Laat ∧ weg', 'Hernoem variabelen per clause'];
const WAAROM = ['Schrijf a ⇒ b als ¬a ∨ b, en a ⇔ b als twee implications.', 'Gebruik De Morgan. Door ¬ verandert ∀ in ∃ en omgekeerd. Op het einde staat ¬ enkel nog vlak voor een atom.', '', 'Staat een quantifier binnen een andere, dan blijft die er ook na staan. Deze vorm heet de prenex normal form.', '', 'Zo krijg je een conjunction van disjunctions.', 'Alle variabelen die nu nog overblijven, horen bij een ∀. Dat spreken we af, dus je hoeft het niet te schrijven.', 'Elk deel tussen de ∧ wordt een aparte clause.', 'Elke clause staat op zichzelf. Zo haal je later geen variabelen van twee clauses door elkaar.'];
const alsRegels = (f, k = '') => [f].flat().map(x => `<div class="regelvak ${k}">${C6(x)}</div>`).join('');
function negenStappen(f) {
  const r = Fol.clausaal(f), S = r.stappen, zelfde = (a, b) => JSON.stringify([a].flat()) === JSON.stringify([b].flat());
  const uitleg = i => {
    const s = S[i], n = i - 1;
    if (zelfde(s.f, S[i - 1].f)) return 'Hier is niets te doen.';
    if (i === 3) return `Dezelfde letter stond bij twee quantifiers. ${s.om.map(([a, b]) => `De tweede ${a} heet nu ${b}.`).join(' ')}`;
    if (i === 5) return s.sk.map(([x, t, v]) => v.length ? `∃${x} staat na ${v.map(y => `∀${y}`).join(' en ')}, dus ${x} hangt daarvan af. Vervang ${x} door ${C6(t)}.` : `Voor ∃${x} staat geen ∀. Vervang ${x} door de nieuwe constant ${C6(t)}.`).join(' ');
    if (i === 9) return `${WAAROM[8]} ${s.her.map(([a, b, c]) => `In clause ${c} heet ${a} nu ${b}.`).join(' ')}`;
    return WAAROM[n];
  };
  const inf = r.clauses.map(c => schrijfClause(c));
  return { r, inf, st: [
    { t: 'Dit is de formule. In negen stappen maken we er clauses van.', fig: `<h2>Start</h2>${alsRegels(S[0].f)}`, n: 0 },
    ...S.slice(1).map((s, k) => ({ t: `<b>Stap ${k + 1}.</b> ${uitleg(k + 1)}`, fig: `<h2>${NEGEN[k]}</h2>${alsRegels(s.f, 'nieuw')}`, n: k + 1 })),
    { t: `<b>Klaar.</b> Zet nu in elke clause de atoms zonder ¬ links van de pijl en de atoms met ¬ rechts. Dat is de <b>implicative normal form</b>.`, soort: 'goed', fig: `<h2>Implicative normal form</h2>${alsRegels(inf, 'klaar')}`, n: 10 },
  ] };
}
const negenBlad = (root, tekst) => stapblad(root, negenStappen(Fol.lees(tekst)).st.map(s => ({ ...s, rest: `<ol class="regels gevallen">${NEGEN.map((x, i) => `<li class="${s.n === i + 1 ? 'nu' : ''}">${i + 1}. ${x}</li>`).join('')}</ol>` })), { min: 130, breed: 'breed' });

/* Invoerveld met voorbeelden. maak(tekst) geeft html of gooit een fout */
function veld6(root, id, label, begin, maak, vb) {
  const el = add(root, `<div class="spel"><label for="${id}">${label}</label><input type="text" id="${id}" autocomplete="off" spellcheck="false"><div class="rij">${vb.map(([n], i) => `<button type="button" data-v="${i}">${n}</button>`).join('')}</div><div data-uit></div></div>`), inp = $('input', el);
  const doe = () => { let h; try { h = maak(inp.value); } catch (e) { h = `<div class="bericht laat"><div>Ik kan dit niet lezen: ${e.message}.</div></div>`; } $('[data-uit]', el).innerHTML = h; el.querySelectorAll('[data-v]').forEach((b, i) => { b.className = vb[i][1] === inp.value ? 'gekozen' : ''; }); };
  const zet = t => { inp.value = t; doe(); };
  inp.addEventListener('input', doe); el.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) zet(vb[b.dataset.v][1]); });
  let was; zet(begin); Vast.plan({ anker: el, n: vb.length, doe: i => { was ??= inp.value; zet(vb[i][1]); }, herstel: () => { zet(was); was = null; } });
  return el;
}

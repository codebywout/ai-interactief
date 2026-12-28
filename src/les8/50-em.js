/* Les 8 · deel 12 en 13: het EM algorithm */
const k3 = v => komma(v, 3), gw8 = c => c.vast ? '1' : k3(c.g);
/* Tabel met aangevulde rijen en hun gewicht. scheid = een lijn boven elke nieuwe rij uit de data */
const vol8 = (net, C, klas = () => '') => `<table class="smal data vol8"><tr>${['rij', ...net.volg, 'gewicht'].map(k => `<th scope="col">${k}</th>`).join('')}</tr>${C.map((c, j) => `<tr class="${j && C[j - 1].i === c.i ? 'zelfde8' : ''}"><td class="dof">${j && C[j - 1].i === c.i ? '' : c.i + 1}</td>${net.volg.map(x => `<td class="${klas(c.w, x)}">${c.w[x]}</td>`).join('')}<td>${gw8(c)}</td></tr>`).join('')}</table>`;
/* Teller en noemer van een parameter als som van gewichten */
const breuk8 = (C, p) => { const n = C.filter(c => past8(c.w, p.v)), t = n.filter(c => c.w[p.x]), s = l => l.length ? l.map(gw8).join(' + ') : '0'; return [s(t), s(n), som8(t.map(c => c.g)), som8(n.map(c => c.g))]; };
const E1 = rijen8('RL', '11 11 10 1? 00 01 00 0?'), E1S = { R: .5, L1: .8, L0: .4 };

deel(8, 12, 'onvolledig', 'Leren met ontbrekende waarden', {
  lead: 'Ontbreken er waarden, dan kan je niet zomaar tellen. Het <b>EM algorithm</b> vult ze aan met kansen, telt, en herhaalt dat.',
  bron: 'Russell &amp; Norvig §20.3 · Slides 08',
  bouw(root) {
    const C = eStap8(RL, E1S, E1), n1 = mStap8(RL, C, E1S), ronden = em8(RL, E1S, E1, 8);
    tekst(root, `<h2>De kip en het ei</h2>
      <p>Op twee van de acht dagen vergat je te noteren of je huisgenoot te laat was. Daar staat een vraagteken.</p>
      <ul><li>Kende je de ontbrekende waarden, dan kon je tellen en had je de parameters.</li><li>Kende je de parameters, dan kon je berekenen hoe waarschijnlijk elke ontbrekende waarde is.</li></ul>
      <p>Je hebt geen van beide. Daarom begin je met een gok voor de parameters, en verbeter je die stap voor stap.</p>
      ${kader('Expectation maximization (EM)', '<ol><li>Kies beginwaarden voor de parameters.</li><li><b>E-step</b> (expectation): vul elke onvolledige rij aan op alle mogelijke manieren. Het gewicht van een aanvulling is haar kans, met de huidige parameters.</li><li><b>M-step</b> (maximization): tel de gewichten in plaats van de rijen, en bereken zo nieuwe parameters.</li><li>Herhaal stap 2 en 3 tot de parameters bijna niet meer veranderen.</li></ol>')}`);
    const start = `λ₁ = P(L | R) = ${komma(E1S.L1)} en λ₂ = P(L | ¬R) = ${komma(E1S.L0)}`, combi = [[1, 1], [1, 0], [0, 1], [0, 0]], T = combi.map(([R, L]) => { const l = C.filter(c => c.w.R === R && c.w.L === L); return [R, L, `${l.map(gw8).join(' + ')} = <b>${komma(som8(l.map(c => c.g)))}</b>`]; });
    const stop = stapblad(root, [
      { t: `Begin met een gok: ${start}. In rij 4 en rij 8 ontbreekt L.`, fig: `<div class="leer">${netSvg(RL, { min: 130 })}${data8(RL, E1, (r, x) => r[x] === null ? 'nu' : '')}</div>` },
      { t: `<b>E-step.</b> In rij 4 regent het. Met de huidige parameters is je huisgenoot dan met kans ${komma(E1S.L1)} te laat. Splits de rij in twee stukken, met gewicht ${komma(E1S.L1)} en ${komma(1 - E1S.L1)}. Rij 8 is een droge dag en wordt gesplitst in ${komma(E1S.L0)} en ${komma(1 - E1S.L0)}.`, fig: vol8(RL, C) },
      { t: '<b>M-step.</b> Tel de gewichten per combinatie. Een volledige rij telt voor 1. Samen blijven het acht dagen.', fig: vol8(RL, C), rest: tabel(['R', 'L', 'Verwacht aantal'], T, { cls: 'smal' }) },
      { t: 'Bereken de verhoudingen, zoals bij fully observed data. Dat zijn de nieuwe parameters.', fig: vol8(RL, C), rest: tabel(['', 'Berekening', 'Nieuw'], params8(RL).slice(1).map(p => { const [, , a, b] = breuk8(C, p); return [`<b>${naam8[p.k]}</b>`, `${komma(a)} / ${komma(b)}`, `<b>${komma(n1[p.k])}</b>`]; }), { cls: 'smal' }) },
      { t: 'Herhaal met de nieuwe parameters. De waarden veranderen steeds minder: het algoritme <b>convergeert</b>.', soort: 'goed', fig: vol8(RL, eStap8(RL, ronden[8], E1)), rest: tabel(['Ronde', 'λ₁', 'λ₂'], [0, 1, 2, 3, 8].map(i => [i || 'begin', k3(ronden[i].L1), k3(ronden[i].L0)]), { cls: 'smal' }) },
    ], { min: 160 });
    tekst(root, `<p>R is altijd bekend, dus λ₀ = P(R) = 4/8 volgt gewoon uit tellen.</p>
      <h2>Wat maximaliseer je?</h2>
      <p>Je zoekt nog altijd de parameters met de grootste likelihood. De hidden values h ken je niet, dus sommeer je ze uit:</p>
      <p class="formule">${L8('θ<sub>ML</sub> = argmax log Σ<sub>h</sub> P(d, h | θ)')}</p>
      <p>Er staat een som binnen de logaritme, en daardoor splitst de formule niet meer in één stuk per parameter. EM omzeilt dat. Met de gewichten uit de E-step maximaliseert de M-step een eenvoudigere functie:</p>
      <p class="formule">${L8('Q(θ, θ<sup>oud</sup>) = Σ<sub>h</sub> P(h | d, θ<sup>oud</sup>) log P(d, h | θ)')}</p>
      <p>De eerste factor is het gewicht van een aanvulling. De tweede is de log likelihood van de aangevulde data. Het maximum daarvan vind je door gewichten te tellen.</p>
      ${kader('Eigenschappen', '<ul><li>De likelihood wordt in geen enkele ronde kleiner.</li><li>EM vindt een <b>lokaal optimum</b>. Een ander begin kan een ander resultaat geven.</li><li>EM mag enkel als waarden toevallig ontbreken. Vergeet je vooral te noteren als je huisgenoot te laat is, dan klopt het resultaat niet.</li></ul>', 'let')}`);
    check(root, 'Een rij heeft drie ontbrekende boolean waarden. In hoeveel rijen splitst de E-step die rij?', [['3', 'Je hebt elke combinatie van waarden nodig.'], ['6', 'Je hebt elke combinatie van waarden nodig.'], ['8', '2 · 2 · 2 combinaties. De gewichten zijn samen 1.']], 2);
    return stop;
  },
});

/* Batterij oud (B) en koud weer (K) doen een telefoon uitvallen (U) */
const BK = { punten: { B: [70, 30], K: [230, 30], U: [150, 125] }, pijlen: ['B>U', 'K>U'], volg: ['B', 'K', 'U'], namen: { B: 'Batterij oud', K: 'Koud', U: 'Valt uit' } };
const BD = rijen8('BKU', '111 ?11 0?1 000 10? ??0');
const BN = { B: 'θ<sub>B</sub>', K: 'θ<sub>K</sub>', U11: 'θ₁₁', U10: 'θ₁₀', U01: 'θ₀₁', U00: 'θ₀₀' };
const BV = { B: 'P(b)', K: 'P(k)', U11: 'P(u | b, k)', U10: 'P(u | b, ¬k)', U01: 'P(u | ¬b, k)', U00: 'P(u | ¬b, ¬k)' };
const BS = { gok: { B: .4, K: .3, U11: .9, U10: .6, U01: .5, U00: .1 }, half: { B: .5, K: .5, U11: .5, U10: .5, U01: .5, U00: .5 }, omg: { B: .7, K: .8, U11: .5, U10: .2, U01: .3, U00: .9 } };
deel(8, 13, 'em', 'EM in een groter netwerk', {
  lead: 'In een groter netwerk bereken je de gewichten met Bayes’ rule. De rest blijft tellen.',
  bron: 'Russell &amp; Norvig §20.3.2 · Slides 08',
  bouw(root) {
    const P = params8(BK), S = BS.gok, C = eStap8(BK, S, BD), n1 = mStap8(BK, C, S), q = S;
    tekst(root, `<h2>Waarom valt de telefoon uit?</h2>
      <p>Een telefoon kan uitvallen omdat de batterij oud is of omdat het koud is. Je noteerde zes keer wat er gebeurde, maar niet altijd alles.</p>`);
    add(root, `<section class="vak"><div class="leer onder8">${netSvg(BK, { min: 200 })}${data8(BK, BD, (r, x) => r[x] === null ? 'nu' : '')}</div></section>`);
    tekst(root, `<h2>Stap 0: welke parameters zijn er?</h2><p>Begin altijd met deze vraag. B en K hebben geen ouders en krijgen elk één parameter. U heeft twee boolean ouders en krijgt er vier. Dat zijn er zes. We kiezen ook meteen beginwaarden:</p>`);
    add(root, `<section class="vak">${tabel(['Parameter', 'Betekenis', 'Begin'], P.map(p => [`<b>${BN[p.k]}</b>`, L8(BV[p.k]), komma(S[p.k])]), { cls: 'smal' })}</section>`);
    tekst(root, `<h2>De E-step</h2><p>Voor elke rij met een vraagteken bereken je P(ontbrekend | bekend). Schrijf de joint distribution op, en normaliseer over de mogelijke aanvullingen.</p>`);
    const g = (i, j) => k3(C.filter(c => c.i === i)[j].g), hl = i => `<div class="em8">${data8(BK, BD, (r, x, j) => j !== i ? 'dof' : r[x] === null ? 'nu' : '')}</div>`;
    const s1 = stapblad(root, [
      { t: '<b>Rij 2: B ontbreekt</b>, met k en u. P(k) staat in teller en noemer en valt weg.', fig: hl(1), rest: `<p class="som8">P(b | k, u) = ${frac('θ<sub>B</sub> θ₁₁', 'θ<sub>B</sub> θ₁₁ + (1 − θ<sub>B</sub>) θ₀₁')}</p><p class="som8">= ${frac(`${komma(q.B)} · ${komma(q.U11)}`, `${komma(q.B)} · ${komma(q.U11)} + ${komma(1 - q.B)} · ${komma(q.U01)}`)} = <b>${g(1, 0)}</b></p><p>De aanvulling met ¬b krijgt de rest: ${g(1, 1)}.</p>` },
      { t: '<b>Rij 3: K ontbreekt</b>, met ¬b en u. Nu valt P(¬b) weg.', fig: hl(2), rest: `<p class="som8">P(k | ¬b, u) = ${frac('θ<sub>K</sub> θ₀₁', 'θ<sub>K</sub> θ₀₁ + (1 − θ<sub>K</sub>) θ₀₀')}</p><p class="som8">= ${frac(`${komma(q.K)} · ${komma(q.U01)}`, `${komma(q.K)} · ${komma(q.U01)} + ${komma(1 - q.K)} · ${komma(q.U00)}`)} = <b>${g(2, 0)}</b></p><p>De aanvulling met ¬k krijgt ${g(2, 1)}.</p>` },
      { t: '<b>Rij 5: U ontbreekt</b>, met b en ¬k. Alle ouders zijn bekend, dus je leest de kans af in de tabel.', fig: hl(4), rest: `<p class="som8">P(u | b, ¬k) = θ₁₀ = <b>${g(4, 0)}</b></p><p>De aanvulling met ¬u krijgt ${g(4, 1)}.</p>` },
      { t: '<b>Rij 6: B en K ontbreken allebei</b>, met ¬u. Er zijn vier aanvullingen. Bereken voor elk de joint, en deel door de som.', fig: hl(5), rest: (() => { const W = aanvul8(BK, BD[5]), J = W.map(w => kans8(BK, S, w)); return tabel(['B', 'K', 'P(B) P(K) P(¬u | B, K)', 'Gewicht'], W.map((w, j) => [w.B, w.K, `${komma(w.B ? q.B : 1 - q.B)} · ${komma(w.K ? q.K : 1 - q.K)} · ${komma(1 - q[sl8(BK, 'U', w)])} = ${k3(J[j])}`, `<b>${g(5, j)}</b>`]), { cls: 'smal' }) + `<p class="zacht" style="margin-top:8px">De som van de joints is ${k3(som8(J))}.</p>`; })() },
    ], { min: 90 });
    tekst(root, `<h2>De M-step</h2><p>Nu heb je twaalf rijen met een gewicht. Tel voor elke parameter de gewichten van de rijen die meetellen. Groen telt mee in teller en noemer, rood enkel in de noemer.</p>`);
    const hou = add(root, '<div></div>');
    const s2 = stapblad(hou, P.map((p, i) => { const [t, n, a, b] = breuk8(C, p); return { soort: i === 5 ? 'goed' : '', t: `<b>${BN[p.k]} = ${BV[p.k]}</b><br>${Object.keys(p.v).length ? `Kijk enkel naar de rijen met B = ${p.v.B} en K = ${p.v.K}.` : `Alle rijen tellen mee. De gewichten zijn samen ${BD.length}.`}`, fig: vol8(BK, C, klas8(p)), rest: `<p class="som8">${frac(t, Object.keys(p.v).length ? n : '6')}</p><p class="som8">= ${frac(k3(a), k3(b))} = <b>${k3(n1[p.k])}</b></p>` }; }), { min: 90 });
    tekst(root, `<h2>Herhalen</h2><p>Met de nieuwe parameters bereken je nieuwe gewichten, en zo verder. Kies een begin en een ronde. De log likelihood is de logaritme van de kans op je data, dus hoger is beter.</p>`);
    const d = demo(root, 'EM ronde na ronde'), k = add(d, '<div></div>'), v = add(d, '<div></div>');
    keuze(k, 'Begin', [['gok', 'Onze gok'], ['half', 'Alles 0,5'], ['omg', 'Een andere gok']], 'gok', b => {
      v.innerHTML = ''; const N = 30, R = em8(BK, BS[b], BD, N), LL = R.map(t => logL8(BK, t, BD)), h = add(v, '<div></div>'), u = add(v, '<div></div>'), lo = Math.floor(Math.min(...LL)), hi = Math.ceil(Math.max(...LL) + .2);
      const toon = ({ r }) => { u.innerHTML = `${tabel(P.map(p => BN[p.k]), [P.map(p => komma(R[r][p.k], 2))], { cls: 'smal dicht' })}${lijnSvg([['', LL.map((y, i) => [i, y])]], { x: [0, N], y: [lo, hi], h: 170, xt: [0, 10, 20, 30], yt: [lo, hi], xl: 'ronde', yl: 'log likelihood', aria: 'Log likelihood per ronde', extra: (X, Y) => `<circle class="pt8" cx="${X(r)}" cy="${Y(LL[r])}" r="5"/>` })}<p>Log likelihood in ronde ${r}: <b>${komma(LL[r], 3)}</b></p>`; };
      toon(regelaars(h, [['r', 'Ronde', 0, N, 1, 0]], toon, 0).v);
    });
    tekst(root, `<p>De lijn daalt nooit. In dit kleine voorbeeld eindigen de drie beginwaarden bij dezelfde parameters. Dat is niet altijd zo: in deel 14 zie je een model met meer dan één optimum. In de praktijk start je EM daarom enkele keren opnieuw.</p><p>Vier parameters eindigen op 0 of 1. Met zes rijen is dat opnieuw het probleem van te weinig data uit deel 9. Een prior met virtual counts helpt ook hier.</p>
      ${kader('Let op met 0,5', '<p>Alles op 0,5 zetten rekent makkelijk, want veel gewichten worden dan 0,5 of 0,25. Dat is toeval. Met andere beginwaarden moet je elk gewicht echt berekenen.</p>', 'let')}`);
    quiz(root, 'Even controleren', [
      { v: 'Alle parameters staan op 0,5. Welk gewicht krijgt elke aanvulling van rij 6?', juist: 1, uitleg: 'De vier joints zijn even groot, en de gewichten zijn samen 1.', opties: [['0,125', 'Dat is de joint van elke aanvulling. Je moet nog normaliseren.'], ['0,25'], ['0,5']] },
      { v: 'Rij 1 is volledig. Wat gebeurt er mee in de E-step?', juist: 0, uitleg: 'Er valt niets aan te vullen.', opties: [['Ze houdt gewicht 1'], ['Ze krijgt haar joint als gewicht', 'De kans op de ontbrekende waarden is hier 1, want er ontbreekt niets.'], ['Ze telt niet mee']] },
    ]);
    return [s1, s2];
  },
});

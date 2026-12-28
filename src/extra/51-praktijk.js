/* Extra 5 en 6 · Zeldzame ziekte, rationele overtuigingen en rode auto's */
(() => {
  function ziekte(root) {
    const k = vak(root, 'Een positieve test', `${ZELFX}<p>Je test positief voor een erge ziekte. De test is voor 99 % juist: bij zieken én bij gezonden. De ziekte treft 1 op 10 000 mensen. Waarom is dat laatste goed nieuws?</p>`), z = add(root, '<div class="twee"><section class="vak"></section><section class="vak"></section></div>');
    const toon = v => {
      const p = 1 / 10 ** v.z, a = v.t / 100, N = 1e4, zp = N * p * a, gp = N * (1 - p) * (1 - a), r = zp / (zp + gp), tot = Math.max(1, Math.round(zp + gp)), s = Math.round(zp), n = x => x < 10 ? komma(x, 2) : Math.round(x).toString().replace(/\B(?=(\d{3})+$)/g, ' '), f = Math.max(1, Math.ceil(tot / 200));
      z.children[0].innerHTML = `<h2>Test 10 000 mensen</h2>${tabel(['', 'Aantal', 'Test positief'], [['Ziek', n(N * p), [n(zp), 'mis']], ['Gezond', n(N * (1 - p)), [n(gp), 'nu']]], { cls: 'smal' })}<p class="som" style="margin-top:12px">P(ziek | positief) = ${n(zp)} / (${n(zp)} + ${n(gp)}) = <b>${komma(r * 100, r < .1 ? 2 : 1)} %</b></p>`;
      z.children[1].innerHTML = `<h2>Iedereen met een positieve test</h2><div class="stippen">${[...Array(Math.ceil(tot / f))].map((_, i) => `<i class="${i < Math.round(s / f) ? 'ziek' : ''}"></i>`).join('')}</div><p style="margin-top:10px"><b class="nee">Rood</b> is ziek, blauw is gezond.${f > 1 ? ` Elke stip is ${f} mensen.` : ''} ${r < .5 ? 'De meeste mensen met een positieve test zijn dus <b>gezond</b>.' : 'De meeste mensen met een positieve test zijn nu ziek.'}</p>`;
      const o = k.querySelectorAll('output')[0]; if (o) o.textContent = `1 op ${(10 ** v.z).toString().replace(/\B(?=(\d{3})+$)/g, ' ')}`;
    };
    toon(regelaars(k, [['z', 'Hoe zeldzaam', 1, 4, 1, 4], ['t', 'Test juist (%)', 80, 99, 1, 99]], toon, 0).v);
    vak(root, 'Het idee', '<p>Er zijn zo veel gezonde mensen dat 1 % fouten bij hen al ongeveer 100 valse alarmen geeft. Daartegenover staat maar één echte zieke. Je kans om ziek te zijn stijgt wel sterk, van 0,01 % naar bijna 1 %.</p>');
  }
  function rationeel(root) {
    const k = vak(root, 'Mag je dit allemaal geloven?', `${ZELFX}<p>Een agent gelooft P(b) = 0,3, P(a) = 0,4 en P(a ∨ b) = 0,5. ∨ betekent “of”: minstens één van beide is waar. Kan dat samen?</p>`), z = add(root, '<section class="vak"><h2></h2><div></div><div></div></section>');
    const toon = ({ a, b, o }) => {
      const lo = Math.max(a, b), hi = Math.min(1, a + b), ok = o >= lo - 1e-9 && o <= hi + 1e-9, e = a + b - o, X = v => 20 + v * 420;
      z.children[0].innerHTML = ok ? 'Ja, dat kan samen' : 'Nee, dat kan niet samen';
      z.children[1].innerHTML = `${ok ? `<svg class="beeld overlap" style="max-width:560px" viewBox="0 0 460 130" role="img" aria-label="Overlap van a en b"><rect class="leeg" x="20" y="20" width="420" height="70"/><rect class="vol k1" x="20" y="20" width="${a * 420}" height="46"/><rect class="vol k2" x="${X(a - e)}" y="44" width="${b * 420}" height="46"/>${a > .06 ? `<text x="28" y="33" style="text-anchor:start">a: ${komma(a)}</text>` : ''}${b > .06 ? `<text x="${X(a - e + b) - 8}" y="79" style="text-anchor:end">b: ${komma(b)}</text>` : ''}<text class="as" x="20" y="108">0</text><text class="as" x="440" y="108">1</text><path class="haak" d="M20 98H${X(o)}"/><text class="as" x="${20 + o * 210}" y="116">a of b: ${komma(o)}</text></svg>` : `<div class="bericht laat"><div>${o < lo ? `a of b is minstens zo waarschijnlijk als elk apart. Het moet dus minstens ${komma(lo)} zijn.` : `Zelfs zonder overlap kom je maar aan ${komma(a)} + ${komma(b)} = ${komma(hi)}.`}</div></div>`}
      ${ok ? `<p class="som" style="margin-top:10px">P(a ∧ b) = P(a) + P(b) − P(a ∨ b) = ${komma(a)} + ${komma(b)} − ${komma(o)} = <b>${komma(e)}</b></p><p>De overlap telt dubbel in a + b, dus trek je ze één keer af.</p>` : ''}`;
      z.children[2].innerHTML = `<h3>Welke waarden mogen?</h3>${tabel(['Als je enkel P(a) en P(b) kent', 'Laagst', 'Hoogst'], [['P(a ∧ b)', `<b>${komma(Math.max(0, a + b - 1))}</b>${a + b <= 1 ? ' (geen overlap)' : ''}`, `<b>${komma(Math.min(a, b))}</b> (de kleinste zit volledig in de andere)`], ['P(a ∨ b)', `<b>${komma(lo)}</b>`, `<b>${komma(hi)}</b>`]], { cls: 'smal' })}<p style="margin-top:8px">Geloof je ook nog een waarde voor P(a ∨ b), dan is P(a ∧ b) geen vrije keuze meer: er blijft precies één waarde over.</p>`;
    };
    const r = regelaars(k, [['a', 'P(a)', 0, 1, .05, .4], ['b', 'P(b)', 0, 1, .05, .3], ['o', 'P(a ∨ b)', 0, 1, .05, .5]], toon); toon(r.v);
    add(k, '<div class="rij" style="margin-top:10px"><button type="button">Waarden van de opgave</button></div>').addEventListener('click', ev => { if (ev.target.closest('button')) r.zet({ a: .4, b: .3, o: .5 }); });
  }
  function autos(root) {
    vak(root, 'Opgave', `${ZELFX}<p>In Leuven is 80 % van de auto’s rood. ’s Nachts herken je een rode auto maar in 70 % van de gevallen. Een andere auto herken je in 90 % van de gevallen juist als “niet rood”.</p>`);
    vak(root, '1. Wat weet je meteen?', `<p>R betekent: de auto is rood. Z betekent: jij <b>ziet</b> hem als rood.</p>${tabel(['Kans', 'Waarde', 'Vanwaar'], [['P(r)', '0,8', 'gegeven'], ['P(¬r)', '0,2', '1 − 0,8'], ['P(z | r)', '0,7', 'gegeven'], ['P(¬z | r)', '0,3', '1 − 0,7'], ['P(¬z | ¬r)', '0,9', 'gegeven'], ['P(z | ¬r)', '0,1', '1 − 0,9']], { cls: 'smal' })}`);
    const k = vak(root, '2. Hoe zeker is het dat de auto rood is?', '<p>Het gekleurde deel is wat je ziet. Welk stuk daarvan komt van echt rode auto’s?</p>'), z = add(root, '<div class="twee"><section class="vak"></section><section class="vak"></section></div>');
    keuze(k, 'Wat zie je?', [['1', 'Je ziet rood (opgave)'], ['0', 'Extra: je ziet geen rood']], '1', v => {
      const p = v === '1' ? [.7, .1] : [.3, .9], j = [.8 * p[0], .2 * p[1]], s = v === '1' ? 'z' : '¬z';
      z.children[0].innerHTML = vierkant([['rood: 0,8', .8, p[0], 'k3', komma(j[0])], ['niet: 0,2', .2, p[1], 'k1', komma(j[1])]], 'Auto’s opgedeeld in rood en niet rood');
      z.children[1].innerHTML = `<h2>Bayes’ rule</h2><p class="som">P(${s}) = ${komma(p[0])}·0,8 + ${komma(p[1])}·0,2 = ${komma(j[0] + j[1])}</p><p class="som">P(r | ${s}) = ${frac(`${komma(p[0])} · 0,8`, komma(j[0] + j[1]))} = <b>${komma(j[0] / (j[0] + j[1]))}</b></p><p>${v === '1' ? 'Bijna zeker rood. Je vergist je zelden bij andere auto’s, en er rijden er ook weinig rond.' : 'Zelfs als je <b>geen</b> rood ziet, is de auto nog waarschijnlijker rood dan niet. Er zijn zo veel rode auto’s, en je mist er 30 %.'}</p>`;
    });
  }
  registerOpgave({ id: 'extra-praktijk', zitting: 13, nr: '5', titel: 'Praktische vragen', tabs: [{ id: 'ziekte', titel: '1. Zeldzame ziekte', bouw: ziekte }, { id: 'rationeel', titel: '2. Rationeel?', bouw: rationeel }] });
  registerOpgave({ id: 'extra-autos', zitting: 13, nr: '6', titel: 'Rode auto’s', tabs: [{ id: 'bayes', titel: 'Bayes’ rule', bouw: autos }] });
})();

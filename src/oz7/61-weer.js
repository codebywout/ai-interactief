/* Opgave 6 · Verborgen Markovmodel: het weer in België */
(() => {
  const N = { punten: Object.fromEntries([1, 2, 3, 4, 5].flatMap(i => [[`D${i}`, [100 * i - 50, 40]], [`M${i}`, [100 * i - 50, 125]]])), namen: Object.fromEntries([1, 2, 3, 4, 5].flatMap(i => [[`D${i}`, `D${'₁₂₃₄₅'[i - 1]}`], [`M${i}`, `M${'₁₂₃₄₅'[i - 1]}`]])), pijlen: [...[1, 2, 3, 4].map(i => `D${i}>D${i + 1}`), ...[1, 2, 3, 4, 5].map(i => `D${i}>M${i}`)] };
  const g = (nu, w, dof = []) => netSvg(N, { schaal: 1.15, min: 300, punt: x => nu.includes(x) ? 'nu' : w.includes(x) ? 'weet' : dof.includes(x) ? 'dof' : '' });
  function model(root) {
    vak(root, 'Het model', `<p>Het weer op dag i (<b>D</b>) is regen of zon. ’s Ochtends kijk je naar buiten (<b>M</b>), maar wat je ziet klopt niet altijd.</p>${g([], [])}<div class="twee" style="margin-top:12px">${tabel(['Eerste dag', 'Kans'], [['regen', '<b>0,75</b>'], ['zon', '0,25']], { cls: 'smal' })}${tabel(['Gisteren', 'Vandaag regen', 'Vandaag zon'], [['regen', '<b>0,80</b>', '0,20'], ['zon', '<b>0,50</b>', '0,50']], { cls: 'smal' })}${tabel(['Echt weer', 'Je ziet regen', 'Je ziet zon'], [['regen', '<b>0,80</b>', '0,20'], ['zon', '<b>0,25</b>', '0,75']], { cls: 'smal' })}</div>`);
    vak(root, 'Hoeveel parameters?', '<p><b>5.</b> Elke rij in de tabellen telt op tot 1, dus per rij volstaat één getal (vet). Dat zijn 1 voor de eerste dag, 2 voor de overgangen en 2 voor wat je ziet. Het model is elke dag hetzelfde, dus meer dagen geven niet meer parameters.</p>');
  }
  function dag5(root) {
    const a = .5 * .2, b = .5 * .75;
    vak(root, 'De vraag', '<p>Dag 1 regen, dag 2 zon, dag 3 regen, dag 4 zon. Op de ochtend van dag 5 zie je zon. Hoe groot is de kans dat het op dag 5 toch <b>regent</b>?</p>');
    return stapblad(root, [
      { t: 'We kennen D₁ tot D₄ en M₅. Gevraagd is D₅.', fig: g(['D5'], ['D1', 'D2', 'D3', 'D4', 'M5']) },
      { t: 'Ken je dag 4, dan voegen dag 1, 2 en 3 niets toe. Het weer hangt enkel van de vorige dag af. Dus:<br><b>P(D₅ | alles) = P(D₅ | D₄ = zon, M₅ = zon)</b>', fig: g(['D5'], ['D4', 'M5'], ['D1', 'D2', 'D3', 'M1', 'M2', 'M3', 'M4']) },
      { t: 'Voor elk mogelijk weer: de kans na een zonnige dag, maal de kans dat je dan zon ziet.', fig: g(['D5'], ['D4', 'M5'], ['D1', 'D2', 'D3', 'M1', 'M2', 'M3', 'M4']), rest: tabel(['Dag 5', 'na zon', 'je ziet zon', 'product'], [['regen', '0,5', '0,2', `<b>${komma(a)}</b>`], ['zon', '0,5', '0,75', `<b>${komma(b)}</b>`]], { cls: 'smal' }) },
      { t: `Deel door de som:<br><b>P(regen) = 0,1 / (0,1 + 0,375) = ${komma(a / (a + b))}</b>, ongeveer 21 %.`, soort: 'goed', fig: g(['D5'], ['D4', 'M5'], ['D1', 'D2', 'D3', 'M1', 'M2', 'M3', 'M4']), rest: kansbalken([['regen', a / (a + b)], ['zon', b / (a + b)]]) }], { min: 120 });
  }
  registerOpgave({ id: 'oz7-weer', zitting: 7, nr: '6', titel: 'Het weer', tabs: [{ id: 'model', titel: '1. Model', bouw: model }, { id: 'dag5', titel: '2. Regen op dag 5?', bouw: dag5 }] });
})();

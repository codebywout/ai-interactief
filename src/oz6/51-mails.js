/* Opgave 5 · Verborgen Markovmodel: antwoordt de assistent? */
(() => {
  const N = { punten: { X0: [60, 40], X1: [210, 40], X2: [360, 40], Y0: [60, 130], Y1: [210, 130], Y2: [360, 130] }, namen: { X0: 'X₁₀₀', X1: 'X₁₀₁', X2: 'X₁₀₂', Y0: 'Y₁₀₀', Y1: 'Y₁₀₁', Y2: 'Y₁₀₂' }, pijlen: ['X0>X1', 'X1>X2', 'X0>Y0', 'X1>Y1', 'X2>Y2'] };
  const g = (w, nu, ok = '') => netSvg(N, { schaal: 1.3, punt: x => w.includes(x) ? 'weet' : nu.includes(x) ? 'nu' : ok.includes(x) ? 'ok' : '' });
  const model = root => vak(root, 'Het model', `<p>Een student mailt elke dag. <b>X</b> is waar de assistent is: op het werk of op vakantie. Dat zie je niet. <b>Y</b> is wat je wel ziet: komt er een antwoord of niet?</p>${tabel(['Gisteren', 'Vandaag werk', 'Vandaag vakantie', 'Kans op antwoord'], [['Werk', '0,99', '0,01', '0,70'], ['Vakantie', '0,10', '0,90', '0']], { cls: 'smal' })}<p style="margin-top:8px">Op vakantie antwoordt de assistent nooit.</p>`);
  function a(root) {
    model(root);
    return stapblad(root, [
      { t: '<b>Gegeven:</b> op dag 100 is de assistent op vakantie. <b>Gevraagd:</b> de kans op een antwoord op dag 102.', fig: g(['X0'], ['Y2']) },
      { t: 'Een antwoord komt er enkel als de assistent op dag 102 werkt. Dus:<br><code style="white-space:normal">P(antwoord) = 0,70 · P(X₁₀₂ = werk)</code>', fig: g(['X0'], ['X2', 'Y2']) },
      { t: 'We weten niets over dag 101. Tel dus beide mogelijkheden op.', fig: g(['X0'], ['X1']), rest: tabel(['Dag 101', 'Dag 102 werk', 'Kans'], [['vakantie (0,9)', '0,1', '0,9 · 0,1 = 0,09'], ['werk (0,1)', '0,99', '0,1 · 0,99 = 0,099'], ['<b>Samen</b>', '', '<b>0,189</b>']], { cls: 'smal' }) },
      { t: `<b>P(antwoord op dag 102) = 0,70 · 0,189 = ${komma(.7 * .189, 4)}</b>, dus ongeveer 13 %.`, soort: 'goed', fig: g(['X0'], [], ['X1', 'X2', 'Y2']) }], { min: 110 });
  }
  function b(root) {
    model(root);
    return stapblad(root, [
      { t: '<b>Extra gegeven:</b> op dag 101 kwam er een antwoord.', fig: g(['X0', 'Y1'], ['Y2']) },
      { t: 'Op vakantie antwoordt de assistent nooit. Een antwoord op dag 101 betekent dus: <b>die dag zeker op het werk</b>.', fig: g(['X0', 'Y1'], ['X1']) },
      { t: 'Ken je X₁₀₁, dan telt dag 100 niet meer mee. Na een werkdag volgt een werkdag met kans 0,99.', fig: g(['X0', 'Y1'], ['X2'], ['X1']) },
      { t: `<b>P(antwoord op dag 102) = 0,99 · 0,70 = ${komma(.693)}</b>. Eén antwoord verhoogt de kans dus van 13 % naar 69 %.`, soort: 'goed', fig: g(['X0', 'Y1'], ['Y2'], ['X1', 'X2']) }], { min: 110 });
  }
  registerOpgave({ id: 'oz6-mails', zitting: 6, nr: '5', titel: 'Antwoordt de assistent?', tabs: [{ id: 'a', titel: 'a) Zonder extra info', bouw: a }, { id: 'b', titel: 'b) Na een antwoord', bouw: b }] });
})();

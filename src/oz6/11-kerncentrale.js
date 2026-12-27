/* Opgave 1 · Een Bayesiaans netwerk maken: de kerncentrale */
(() => {
  const N = { punten: { T: [80, 30], FG: [250, 30], G: [80, 120], FA: [250, 120], A: [165, 210] }, namen: { FG: 'Fɢ', FA: 'Fᴀ' }, pijlen: ['T>FG', 'T>G', 'FG>G', 'G>A', 'FA>A'] };
  const kop = '<ul class="sleutel" style="display:grid;gap:4px"><li><b>T</b> temperatuur van de kern</li><li><b>G</b> wat de meter aangeeft</li><li><b>Fɢ</b> de meter is defect</li><li><b>A</b> het alarm gaat af</li><li><b>Fᴀ</b> het alarm is defect</li></ul>';
  function netwerk(root) {
    vak(root, 'Opgave', '<p>In een kerncentrale meet een meter de temperatuur van de kern. Er gaat een alarm af als de meter te veel aangeeft. Meter en alarm kunnen defect zijn. De meter gaat sneller stuk als de kern te heet is.</p>');
    const S = [['T', [], 'Begin met wat door niets anders bepaald wordt: de <b>temperatuur T</b>.'], ['T G', ['T>G'], 'De meter G meet de temperatuur. Dus <b>T → G</b>.'], ['T G FG', ['T>G', 'T>FG', 'FG>G'], 'Een defecte meter toont iets anders, dus <b>Fɢ → G</b>. En hoge temperatuur maakt de meter sneller stuk, dus <b>T → Fɢ</b>.'], ['T G FG A', ['T>G', 'T>FG', 'FG>G', 'G>A'], 'Het alarm kijkt naar de <b>meter</b>, niet naar de echte temperatuur. Dus <b>G → A</b>, en geen pijl van T naar A.'], ['T G FG A FA', N.pijlen, 'Een defect alarm gaat nooit af, dus <b>Fᴀ → A</b>. Het netwerk is klaar.']];
    return stapblad(root, S.map(([k, p, t], i) => ({ t, soort: i === 4 ? 'goed' : '', rest: kop, fig: (() => { const er = k.split(' '); return netSvg({ ...N, punten: Object.fromEntries(Object.entries(N.punten)), pijlen: N.pijlen }, { schaal: 1.4, punt: x => er.includes(x) ? (i && !S[i - 1][0].split(' ').includes(x) ? 'nu' : 'op') : 'onzicht', pijl: q => p.includes(q) ? (i && !S[i - 1][1].includes(q) ? 'dik' : '') : 'onzicht' }); })() })));
  }
  function tabellen(root) {
    vak(root, 'Kansen bij G en A', '<p>Bij elke knoop hoort een tabel: de kans op elke waarde, voor elke combinatie van zijn ouders. Een werkende meter is juist met kans <b>x</b>, een defecte met kans <b>y</b>. Elke kolom telt op tot 1.</p>');
    const k = vak(root, 'Kies x en y', ''), z = add(root, '<div class="twee"><section class="vak"></section><section class="vak"></section></div>');
    const toon = v => {
      z.children[0].innerHTML = `<h2>P(G | T, Fɢ)</h2>${tabel(['', 'meter werkt, T normaal', 'meter werkt, T hoog', 'defect, T normaal', 'defect, T hoog'], [['G = normaal', [`x = ${komma(v.x)}`, 'ok'], `1 − x = ${komma(1 - v.x)}`, [`y = ${komma(v.y)}`, 'ok'], `1 − y = ${komma(1 - v.y)}`], ['G = hoog', `1 − x = ${komma(1 - v.x)}`, [`x = ${komma(v.x)}`, 'ok'], `1 − y = ${komma(1 - v.y)}`, [`y = ${komma(v.y)}`, 'ok']]])}<p style="margin-top:8px">Groen is waar de meter juist is. De kans op een fout is telkens 1 min die kans.</p>`;
      z.children[1].innerHTML = `<h2>P(A | G, Fᴀ)</h2>${tabel(['', 'werkt, G normaal', 'werkt, G hoog', 'defect, G normaal', 'defect, G hoog'], [['A gaat af', '0', ['1', 'ok'], '0', '0'], ['A zwijgt', ['1', 'ok'], '0', ['1', 'ok'], ['1', 'ok']]])}<p style="margin-top:8px">Een werkend alarm doet altijd het juiste. Een defect alarm zwijgt altijd.</p>`;
    };
    toon(regelaars(k, [['x', 'x (meter werkt)', 0, 1, .01, .95], ['y', 'y (meter defect)', 0, 1, .01, .4]], toon).v);
  }
  const P = '<i>P</i>';
  function berekening(root) {
    vak(root, 'De vraag', '<p>Alarm en meter werken, en het alarm gaat af. Hoe waarschijnlijk is het dat de kern echt te heet is? We schrijven t voor “te heet” en ¬t voor “normaal”, en noemen:</p><ul><li><b>m</b> = P(t), de kans dat de kern te heet is</li><li><b>n</b> = P(fɢ | t), de kans dat de meter stukgaat als de kern te heet is</li><li><b>q</b> = P(fɢ | ¬t), diezelfde kans bij normale temperatuur</li></ul>');
    const st = [
      ['Het alarm werkt en gaat af. Dan moet de meter <b>hoog</b> aangeven. Die g weten we dus ook.', `${P}(t | a, ¬fɢ, ¬fᴀ) = ${P}(t | a, g, ¬fɢ, ¬fᴀ)`],
      ['Regel van Bayes: deel de kans op alles samen door de kans op wat je weet.', `= ${frac(`${P}(t, a, g, ¬fɢ, ¬fᴀ)`, `${P}(a, g, ¬fɢ, ¬fᴀ)`)}`],
      ['Schrijf teller en noemer als product van de tabellen in het netwerk. In de noemer tel je op over beide temperaturen.', `= ${frac(`${P}(a|¬fᴀ,g) ${P}(¬fᴀ) ${P}(g|¬fɢ,t) ${P}(¬fɢ|t) ${P}(t)`, `${P}(a|¬fᴀ,g) ${P}(¬fᴀ) Σ<sub>t</sub> ${P}(g|¬fɢ,t) ${P}(¬fɢ|t) ${P}(t)`)}`],
      ['De eerste twee factoren staan boven en onder. Ze vallen weg.', `= ${frac(`${P}(g|¬fɢ,t) ${P}(¬fɢ|t) ${P}(t)`, `${P}(g|¬fɢ,t) ${P}(¬fɢ|t) ${P}(t) + ${P}(g|¬fɢ,¬t) ${P}(¬fɢ|¬t) ${P}(¬t)`)}`],
      ['Vul de letters in. Een werkende meter toont “hoog” met kans x als het heet is, en met kans 1 − x als het normaal is.', `= ${frac('x (1 − n) m', 'x (1 − n) m + (1 − x)(1 − q)(1 − m)')}`]];
    const stop = stapblad(root, st.map(([t, f], i) => ({ t, soort: i === 4 ? 'goed' : '', fig: `<h2>Afleiding</h2><div class="afleid">${st.slice(0, i + 1).map(([, g], j) => `<div class="som ${j === i ? 'nu' : ''}">${g}</div>`).join('')}</div>` })), { breed: 'breed' });
    const k = vak(root, 'Reken met eigen getallen', '<p>De opgave geeft geen getallen. Deze zijn dus maar een voorbeeld.</p>'), u = add(k, '<div class="bericht" style="margin-top:12px"></div>');
    const toon = v => { const a = v.x * (1 - v.n) * v.m, b = (1 - v.x) * (1 - v.q) * (1 - v.m); u.innerHTML = `<div>P(t | alarm) = ${komma(a, 5)} / (${komma(a, 5)} + ${komma(b, 5)}) = <b>${a + b ? komma(a / (a + b)) : 'niet bepaald'}</b>${v.m < .05 && a / (a + b) < .5 ? '<br>Oververhitting is zeldzaam. Zelfs met een goede meter is dit dus meestal vals alarm.' : ''}</div>`; };
    const r = regelaars(k, [['m', 'm = P(t)', 0, .5, .005, .01], ['x', 'x (meter juist)', .5, 1, .01, .95], ['n', 'n = P(fɢ | t)', 0, 1, .01, .2], ['q', 'q = P(fɢ | ¬t)', 0, 1, .01, .05]], v => { toon(v); k.append(u); }, 3); toon(r.v); k.append(u);
    return stop;
  }
  registerOpgave({ id: 'oz6-kerncentrale', zitting: 6, nr: '1', titel: 'Kerncentrale', tabs: [{ id: 'netwerk', titel: 'Netwerk', bouw: netwerk }, { id: 'tabellen', titel: 'Kanstabellen', bouw: tabellen }, { id: 'berekening', titel: 'Berekening', bouw: berekening }] });
})();

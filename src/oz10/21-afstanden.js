/* Opgave 2 en 3 · Afstandsmaten en naive Bayes */
(() => {
  function maten(root) {
    vak(root, 'Vier manieren om afstand te meten', tabel(['Maat', 'Wat telt ze?', 'Geschikt voor'], [['<b>Euclidisch</b> (2-norm)', 'de rechte lijn tussen twee punten', 'getallen in dezelfde eenheid, weinig kenmerken'], ['<b>Manhattan</b> (1-norm)', 'de som van alle verschillen, zoals blokken in een stad', 'meer kenmerken, of data met uitschieters'], ['<b>Hamming</b> (0-norm)', 'op hoeveel plaatsen twee rijen verschillen', 'categorieën en ja/nee-kenmerken, even lang'], ['<b>Levenshtein</b>', 'hoeveel letters je moet toevoegen, schrappen of vervangen', 'tekst, ook van verschillende lengte']]));
    quiz(root, 'Welke maat past?', [
      { v: 'Een irissoort bepalen uit de lengte en breedte van een bloemblad, allebei in cm.', juist: 0, opties: [['Euclidisch', 'Twee kenmerken in dezelfde eenheid: de rechte lijn is hier zinvol.'], ['Manhattan', 'Kan ook, maar met twee kenmerken in cm is de rechte lijn de gewone keuze.'], ['Hamming', 'Die ziet enkel gelijk of niet gelijk. Twee lengtes zijn bijna nooit precies gelijk.'], ['Levenshtein', 'Die is voor tekst.']] },
      { v: 'Een druivensoort bepalen uit 13 chemische metingen, met wat ruis.', juist: 1, opties: [['Euclidisch', 'Die kwadrateert de verschillen. Eén meting met ruis kan dan alles bepalen.'], ['Manhattan', 'Ze kwadrateert niet, dus één uitschieter weegt minder door.'], ['Hamming', 'De metingen zijn getallen, geen categorieën.'], ['Levenshtein', 'Die is voor tekst.']] },
      { v: 'Een dier indelen als zoogdier, vogel of vis, uit ja/nee-vragen zoals “legt eieren”.', juist: 2, opties: [['Euclidisch', 'Een rechte lijn tussen ja en nee zegt weinig.'], ['Manhattan', 'Geeft met 0 en 1 hetzelfde, maar Hamming is er precies voor gemaakt.'], ['Hamming', 'Je telt gewoon op hoeveel vragen twee dieren verschillen.'], ['Levenshtein', 'Schuiven met antwoorden heeft hier geen zin.']] },
      { v: 'Een valse website herkennen, zoals “paypa1.com”.', juist: 3, opties: [['Euclidisch', 'Een adres is geen rij getallen.'], ['Manhattan', 'Een adres is geen rij getallen.'], ['Hamming', 'Die werkt enkel bij gelijke lengte. Eén extra letter schuift alles op.'], ['Levenshtein', 'Het adres verschilt maar één letter van een bekend merk. Dat is verdacht.']] }]);
    const k = vak(root, 'Levenshtein: probeer zelf', '<div class="twee"><label>Woord 1<input type="text" id="lv1" value="land" maxlength="12" autocomplete="off" spellcheck="false"></label><label>Woord 2<input type="text" id="lv2" value="plant" maxlength="12" autocomplete="off" spellcheck="false"></label></div>'), u = add(k, '<div style="margin-top:12px"></div>');
    const schoon = s => s.replace(/[&<>"]/g, '');
    const doe = () => {
      const a = [...schoon($('#lv1', k).value)], b = [...schoon($('#lv2', k).value)], M = [...Array(a.length + 1)].map((_, i) => [...Array(b.length + 1)].map((_, j) => i ? j ? 0 : i : j));
      for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) M[i][j] = Math.min(M[i - 1][j] + 1, M[i][j - 1] + 1, M[i - 1][j - 1] + +(a[i - 1] !== b[j - 1]));
      const st = [], op = new Set(), rij = []; let i = a.length, j = b.length; op.add(`${i},${j}`);
      while (i || j) { if (i && j && M[i][j] === M[i - 1][j - 1] + +(a[i - 1] !== b[j - 1])) { rij.unshift([a[i - 1], b[j - 1], a[i - 1] === b[j - 1] ? '' : 'wissel']); if (a[i - 1] !== b[j - 1]) st.unshift(`vervang ${a[i - 1]} door ${b[j - 1]}`); i--; j--; } else if (j && M[i][j] === M[i][j - 1] + 1) { rij.unshift(['', b[j - 1], 'erbij']); st.unshift(`voeg ${b[j - 1]} toe`); j--; } else { rij.unshift([a[i - 1], '', 'eruit']); st.unshift(`schrap ${a[i - 1]}`); i--; } op.add(`${i},${j}`); }
      const open = $('details', u)?.open;
      u.innerHTML = `<div class="uitlijning" aria-hidden="true">${rij.map(([x, y, c]) => `<span class="${c}"><b>${x || '–'}</b><b>${y || '–'}</b></span>`).join('')}</div><div class="bericht"><div>Afstand <b>${M[a.length][b.length]}</b>${st.length ? `: ${lijst(st)}.` : ': de woorden zijn gelijk.'}</div></div><details${open ? ' open' : ''}><summary>Hoe vind je dat?</summary><p>Elk vakje is de afstand tussen het begin van beide woorden. Je neemt telkens de goedkoopste van drie buren.</p>${tabel(['', '', ...b], M.map((r, x) => [`<b>${a[x - 1] || ''}</b>`, ...r.map((v, y) => [v, op.has(`${x},${y}`) ? 'nu' : ''])]), { cls: 'smal tabelwaar' })}</details>`;
    };
    k.addEventListener('input', doe); doe();
  }
  function naief(root) {
    const N1 = { punten: { L: [210, 24], CC: [70, 100], IN: [350, 100], H: [90, 190], X: [340, 190] }, namen: { L: 'Leeftijd', CC: 'Kredietkaart', IN: 'Inkomen', H: 'Gezinshoofd', X: 'Belegt in X' }, pijlen: ['L>CC', 'L>IN', 'L>H', 'H>CC', 'CC>X', 'IN>X', 'H>X'] };
    const N2 = { punten: { X: [220, 30], L: [50, 140], IN: [155, 140], CC: [275, 140], H: [410, 140] }, namen: N1.namen, pijlen: ['X>L', 'X>IN', 'X>CC', 'X>H'] };
    vak(root, 'Opgave', '<p>Hieronder staat een Bayesiaans netwerk. Teken het <b>naive Bayes</b>-model dat voorspelt of iemand belegt in X.</p>');
    const z = add(root, `<div class="twee"><section class="vak"><h2>Het netwerk</h2>${netSvg(N1, { schaal: 1.2, min: 300, punt: x => x === 'X' ? 'nu' : '' })}</section><section class="vak spel">${spelkop('Teken naive Bayes')}<div data-g></div><div class="bericht" role="status"></div>${spelvoet()}</section></div>`), t = z.children[1];
    let pijl = [], van = null;
    const teken = (tekst, soort = '') => {
      const klaar = pijl.length === 4;
      $('[data-g]', t).innerHTML = netSvg({ ...N2, pijlen: pijl }, { klik: 1, schaal: 1.2, min: 300, punt: x => x === van ? 'op' : x === 'X' ? 'nu' : '' });
      $('[data-terug]', t).disabled = $('[data-opnieuw]', t).disabled = !pijl.length;
      losKnop(t); $('[data-los]', t).disabled = klaar;
      meld(t, tekst ? soort : klaar ? 'goed' : '', tekst || (klaar ? '<b>Klaar.</b> De klasse wijst naar elk kenmerk. Er zijn geen andere pijlen.' : van ? `Pijl vanuit ${N1.namen[van]}. Klik op de knoop waar ze aankomt.` : 'Klik op de knoop waar een pijl vertrekt.'), '', `${pijl.length} van 4 pijlen`);
    };
    opKnoop($('[data-g]', t), x => {
      if (pijl.length === 4) return;
      if (!van || van === x) { van = van === x ? null : x; return teken(); }
      const p = `${van}>${x}`;
      if (van !== 'X') { van = null; return teken(x === 'X' ? 'Omgekeerd: de pijl vertrekt bij de klasse, niet bij het kenmerk.' : 'Tussen twee kenmerken staat in naive Bayes geen pijl.', 'laat'); }
      if (!pijl.includes(p)) pijl.push(p); van = null; teken();
    });
    $('.spelvoet', t).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; van = null; if (b.hasAttribute('data-terug')) pijl.pop(); else pijl = b.hasAttribute('data-los') ? [...N2.pijlen] : []; teken(); });
    teken();
    vragen(root, 'Wat is het verschil?', [['Wat beschrijft een Bayesiaans netwerk, en wat doet naive Bayes?', 'Een Bayesiaans netwerk beschrijft welke variabelen echt van elkaar afhangen. Naive Bayes doet alsof de kenmerken onafhankelijk zijn zodra je de klasse kent.'], ['Klopt die aanname?', 'Meestal niet: inkomen hangt af van leeftijd. Maar het rekent eenvoudig en werkt vaak goed.']]);
  }
  registerOpgave({ id: 'oz10-afstanden', zitting: 10, nr: '2', titel: 'Afstandsmaten', tabs: [{ id: 'maten', titel: 'Welke maat?', bouw: maten }] });
  registerOpgave({ id: 'oz10-naief', zitting: 10, nr: '3', titel: 'Naar naive Bayes', tabs: [{ id: 'netwerk', titel: 'Netwerk', bouw: naief }] });
})();

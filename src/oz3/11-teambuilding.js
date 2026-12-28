/* Opgave 1 · Boomvormige CSP: teambuilding */
(() => {
  const ACT = ['Kajakken', 'Sightseeing', 'Bordspellen', 'Hiken', 'Bar hopping', 'Filmavond'], UUR = ['07:00', '08:00', '08:15', '09:00', '20:00', '22:00'];
  const NAAM = { B: 'Brad', D: 'Daniel', F: 'Freddy', J: 'Jana', K: 'Kyle', M: 'Mike', N: 'Nicholas' };
  const DOM = { K: [1, 2, 3], D: [1, 2, 3, 4, 6], F: [1, 2, 3], J: [1, 2, 3, 4, 5, 6], N: [1, 2, 3, 4, 5], B: [5], M: [1, 3, 5] };
  const UN = { K: 'Kyle wil enkel kajakken, sightseeing of bordspellen', M: 'Mike wil enkel kajakken, bordspellen of bar hopping', N: 'Nicholas wil niet naar de filmavond', B: 'Brad wil enkel bar hopping', F: 'Freddy wil niet hiken, bar hoppen of naar de film', D: 'Daniel wil niet bar hoppen' };
  /* [ouder, kind, test(ouder, kind), voorwaarde, in woorden]: de boom met K als wortel */
  const BIN = [
    ['K', 'D', (k, d) => k < d, 'K < D', 'Kyle begint vroeger dan Daniel'],
    ['D', 'F', (d, f) => d < f, 'D < F', 'Daniel begint vroeger dan Freddy'],
    ['D', 'J', (d, j) => d !== j, 'D ≠ J', 'Daniel en Jana doen niet hetzelfde'],
    ['J', 'N', (j, n) => j > n, 'J > N', 'Jana begint later dan Nicholas'],
    ['N', 'B', (n, b) => n !== b, 'N ≠ B', 'Nicholas en Brad doen niet hetzelfde'],
    ['N', 'M', (n, m) => m > n, 'M > N', 'Nicholas begint vroeger dan Mike'],
  ];
  const RIJ = [...'KDFJNBM'];

  function opgave(root) {
    const w = add(root, '<div class="twee"></div>');
    add(w, `<section class="vak"><h2>Opgave</h2><p>Zeven collega’s kiezen elk één activiteit. Meerdere mensen mogen hetzelfde doen, en een activiteit mag leeg blijven. De activiteiten zijn genummerd volgens hun beginuur.</p>
      <ul>${[...Object.values(UN), ...BIN.map(b => b[4])].map(t => `<li data-wens>${t}.</li>`).join('')}</ul>
      <p>Teken de <a href="#oz3-teambuilding/graaf">constraint graph</a> met de domains. Los daarna op met het <a href="#oz3-teambuilding/algoritme">algoritme voor boomvormige CSP’s</a>, met K als wortel.</p></section>`);
    const t = add(w, `<section class="vak spel">${spelkop()}<p>Klik één keer om een activiteit te kiezen. Klik nog eens om ze te schrappen, als je zeker weet dat ze niet kan. Een derde klik maakt het vakje weer leeg.</p><div class="schuif"><table class="rooster staand"><tr><th></th>${ACT.map((a, i) => `<th scope="col"><span>${a} <span class="zacht">${UUR[i]}</span></span></th>`).join('')}</tr>${Object.keys(NAAM).map(v => `<tr><th scope="row">${NAAM[v]}</th>${ACT.map((a, i) => `<td><button type="button" data-p="${v}" data-w="${i + 1}" aria-pressed="false" aria-label="${NAAM[v]}: ${a}">${i + 1}</button></td>`).join('')}</tr>`).join('')}</table></div><div class="bericht" role="status"></div>${spelvoet({ terug: false, los: false })}</section>`);
    let toe = {}, weg = new Set(), vorig = {}; // weg: geschrapte vakjes als 'K4'; vorig: de keuze die een klik verving
    const wensen = [...root.querySelectorAll('[data-wens]')];
    const teken = () => {
      t.querySelectorAll('[data-p]').forEach(b => {
        const { p, w } = b.dataset, uit = weg.has(p + w);
        b.setAttribute('aria-pressed', toe[p] === +w); b.classList.toggle('geschrapt', uit);
        b.setAttribute('aria-label', `${NAAM[p]}: ${ACT[w - 1]}${uit ? ', geschrapt' : ''}`);
      });
      const n = Object.keys(toe).length, staat = [...Object.keys(UN).map(v => toe[v] ? DOM[v].includes(toe[v]) : null), ...BIN.map(([x, y, f]) => toe[x] && toe[y] ? f(toe[x], toe[y]) : null)], fout = staat.filter(x => x === false).length, klaar = n === 7 && !fout, leeg = Object.keys(NAAM).find(v => ACT.every((a, i) => weg.has(v + (i + 1))));
      wensen.forEach((li, i) => { li.className = staat[i] === null ? '' : staat[i] ? 'ja' : 'nee'; });
      meld(t, fout || leeg ? 'laat' : klaar ? 'goed' : '', fout ? `${aantal(fout, 'wens is', 'wensen zijn')} geschonden, rood in de lijst.` : leeg ? `Voor ${NAAM[leeg]} blijft geen activiteit over. Je hebt er dus één te veel geschrapt.` : klaar ? '<b>Opgelost.</b> Alle wensen zijn vervuld.' : n ? 'Tot nu toe klopt alles.' : 'Kies in elke rij een activiteit.', '', `${n} van 7`);
      $('[data-opnieuw]', t).disabled = !n && !weg.size;
    };
    t.addEventListener('click', e => {
      if (e.target.closest('[data-opnieuw]')) { toe = {}; weg.clear(); vorig = {}; }
      else { const b = e.target.closest('[data-p]'); if (!b) return; const { p, w } = b.dataset; 
        if (weg.has(p + w)) weg.delete(p + w);
        else if (toe[p] === +w) { weg.add(p + w); if (vorig[p] && !weg.has(p + vorig[p])) toe[p] = vorig[p]; else delete toe[p]; delete vorig[p]; } // schrappen geeft je vorige keuze terug
        else { vorig[p] = toe[p]; toe[p] = +w; }
      }
      teken();
    });
    teken();
  }

  function graaf(root) {
    const P = { F: [90, 60], D: [240, 60], K: [390, 60], J: [240, 150], M: [90, 240], N: [240, 240], B: [390, 240] };
    const svg = `<svg class="beeld" style="max-width:480px" viewBox="0 0 480 300" role="img" aria-label="Constraintgraaf van de zeven collega’s">${BIN.map(([x, y]) => `<line class="rand" x1="${P[x][0]}" y1="${P[x][1]}" x2="${P[y][0]}" y2="${P[y][1]}"/>`).join('')}${BIN.map(([x, y, , t]) => `<text class="eis" x="${(P[x][0] + P[y][0]) / 2}" y="${(P[x][1] + P[y][1]) / 2}">${t}</text>`).join('')}${RIJ.map(v => `<g class="punt" transform="translate(${P[v]})"><circle r="17"/><text>${v}</text></g><text class="grijs" x="${P[v][0] + (v === 'J' ? 72 : 0)}" y="${P[v][1] + (v === 'J' ? 0 : P[v][1] < 100 ? -32 : 32)}">{${DOM[v].join(',')}}</text>`).join('')}</svg>`;
    add(root, `<div class="twee"><section class="vak"><h2>Constraint graph</h2>${svg}<p class="zacht" style="margin-top:8px">Bij elke letter staat het domain, na de voorwaarden over één persoon.</p></section>
      <section class="vak"><h2>Van wens naar voorwaarde</h2><p>Nummer de activiteiten volgens beginuur. “Vroeger dan” wordt dan gewoon <b>&lt;</b>.</p><div class="schuif"><table class="smal">${BIN.map(b => `<tr><td>${b[4]}</td><td><code>${b[3]}</code></td></tr>`).join('')}</table></div>
      <p style="margin-top:8px"><b>1</b> kajakken, <b>2</b> sightseeing, <b>3</b> bordspellen, <b>4</b> hiken, <b>5</b> bar hopping, <b>6</b> filmavond.</p></section></div>
      <section class="vak"><h2>Het is een boom</h2><p>De graaf heeft geen lussen. Daarom kan je oplossen zonder ooit terug te keren, in tijd <b>O(n·d²)</b>: n is het aantal variabelen, d de grootte van het grootste domain.</p>
      <p>Kies een wortel, hier K. Zet de variabelen op een rij zodat elke variabele <b>na haar ouder</b> komt: <code>K, D, F, J, N, B, M</code>. Een andere rij die daaraan voldoet, is ook goed.</p></section>`);
  }

  /* weg: eerder geschrapt; nu: in deze stap geschrapt; botst: past niet bij de keuze van de ouder */
  function stappen() {
    const doms = Object.fromEntries(RIJ.map(v => [v, [...DOM[v]]])), st = [], toe = {}, botst = {};
    const zet = s => st.push({ ...s, doms: Object.fromEntries(RIJ.map(v => [v, [...doms[v]]])), toe: { ...toe }, botst: Object.fromEntries(Object.entries(botst).map(([v, l]) => [v, [...l]])) });
    zet({ fase: 0, t: 'Begin: de variabelen op een rij, met hun domains. De pijlen gaan van ouder naar kind.' });
    for (const v of RIJ.slice(1).reverse()) {
      const b = BIN.find(x => x[1] === v), o = b[0], uit = doms[o].filter(w => !doms[v].some(k => b[2](w, k)));
      doms[o] = doms[o].filter(w => !uit.includes(w));
      zet({ fase: 1, v, o, uit, t: `Neem <b>${v}</b> en kijk naar zijn ouder <b>${o}</b>, met ${b[3]}. ${uit.length ? `Schrap ${lijst(uit)} uit ${o}: daarvoor bestaat geen passende ${v} in {${doms[v].join(',')}}.` : `Elke waarde van ${o} heeft nog een passende ${v}. Niets te schrappen.`}` });
    }
    for (const v of RIJ) {
      const b = BIN.find(x => x[1] === v), past = b ? doms[v].filter(w => b[2](toe[b[0]], w)) : doms[v];
      botst[v] = doms[v].filter(w => !past.includes(w)); toe[v] = past[0];
      zet({ fase: 2, v, o: b?.[0], t: `${b ? `<b>${v}</b> moet passen bij ${b[0]} = ${toe[b[0]]}, met ${b[3]}. Mogelijk: {${past.join(',')}}.` : `Begin bij de wortel. Voor <b>${v}</b> is enkel {${past.join(',')}} over.`} Kies <b>${v} = ${toe[v]}</b>${past.length > 1 ? ', de kleinste' : ''}.` });
    }
    return st;
  }
  function lineair(s) {
    const X = v => 150 + RIJ.indexOf(v) * 76, y0 = 78, Y = w => y0 + 12 + w * 34;
    const bogen = BIN.map(([o, v, , t]) => {
      const a = X(o), b = X(v), ver = b - a > 80, d = s.v === v && s.o === o ? ' dik' : '';
      const pad = ver ? `M${a} ${y0 - 18}C${a} 18 ${b} 18 ${b} ${y0 - 24}` : `M${a + 18} ${y0}H${b - 24}`;
      return `<path class="boog${d}" d="${pad}"/><path class="pijl${d}" d="${ver ? `M${b - 5} ${y0 - 27}h10l-5 9z` : `M${b - 27} ${y0 - 5}v10l9 -5z`}"/><text class="eis${d}" x="${ver ? (a + b) / 2 : (a + b) / 2 - 2}" y="${ver ? 28 : y0 - (d ? 13 : 12)}">${t}</text>`;
    }).join('');
    const cel = RIJ.flatMap(v => DOM[v].map(w => {
      const c = s.toe[v] === w ? 'kies' : s.fase === 1 && s.o === v && s.uit.includes(w) ? 'weg' : s.botst[v]?.includes(w) ? 'botst' : s.doms[v].includes(w) ? '' : 'uit';
      return `<g class="waarde ${c}" transform="translate(${X(v)},${Y(w)})"><rect x="-13" y="-12" width="26" height="24" rx="4"/><text>${w}</text>${c && c !== 'kies' ? '<path d="M-8 8L8-8"/>' : ''}</g>`;
    })).join('');
    return `<div class="schuif"><svg class="beeld" style="max-width:680px;--min:560px" viewBox="0 0 640 ${Y(6) + 16}" role="img" aria-label="De variabelen op een rij met hun domeinen">${bogen}${ACT.map((a, i) => `<text class="grijs links" x="0" y="${Y(i + 1)}">${i + 1} ${a}</text>`).join('')}${RIJ.map(v => `<g class="punt ${s.v === v ? 'nu' : s.fase === 1 && s.o === v ? 'op' : ''}" transform="translate(${X(v)},${y0})"><circle r="17"/><text>${v}</text></g>`).join('')}${cel}</svg></div>`;
  }
  function algoritme(root) {
    const st = stappen();
    add(root, `<section class="vak"><h2>Twee keer over de rij</h2><p><b>Van rechts naar links:</b> schrap bij de ouder elke waarde waarvoor het kind geen passende waarde heeft.</p><p><b>Van links naar rechts:</b> geef elke variabele een waarde die past bij die van haar ouder. Dat lukt altijd, want wat niet kon, is al geschrapt.</p></section>`);
    const balk = add(root, '<div></div>');
    const z = add(root, `<section class="vak spel"><div class="bericht" aria-live="polite"></div><div data-l></div><ul class="sleutel" style="margin:0"><li><i class="nu"></i>nu aan de beurt</li><li><i class="weg"></i>nu geschrapt</li><li><i class="uit"></i>eerder geschrapt</li><li><i class="botst"></i>past niet bij de ouder</li><li><i class="doel"></i>gekozen</li></ul></section>`);
    return speler(balk, st.length, i => {
      const s = st[i], klaar = i === st.length - 1;
      $('.bericht', z).className = `bericht${klaar ? ' goed' : ''}`;
      $('.bericht', z).innerHTML = `<div>${s.fase ? `<span class="zacht">${s.fase === 1 ? 'Rechts naar links' : 'Links naar rechts'}</span><br>` : ''}${s.t}${klaar ? `<br><b>Opgelost:</b> ${Object.keys(NAAM).map(v => `${NAAM[v]} ${ACT[s.toe[v] - 1].toLowerCase()}`).join(', ')}.` : ''}</div>`;
      toonBoom($('[data-l]', z), lineair(s));
    }, 3000);
  }
  registerOpgave({ id: 'oz3-teambuilding', zitting: 3, nr: '1', titel: 'Teambuilding', tabs: [{ id: 'opgave', titel: 'Opgave', bouw: opgave }, { id: 'graaf', titel: 'Constraint graph', bouw: graaf }, { id: 'algoritme', titel: 'Boomalgoritme', bouw: algoritme }] });
})();

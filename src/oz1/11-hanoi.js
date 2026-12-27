/* Opgave 1.1 · De torens van Hanoi. Toestand: s[d] = pin (0, 1, 2) van schijf d+1; schijf 1 is de kleinste. */
(() => {
  const pinnen = s => [0, 1, 2].map(p => s.flatMap((q, d) => q === p ? [d + 1] : []));
  const tekst = s => `(${pinnen(s).map(l => `[${l.join(',')}]`).join(', ')})`;
  const top = (s, p) => s.indexOf(p); // kleinste schijf op pin p, of -1
  const mag = (s, van, naar) => top(s, van) >= 0 && van !== naar && (top(s, naar) < 0 || top(s, van) < top(s, naar));
  const zet = (s, van, naar) => s.map((p, d) => d === top(s, van) ? naar : p);
  /* kortste weg van s naar alles op pin doel, als lijst [van, naar] */
  function weg(s, doel) {
    const uit = []; let nu = s;
    const naar = (n, p) => { // schijven 1..n naar pin p
      if (!n) return;
      if (nu[n - 1] === p) return naar(n - 1, p);
      const van = nu[n - 1];
      naar(n - 1, 3 - van - p); uit.push([van, p]); nu = zet(nu, van, p); naar(n - 1, p);
    };
    naar(s.length, doel);
    return uit;
  }
  /* Plaats van elke toestand in de driehoek. hoek[p] is het punt waar alles op pin p staat. */
  function plaatsen(n) {
    const uit = {};
    const leg = (k, hoek, s) => {
      if (!k) { uit[s.join('')] = hoek[0]; return; }
      const t = (2 ** (k - 1) - 1) / (2 ** k - 1);
      for (const p of [0, 1, 2]) {
        const h = []; h[p] = hoek[p];
        for (const q of [0, 1, 2]) if (q !== p) h[3 - p - q] = [0, 1].map(i => hoek[p][i] + (hoek[q][i] - hoek[p][i]) * t);
        leg(k - 1, h, [p, ...s]);
      }
    };
    leg(n, [[200, 14], [14, 336], [386, 336]], []);
    return uit;
  }

  function bouw(root) {
    add(root, `<section class="vak"><h2>Opgave</h2><p>Op de linkerpin liggen N schijven, van groot onderaan naar klein bovenaan. Je mag telkens de bovenste schijf van een pin verplaatsen, maar nooit een grotere schijf op een kleinere leggen. Breng alle schijven naar de rechterpin. Stel dit voor als een zoekprobleem.</p></section>`);
    const t = add(root, `<div class="twee"><section class="vak spel"><div class="rij" data-n><h2 style="margin:0 auto 0 0;font-size:var(--t-kop)">Probeer het zelf</h2></div><div data-pinnen></div>
      <div class="rij"><span class="zacht">Van en naar</span>${[0, 1, 2].map(p => `<button type="button" data-p="${p}">Pin ${p + 1}</button>`).join('')}</div>
      <div class="bericht" role="status"></div><div class="rij"><button type="button" data-opnieuw>Opnieuw</button><button type="button" class="p" data-los>Speel de kortste oplossing af</button></div></section>
      <section class="vak"><h2>Waar zit je in de toestandsruimte?</h2><p>Elke stip is een toestand, elke lijn een zet. De blauwe stip ben jij, de groene is het doel.</p><div data-graaf></div></section></div>`);
    let n = 4, s, spoor, gekozen = -1, timer = 0, plek;
    const X = p => 90 + p * 150, BODEM = 196;

    const teken = (extra, soort = '') => {
      const stapels = pinnen(s);
      t.querySelectorAll('.pin').forEach((g, p) => g.classList.toggle('gekozen', p === gekozen));
      t.querySelectorAll('[data-schijf]').forEach((g, d) => {
        const st = stapels[s[d]], hoogte = st.length - 1 - st.indexOf(d + 1), op = gekozen === s[d] && top(s, gekozen) === d;
        g.style.transform = `translate(${X(s[d])}px,${BODEM - 13 - hoogte * 26 - (op ? 10 : 0)}px)`; g.classList.toggle('gekozen', op);
      });
      const klaar = s.every(p => p === 2), z = spoor.length - 1, min = 2 ** n - 1;
      if (!extra) {
        if (klaar) { extra = `Klaar in ${z} zetten. ${z === min ? 'Korter kan niet.' : `Het kan in ${min}.`}`; soort = 'goed'; }
        else extra = gekozen >= 0 ? `Schijf ${top(s, gekozen) + 1} opgenomen. Kies de pin waar ze naartoe gaat.` : z ? `${z} ${z === 1 ? 'zet' : 'zetten'} gedaan. Kies een pin om van te nemen.` : 'Klik op een pin om de bovenste schijf op te nemen.';
      }
      $('.bericht', t).className = `bericht ${soort}`;
      $('.bericht', t).innerHTML = `<div>${extra}</div><div class="zacht">Toestand: <code>${tekst(s)}</code></div>`;
      $('.spoor', t).setAttribute('points', spoor.map(x => plek[x.join('')].join()).join(' '));
      const [x, y] = plek[s.join('')]; $('.hier', t).setAttribute('cx', x); $('.hier', t).setAttribute('cy', y);
    };
    const doe = (van, naar) => { s = zet(s, van, naar); spoor.push(s); gekozen = -1; teken(); };
    const klik = p => {
      clearTimeout(timer);
      if (gekozen < 0) { if (top(s, p) < 0) return teken('Op die pin ligt geen schijf.', 'laat'); gekozen = p; return teken(); }
      if (p === gekozen) { gekozen = -1; return teken(); }
      if (!mag(s, gekozen, p)) { const a = top(s, gekozen) + 1, b = top(s, p) + 1; gekozen = -1; return teken(`Niet toegelaten: schijf ${a} is groter dan schijf ${b}.`, 'laat'); }
      doe(gekozen, p);
    };
    const begin = () => { clearTimeout(timer); s = Array(n).fill(0); spoor = [s]; gekozen = -1; teken(); };
    const maak = () => {
      plek = plaatsen(n);
      $('[data-pinnen]', t).innerHTML = `<svg class="beeld hanoi" viewBox="0 0 480 226" role="img" aria-label="Drie pinnen met ${n} schijven">
        ${[0, 1, 2].map(p => `<g class="klik" data-p="${p}"><rect class="pin" x="${X(p) - 73}" y="14" width="146" height="206" rx="4"/><rect class="hout" x="${X(p) - 4}" y="40" width="8" height="156" rx="4"/><rect class="hout" x="${X(p) - 68}" y="196" width="136" height="7" rx="3"/><text class="grijs" x="${X(p)}" y="213" style="font-size:12px">pin ${p + 1}</text></g>`).join('')}
        ${s0(n).map((_, d) => { const b = 36 + d * 94 / (n - 1); return `<g class="schuift" data-schijf style="pointer-events:none"><rect class="schijf" x="${-b / 2}" y="-13" width="${b}" height="26" rx="8"/><text class="wit">${d + 1}</text></g>`; }).join('')}</svg>`;
      let lijnen = '';
      const alle = Object.keys(plek).map(k => [...k].map(Number));
      for (const a of alle) for (const v of [0, 1, 2]) for (const w of [0, 1, 2]) if (mag(a, v, w)) { const k = a.join(''), m = zet(a, v, w).join(''); if (k < m) lijnen += `<line x1="${plek[k][0]}" y1="${plek[k][1]}" x2="${plek[m][0]}" y2="${plek[m][1]}"/>`; }
      const r = n > 4 ? 2 : 3, e = plek['2'.repeat(n)];
      $('[data-graaf]', t).innerHTML = `<svg class="beeld graaf" style="max-width:460px" viewBox="0 0 400 352" role="img" aria-label="Toestandsruimte met ${3 ** n} toestanden">${lijnen}${alle.map(a => `<circle cx="${plek[a.join('')][0]}" cy="${plek[a.join('')][1]}" r="${r}"/>`).join('')}<polyline class="spoor"/><circle class="eind" cx="${e[0]}" cy="${e[1]}" r="7"/><circle class="hier" r="7"/></svg><p class="zacht" style="text-align:center">3<sup>${n}</sup> = ${3 ** n} toestanden</p>`;
      begin();
    };
    const s0 = k => Array(k).fill(0);
    t.addEventListener('click', e => {
      const p = e.target.closest('[data-p]');
      if (p) return klik(+p.dataset.p);
      if (e.target.closest('[data-opnieuw]')) begin();
      if (e.target.closest('[data-los]')) {
        clearTimeout(timer); gekozen = -1;
        if (s.every(q => q === 2)) begin();
        const w = weg(s, 2);
        const stap = () => { const z = w.shift(); if (z) { doe(...z); timer = setTimeout(stap, 560); } };
        timer = setTimeout(stap, 300);
      }
    });
    s = s0(n); spoor = [s];
    keuze($('[data-n]', t), 'Aantal schijven', [[3, '3 schijven'], [4, '4'], [5, '5']], 4, v => { n = +v; maak(); });
    return () => clearTimeout(timer);
  }

  function antwoord(root) {
    const rij = (v, a) => `<tr><th scope="row" style="width:32%">${v}</th><td>${a}</td></tr>`;
    add(root, `<section class="vak"><h2>Antwoorden voor 4 schijven</h2><div class="schuif"><table>
      ${rij('Voorstelling van een toestand', '<code>(L1, L2, L3)</code>: per pin de lijst van schijven, van boven naar onder. Schijf 1 is de kleinste.')}
      ${rij('Grootte van de toestandsruimte', '<b>kⁿ</b> met k pinnen en n schijven, hier 3⁴ = <b>81</b>. Elke schijf kiest vrij een pin; de volgorde op een pin ligt dan vast, want groot ligt altijd onder klein.')}
      ${rij('Begintoestand', '<code>([1,2,3,4], [], [])</code>')}
      ${rij('Toegelaten acties', 'Neem de kop van een lijst en zet die vooraan in een andere lijst. Dat mag enkel als die lijst leeg is, of als haar kop groter is.')}
      ${rij('Doeltest', 'Is de toestand gelijk aan <code>([], [], [1,2,3,4])</code>?')}</table></div></section>
      <section class="vak"><h2>Voorbeeld</h2><p>In <code>([3,4], [1], [2])</code> zijn deze zetten mogelijk:</p><ul><li>schijf 1 naar pin 1 of pin 3,</li><li>schijf 2 naar pin 1.</li></ul><p>Schijf 2 mag niet op schijf 1, en schijf 3 kan nergens heen: dat zijn telkens kleinere schijven.</p></section>`);
  }
  registerOpgave({ id: 'oz1-hanoi', zitting: 1, nr: '1.1', titel: 'De torens van Hanoi', tabs: [{ id: 'opgave', titel: 'Opgave', bouw }, { id: 'antwoord', titel: 'Voorstelling', bouw: antwoord }] });
})();

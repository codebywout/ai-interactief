/* Opgave 5 · Micro-blackjack */
(() => {
  const S = [0, 2, 3, 4, 5], K = [2, 3, 4], trek = (V, s) => K.reduce((t, k) => t + (s + k <= 5 ? V[s + k] : 0), 0) / 3;
  function model(root) {
    vak(root, 'Opgave', '<p>Je trekt kaarten met waarde 2, 3 of 4, elk even waarschijnlijk. Onder de 6 kies je: <b>nog een kaart</b> of <b>stoppen</b>. Stop je, dan win je je totaal. Haal je 6 of meer, dan win je niets.</p>');
    vak(root, '1. Toestanden en acties', '<p>De toestand is je totaal: <b>0, 2, 3, 4, 5</b>, en daarnaast <b>Klaar</b>. Een totaal van 1 bestaat niet. Alles vanaf 6 gaat naar Klaar. De acties zijn Trek en Stop.</p>');
    vak(root, '2. Transitions bij Trek', `${tabel(['Totaal', ...S.slice(1), 'Klaar'], S.map(s => { const w = S.slice(1).map(t => K.includes(t - s) ? 1 : 0), d = 3 - w.reduce((a, b) => a + b, 0); return [`<b>${s}</b>`, ...w.map(x => x ? ['1/3', 'nu'] : ''), d ? [alsBreuk(d / 3), 'mis'] : '']; }), { cls: 'smal tabelwaar' })}<p style="margin-top:8px">Bij Stop ga je altijd naar Klaar, met kans 1.</p>`);
    vak(root, '3. Reward en γ', '<p><code>R(s, Stop, Klaar) = s</code>. Al de rest geeft 0. Het maakt niet uit wanneer je wint, dus <b>γ = 1</b>.</p>');
  }
  function iteratie(root) {
    vak(root, '4. Value iteration', '<p>Begin met waarde 0 overal. Neem in elke ronde voor elk totaal het beste van twee: <b>stoppen</b> (je totaal) of <b>trekken</b> (het gemiddelde van de drie vorige waarden, waarbij 6 of meer 0 telt).</p>');
    const R = [Object.fromEntries(S.map(s => [s, 0]))], st = [{ t: 'V₀: alles is 0.' }];
    for (let i = 1; i <= 4; i++) { const V = R[i - 1], N = Object.fromEntries(S.map(s => [s, Math.max(s, trek(V, s))])); R.push(N); }
    const T = ['', 'V₁: trekken levert nog niets op, want alle vorige waarden zijn 0. Stoppen wint overal.', 'V₂: bij 0 en 2 is trekken nu beter dan stoppen.', 'V₃: bij 0 stijgt de waarde nog naar 10/3, omdat 2 ondertussen meer waard is.', 'V₄ is gelijk aan V₃. <b>Klaar.</b> Policy: <b>trek bij 0 en 2, stop vanaf 3.</b>'];
    const fig = n => `<h2>Waarden</h2>${tabel(['', ...S], R.slice(0, n + 1).map((V, i) => [`V${'₀₁₂₃₄'[i]}`, ...S.map(s => i === n && i && Math.abs(V[s] - R[i - 1][s]) > 1e-9 ? [alsBreuk(V[s]), 'ok'] : alsBreuk(V[s]))]), { cls: 'smal tabelwaar', rij: i => i === n ? 'hier' : '' })}`;
    return stapblad(root, [0, 1, 2, 3, 4].map(i => ({ t: i ? T[i] : st[0].t, soort: i === 4 ? 'goed' : '', fig: fig(i), rest: i ? tabel(['Totaal', 'Stop', 'Trek'], S.map(s => { const a = s, b = trek(R[i - 1], s), d = S.filter(x => K.includes(x - s)); return [s, [a, a >= b ? 'ok' : ''], [`${d.length && i > 1 ? `<code>(${K.map(k => s + k <= 5 ? alsBreuk(R[i - 1][s + k]) : 0).join(' + ')}) / 3</code> = ` : ''}${alsBreuk(b)}`, b > a ? 'ok' : '']]; }), { cls: 'smal' }) : '' })));
  }
  function speel(root) {
    let s = 0, k = [], klaar = false, n = 0, som = 0;
    const z = add(root, '<section class="vak spel"><h2 style="margin:0">Speel zelf</h2><div class="tafel"></div><div class="bericht" role="status"></div><div class="rij"><button type="button" class="p" style="min-width:72px" data-a="trek">Trek</button><button type="button" style="min-width:72px" data-a="stop">Stop</button><button type="button" style="min-width:104px" data-a="nieuw">Nieuw spel</button></div><p data-s class="zacht winst" style="margin:0"></p></section>');
    const eind = w => { klaar = true; n++; som += w; };
    const teken = t => { $('.tafel', z).innerHTML = `<div><small>Je kaarten</small>${k.map(x => `<span class="kaart">${x}</span>`).join('') || '<span class="zacht">nog geen</span>'}</div>`; const b = $('.bericht', z); b.className = `bericht ${klaar ? (s <= 5 ? 'goed' : 'laat') : ''}`; b.innerHTML = `<div>${t || `Totaal: <b>${s}</b>. ${s < 3 ? 'De beste policy zegt: trek.' : 'De beste policy zegt: stop.'}`}</div>`; $('[data-a=trek]', z).disabled = $('[data-a=stop]', z).disabled = klaar; $('[data-a=trek]', z).className = klaar ? '' : 'p'; $('[data-a=nieuw]', z).className = klaar ? 'p' : ''; $('[data-a=nieuw]', z).disabled = !k.length && !klaar; $('[data-s]', z).textContent = n ? `Gemiddelde winst over ${n} ${n === 1 ? 'spel' : 'spellen'}: ${komma(som / n, 2)}. Met de beste policy is dat op lange termijn 10/3, of 3,33.` : ''; };
    z.addEventListener('click', e => { const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return; if (a === 'nieuw') { s = 0; k = []; klaar = false; return teken(); } if (a === 'stop') { eind(s); return teken(`Je stopt en wint <b>${s}</b>.`); } const x = K[Math.floor(Math.random() * 3)]; k.push(x); s += x; if (s > 5) { eind(0); return teken(`Totaal ${s}: te veel. Je wint niets.`); } teken(); });
    teken();
    vak(root, '5. De beste policy in één zin', '<p><b>Trek zolang je totaal hoogstens 2 is, en stop anders.</b></p>');
  }
  registerOpgave({ id: 'oz8-blackjack', zitting: 8, nr: '5', titel: 'Micro-blackjack', tabs: [{ id: 'model', titel: 'Model', bouw: model }, { id: 'iteratie', titel: 'Value iteration', bouw: iteratie }, { id: 'spelen', titel: 'Spelen', bouw: speel }] });
})();

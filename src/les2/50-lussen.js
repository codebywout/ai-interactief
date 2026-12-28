/* Les 2 · deel 5: lussen en overbodige paden */
deel(2, 5, 'lussen', 'Lussen en redundant paths', {
  lead: 'Wie zijn verleden niet onthoudt, herhaalt het. Zonder controle bekijkt een zoekalgoritme dezelfde toestand telkens opnieuw.',
  bron: 'Russell &amp; Norvig §3.3.3 · Slides 02',
  bouw(root) {
    tekst(root, `<h2>Twee soorten verspilling</h2>
      <p>Een <b>lus</b> is een pad dat terugkeert naar een toestand die er al op ligt: Arad → Sibiu → Arad. Door lussen wordt de search tree oneindig, ook al zijn er maar 20 steden.</p>
      <p>Een <b>redundant path</b> is een slechtere weg naar een toestand die je al beter kent. Naar Sibiu kan je rechtstreeks, in 140 mijl. Via Zerind en Oradea is het 75 + 71 + 151 = 297 mijl. Dat tweede pad mag weg.</p>
      <h2>Hoe erg is het?</h2>
      <p>Je staat op een groot rooster. Elke stap ga je één vakje naar links, rechts, boven of onder.</p>
      <p>Zet <b>2 stappen</b>. Voor elke stap heb je 4 keuzes, dus er zijn 4 · 4 = <b>16 paden</b>. Toch kom je maar op <b>9 verschillende vakjes</b> uit. Rechts en dan boven eindigt bijvoorbeeld op hetzelfde vakje als boven en dan rechts.</p>
      <p>Een algoritme dat niets onthoudt, merkt dat niet. Het werkt alle 16 paden apart af, ook al zijn er maar 9 toestanden.</p>`);
    const z = demo(root, 'Hoeveel paden eindigen op elk vakje?', '<p>Het getal in een vakje is het aantal paden dat daar eindigt. Het omrande vakje is de start.</p>'), fig = add(z, '<div class="twee" style="margin-top:12px"><div data-r></div><div data-t></div></div>');
    const boven = (n, k) => { let u = 1; for (let i = 1; i <= k; i++) u = u * (n - k + i) / i; return u; };
    const toon = ({ d }) => {
      let s = '', vakjes = 0, paden = 0;
      for (let x = -6; x <= 6; x++) for (let y = -6; y <= 6; y++) {
        const kan = Math.abs(x) + Math.abs(y) <= d && (d + x + y) % 2 === 0, n = kan ? boven(d, (d + x + y) / 2) * boven(d, (d + x - y) / 2) : 0, px = (x + 6) * 24, py = (y + 6) * 24;
        if (n) { vakjes++; paden += n; }
        s += `<rect class="${n ? 'in' : ''}" x="${px + 1}" y="${py + 1}" width="22" height="22" rx="2"${x || y ? '' : ' style="stroke:var(--inkt);stroke-width:2"'}/>${n ? `<text x="${px + 12}" y="${py + 12}" text-anchor="middle" style="font-size:11px;fill:var(--inkt)">${n}</text>` : ''}`;
      }
      $('[data-r]', fig).innerHTML = `<svg class="beeld raster" style="max-width:312px" viewBox="0 0 312 312" role="img" aria-label="Rooster met per vakje het aantal paden van ${d} stappen dat er eindigt">${s}</svg>`;
      $('[data-t]', fig).innerHTML = tabel(['', 'Aantal'], [[`Paden: ${d === 1 ? '4' : d < 4 ? Array(d).fill(4).join(' · ') : `4<sup>${d}</sup>`}`, `<b>${groep(paden)}</b>`], ['Verschillende vakjes', `<b>${groep(vakjes)}</b>`]])
        + `<p style="margin-top:10px">${d === 1 ? 'Elk pad eindigt op een ander vakje. Er is nog geen dubbel werk.' : `${d % 2 ? 'Op elk vakje naast de start' : 'Op het startvakje'} eindigen ${groep(boven(d, d >> 1) ** 2)} paden. Eén pad per vakje was genoeg.`}</p>`;
    };
    const r = regelaars(z, [['d', 'Aantal stappen', 1, 6, 1, 2]], toon, 0); toon(r.v); z.append(fig);
    tekst(root, `<p>Met elke stap erbij zijn er <b>4 keer zoveel paden</b>. Het aantal vakjes groeit veel trager. Na 6 stappen zijn er al 4096 paden voor maar 49 vakjes. Bijna al het werk is dan dubbel.</p>`);
    tekst(root, `<h2>Drie oplossingen</h2>
      <ol><li><b>Onthoud alle bereikte toestanden</b>, elk met hun beste pad. Voeg een nieuw pad enkel toe als het een nieuwe toestand bereikt, of een bekende toestand goedkoper. Het boek noemt dit <b>graph search</b>. Het verwijdert alle redundant paths, maar kost veel geheugen.</li>
      <li><b>Controleer niets.</b> Dat mag als je nooit twee keer in dezelfde toestand kan komen, zoals bij het in elkaar zetten van een toestel. Het boek noemt dit <b>tree-like search</b>.</li>
      <li><b>Controleer enkel op lussen.</b> Volg de ouders terug en kijk of de toestand al op het pad ligt. Dat kost geen extra geheugen, maar andere redundant paths blijven. In de oefenzittingen heet dit <b>loop detection</b>.</li></ol>
      ${kader('Let op', '<p>De graaf uit de les heeft geen lussen, dus daar is loop detection niet nodig. In de oefenzittingen wel.</p>', 'let')}`);
    quiz(root, 'Wat gebeurt er met dit pad?', [
      { v: 'Arad → Zerind → Arad, met enkel loop detection', juist: 0, uitleg: 'Arad ligt al op het pad.', opties: [['Het valt weg'], ['Het blijft']] },
      { v: 'Arad → Zerind → Oradea → Sibiu, met enkel loop detection, terwijl Arad → Sibiu al bekend is', juist: 1, uitleg: 'Sibiu ligt nog niet op dit pad, dus het is geen lus.', opties: [['Het valt weg'], ['Het blijft']] },
      { v: 'Hetzelfde pad, maar nu met graph search', juist: 0, uitleg: 'Sibiu is al bereikt in 140 mijl, en 297 mijl is slechter.', opties: [['Het valt weg'], ['Het blijft']] },
    ]);
  },
});

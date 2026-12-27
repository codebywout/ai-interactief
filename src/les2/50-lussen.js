/* Les 2 · deel 5: lussen en overbodige paden */
deel(2, 5, 'lussen', 'Lussen en redundant paths', {
  lead: 'Wie zijn verleden niet onthoudt, herhaalt het. Zonder controle bekijkt een zoekalgoritme dezelfde toestand telkens opnieuw.',
  bron: 'Russell &amp; Norvig §3.3.3 · Slides 02',
  bouw(root) {
    tekst(root, `<h2>Twee soorten verspilling</h2>
      <p>Een <b>lus</b> is een pad dat terugkeert naar een toestand die er al op ligt: Arad → Sibiu → Arad. Door lussen wordt de search tree oneindig, ook al zijn er maar 20 steden.</p>
      <p>Een <b>redundant path</b> is een slechtere weg naar een toestand die je al beter kent. Naar Sibiu kan je rechtstreeks, in 140 mijl. Via Zerind en Oradea is het 75 + 71 + 151 = 297 mijl. Dat tweede pad mag weg.</p>
      <h2>Hoe erg is het?</h2>
      <p>Neem een groot rooster waarin je elke stap naar 4 kanten kan. Na d stappen telt de search tree 4<sup>d</sup> paden. Maar er zijn veel minder verschillende vakjes.</p>`);
    const z = demo(root, 'Paden tegenover vakjes'), fig = add(z, '<div class="twee" style="margin-top:12px"><div data-r></div><div data-t></div></div>');
    const toon = ({ d }) => {
      let s = '';
      for (let x = -8; x <= 8; x++) for (let y = -8; y <= 8; y++) { const a = Math.abs(x) + Math.abs(y); s += `<rect class="${a === 0 ? 'nu' : a <= d ? 'in' : ''}" x="${(x + 8) * 16 + 1}" y="${(y + 8) * 16 + 1}" width="14" height="14" rx="2"/>`; }
      $('[data-r]', fig).innerHTML = `<svg class="beeld raster" style="max-width:272px" viewBox="0 0 272 272" role="img" aria-label="Rooster met de vakjes die je in ${d} stappen bereikt">${s}</svg>`;
      $('[data-t]', fig).innerHTML = tabel(['', 'Aantal'], [['Paden van d stappen: 4<sup>d</sup>', `<b>${groep(4 ** d)}</b>`], ['Vakjes binnen d stappen', `<b>${groep(2 * d * d + 2 * d + 1)}</b>`]]) + `<p style="margin-top:10px">${4 ** d > 2 * d * d + 2 * d + 1 ? `Dat is gemiddeld ongeveer ${groep(Math.round(4 ** d / (2 * d * d + 2 * d + 1)))} keer werk per vakje.` : 'Nog geen verspilling.'}</p>`;
    };
    const r = regelaars(z, [['d', 'd (aantal stappen)', 1, 8, 1, 4]], toon, 0); toon(r.v); z.append(fig);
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

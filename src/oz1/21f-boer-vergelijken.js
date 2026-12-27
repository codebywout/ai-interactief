/* Tabblad 5: beide algoritmes naast elkaar en de oplossing */
function bouwVergelijken(root) {
  const cijfers = soort => {
    const st = zoek(soort), knopen = new Set(['1']);
    st.forEach(s => s.kandidaten.forEach(k => { if (!k.lus) knopen.add(sleutel(k.pad)); }));
    return { klaar: st.at(-1).klaar, uit: st.filter(s => s.kandidaten.length).length, knopen: knopen.size, front: Math.max(...st.map(s => s.frontier.length)) };
  };
  const d = cijfers('dfs'), b = cijfers('bfs'), route = b.klaar;
  const rij = (t, x, y) => `<tr><th scope="row">${t}</th><td>${x}</td><td>${y}</td></tr>`;
  add(root, `<div class="twee"><section class="vak"><h2>DFS en BFS naast elkaar</h2><div class="schuif"><table>
      <tr><td></td><th scope="col">DFS</th><th scope="col">BFS</th></tr>
      ${rij('Nieuwe paden', 'vooraan', 'achteraan')}
      ${rij('Stopt als het doel', 'vooraan staat (late)', 'kandidaat is (early)')}
      ${rij('Uitgewerkte paden', d.uit, b.uit)}
      ${rij('Knopen in de search tree', d.knopen, b.knopen)}
      ${rij('Langste frontier', d.front, b.front)}
      ${rij('Overtochten', d.klaar.length - 1, b.klaar.length - 1)}</table></div>
      <h3>Waarom vinden ze hetzelfde pad?</h3>
      <p>Elk pad zonder lus naar het doel telt hier 7 overtochten. DFS kan dus geen langer pad vinden. In het algemeen garandeert DFS geen kortste pad; BFS wel, als elke stap evenveel kost.</p>
      <h3>Wat maakt early stopping uit?</h3>
      <p>Met late stopping zou BFS eerst nog de drie andere paden in de frontier uitwerken voor het doel vooraan staat.</p>
      <h3>Waarom staat toestand 8 twee keer in de BFS-boom?</h3>
      <p>Loop detection kijkt alleen binnen één pad. Toestand 8 is via twee verschillende paden bereikt, en dat is geen lus.</p></section>
    <section class="vak"><h2>De oplossing</h2><p>Pad <code>${padTekst(route)}</code>. De sleutel is overtocht 4: de gans gaat even mee terug.</p>
      <div class="schuif"><table><tr><th scope="col">#</th><th scope="col">De boer vaart</th><th scope="col">Toestand</th></tr>
      ${route.slice(1).map((n, i) => `<tr><td>${i + 1}</td><td>${overtocht(LINKS[route[i]], LINKS[n])}</td><td>${nod(LINKS[n])}</td></tr>`).join('')}</table></div>
      <p style="margin-top:8px">Er is nog een even korte oplossing: wissel de vos en het graan om, <code>&lt;1,2,3,6,7,8,9,10&gt;</code>.</p></section></div>`);
}

registerOpgave({
  id: 'oz1-boer', zitting: 1, nr: '2.1', titel: 'Boer, vos, gans en graan',
  tabs: [
    { id: 'opgave', titel: 'Opgave', bouw: bouwOpgave },
    { id: 'toestanden', titel: 'Toestanden', bouw: bouwToestanden },
    { id: 'dfs', titel: 'Depth-first', bouw: bouwZoeken('dfs') },
    { id: 'bfs', titel: 'Breadth-first', bouw: bouwZoeken('bfs') },
    { id: 'vergelijken', titel: 'Vergelijken', bouw: bouwVergelijken },
  ],
});

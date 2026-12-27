/* =====================================================================
   Opgave 2.1 · Boer, vos, gans en graan: toestanden en zoekalgoritmes
   Nummering en volgorde van de toestanden zoals in de modeloplossing.
   ===================================================================== */
const WIE = ['Fa', 'Fo', 'Go', 'Gr'];
/* links[i] = wie staat op de linkeroever in toestand i */
const LINKS = {
  1: ['Fa', 'Fo', 'Go', 'Gr'], 2: ['Fo', 'Gr'],
  3: ['Fa', 'Fo', 'Gr'], 4: ['Gr'],
  5: ['Fa', 'Go', 'Gr'], 6: ['Fo'],
  7: ['Fa', 'Fo', 'Go'], 8: ['Go'],
  9: ['Fa', 'Go'], 10: [],
};
const DOEL = 10;
const rechts = links => WIE.filter(w => !links.includes(w));
const notatie = links => `[${links.join(' ')}|${rechts(links).join(' ')}]`;
const nummer = links => +Object.keys(LINKS).find(k => LINKS[k].join() === links.join()) || 0;

/* Wat gaat er mis op de oever zonder boer? '' als alles veilig is. */
function gevaar(links) {
  const alleen = links.includes('Fa') ? rechts(links) : links;
  if (!alleen.includes('Go')) return '';
  if (alleen.includes('Fo')) return 'de vos eet de gans op';
  return alleen.includes('Gr') ? 'de gans eet het graan op' : '';
}
/* De boer vaart over met lading (of null = alleen). Geeft null als de lading op de andere oever staat. */
function vaar(links, lading) {
  const opLinks = links.includes('Fa');
  if (lading && links.includes(lading) !== opLinks) return null;
  const mee = ['Fa', lading];
  return WIE.filter(w => links.includes(w) !== mee.includes(w));
}
/* Toegelaten opvolgers; de volgorde is die van de modeloplossing. */
const VOLGORDE = [1, 2, 3, 4, 7, 6, 9, 8, 5, 10];
const opvolgers = n => [null, 'Fo', 'Go', 'Gr'].map(l => vaar(LINKS[n], l))
  .filter(l => l && !gevaar(l)).map(nummer)
  .sort((a, b) => VOLGORDE.indexOf(a) - VOLGORDE.indexOf(b));

/* Zoeken met paden en lusdetectie.
   soort 'dfs': nieuwe paden vooraan. soort 'bfs': nieuwe paden achteraan.
   laat: stop pas als het doel vooraan staat (late), anders zodra het kandidaat is (early). Standaard zoals in de opgave.
   Elke stap: de frontier aan het begin, het pad dat eruit gaat en zijn kandidaten. */
function zoek(soort, laat = soort === 'dfs') {
  let frontier = [[1]];
  const stappen = [];
  while (frontier.length) {
    const [pad, ...rest] = frontier, laatste = pad.at(-1);
    if (laat && laatste === DOEL) { stappen.push({ frontier, pad, kandidaten: [], klaar: pad }); break; }
    // de lus terug naar de vorige toestand eerst, zoals in de modeloplossing
    const kandidaten = opvolgers(laatste).map(n => ({ pad: [...pad, n], lus: pad.includes(n) })).sort((a, b) => b.lus - a.lus);
    const nieuw = kandidaten.filter(k => !k.lus).map(k => k.pad);
    const klaar = !laat && nieuw.find(p => p.at(-1) === DOEL);
    stappen.push({ frontier, pad, kandidaten, klaar });
    if (klaar) break;
    frontier = soort === 'dfs' ? [...nieuw, ...rest] : [...rest, ...nieuw];
  }
  return stappen;
}

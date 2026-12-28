/* Bouwstenen van het handboek: elke les bestaat uit delen die je na elkaar leest. */

/* Hoofdstukken zonder lesnummer: [plaats in het menu, naam]. 4,5 staat tussen les 4 en les 5. */
const ZELFSTUDIE = { games: [4.5, 'Zelfstudie'] };
const lesNaam = l => ZELFSTUDIE[l]?.[1] || `Les ${l}`, delenVan = l => opgaven.filter(o => o.les === l).length;
/* Eén deel van een les. bron = plaats in het boek en de slides. bouw(root) geeft een stopfunctie of een lijst ervan terug. */
function deel(les, nr, id, titel, { lead, bron, bouw }) {
  const sleutel = `${ZELFSTUDIE[les] ? les : `les${les}`}-${id}`;
  registerOpgave({
    id: sleutel, zitting: (ZELFSTUDIE[les]?.[0] || les) - 20, nr, titel, les,
    tabs: [{
      id: 'uitleg', titel: 'Uitleg', bouw(root) {
        const alle = opgaven.filter(o => o.les), i = alle.findIndex(o => o.id === sleutel);
        root.classList.add('handboek');
        add(root, `<header class="begin"><p class="zacht">${lesNaam(les)} · deel ${nr} van ${delenVan(les)} · ${bron}</p><p class="lead">${lead}</p></header>`);
        const stop = [bouw(root)].flat();
        const knop = (o, kant) => o ? `<a class="${kant}" href="#${o.id}"><small>${kant === 'vorige' ? 'Vorige' : 'Volgende'}${o.les === les ? '' : ` · ${lesNaam(o.les).toLowerCase()}`}</small><b>${o.titel}</b></a>` : '<span></span>';
        add(root, `<nav class="blader" aria-label="Vorig en volgend deel">${knop(alle[i - 1], 'vorige')}${knop(alle[i + 1], 'volgende')}</nav>`);
        return () => stop.forEach(f => f?.());
      },
    }],
  });
}
/* Lopende tekst, zonder kaart */
const tekst = (root, html) => add(root, `<section class="prose">${html}</section>`);
/* Kader voor een definitie, voorbeeld of waarschuwing. soort: '' | 'let' | 'vb' */
const kader = (naam, html, soort = '') => `<div class="kader ${soort}"><b>${naam}</b>${html}</div>`;
/* Kaart met een figuur of demo, met een korte opdracht erboven */
const demo = (root, titel, html = '') => add(root, `<section class="vak"><h2>${titel}</h2>${html}</section>`);
/* Eén controlevraag. opties: [[tekst, uitleg]] */
const check = (root, v, opties, juist) => quiz(root, 'Even controleren', [{ v, opties, juist }]);
/* Tabel met volledig, optimaal, tijd en geheugen: [[naam, waarde, uitleg]] */
const oordeel = (root, rijen) => add(root, `<section class="vak"><h2>Eigenschappen</h2>${tabel(null, rijen.map(([a, k, t]) => [`<b>${a}</b>`, `<span class="${k === 'Ja' ? 'ja' : k === 'Nee' ? 'nee' : ''}">${k}</span>`, t]))}</section>`);

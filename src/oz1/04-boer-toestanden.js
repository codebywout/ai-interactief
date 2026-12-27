/* Tabblad 2: voorstelling van toestanden en acties, en de toestandsruimte */
const KB = 140, KH = 30; // kaartje van een toestand
/* kaartje met nummer en notatie, midden op (x, y) */
const kaartje = (n, x, y, cls = '') => `<g class="${cls}" transform="translate(${x},${y})"><rect x="${-KB / 2}" y="${-KH / 2}" width="${KB}" height="${KH}" rx="4"/><text class="nr" x="${-KB / 2 + 13}">${n}</text><text x="12">${notatie(LINKS[n])}</text></g>`;

function ruimte() {
  const P = { 1: [230, 22], 2: [230, 82], 3: [230, 142], 4: [110, 202], 5: [110, 262], 6: [350, 202], 7: [350, 262], 8: [230, 322], 9: [230, 382], 10: [230, 442] };
  let lijnen = '', labels = '';
  for (const a in P) for (const b of opvolgers(+a)) if (b > a) {
    const [x1, y1] = P[a], [x2, y2] = P[b], scheef = x1 !== x2;
    const lading = WIE.find(w => w !== 'Fa' && LINKS[a].includes(w) !== LINKS[b].includes(w)) || 'alleen';
    lijnen += `<path class="lijn" d="M${x1} ${y1 + KH / 2}L${x2} ${y2 - KH / 2}"/>`;
    const mx = (x1 + x2) / 2, links = mx < 230;
    labels += `<text class="bij" x="${mx + (scheef ? (links ? -34 : 34) : links ? -12 : 12)}" y="${(y1 + y2) / 2}" style="text-anchor:${links ? 'end' : 'start'}">${lading}</text>`;
  }
  return `<svg class="boom" style="max-width:480px" viewBox="20 0 420 464" role="img" aria-label="De tien toegelaten toestanden en de overtochten ertussen">${lijnen}${labels}${Object.keys(P).map(n => kaartje(n, ...P[n], n === '1' ? 'nu' : +n === DOEL ? 'doel' : 'klaar')).join('')}</svg>`;
}

function bouwToestanden(root) {
  const fout = Array.from({ length: 16 }, (_, b) => WIE.filter((_, i) => b >> i & 1)).filter(gevaar);
  add(root, `<div class="twee"><div class="blad">
    <section class="vak"><h2>Toestand</h2>
      <p>Schrijf op wie op welke oever staat: ${'<code>[links|rechts]</code>'}. In ${nod(LINKS[3])} staat de gans rechts en al de rest links.</p>
      <p><code>Fa</code> is de boer, <code>Fo</code> de vos, <code>Go</code> de gans en <code>Gr</code> het graan. De boot hoef je niet te noteren: die ligt altijd bij de boer.</p>
      <div class="schuif"><table><tr><th scope="row">Begin</th><td>${nod(LINKS[1])}</td></tr><tr><th scope="row">Doel</th><td>${nod(LINKS[DOEL])}</td></tr></table></div></section>
    <section class="vak"><h2>Acties</h2>
      <p>X en Y zijn de anderen op elke oever, z is het bezit dat meevaart.</p>
      <div class="schuif"><table>
        <tr><th scope="row">R1</th><td><code>[Fa X|Y] → [X|Fa Y]</code></td><td>alleen naar rechts</td></tr>
        <tr><th scope="row">R2</th><td><code>[X|Fa Y] → [Fa X|Y]</code></td><td>alleen naar links</td></tr>
        <tr><th scope="row">R3</th><td><code>[Fa z X|Y] → [X|Fa z Y]</code></td><td>met z naar rechts</td></tr>
        <tr><th scope="row">R4</th><td><code>[X|Fa z Y] → [Fa z X|Y]</code></td><td>met z naar links</td></tr></table></div>
      <p style="margin-top:8px">Voorwaarde: op de oever zonder boer staan nooit <code>Fo</code> en <code>Go</code> samen, en nooit <code>Go</code> en <code>Gr</code> samen.</p></section>
    <section class="vak"><h2>Hoeveel toestanden?</h2>
      <p>Elk van de vier staat links of rechts: 2⁴ = 16 combinaties. Deze ${fout.length} mogen niet, dus er blijven er ${16 - fout.length} over.</p>
      <div class="schuif"><table>${fout.map(l => `<tr><td>${nod(l)}</td><td>${gevaar(l)}</td></tr>`).join('')}</table></div></section></div>
    <section class="vak"><h2>De toestandsruimte</h2><p>Bij elke lijn staat wat er meevaart. Elke overtocht kan ook terug.</p>${ruimte()}
      <p style="margin-top:10px">Vanuit 3 zijn er twee wegen: eerst de vos (via 4) of eerst het graan (via 6). Ze komen weer samen in 8.</p></section></div>`);
}

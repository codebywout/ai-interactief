/* Les 2 · Klik in de graaf of de zoekboom en zie wat er overeenkomt */
function boomDemo(root) {
  const pl = volledigeBoom(GRAAF);
  const z = add(root, '<div class="blad"><section class="vak"><h2>State space</h2><div data-g></div><div class="bericht" role="status" style="margin-top:12px"></div></section><section class="vak"><h2>Search tree</h2><div data-b></div></section></div>');
  let nu = 'Sdc';
  const teken = () => {
    const x = nu.at(-1), zelfde = [...pl.ouders.keys()].filter(p => p.at(-1) === x);
    $('[data-g]', z).innerHTML = gerichteGraaf(GRAAF, { klik: 1, pad: nu, punt: y => y === x ? 'nu' : nu.includes(y) ? 'op' : '' });
    toonBoom($('[data-b]', z), boomSvg(pl, new Map([...pl.ouders.keys()].map(p => [p, { cls: p === nu ? 'nu' : zelfde.includes(p) ? 'wacht' : '', tekst: [p.at(-1)], lijn: nu.startsWith(p) ? 'pad' : '', attr: `role="button" tabindex="0" data-x="${p}" aria-label="Pad ${pijlPad(p)}"` }])), { hk: 30, min: 430 }));
    $('.bericht', z).innerHTML = `<div>${nu.length > 1 ? `Deze knoop is het pad <b>${pijlPad(nu)}</b>, met kost ${padKost(GRAAF, nu)}.` : 'De wortel is het pad met enkel <b>S</b>.'} Toestand ${x} staat ${zelfde.length === 1 ? 'één keer' : `${zelfde.length} keer`} in de search tree.</div>`;
  };
  // klik op een toestand in de graaf: het volgende pad dat daar eindigt
  opKnoop($('[data-g]', z), x => { const l = [...pl.ouders.keys()].filter(p => p.at(-1) === x); nu = l[(l.indexOf(nu) + 1) % l.length]; teken(); });
  opKnoop($('[data-b]', z), p => { nu = p; teken(); });
  teken();
}

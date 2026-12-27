/* Les 3 · oefening in deel 12: welk algoritme kan welk pad teruggeven? */
const WELKPAD = { punten: { S: [40, 110], A: [160, 62], B: [160, 180], C: [290, 30], G: [410, 110] }, bogen: { S: 'A1 B4', A: 'C2 G6', B: 'G5', C: 'G2', G: '' } };
function welkPad(root) {
  const g = WELKPAD, paden = []; (function ga(p) { if (p.at(-1) === 'G') return paden.push(p); uitgaand(g, p.at(-1)).forEach(([y]) => ga(p + y)); })('S');
  const kort = Math.min(...paden.map(p => p.length)), best = Math.min(...paden.map(p => kostVan(g, p)));
  const alg = [['Breadth-first', p => p.length === kort], ['Depth-first', () => true], ['Uniform cost', p => kostVan(g, p) === best], ['A*', p => kostVan(g, p) === best]];
  const el = add(root, `<section class="vak spel">${spelkop('Welk pad is mogelijk?')}<p>Duid elk pad aan dat het algoritme kan teruggeven.</p><div class="twee"><div data-g></div><div data-t></div></div><div class="bericht" role="status"></div>${spelvoet({ terug: false, extra: '<button type="button" data-kijk>Controleer</button>' })}</section>`);
  let aan = new Set(), kijk = false;
  const id = (i, p) => `${i}-${p}`, goed = (i, p) => aan.has(id(i, p)) === alg[i][1](p);
  const teken = () => {
    const mis = alg.reduce((s, _, i) => s + paden.filter(p => !goed(i, p)).length, 0);
    $('[data-t]', el).innerHTML = `<table class="rooster"><thead><tr><th></th>${paden.map(p => `<th scope="col"><code>${p}</code></th>`).join('')}</tr></thead><tbody>${alg.map(([n], i) => `<tr><th scope="row">${n}</th>${paden.map(p => { const a = aan.has(id(i, p)); return `<td><button type="button" data-c="${id(i, p)}" aria-pressed="${a}" aria-label="${n}, pad ${p}" class="${kijk ? (goed(i, p) ? 'juist' : 'fout') : ''}">${a ? '✕' : ''}</button></td>`; }).join('')}</tr>`).join('')}</tbody></table>`;
    losKnop(el); $('[data-opnieuw]', el).disabled = !aan.size && !kijk;
    meld(el, !kijk ? '' : mis ? 'laat' : 'goed', !kijk ? 'Vul in en controleer.' : mis ? `Nog ${aantal(mis, 'vakje', 'vakjes')} fout. Bekijk eerst de kost en de lengte van elk pad.` : `Alles klopt. ${paden.map(p => `<code>${p}</code> kost ${kostVan(g, p)}`).join(', ')}.`);
  };
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const c = b.dataset.c;
    if (c) { aan.has(c) ? aan.delete(c) : aan.add(c); kijk = false; } else if (b.hasAttribute('data-kijk')) kijk = true;
    else { kijk = b.hasAttribute('data-los'); aan = new Set(kijk ? alg.flatMap(([, f], i) => paden.filter(f).map(p => id(i, p))) : []); }
    teken(); if (c) $(`[data-c="${c}"]`, el).focus({ preventScroll: true });
  });
  $('[data-g]', el).innerHTML = gerichteGraaf(g); teken();
}

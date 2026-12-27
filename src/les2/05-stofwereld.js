/* Les 2 · State space van de stofzuigerwereld: klik van toestand naar toestand.
   Een toestand is bv. 'A01': de stofzuiger staat in A, A is proper (0) en B is vuil (1). */
const STOFPLEK = { A11: [118, 34], B11: [282, 34], A01: [46, 160], B01: [142, 160], A10: [258, 160], B10: [354, 160], A00: [118, 286], B00: [282, 286] };
const stofZeg = s => `Stofzuiger in ${s[0]}, A is ${+s[1] ? 'vuil' : 'proper'}, B is ${+s[2] ? 'vuil' : 'proper'}`;
/* [actie, volgende toestand], enkel de acties die iets veranderen */
const stofActies = s => [s[0] === 'A' ? ['Rechts', `B${s.slice(1)}`] : ['Links', `A${s.slice(1)}`], ...(s[0] === 'A' && +s[1] ? [['Zuigen', `A0${s[2]}`]] : s[0] === 'B' && +s[2] ? [['Zuigen', `B${s[1]}0`]] : [])];
function stofSvg(pad) {
  const nu = pad.at(-1), klaar = nu.endsWith('00'), kan = klaar ? [] : stofActies(nu).map(a => a[1]);
  const lijn = (a, b) => { const [x, y] = STOFPLEK[a], [u, v] = STOFPLEK[b]; return y === v ? [x + (u > x ? 38 : -38), y, u + (u > x ? -38 : 38), v] : [x, y + 23, u, v - 23]; };
  const punt = (x, y, u, v) => { const l = Math.hypot(u - x, v - y), p = (u - x) / l, q = (v - y) / l; return `M${u} ${v}L${u - 8 * p + 4 * q} ${v - 8 * q - 4 * p}L${u - 8 * p - 4 * q} ${v - 8 * q + 4 * p}Z`; };
  const pijl = (a, b) => { const [x, y, u, v] = lijn(a, b), op = pad.some((s, i) => s === a && pad[i + 1] === b); return { op, svg: `<g class="pijl${op ? ' op' : ''}"><path class="lijn" d="M${x} ${y}L${u} ${v}"/><path class="punt" d="${punt(x, y, u, v)}"/></g>` }; };
  const pijlen = Object.keys(STOFPLEK).flatMap(s => stofActies(s).map(a => pijl(s, a[1]))).sort((a, b) => a.op - b.op).map(p => p.svg).join('');
  return `<svg class="beeld stofwereld" style="max-width:480px" viewBox="0 0 400 320" role="group" aria-label="Acht toestanden met de acties ertussen">${pijlen}${Object.entries(STOFPLEK).map(([s, [x, y]]) => `<g class="staat ${s === nu ? 'nu' : pad.includes(s) ? 'op' : kan.includes(s) ? 'kan' : ''} ${s.endsWith('00') ? 'doel' : ''}" role="button" tabindex="0" data-x="${s}" aria-label="${stofZeg(s)}${s === nu ? ' (hier ben je)' : ''}" transform="translate(${x},${y})"><rect class="kader" x="-38" y="-22" width="76" height="44" rx="4"/><path class="muur" d="M0 -22V22"/>${[0, 1].map(i => +s[i + 1] ? [[-10, 15], [0, 12], [10, 15]].map(([p, q]) => `<circle class="stof" cx="${(i ? 19 : -19) + p}" cy="${q}" r="2.6"/>`).join('') : '').join('')}<rect class="zuiger" x="${s[0] === 'A' ? -29 : 9}" y="-13" width="20" height="13" rx="4"/></g>`).join('')}</svg>`;
}
function stofDemo(root) {
  const el = add(root, `<section class="vak spel">${spelkop('Klik je door de state space')}<div data-g></div><ul class="sleutel" style="margin:0"><li><i class="nu"></i>hier ben je</li><li><i class="wacht"></i>daar kan je naartoe</li><li><i class="doel"></i>doel: alles proper</li></ul><div class="bericht" role="status"></div>${spelvoet()}</section>`);
  const START = 'A11', BEST = ['A11', 'A01', 'B01', 'B00']; let pad = [START];
  const doe = (a, b) => stofActies(a).find(x => x[1] === b)?.[0];
  const teken = (t, soort = '') => {
    const nu = pad.at(-1), klaar = nu.endsWith('00'), n = pad.length - 1;
    $('[data-g]', el).innerHTML = stofSvg(pad);
    $('[data-terug]', el).disabled = $('[data-opnieuw]', el).disabled = !n; $('[data-los]', el).disabled = klaar && n === 3; losKnop(el);
    meld(el, klaar ? 'goed' : soort, klaar ? `Alles is proper. ${n === 3 ? 'Dit is een optimal solution.' : 'Dit is een oplossing, maar het kan met kost 3.'}` : t || `${stofZeg(nu)}.`, n ? pad.slice(1).map((s, i) => doe(pad[i], s)).join(' → ') : 'Klik op een blauwe toestand.', `kost ${n}`);
  };
  opKnoop($('[data-g]', el), s => {
    const nu = pad.at(-1); if (nu.endsWith('00') || s === nu) return;
    if (!doe(nu, s)) return teken('Daar geraak je niet met één actie.', 'laat');
    pad.push(s); teken();
  });
  $('.spelvoet', el).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.hasAttribute('data-terug')) pad.pop(); else pad = b.hasAttribute('data-opnieuw') ? [START] : [...BEST]; teken(); });
  teken();
}

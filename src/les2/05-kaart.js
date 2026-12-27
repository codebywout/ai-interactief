/* Les 2 · De wegenkaart van Roemenië uit het boek, met eigen plaatsing. Elke stad heeft als sleutel haar eerste letter. */
const STAD = { A: 'Arad', B: 'Boekarest', C: 'Craiova', D: 'Drobeta', E: 'Eforie', F: 'Fagaras', G: 'Giurgiu', H: 'Hirsova', I: 'Iasi', L: 'Lugoj', M: 'Mehadia', N: 'Neamt', O: 'Oradea', P: 'Pitesti', R: 'Rimnicu Vilcea', S: 'Sibiu', T: 'Timisoara', U: 'Urziceni', V: 'Vaslui', Z: 'Zerind' };
const ROEMENIE = {
  punten: { O: [120, 30], Z: [84, 88], A: [50, 150], T: [56, 262], L: [150, 306], M: [156, 362], D: [150, 418], S: [218, 190], F: [350, 200], R: [254, 254], C: [282, 430], P: [382, 318], B: [500, 366], G: [462, 434], U: [586, 336], H: [690, 336], E: [728, 410], V: [662, 224], I: [612, 140], N: [516, 100] },
  randen: ['OZ71', 'ZA75', 'OS151', 'AS140', 'AT118', 'TL111', 'LM70', 'MD75', 'DC120', 'SF99', 'SR80', 'RP97', 'RC146', 'CP138', 'PB101', 'FB211', 'BG90', 'BU85', 'UH98', 'HE86', 'UV142', 'VI92', 'IN87'],
};
/* Plaats van de naam bij elke stad, zodat hij geen weg of afstand bedekt: [dx, dy, uitlijning] */
const L = [-14, 0, 'end'], R = [14, 0, 'start'], ONDER = [0, 23, 'middle'], BOVEN = [0, -21, 'middle'];
ROEMENIE.naam = { O: L, Z: L, A: L, T: L, L: R, M: R, D: L, S: [6, -20, 'start'], F: BOVEN, R: L, C: ONDER, P: [2, -20, 'start'], B: [4, 23, 'start'], G: ONDER, U: ONDER, H: BOVEN, E: ONDER, V: R, I: R, N: BOVEN };
/* Het stukje Sibiu – Boekarest */
const SIBIU = { punten: { S: [60, 50], F: [230, 60], R: [110, 140], P: [250, 210], B: [400, 262] }, randen: ['SF99', 'SR80', 'RP97', 'PB101', 'FB211'], naam: { S: L, F: BOVEN, R: L, P: [-4, 23, 'end'], B: ONDER } };
/* punt(x) geeft een klasse, pad wordt dik getekend, bij(x) geeft een getal achter de naam, klik maakt steden aanklikbaar */
function kaartSvg(g, { punt = () => '', pad = '', bij = () => '', klik } = {}) {
  const P = g.punten, b = Math.max(...Object.values(P).map(p => p[0])) + 56, h = Math.max(...Object.values(P).map(p => p[1])) + 40, x0 = -46, dik = opPad(pad);
  const l = randen(g).map(([x, y, c]) => `<line class="rand ${dik(x + y)}" x1="${P[x][0]}" y1="${P[x][1]}" x2="${P[y][0]}" y2="${P[y][1]}"/><text class="gewicht" x="${(P[x][0] + P[y][0]) / 2}" y="${(P[x][1] + P[y][1]) / 2}">${c}</text>`).join('');
  const k = Object.keys(P).map(x => `<g class="punt stad ${punt(x)}${klik ? ' klik' : ''}" ${klik ? `role="button" tabindex="0" data-x="${x}" aria-label="${STAD[x]}"` : ''} transform="translate(${P[x]})"><circle class="raak" r="24"/><circle r="9"/><text class="stadnaam" x="${g.naam[x][0]}" y="${g.naam[x][1]}" style="text-anchor:${g.naam[x][2]}">${STAD[x]}${bij(x) !== '' ? ` <tspan>${bij(x)}</tspan>` : ''}</text></g>`).join('');
  return `<div class="schuif"><svg class="beeld gewogen wegen" style="max-width:${(b - x0) * 1.15}px;min-width:${Math.round((b - x0) * .74)}px" viewBox="${x0} 0 ${b - x0} ${h}" role="${klik ? 'group' : 'img'}" aria-label="Wegenkaart met afstanden in kilometer">${l}${k}</svg></div>`;
}
const groep = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');
const som = (b, d) => Array.from({ length: d + 1 }, (_, i) => b ** i).reduce((x, y) => x + y);
/* Grote getallen leesbaar: 12 345 of 1,2 · 10¹³ */
const groot = v => { if (v < 1e7) return groep(Math.round(v)); const e = Math.floor(Math.log10(v)), m = v / 10 ** e; return `${m < 1.05 ? '' : `${komma(m, 1)} · `}10<sup>${e}</sup>`; };

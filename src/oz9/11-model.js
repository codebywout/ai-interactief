/* Opgave 1 · Model-based leren */
(() => {
  const D = [['A', 'R', 'B', 1], ['A', 'R', 'G', 0], ['A', 'R', 'B', 1], ['A', 'R', 'B', 0], ['A', 'L', 'G', 2], ['A', 'L', 'G', 2], ['B', 'L', 'G', 4], ['B', 'L', 'G', 2]];
  const K = [['A', 'R', 'B'], ['A', 'R', 'G'], ['A', 'L', 'G'], ['B', 'L', 'G']];
  const schat = ([s, a, t]) => { const p = D.filter(d => d[0] === s && d[1] === a), q = p.filter(d => d[2] === t), r = q.map(d => d[3]); return { p, q, T: q.length / p.length, r, R: r.reduce((x, y) => x + y, 0) / r.length }; };
  function schatten(root) {
    vak(root, 'Opgave', '<p>Een agent kent zijn omgeving niet: hij weet niet waar acties hem brengen, en ook niet wat ze opleveren. Hij heeft wel 8 stappen opgeschreven. Er zijn twee toestanden, A en B, een eindtoestand G, en twee acties, links (L) en rechts (R).</p><p><b>T(s, a, s′)</b> is de kans om van s met actie a in s′ te komen. <b>R(s, a, s′)</b> is de gemiddelde beloning daarbij.</p>');
    const tab = k => tabel(['Toestand', 'Actie', 'Volgende', 'Beloning'], D.map(d => { const a = k && d[0] === k[0] && d[1] === k[1], b = a && d[2] === k[2]; return d.map(x => [x, b ? 'ok' : a ? 'nu' : k ? 'dof' : '']); }), { cls: 'smal' });
    const uit = n => tabel(['', 'T', 'R'], K.slice(0, n).map(k => { const s = schat(k); return [`(${k.join(', ')})`, `<b>${alsBreuk(s.T)}</b>`, `<b>${alsBreuk(s.R)}</b>`]; }), { cls: 'smal', rij: i => i === n - 1 ? 'hier' : '' });
    return stapblad(root, [{ t: 'Schatten is hier gewoon tellen. Dit zijn de 8 stappen.', fig: tab() }, ...K.map((k, i) => { const s = schat(k); return { t: `<b>(${k.join(', ')})</b><br>In ${k[0]} is ${s.p.length} keer ${k[1]} gekozen (gekleurd). ${s.q.length} keer kwam de agent in ${k[2]} (groen): <b>T = ${s.q.length}/${s.p.length}</b>.<br>${s.r.length === 1 ? 'De beloning was' : 'De beloningen waren'} ${lijst(s.r)}: <b>R = ${alsBreuk(s.R)}</b>.`, fig: tab(k), rest: uit(i + 1) }; }),
      { t: '<b>Wat weet je niet?</b> In B is nooit R gekozen, dus daar weet je niets over. Uitkomsten die nooit voorkwamen, zoals (A, L, B), krijgen T = 0. Hun beloning blijft onbekend.', soort: 'goed', fig: tab(), rest: uit(4) }], { min: 130 });
  }
  function oplossen(root) {
    const k = vak(root, 'Los het geleerde model op', '<p>Doe alsof de schattingen kloppen. In B is enkel L mogelijk. De waarde van een actie is de verwachte beloning plus γ maal de waarde van waar je uitkomt. G is 0 waard.</p>'), z = add(root, '<div class="twee"><section class="vak"></section><section class="vak"></section></div>');
    const toon = ({ g }) => {
      const r = 3 / 4 * (2 / 3 + g * 3), b = Math.abs(r - 2) < .02 ? 0 : r > 2 ? 1 : -1;
      z.children[0].innerHTML = `<h2>Waarden</h2><p class="som">U(B) = Q(B, L) = 1·(3 + ${komma(g)}·0) = <b>3</b></p><p class="som">Q(A, L) = 1·(2 + ${komma(g)}·0) = <b>2</b></p><p class="som">Q(A, R) = 3/4·(2/3 + ${komma(g)}·3) + 1/4·0 = <b>${komma(r)}</b></p>`;
      z.children[1].innerHTML = `<h2>Beste actie in A: ${b ? (b > 0 ? 'R' : 'L') : 'allebei even goed'}</h2>${kansbalken([['L', 2 / 3, '2', b < 0 ? 'goed' : 'dof'], ['R', r / 3, komma(r), b > 0 ? 'goed' : 'dof']])}<p style="margin-top:12px">${b < 0 ? 'L geeft meteen 2. Via B krijg je meer, maar later, en dat telt hier te weinig.' : b > 0 ? 'De omweg via B loont, want latere beloningen tellen genoeg mee.' : 'Rond γ = 2/3 kantelt de keuze.'}</p>`;
    };
    const r = regelaars(k, [['g', 'γ (verdiscontering)', 0, 1, .01, .5]], toon); toon(r.v);
    add(k, '<div class="rij" style="margin-top:10px"><button type="button" data-g=".5">γ = 0,5</button><button type="button" data-g="1">γ = 1</button></div>').addEventListener('click', e => { const g = e.target.closest('[data-g]')?.dataset.g; if (g) r.zet({ g: +g }); });
    vragen(root, 'Vertrouw je dit beleid?', [['Hoe betrouwbaar zijn de schattingen?', 'Niet erg. Elke schatting steunt op twee tot vier stappen.'], ['Wat ontbreekt er?', 'R in B is nooit geprobeerd. Misschien is die beter dan L.'], ['Wat moet de agent dus doen?', 'Blijven <b>verkennen</b>, bijvoorbeeld R proberen in B, voor hij zich vastlegt. Zie <a href="#oz9-verkennen">opgave 5</a>.']]);
  }
  registerOpgave({ id: 'oz9-model', zitting: 9, nr: '1', titel: 'Model-based leren', tabs: [{ id: 'schatten', titel: '1. Schatten', bouw: schatten }, { id: 'oplossen', titel: '2–3. Oplossen', bouw: oplossen }] });
})();

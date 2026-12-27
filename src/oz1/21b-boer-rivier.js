/* De rivier: tekening van één toestand, met een animatie voor een overtocht. */
const NAAM = { Fa: 'boer', Fo: 'vos', Go: 'gans', Gr: 'graan' };
/* figuren: oorsprong onderaan in het midden, ongeveer 60 hoog */
const FIGUUR = {
  Fa: '<path d="M-9 0v-20H9V0H2v-12h-4V0z" fill="#2b4a78"/><path d="M-11-18v-14q0-6 6-6H5q6 0 6 6v14z" fill="#c4473a"/><path d="M-6-38v20H6v-20H3v8h-6v-8z" fill="#2b4a78"/><circle cy="-46" r="8.500" fill="#f0c39b"/><ellipse cy="-51" rx="16" ry="3.500" fill="#e0b04a"/><path d="M-8-52q1-9 8-9t8 9z" fill="#e0b04a"/><circle cx="-3" cy="-46" r="1.200" fill="#333"/><circle cx="3" cy="-46" r="1.200" fill="#333"/>',
  Fo: '<path d="M8-4q18 0 14-24-10 4-12 14z" fill="#e0752d"/><path d="M22-28q2 6 0 11-4-3-5-7z" fill="#fff"/><path d="M-11 0q-3-26 11-26T11 0z" fill="#e0752d"/><path d="M-5 0q-1-17 5-17T5 0z" fill="#fff"/><path d="M-15-47l3-11 8 7h8l8-7 3 11q0 9-15 20-15-11-15-20z" fill="#e0752d"/><path d="M-15-45q7 1 10 8l5 10q-15-9-15-18zM15-45q-7 1-10 8L0-27q15-9 15-18z" fill="#fff"/><circle cx="-6" cy="-43" r="1.600" fill="#333"/><circle cx="6" cy="-43" r="1.600" fill="#333"/><circle cy="-28.500" r="2.300" fill="#333"/>',
  Go: '<path d="M-3-9V0h-5M5-9V0H0" fill="none" stroke="#e8892b" stroke-width="2.500"/><path d="M-10-20q-3-14-1-26" fill="none" stroke="#aab2ba" stroke-width="10" stroke-linecap="round"/><path d="M-15-19Q-14-6 2-6q16 0 21-19-10 5-18 1-16-6-20 5z" fill="#fff" stroke="#aab2ba" stroke-width="1.500"/><path d="M-10-20q-3-14-1-26" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><circle cx="-11" cy="-49" r="6.500" fill="#fff" stroke="#aab2ba" stroke-width="1.500"/><path d="M-16-52l-10 4 10 3z" fill="#e8892b"/><circle cx="-13" cy="-51" r="1.300" fill="#333"/><path d="M0-16q8 4 15-3" fill="none" stroke="#aab2ba" stroke-width="1.500"/>',
  Gr: '<path d="M-9-39q-14 15-9 33 1 6 7 6h22q6 0 7-6 5-18-9-33z" fill="#cfa468"/><path d="M-10-49q10 5 20 0l-2 10H-8z" fill="#cfa468"/><path d="M-9-39H9" stroke="#8d6632" stroke-width="3" stroke-linecap="round"/><g fill="#f7dc7b"><ellipse cy="-28" rx="2.500" ry="4.500"/><ellipse cx="-5" cy="-21" rx="2.300" ry="4.500" transform="rotate(-35 -5 -21)"/><ellipse cx="5" cy="-21" rx="2.300" ry="4.500" transform="rotate(35 5 -21)"/><ellipse cx="-5" cy="-13" rx="2.300" ry="4.500" transform="rotate(-35 -5 -13)"/><ellipse cx="5" cy="-13" rx="2.300" ry="4.500" transform="rotate(35 5 -13)"/></g><path d="M0-24V-4" stroke="#f7dc7b" stroke-width="1.500"/>',
};
const OEVER = 150, DEK = 172;
/* smal: kortere oevers, zodat de figuren groot genoeg zijn om op te klikken */
const BREED = { W: 760, s: 1, plek: { Fo: [42, 602], Go: [98, 660], Gr: [152, 714], Fa: [204, 552] }, steiger: [236, 412] };
const SMAL = { W: 600, s: .83, plek: { Fo: [28, 474], Go: [76, 522], Gr: [122, 570], Fa: [166, 428] }, steiger: [194, 294] };

/* Geeft { svg, zet(links), vaar(van, naar, klaar), stop } */
function rivier(root, klikbaar) {
  const { W, s, plek: PLEK, steiger: STEIGER } = klikbaar ? SMAL : BREED;
  const svg = add(root, `<svg class="rivier" viewBox="0 0 ${W} 206" role="${klikbaar ? 'group' : 'img'}">
    <rect width="${W}" height="206" fill="var(--lucht)"/>
    <rect y="172" width="${W}" height="34" fill="var(--water)"/><path d="M230 187q14-6 28 0t28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0" fill="none" stroke="var(--water-d)" stroke-width="2.500"/>
    ${[0, 1].map(k => `<g transform="translate(${k * W}) scale(${k ? -s : s} 1)"><path d="M0 150h226q6 0 5 6l-7 50H0z" fill="var(--aarde)"/><path d="M0 146h228q6 2 3 11-8 4-14 0t-14 0-14 0-14 0-14 0-14 0-14 0-14 0-14 0-14 0-14 0-14 0-14 0-14 0-14 0-21 0z" fill="var(--gras)"/></g>`).join('')}
    ${WIE.map(w => `<g class="schuift" data-w="${w}"${klikbaar ? ' role="button" tabindex="0"' : ''}>${klikbaar ? '<rect class="veld" x="-23" y="-66" width="46" height="68" rx="5"/>' : ''}<g>${FIGUUR[w]}</g><text class="naam" y="24">${w}</text></g>`).join('')}
    <g class="schuift" data-boot><path d="M0 0h112q-6 24-22 24H22Q6 24 0 0z" fill="#7b5233"/><path d="M0 0h112l-2 6H2z" fill="#9a6b45"/></g></svg>`);
  const el = Object.fromEntries(WIE.map(w => [w, $(`[data-w=${w}]`, svg)])), boot = $('[data-boot]', svg);
  const plaats = (e, x, y) => { e.style.transform = `translate(${x}px,${y}px)`; };
  let timers = [];
  const stop = () => { timers.forEach(clearTimeout); timers = []; svg.classList.remove('vaart'); };
  const zet = links => {
    stop();
    WIE.forEach(w => { plaats(el[w], PLEK[w][links.includes(w) ? 0 : 1], OEVER); $('.naam', el[w]).style.opacity = 1; });
    plaats(boot, STEIGER[links.includes('Fa') ? 0 : 1], DEK);
    svg.setAttribute('aria-label', `Toestand ${notatie(links)}`);
  };
  const inBoot = (mee, kant) => { plaats(boot, STEIGER[kant], DEK); mee.forEach((w, i) => plaats(el[w], STEIGER[kant] + (mee.length === 1 ? 56 : i ? 82 : 32), DEK + 6)); };
  const vaarOver = (van, naar, klaar) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { zet(naar); return klaar(); }
    stop();
    const mee = WIE.filter(w => van.includes(w) !== naar.includes(w)), kant = van.includes('Fa') ? 0 : 1;
    mee.forEach(w => { $('.naam', el[w]).style.opacity = 0; });
    inBoot(mee, kant);
    timers = [
      setTimeout(() => { svg.classList.add('vaart'); inBoot(mee, 1 - kant); }, 370),
      setTimeout(() => { zet(naar); klaar(); }, 1200),
    ];
  };
  return { svg, zet, vaar: vaarOver, stop };
}

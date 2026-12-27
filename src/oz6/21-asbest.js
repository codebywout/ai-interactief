/* Opgave 2 · Onafhankelijkheid: asbest, roken en kanker */
(() => {
  const N1 = { punten: { A: [70, 40], S: [270, 40], C: [170, 130] }, namen: { A: 'Asbest', S: 'Roken', C: 'Kanker' }, pijlen: ['A>C', 'S>C'] };
  const N2 = { punten: { B: [170, 30], A: [70, 110], S: [270, 110], C: [170, 190] }, namen: { ...N1.namen, B: 'Bouwsector' }, pijlen: ['B>A', 'B>S', 'A>C', 'S>C'] };
  const V = {
    a: [N1, [], 'goed', '<b>Ja, A ⊥ S.</b> Weet je niets over kanker, dan vertelt asbest niets over roken. De pijlen botsen in C, en een botsing houdt het pad dicht. Een andere uitleg: S is geen afstammeling van A, en A heeft geen ouders.'],
    b: [N1, ['C'], 'laat', '<b>Nee.</b> Weet je dat iemand kanker heeft, dan gaat het pad open. Hoor je dan dat die persoon nooit rookte, dan wordt asbest een waarschijnlijkere oorzaak. De ene oorzaak vertelt nu iets over de andere.'],
    c: [N2, [], 'laat', 'Voeg een knoop <b>B</b> toe: werkt in de bouw. Die maakt zowel asbest als roken waarschijnlijker. Nu zijn A en S <b>niet meer onafhankelijk</b>: het pad via B is open.<br><code>P(A,S,C,B) = P(C|A,S) P(A|B) P(S|B) P(B)</code>'],
    d: [N2, ['B'], 'goed', '<b>Extra:</b> weet je of iemand in de bouw werkt, dan is het pad via B dicht en is C nog altijd een botsing. Dan zijn A en S weer onafhankelijk.'] };
  function bouw(root) {
    vak(root, 'Opgave', '<p>Asbest (A) en roken (S) geven allebei een hogere kans op kanker (C). Het model is <code>P(a,s,c) = P(c|a,s) P(a) P(s)</code>. We schrijven <b>A ⊥ S</b> voor “A en S zijn onafhankelijk”, en <b>A ⊥ S | C</b> voor “onafhankelijk als je C kent”.</p>');
    const k = add(root, '<section class="vak"></section>'), z = add(root, '<div class="zoek"><section class="vak"><ul class="sleutel"><li><i class="weet"></i>gekend</li></ul><div data-g></div></section><section class="vak stapkaart"><div class="bericht" style="min-height:140px" aria-live="polite"></div></section></div>');
    keuze(k, 'Vraag', [['a', 'a) A ⊥ S ?'], ['b', 'b) A ⊥ S | C ?'], ['c', 'c en d) Met bouwsector'], ['d', 'Extra: B gekend']], 'a', q => { const [n, w, s, t] = V[q]; $('.bericht', z).className = `bericht ${s}`; $('.bericht', z).innerHTML = `<div>${t}</div>`; const open = paden(n, 'A', 'S').filter(p => !blokkade(n, p, w)); $('[data-g]', z).innerHTML = netSvg(n, { schaal: 1.4, punt: x => w.includes(x) ? 'weet' : 'AS'.includes(x) ? 'op' : '', pijl: p => open.some(q2 => q2.some((x, i) => i && (`${q2[i - 1]}>${x}` === p || `${x}>${q2[i - 1]}` === p))) ? 'mis' : '' }) + `<p class="zacht" style="margin-top:8px">${open.length ? 'Rood is het open pad tussen A en S.' : 'Er is geen open pad tussen A en S.'}</p>`; });
  }
  registerOpgave({ id: 'oz6-asbest', zitting: 6, nr: '2', titel: 'Asbest en roken', tabs: [{ id: 'vragen', titel: 'Onafhankelijkheid', bouw }] });
})();

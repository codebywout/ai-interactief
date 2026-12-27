/* Opgave 5 · Prompttechnieken */
(() => {
  const B = [[3, 12, 8], [2, 4, 6], [14, 5, 2]], T = ['Wees expliciet', 'Geef context en motivatie', 'Gebruik een voorbeeld', 'Laat het model onduidelijkheid vinden'];
  const boom = max => { const f = max ? Math.min : Math.max, g = max ? Math.max : Math.min, m = B.map(b => f(...b)), w = g(...m), i = m.indexOf(w); return { w, i, svg: `<svg class="beeld mm" style="max-width:520px" viewBox="0 0 460 200" role="img" aria-label="Spelboom">${B.map((b, j) => `<path class="${j === i ? 'dik' : ''}" d="M230 44L${80 + j * 150} 98"/>${b.map((v, n) => `<path class="${j === i && v === w ? 'dik' : ''}" d="M${80 + j * 150} 122L${38 + j * 150 + n * 42} 158"/><text x="${38 + j * 150 + n * 42}" y="172">${v}</text>`).join('')}<rect class="${j === i ? 'nu' : ''}" x="${46 + j * 150}" y="98" width="68" height="26" rx="4"/><text class="${j === i ? 'wit' : ''}" x="${80 + j * 150}" y="111">${max ? 'MIN' : 'MAX'} ${m[j]}</text>`).join('')}<rect class="nu" x="190" y="18" width="80" height="28" rx="4"/><text class="wit" x="230" y="32">${max ? 'MAX' : 'MIN'} ${w}</text></svg>` }; };
  function bouw(root) {
    vak(root, 'Opgave', `${ZELF}<p>De basisprompt is: <code style="white-space:normal">Write minimax in C for this tree: [[3,12,8],[2,4,6],[14,5,2]].</code> Welke techniek gebruikt elke variant?</p>`);
    const opt = (j, u) => T.map((t, i) => [t, i === j ? u : 'Kijk wat deze prompt toevoegt aan de basisprompt.']);
    quiz(root, 'Koppel elke prompt aan een techniek', [
      { v: '1. “… Match this output format: MIN node 0: min(1, 9) = 1 …”', juist: 2, opties: opt(2, 'Je toont hoe de uitvoer eruit moet zien. Het voorbeeld verraadt ook dat de wortel MAX is.') },
      { v: '2. “Write a C function … The root is MIN. Print the root’s value and best move.”', juist: 0, opties: opt(0, 'Je zegt precies wat je wilt: een functie, welke speler begint en wat er geprint wordt.') },
      { v: '3. “… State any assumptions first, and say if you’re unsure of the result.”', juist: 3, opties: opt(3, 'Het model moet zelf zeggen wat onduidelijk is. Hier is dat bijvoorbeeld wie er begint.') },
      { v: '4. “I’m a TA teaching minimax to students who know C. … that I can walk through in class.”', juist: 1, opties: opt(1, 'Je zegt voor wie het is en waarom. Dan krijg je eerder korte, leesbare code.') }]);
    const k = vak(root, 'Waarom doet dat ertoe?', '<p>De basisprompt zegt niet wie er aan zet is in de wortel. Dat verandert het antwoord.</p>'), z = add(root, '<section class="vak"></section>');
    keuze(k, 'Wie begint?', [['1', 'Wortel is MAX'], ['0', 'Wortel is MIN (prompt 2)']], '1', v => { const b = boom(v === '1'); z.innerHTML = `<h2>Waarde ${b.w}, beste zet: tak ${b.i}</h2>${b.svg}<p style="margin-top:8px">De takken zijn genummerd vanaf 0, zoals in prompt 1. Gebruik dit om na te kijken wat een taalmodel antwoordt.</p>`; });
  }
  registerOpgave({ id: 'oz11-prompts', zitting: 11, nr: '5', titel: 'Prompts', tabs: [{ id: 'technieken', titel: 'Technieken', bouw }] });
})();

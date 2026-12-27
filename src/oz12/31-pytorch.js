/* Opgave 3 · Neuraal netwerk in PyTorch */
(() => {
  const L = [['Invoer', 'een cijfer van 28 op 28 pixels', '1 × 28 × 28', 28, 1], ['Conv2d(1, 6, 5)', '6 filters van 5 op 5. De rand valt weg: 28 − 4 = 24.', '6 × 24 × 24', 24, 6], ['MaxPool2d(2, 2)', 'hou van elk blokje van 2 op 2 het grootste', '6 × 12 × 12', 12, 6], ['Conv2d(6, 16, 5)', '16 filters van 5 op 5: 12 − 4 = 8', '16 × 8 × 8', 8, 16], ['MaxPool2d(2, 2)', 'weer halveren', '16 × 4 × 4', 4, 16], ['view', 'leg alles op één rij: 16 · 4 · 4 = 256', '256', 0, 256], ['Linear(256, 120) + ReLU', 'eerste verborgen laag van de classifier', '120', 0, 120], ['Linear(120, 84) + ReLU', 'tweede verborgen laag', '84', 0, 84], ['Linear(84, 10)', 'één score per cijfer, 0 tot 9', '10', 0, 10]];
  const tek = i => { const [, , , s, n] = L[i]; if (!s) return `<svg class="beeld lagen" style="max-width:320px" viewBox="0 0 320 210" role="img" aria-label="${n} getallen op een rij"><rect class="vlak1" x="150" y="${100 - Math.max(10, n / 256 * 90)}" width="22" height="${2 * Math.max(10, n / 256 * 90)}"/><text x="190" y="100" style="text-anchor:start">${n} getallen</text></svg>`; const z = s * 4.4, d = Math.min(6, 60 / n); return `<svg class="beeld lagen" style="max-width:320px" viewBox="0 0 320 210" role="img" aria-label="${n} vlakken van ${s} op ${s}">${[...Array(n)].map((_, j) => `<rect class="vlak1" x="${60 + j * d}" y="${50 - j * d / 2 + (124 - z) / 2}" width="${z}" height="${z}"/>`).join('')}<text x="160" y="198">${n} ${n > 1 ? 'vlakken' : 'vlak'} van ${s} × ${s}</text></svg>`; };
  function gaten(root) {
    vak(root, 'Opgave', '<p>Dit <a href="https://colab.research.google.com/drive/1p_b5zuo7XwT5xFkIaeiwa0QWSKxBCsuf" target="_blank" rel="noopener">notebook</a> leert handgeschreven cijfers herkennen (MNIST). Er ontbreken drie stukjes code. Kies telkens wat erin past.</p>');
    quiz(root, 'De drie gaten', [
      { v: '1. De classifier. Hij krijgt 16 · 4 · 4 getallen en moet uit 10 cijfers kiezen.', juist: 1, opties: [['Linear(256, 10), ReLU', 'De maten kloppen. Maar een ReLU op het einde maakt alle negatieve scores 0, en er zijn geen verborgen lagen met ReLU ertussen.'], ['Linear(256, 120), ReLU, Linear(120, 84), ReLU, Linear(84, 10)', 'Lineaire lagen met ReLU ertussen. De eerste begint bij 256, de laatste eindigt op 10. De maten 120 en 84 mag je zelf kiezen.'], ['Linear(256, 120), Linear(120, 10)', 'Zonder ReLU ertussen zijn twee lineaire lagen samen gewoon één lineaire laag.'], ['Linear(256, 120), ReLU, Linear(84, 10)', 'De maten sluiten niet aan: 120 getallen eruit, maar 84 verwacht.']] },
      { v: '2. Het verlies in train().', juist: 0, opties: [['F.nll_loss(output, target)', 'De uitvoer bevat log-kansen (LogSoftmax). Dit neemt min de log-kans van het juiste cijfer, gemiddeld over de groep.'], ['F.nll_loss(target, output)', 'De volgorde is omgekeerd: eerst de voorspelling, dan het juiste antwoord.'], ['(output == target).sum()', 'Dat telt gelijke waarden. Daar bestaat geen bruikbare afgeleide van, dus je kunt er niet mee leren.']] },
      { v: '3. De voorspelling in test().', juist: 2, opties: [['output.max()', 'Dat geeft de hoogste waarde van de hele groep, niet welk cijfer erbij hoort.'], ['output.argmax(dim=0)', 'Dimensie 0 zijn de beelden. Je wilt per beeld het beste cijfer.'], ['output.argmax(dim=1, keepdim=True)', 'Per beeld (rij) de plaats van de hoogste log-kans. Die plaats is het cijfer.']] }]);
    const c = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    vak(root, '', `<details><summary>De volledige code voor de drie gaten</summary><pre class="codeblok">${c(`self.classifier = nn.Sequential(
    nn.Linear(16 * 4 * 4, 120),
    nn.ReLU(),
    nn.Linear(120, 84),
    nn.ReLU(),
    nn.Linear(84, 10),
)

loss = F.nll_loss(output, target)

pred = output.argmax(dim=1, keepdim=True)`)}</pre></details>`);
  }
  const vormen = root => { vak(root, 'Waar komt 16 · 4 · 4 vandaan?', '<p>Volg één beeld door het netwerk. De eerste lagen maken het kleiner en halen er vormen uit. De classifier beslist daarna.</p>'); return stapblad(root, L.map((l, i) => ({ t: `<b>${l[0]}</b><br>${l[1]}<br>Resultaat: <b>${l[2]}</b>`, soort: i === 8 ? 'goed' : '', fig: tek(i), rest: tabel(['Laag', 'Vorm'], L.slice(0, i + 1).map(x => [x[0], x[2]]), { cls: 'smal', rij: j => j === i ? 'hier' : '' }) })), { min: 100 }); };
  function verder(root) {
    vragen(root, 'De vragen in het notebook', [
      ['1. Wat doet een grotere batch size?', 'Eén epoch duurt korter, want er gebeurt meer tegelijk. Een GPU wint daar meer bij dan een CPU. Boven een bepaalde grootte is de machine vol en win je niets meer.<br>Je doet dan wel <b>minder updates</b> per epoch. Te groot leert dus traag, en te klein geeft wilde stappen. Zoek iets ertussen.'],
      ['2. Wat doet de learning rate?', 'Ze bepaalt de grootte van elke stap. Te klein leert traag. Te groot wordt onstabiel, en het verlies kan zelfs stijgen. Vaak begint men groot en verkleint men ze tijdens het trainen.'],
      ['3. Wat doen grotere verborgen lagen?', 'Er is meer rekenwerk, maar je merkt er weinig van omdat het tegelijk kan. Op de <b>trainingsdata</b> wordt het netwerk beter. Op de testdata niet altijd: met te veel capaciteit leert het de voorbeelden uit het hoofd (overfitting).'],
      ['4. Hoe krijg je de hoogste testscore?', 'Train langer dan 3 epochs, probeer andere maten en leersnelheden, en verander telkens één ding. Stop als het testverlies weer stijgt.']]);
    const k = vak(root, 'Reken na', '<p>MNIST heeft 60 000 trainingsbeelden. Een laag Linear(a, b) heeft a · b gewichten en b extra constanten.</p>'), z = add(k, '<div style="margin-top:12px"></div>'), n = v => Math.round(v).toString().replace(/\B(?=(\d{3})+$)/g, ' ');
    const toon = v => { z.innerHTML = tabel(null, [['Updates per epoch', `<b>${n(Math.ceil(60000 / 2 ** v.b))}</b>`, `<code>60 000 / ${2 ** v.b}</code>`], ['Parameters in de classifier', `<b style="white-space:nowrap">${n(257 * v.h + (v.h + 1) * 84 + 850)}</b>`, `<code>257·${v.h} + ${v.h + 1}·84 + 85·10</code>`]], { cls: 'smal' }); $$out(k, v); };
    const $$out = (el, v) => { const o = el.querySelectorAll('output')[0]; if (o) o.textContent = 2 ** v.b; };
    toon(regelaars(k, [['b', 'batch size', 3, 12, 1, 6], ['h', 'eerste verborgen laag', 20, 1000, 20, 120]], toon, 0).v); k.append(z);
  }
  registerOpgave({ id: 'oz12-pytorch', zitting: 12, nr: '3', titel: 'PyTorch', tabs: [{ id: 'gaten', titel: 'Code aanvullen', bouw: gaten }, { id: 'vormen', titel: 'Door de lagen', bouw: vormen }, { id: 'vragen', titel: 'Vragen', bouw: verder }] });
})();

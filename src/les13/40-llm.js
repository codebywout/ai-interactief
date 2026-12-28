/* Les 13 · deel 11 tot 13: trainen, vergelijken en prompten */
deel(13, 11, 'trainen', 'Van tekstvoorspeller naar assistent', {
  lead: 'Een LLM dat enkel het internet nabootst, is nog geen behulpzame assistent. Daar zijn <b>extra trainingsfasen</b> voor nodig.',
  bron: 'Russell &amp; Norvig §24.5 · Slides 13',
  bouw(root) {
    tekst(root, `<h2>Een vraag is niet altijd een vraag</h2>
      <p>Na pre-training vult het model gewoon tekst aan. Geef je het “Wat is de hoofdstad van Peru?”, dan kan het vervolg een antwoord zijn, maar ook “Wat is de hoofdstad van Chili?”. Op het internet staan namelijk veel lijsten met quizvragen. Klik door de fasen. De antwoorden zijn verzonnen voorbeelden.</p>`);
    const F = [
      ['Internet nabootsen', 'Pre-training', 'Het model leert het volgende token voorspellen, op enorm veel tekst. Dit is de langste en duurste fase.', 'Wat is de hoofdstad van Chili? Wat is de hoofdstad van …'],
      ['Instructies volgen', 'Supervised fine-tuning', 'Mensen schrijven vragen met goede antwoorden. Het model traint daarop verder, en leert zo dat na een vraag een antwoord komt.', 'Lima'],
      ['Voorkeuren van mensen', 'RLHF', 'Het model geeft meerdere antwoorden en mensen rangschikken ze. Het model leert antwoorden te geven die mensen beter vinden.', 'De hoofdstad van Peru is Lima.'],
      ['Tussenstappen maken', 'Reasoning', 'Het model leert eerst een redenering uit te schrijven, en pas dan te antwoorden. Dat helpt vooral bij wiskunde, code en puzzels.', 'Even nadenken: Cusco was de hoofdstad van het Incarijk. Vandaag is het Lima.'],
      ['Acties uitvoeren', 'Agents', 'Het model leert tools te gebruiken, zoals zoeken op het web of een bestand aanpassen. Het kijkt naar het resultaat en beslist dan wat het verder doet.', '[zoekt op het web] De hoofdstad van Peru is Lima, zie bron 1.']];
    const stop = stapblad(root, F.map(([a, b, c, v], i) => ({ t: `<b>Fase ${i + 1}: ${a}</b> (${b}). ${c}`, soort: i === 4 ? 'goed' : '', fig: tabel(['Fase', 'Naam'], F.map(([p, q], j) => [[p, j === i ? 'nu' : j > i ? 'dof' : ''], [q, j === i ? 'nu' : j > i ? 'dof' : '']]), { cls: 'smal' }), rest: `<p class="antw13"><b>Wat is de hoofdstad van Peru?</b><br>${v}</p>` })), { min: 72 });
    tekst(root, `<h2>RLHF van dichterbij</h2>
      <p><b>RLHF</b> staat voor <i>reinforcement learning from human feedback</i>. Het gaat in drie stappen:</p>
      <ol><li>Het model schrijft enkele antwoorden op dezelfde vraag, en mensen rangschikken ze.</li><li>Een tweede netwerk, het <b>reward model</b>, leert die rangschikking voorspellen. Het geeft elk antwoord een score.</li><li>Het LLM traint verder met <a href="#les10-rl">reinforcement learning</a>. De score van het reward model is de reward.</li></ol>
      <p>Zo hoeven mensen niet elk antwoord zelf te beoordelen.</p>
      ${kader('Onthoud', '<p>Onder al die fasen zit nog altijd hetzelfde model, dat het volgende token voorspelt. Het kiest wat <b>waarschijnlijk</b> klinkt. Dat is niet altijd wat <b>waar</b> is.</p>', 'let')}`);
    check(root, 'Wat leert het reward model?', [['Het volgende token voorspellen', 'Dat doet het LLM zelf.'], ['Voorspellen welk antwoord mensen beter vinden', 'Die score wordt de reward voor het LLM.'], ['Fouten in de spelling verbeteren']], 1);
    return stop;
  },
});

deel(13, 12, 'vergelijken', 'Welk model is het beste?', {
  lead: 'Perplexity zegt niet hoe <b>nuttig</b> een antwoord is. Daarom vergelijkt men LLM’s ook op andere manieren.',
  bron: 'Slides 13',
  bouw(root) {
    tekst(root, `<h2>Benchmarks</h2>
      <p>Een <b>benchmark</b> is een vaste reeks opgaven waarvan je de antwoorden kent, bijvoorbeeld wiskundevragen. Je telt hoeveel er juist zijn.</p>
      <p>Het gevaar is <b>contamination</b>: de vragen staan ergens op het internet, en het model zag ze tijdens de training. Het kent dan het antwoord uit het hoofd. Dat is hetzelfde als leren en testen op dezelfde data, zie <a href="#les11-testen">les 11</a>.</p>
      <h2>Groter is beter, maar steeds trager</h2>
      <p>De <b>neural scaling laws</b> zijn een vaststelling uit experimenten: met meer gewichten, meer data en meer rekentijd daalt de loss volgens een voorspelbare kromme. Elke keer dat je tien keer meer investeert, wint je wel telkens minder.</p>
      <h2>Mensen laten kiezen</h2>
      <p>Bij een <b>arena</b> stelt iemand een vraag aan twee modellen, zonder te weten welke het zijn, en kiest het beste antwoord. Van al die duels maakt men een rangschikking met <b>Elo-scores</b>, zoals bij schaken. Wint een model met een lage score van een model met een hoge score, dan krijgt het veel punten. Wint de favoriet, dan verandert er weinig.</p>`);
    const d = demo(root, 'Extra: één duel', '<p>Na elk duel schuiven er hoogstens 32 punten op. Dat getal is een keuze.</p>'), u = add(d, '<div></div>');
    const toon = ({ ea, eb }) => { const p = 1 / (1 + 10 ** ((eb - ea) / 400)); u.innerHTML = tabel(['', 'A wint', 'B wint'], [['Verwachte kans', g13(p, 2), g13(1 - p, 2)], ['Punten voor de winnaar', `<b>+${g13(32 * (1 - p), 1)}</b>`, `<b>+${g13(32 * p, 1)}</b>`], ['Punten voor de verliezer', g13(-32 * (1 - p), 1), g13(-32 * p, 1)]], { cls: 'gelijk10' }); };
    toon(regelaars(d, [['ea', 'Score A', 1000, 1600, 50, 1500], ['eb', 'Score B', 1000, 1600, 50, 1200]], toon, 0).v);
    tekst(root, `<p>De arena meet wat mensen <b>graag lezen</b>. Een zelfzeker, mooi opgemaakt antwoord kan winnen, ook als er een fout in staat.</p>`);
    check(root, 'Een model haalt 98% op een bekende benchmark, maar 60% op nieuwe vragen van hetzelfde niveau. Wat is de waarschijnlijkste uitleg?', [['Contamination', 'De bekende vragen zaten wellicht in de trainingsdata.'], ['Een te hoge temperature', 'Dat zou beide resultaten verlagen.'], ['Smoothing']], 0);
  },
});

deel(13, 13, 'prompting', 'Prompt engineering', {
  lead: 'De tekst die je aan het model geeft, heet de <b>prompt</b>. Hoe je die opstelt, bepaalt mee hoe goed het antwoord is.',
  bron: 'Slides 13',
  bouw(root) {
    tekst(root, `<h2>Waarom werkt dat?</h2>
      <p>Het model berekent P(volgend token | alle vorige tokens). De prompt is dat deel achter de streep. Een duidelijke prompt maakt goede antwoorden waarschijnlijker.</p>
      <p>Hieronder dezelfde opgave op vier manieren. De antwoorden zijn verzonnen voorbeelden van wat een klein of ouder model zou geven. Het juiste antwoord is 14 euro: 3 · 4 + 2.</p>`);
    const vraag = 'Een ticket kost 4 euro. Per bestelling betaal je 2 euro extra. Hoeveel kosten 3 tickets samen?', P = {
      zero: [`${vraag}`, '18 euro.', false, '<b>Zero-shot:</b> je geeft enkel de opdracht, zonder voorbeelden. Het model moet het antwoord meteen raden.'],
      few: [`Vraag: Een brood kost 3 euro en een zak kost 1 euro. Hoeveel kosten 2 broden in één zak?<br>Antwoord: 7 euro.<br>Vraag: ${vraag}<br>Antwoord:`, '18 euro.', false, '<b>Few-shot:</b> je geeft enkele voorbeelden. Het model neemt de vorm van het antwoord over, maar de tussenstappen ontbreken nog.'],
      cot: [`${vraag}<br>Denk stap voor stap.`, '3 tickets kosten 3 · 4 = 12 euro. Daar komt één keer 2 euro bij. Samen is dat 14 euro.', true, '<b>Zero-shot chain-of-thought:</b> je vraagt om tussenstappen. Elke stap staat dan in de context, en helpt bij de volgende.'],
      fcot: [`Vraag: Een brood kost 3 euro en een zak kost 1 euro. Hoeveel kosten 2 broden in één zak?<br>Antwoord: 2 broden kosten 2 · 3 = 6 euro. Eén zak kost 1 euro. Samen is dat 7 euro.<br>Vraag: ${vraag}<br>Antwoord:`, '3 tickets kosten 3 · 4 = 12 euro. De bestelling kost 2 euro. Samen is dat 14 euro.', true, '<b>Few-shot chain-of-thought:</b> je voorbeelden tonen ook de redenering, en die staat vóór het antwoord.'] };
    const d = demo(root, 'Vier prompts', '<div class="keuzes11" data-k></div><div data-u></div>');
    keuze($('[data-k]', d), 'Prompt', [['zero', 'Zero-shot'], ['few', 'Few-shot'], ['cot', 'Stap voor stap'], ['fcot', 'Few-shot met uitleg']], 'zero', k => { const [p, a, ok, t] = P[k]; $('[data-u]', d).innerHTML = `<div class="prompt13"><small>Prompt</small><p>${p}</p></div><div class="prompt13 ${ok ? 'goed' : 'mis'}"><small>Antwoord (${ok ? 'juist' : 'fout'})</small><p>${a}</p></div><p>${t}</p>`; });
    tekst(root, `${kader('Chain-of-thought', '<p>Laat het model eerst de tussenstappen schrijven, en <b>daarna</b> pas het antwoord. De volgorde is belangrijk. Staat het antwoord vooraan, dan kan de uitleg erna het antwoord niet meer verbeteren.</p>')}
      <h2>Nog nodig?</h2>
      <p>De nieuwste modellen maken uit zichzelf tussenstappen. Bij zulke <b>reasoning models</b> hoef je er dus minder vaak om te vragen. Bij kleine of oudere modellen maakt de prompt nog wel een groot verschil. Een duidelijke opdracht met alle nodige informatie helpt altijd.</p>
      <p>Twee waarschuwingen:</p>
      <ul><li>De tussenstappen kunnen <b>fouten</b> bevatten, ook als ze overtuigend klinken.</li><li>De stappen tonen niet altijd hoe het model echt aan zijn antwoord kwam. Men zegt dat ze niet altijd <i>faithful</i> zijn.</li></ul>`);
    check(root, 'Je vraagt: “Geef eerst het antwoord en leg het daarna uit.” Wat verlies je?', [['Niets, de uitleg is dezelfde', 'Het antwoord ligt al vast voor de redenering begint.'], ['Het voordeel van chain-of-thought', 'Het model kan de tussenstappen niet gebruiken voor het antwoord.'], ['De voorbeelden uit de prompt']], 1);
    add(root, '<section class="vak"><h2>Oefen verder</h2><p>In <a href="#oz11-prompts">oefenzitting 11</a> verbeter je zelf prompts.</p></section>');
  },
});

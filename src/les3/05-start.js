/* Les 3 · deel 1: opfrissing van les 2 en het probleem dat deze les oplost */
/* Vast voorbeeld in deel 1 tot 4 (naar de slides): b en c liggen de verkeerde kant op, e is een val */
const DRIE = { punten: { S: [40, 60], a: [150, 60], b: [150, 170], c: [40, 170], d: [300, 60], e: [225, 170], G: [410, 60] }, bogen: { S: 'a1', a: 'b1 d3 e8', b: 'c1', c: '', d: 'G2', e: 'G4', G: '' }, h: { S: 6, a: 5, b: 6, c: 7, d: 2, e: 1, G: 0 } };
deel(3, 1, 'start', 'Waarom beter zoeken?', {
  lead: 'Uniform cost vindt altijd het goedkoopste pad, maar zoekt ook de verkeerde kant op. Eerst frissen we op hoe het werkt. Daarna zie je wat er beter kan.',
  bron: 'Russell &amp; Norvig §3.3–3.5 · Slides 03',
  bouw(root) {
    tekst(root, `<h2>Wat je nog moet weten uit les 2</h2>
      <p>Je zoekt een pad van de start <b>S</b> naar het doel <b>G</b>. Het getal bij elke pijl is de kost van die stap. Vijf woorden komen in heel deze les terug:</p>`);
    add(root, `<section class="vak">${tabel(['Woord', 'Betekenis', 'Voorbeeld in de graaf hieronder'], [
      ['<b>Pad</b>', 'Een reeks toestanden, van S tot waar je nu bent', '<code>Sad</code>: van S via a naar d'],
      ['<b>g</b>', 'Wat het pad tot nu toe gekost heeft', `<code>Sad</code> heeft g = 1 + 3 = ${kostVan(DRIE, 'Sad')}`],
      ['<b>Frontier</b>', 'De paden die nog wachten', 'In het begin enkel <code>S</code>'],
      ['<b>Uitwerken</b>', 'Een pad uit de frontier halen en met elke mogelijke stap verlengen', '<code>Sa</code> geeft <code>Sab</code>, <code>Sad</code> en <code>Sae</code>'],
      ['<b>Late stopping</b>', 'Pas stoppen als een pad naar G aan de beurt is', '<code>SadG</code> moet vooraan staan']])}</section>`);
    tekst(root, `<p>Elk algoritme doet telkens hetzelfde: neem het <b>eerste</b> pad uit de frontier en werk het uit. Het enige verschil is <b>hoe je de frontier sorteert</b>.</p>
      <h2>Uniform cost: sorteer op g</h2>
      <p>Uniform cost neemt altijd het pad dat tot nu toe het minst gekost heeft. Speel het af en let op b en c. De gekleurde knopen in de graaf staan in de frontier. Groen is net toegevoegd.</p>`);
    const stop = zoekVenster(root, DRIE, { waarde: 'g' });
    tekst(root, `<p>Het resultaat is juist: <code>SadG</code> met kost ${kostVan(DRIE, 'SadG')} is het goedkoopste pad. Maar uniform cost werkte eerst <code>Sab</code> en <code>Sabc</code> uit. Die lopen weg van G en dan dood.</p>
      <p>Hoe komt dat? Uniform cost kijkt enkel <b>achteruit</b>, naar wat je al betaald hebt. Het weet niet waar G ligt.</p>
      <h2>Wat deze les toevoegt</h2>
      <p>We geven het algoritme een schatting van hoe ver het nog is. Elk deel beantwoordt daarna één vraag:</p>`);
    add(root, `<section class="vak">${tabel(['Vraag', 'Deel'], [['Wat is zo’n schatting?', '2'], ['Hoe gebruik je ze?', '3 (greedy) en 4 (A*)'], ['Wanneer mag je ze vertrouwen, en hoe maak je er een?', '5 en 6'], ['Waarom vindt A* dan het beste pad?', '7'], ['Hoe vermijd je dubbel werk?', '8 en 9'], ['Hoeveel werk is het?', '10'], ['Wat als het geheugen vol raakt?', '11, 12 en 13'], ['Alles samen en oefenen', '14 en 15']])}</section>`);
    check(root, 'De frontier van uniform cost is [Sb: g = 2, Sd: g = 4, Se: g = 9]. Wat gebeurt er nu?', [
      ['Sb wordt uitgewerkt', 'De laagste g gaat eerst, ook als b de verkeerde kant op ligt.'], ['Sd wordt uitgewerkt', 'Sd heeft g = 4, en dat is meer dan 2.'], ['Alle drie worden uitgewerkt', 'Je werkt altijd maar één pad tegelijk uit.'],
    ], 0);
    return stop;
  },
});

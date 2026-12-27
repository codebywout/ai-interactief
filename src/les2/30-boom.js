/* Les 2 · deel 3: graaf en zoekboom */
deel(2, 3, 'zoekboom', 'Van graaf naar search tree', {
  lead: 'Een zoekalgoritme probeert paden uit. Al die paden samen vormen een boom. Die boom is iets anders dan de graaf met toestanden.',
  bron: 'Russell &amp; Norvig §3.3 · Slides 02',
  bouw(root) {
    tekst(root, `<h2>De eerste stappen</h2>
      <p>Neem de graaf hieronder. S is de start en G het doel. Vanuit S kan je naar d, e en p. Zo ontstaan drie paden: Sd, Se en Sp.</p>
      <p>Kies er één, bijvoorbeeld Sd, en ga verder: Sdb, Sdc en Sde. Zo groeit er een boom.</p>
      <p>In de <b>graaf</b> staat elke toestand één keer. In de <b>search tree</b> is elke knoop een heel <b>pad</b> vanaf S. Klik op een knoop en zie het verschil.</p>`);
    boomDemo(root);
    tekst(root, `<p>Er zijn meerdere wegen naar dezelfde toestand. Daarom staat G hier meer dan één keer in de search tree.</p>
      <h2>De woorden die je nodig hebt</h2>
      ${kader('Uitwerken (expand)', '<p>Een knoop nemen en al zijn successors maken, één per mogelijke actie.</p>')}
      ${kader('Frontier', '<p>Alle knopen die al gemaakt zijn, maar nog niet uitgewerkt. Daar kan je nog verder.</p>')}
      ${kader('Zoekstrategie', '<p>De regel die bepaalt welke knoop uit de frontier je eerst uitwerkt. <b>Enkel daarin verschillen de algoritmes van deze les.</b></p>')}
      <p>De frontier is de grens van je kennis: aan de ene kant ligt wat je al bekeken hebt, aan de andere kant wat je nog niet kent. Elk pad naar iets nieuws gaat door de frontier.</p>
      <h2>Wat onthoudt een knoop?</h2>`);
    add(root, `<section class="vak">${tabel(['Onderdeel', 'Betekenis', 'Voor het pad Sde'], [['<b>Toestand</b>', 'Waar het pad eindigt', 'e'], ['<b>Ouder</b>', 'De knoop waaruit deze gemaakt is', 'Sd'], ['<b>Actie</b>', 'Hoe je er vanuit de ouder kwam', 'van d naar e'], ['<b>Path cost</b> g', 'De kost vanaf de start', `${padKost(GRAAF, 'Sd')} + ${padKost(GRAAF, 'Sde') - padKost(GRAAF, 'Sd')} = ${padKost(GRAAF, 'Sde')}`]])}</section>`);
    tekst(root, '<p>Via de ouders kan je van het doel terug naar de start lopen. Zo vind je de oplossing.</p>');
    check(root, 'Een kaart met 20 steden heeft wegen in twee richtingen. Hoeveel knopen kan de search tree hebben?', [
      ['Hoogstens 20', 'Er zijn 20 toestanden. Knopen zijn paden, en die kunnen steden herhalen.'],
      ['Hoogstens 400', 'Ook dat is te weinig: een pad kan langer en langer worden.'],
      ['Oneindig veel', 'Je kan heen en weer blijven rijden: Arad, Sibiu, Arad, Sibiu …'],
    ], 2);
  },
});

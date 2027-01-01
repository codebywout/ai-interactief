/* Bouwt dist/index.html: één zelfstandig bestand met alle CSS en JS ingevoegd.
   Gebruik:  node build.js

   Elke les en oefenzitting is een map in src/ (bv. src/oz1/) met één bestand per opgave.
   Een oefenzitting toevoegen: maak src/ozN/ aan en zet de map in ZITTINGEN hieronder. */
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, 'src');
const ZITTINGEN = ['les1', 'les2', 'les3', 'les4', 'games', 'les5', 'les6', 'les7', 'les8', 'les9', 'les10', 'les11', 'les12', 'les13', 'les14', 'oz1', 'oz2', 'oz3', 'oz4', 'oz5', 'oz6', 'oz7', 'oz8', 'oz9', 'oz10', 'oz11', 'oz12', 'extra', 'examen'].filter(z => fs.existsSync(path.join(SRC, z)));

const read = f => fs.readFileSync(path.join(SRC, f), 'utf8');

function zittingScript(dir) {
  const files = fs.readdirSync(path.join(SRC, dir)).filter(f => f.endsWith('.js')).sort();
  if (!files.length) throw new Error(`Map src/${dir} bevat geen .js-bestanden.`);
  return `(() => {\n${files.map(f => `/* ---- ${dir}/${f} ---- */\n` + read(path.join(dir, f))).join('\n')}\n})();`;
}

const js = [read('iconen.js'), read('core.js'), read('vast.js'), read('bomen.js'), read('hulp.js'), read('les.js'), read('zoeken.js'), read('doolhof.js'), read('logica.js'), read('termen.js'), read('predicaten.js'), read('spelboom.js'), read('mcts.js'), read('mdp.js'), read('elimineer.js'), read('nn.js'), read('zoekbalk.js'), ...ZITTINGEN.map(zittingScript), 'App.init();'].join('\n\n');
if (js.includes('</script')) throw new Error('Een bronbestand bevat "</script": dat breekt de pagina.');

const html = read('shell.html').replace('/*STYLES*/', () => read('ontwerp.css') + read('styles.css')).replace('/*SCRIPTS*/', () => js);

fs.mkdirSync(path.join(__dirname, 'dist'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'dist', 'index.html'), html);
console.log(`dist/index.html geschreven (${(html.length / 1024).toFixed(0)} kB)`);

/* Les 2 · deel 6: hoe goed is een strategie? */
deel(2, 6, 'maten', 'Hoe goed is een strategie?', {
  lead: 'Voor je strategieën vergelijkt, spreek je af waarop. Er zijn vier vragen en drie getallen.',
  bron: 'Russell &amp; Norvig §3.3.4 · Slides 02',
  bouw(root) {
    tekst(root, '<h2>Vier vragen</h2>');
    add(root, `<section class="vak">${tabel(null, [['<b>Volledig?</b>', 'Vindt het altijd een oplossing als er een is? En meldt het juist als er geen is?'], ['<b>Optimaal?</b>', 'Vindt het de goedkoopste oplossing?'], ['<b>Tijd</b>', 'Hoeveel knopen moet het maken?'], ['<b>Geheugen</b>', 'Hoeveel knopen moet het tegelijk onthouden?']])}</section>`);
    tekst(root, `<p>Volledig zijn is niet vanzelfsprekend. In een oneindige toestandsruimte kan een algoritme eeuwig één kant op gaan en het doel aan de andere kant nooit zien.</p>
      <h2>Drie getallen</h2>`);
    add(root, `<section class="vak">${tabel(null, [['<b>b</b>', 'De <b>vertakking</b> (branching factor): hoeveel opvolgers een knoop hoogstens heeft'], ['<b>s</b>', 'De diepte van de <b>ondiepste oplossing</b>'], ['<b>m</b>', 'De <b>grootste diepte</b> van de zoekboom. Kan oneindig zijn.']])}</section>`);
    tekst(root, `${kader('Boek en slides', '<p>De slides schrijven <b>s</b> voor de diepte van de oplossing. Het boek schrijft <b>d</b>. Deze les volgt de slides.</p>', 'let')}
      <h2>Knopen tellen</h2>
      <p>Heeft elke knoop b kinderen, dan staan er op diepte 1 b knopen, op diepte 2 b<sup>2</sup>, enzovoort. Tot en met diepte s zijn dat er samen:</p>
      <p class="formule">1 + b + b<sup>2</sup> + … + b<sup>s</sup></p>`);
    const z = demo(root, 'Laag per laag'), u = add(z, '<div style="margin-top:12px"></div>');
    const toon = ({ b, s }) => { const t = som(b, s); u.innerHTML = `<div class="balken kans">${Array.from({ length: s + 1 }, (_, i) => `<span>Diepte ${i}</span><span class="spoor"><i style="width:${b ** i / t * 100}%"></i></span><b>${groep(b ** i)}</b>`).join('')}</div><p style="margin-top:10px">Samen ${groep(t)} knopen. De onderste laag is <b>${Math.round(b ** s / t * 100)} %</b> daarvan.</p>`; };
    const r = regelaars(z, [['b', 'b (vertakking)', 2, 10, 1, 3], ['s', 's (diepte)', 1, 6, 1, 4]], toon, 0); toon(r.v); z.append(u);
    tekst(root, `<p>De onderste laag weegt het zwaarst. Daarom schrijven we de som kort als <b>O(b<sup>s</sup>)</b>: ze groeit even snel als b<sup>s</sup>, op een vaste factor na.</p>
      <p>Dat is de combinatorische explosie uit les 1. Eén laag dieper betekent ongeveer b keer zoveel werk.</p>`);
    check(root, 'Een probleem heeft b = 10. Je kan tot diepte 6 zoeken in 1 seconde. Hoe lang duurt diepte 9 ongeveer?', [
      ['3 seconden', 'De diepte telt niet op, ze vermenigvuldigt.'],
      ['30 seconden', 'Elke laag is 10 keer zoveel werk, dus 10 · 10 · 10.'],
      ['1000 seconden', 'Drie lagen dieper is 10³ keer zoveel werk.'],
    ], 2);
  },
});

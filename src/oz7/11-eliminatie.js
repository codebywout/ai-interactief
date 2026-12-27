/* Opgave 1 · Variabele-eliminatie: kies zelf de volgorde */
(() => {
  const V = ['A', 'B', 'C', 'D', 'F'];
  const perm = l => l.length ? l.flatMap((x, i) => perm([...l.slice(0, i), ...l.slice(i + 1)]).map(p => [x, ...p])) : [[]];
  const grootste = o => Math.max(...elimLoop(o).slice(1).map(s => s.nieuw.v.length));
  const alle = perm(V).map(grootste), best = Math.min(...alle), slechtst = Math.max(...alle);
  function bouw(root) {
    let o = [];
    vak(root, 'Opgave', `<p>Dit is hetzelfde netwerk als in <a href="#oz6-eliminatie">oefenzitting 6</a>. Bereken P(G | e). Klik op de variabelen in de volgorde waarin je ze wegwerkt. De volgorde verandert het antwoord niet, wel het werk: een factor met n variabelen bevat 2ⁿ getallen.</p><div class="rij"><button type="button" data-a="model">Volgorde van de modeloplossing</button><button type="button" data-a="terug">Stap terug</button><button type="button" data-a="nul">Begin opnieuw</button></div>`);
    const z = add(root, '<div class="zoek beeldeerst"><section class="vak" data-g></section><section class="vak stapkaart"><div class="bericht" style="min-height:100px" aria-live="polite"></div><div data-f></div><div data-t></div></section></div>');
    const teken = () => {
      const L = elimLoop(o), s = L.at(-1), g = o.length ? grootste(o) : 0, klaar = o.length === 5;
      $('[data-g]', z).innerHTML = netSvg(ELIM, { schaal: 1.3, klik: 1, punt: x => x === 'E' ? 'weet' : x === 'G' ? 'op' : o.includes(x) ? 'dof' : '' });
      const b = $('.bericht', z); b.className = `bericht ${klaar ? (g === best ? 'goed' : 'laat') : ''}`;
      b.innerHTML = `<div>${!o.length ? 'Klik op A, B, C, D of F. G is de vraag en E is gekend, dus die haal je niet weg.' : `<b>${s.x}</b> zat in ${s.met.length} factor${s.met.length > 1 ? 'en' : ''}. Vermenigvuldigd en opgeteld geven ze <code>${s.nieuw.naam}</code> met grootte <b>${s.nieuw.v.length}</b>.`}${klaar ? `<br>Klaar. Je grootste factor had <b>grootte ${g}</b>. ${g === best ? 'Kleiner kan niet.' : `Het kan met ${best}. Tip: begin met A.`}` : ''}</div>`;
      $('[data-f]', z).innerHTML = `<p class="kopje">Factoren die je nog hebt</p>${elimFactoren(s.f, s.nieuw)}`;
      $('[data-t]', z).innerHTML = o.length ? tabel(['Weg', 'Nieuwe factor', 'Grootte', 'Getallen'], L.slice(1).map(q => [q.x, `<code>${q.nieuw.naam}</code>`, q.nieuw.v.length, 2 ** q.nieuw.v.length]), { cls: 'smal' }) : '';
    };
    opKnoop($('[data-g]', z), x => { if (V.includes(x) && !o.includes(x)) { o.push(x); teken(); } });
    root.addEventListener('click', e => { const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return; o = a === 'model' ? ['B', 'C', 'F', 'D', 'A'] : a === 'terug' ? o.slice(0, -1) : []; teken(); });
    vragen(root, 'Waarom is de volgorde belangrijk?', [['Waarom is beginnen met A een goede keuze?', 'A zit in vijf factoren, maar daarin staan samen maar vier variabelen: A, B, C en D. Er blijft een factor over B, C en D over: grootte 3. En die drie staan toch al samen in P(F|B,C,D).'], ['En beginnen met B?', 'B zit in P(B|A) en in P(F|B,C,D). Samen zijn dat vijf variabelen, dus er blijft een factor met grootte 4 over. Dat doet de modeloplossing. Ook juist, maar iets meer werk.'], ['Hoe slecht kan het worden?', `Van de 120 volgordes geeft de beste een grootste factor van ${best} en de slechtste een van ${slechtst} variabelen.`]]);
    teken();
  }
  registerOpgave({ id: 'oz7-eliminatie', zitting: 7, nr: '1', titel: 'Variabele-eliminatie', tabs: [{ id: 'volgorde', titel: 'Kies de volgorde', bouw }] });
})();

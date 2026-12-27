/* Opgave 6 · Variabele-eliminatie: de volgorde van de modeloplossing */
(() => {
  function bouw(root) {
    vak(root, 'Opgave', '<p>Alle variabelen zijn waar of onwaar. Bereken <b>P(G | e)</b>: de kans op G als E waar is. Reken niet alle combinaties uit, maar <b>haal de variabelen één voor één weg</b>. Zo hergebruik je tussenresultaten.</p><p>Een <b>factor</b> is een tabel met getallen. Zijn <b>grootte</b> is het aantal variabelen erin. Eén variabele weghalen doe je zo:</p><ol><li>Neem alle factoren waar ze in voorkomt.</li><li>Vermenigvuldig ze.</li><li>Tel op over haar twee waarden. Er blijft een nieuwe factor zonder die variabele over.</li></ol>');
    const L = elimLoop(['B', 'C', 'F', 'D', 'A']), weg = i => L.slice(1, i + 1).map(s => s.x), st = [];
    const fig = (i, x) => netSvg(ELIM, { schaal: 1.3, punt: q => q === 'E' ? 'weet' : q === 'G' ? 'op' : weg(i).includes(q) ? 'dof' : q === x ? 'nu' : '' });
    st.push({ t: 'Start: elke knoop geeft een factor. E is gekend, dus in <code>P(e|A)</code> blijft enkel A over.', fig: fig(0), rest: elimFactoren(L[0].f) });
    L.slice(1).forEach((s, j) => {
      const i = j + 1;
      st.push({ t: `Haal <b>${s.x}</b> weg. ${s.met.length === 1 ? 'Eén factor bevat' : `${['', '', 'Twee', 'Drie', 'Vier'][s.met.length]} factoren bevatten`} ${s.x}.`, fig: fig(j, s.x), rest: elimFactoren(L[j].f, null, s.met) });
      st.push({ t: `Vermenigvuldig en tel op over ${s.x}: <code>${s.nieuw.naam}</code> heeft <b>grootte ${s.nieuw.v.length}</b>.${s.x === 'A' ? ' Enkel G blijft over. Deel door de som, zodat de twee kansen samen 1 zijn. Klaar.' : ''}`, soort: s.x === 'A' ? 'goed' : '', fig: fig(i), rest: elimFactoren(L[i].f, s.nieuw) });
    });
    const stop = stapblad(root, st);
    vak(root, 'Als één formule', '<p>Wat je doet, is de sommen zo ver mogelijk naar binnen schuiven. De binnenste som reken je eerst uit:</p><div class="som">P(G|e) = α Σ<sub>a</sub> P(e|a)P(a) Σ<sub>d</sub> P(d|a) Σ<sub>f</sub> P(G|f) Σ<sub>c</sub> P(c|a) Σ<sub>b</sub> P(f|b,c,d)P(b|a)</div><p>α is het getal waarmee je op het einde deelt om op 1 uit te komen. Een andere volgorde mag ook. Bij <a href="#oz7-eliminatie">oefenzitting 7</a> kies je ze zelf.</p>');
    return stop;
  }
  registerOpgave({ id: 'oz6-eliminatie', zitting: 6, nr: '6', titel: 'Variabele-eliminatie', tabs: [{ id: 'stappen', titel: 'Stap voor stap', bouw }] });
})();

/* Les 6 · deel 9 en 10: substitutions en unification */
const leesSub = s => { const m = s.trim().replace(/^\{|\}$/g, '').trim(); if (!m) return []; const uit = []; let d = 0, deelT = ''; for (const c of `${m},`) { if (c === '(') d++; if (c === ')') d--; if (c === ',' && !d) { const [v, t, extra] = deelT.split('/'); if (!t || extra !== undefined) throw Error('schrijf elk paar als x/term'); const V = leesTerm(v); if (!isVar(V)) throw Error(`${v.trim()} is geen variabele`); if (uit.some(([w]) => w.f === V.f)) throw Error(`${V.f} staat er twee keer`); uit.push([V, leesTerm(t)]); deelT = ''; } else deelT += c; } return uit; };
const toonSub = s => s.length ? schrijfMgu(s) : '{ }';

deel(6, 9, 'substitution', 'Substitutions', {
  lead: 'Een <b>substitution</b> zegt door welke term je elke variabele vervangt.',
  bron: 'Russell &amp; Norvig §9.1–9.2 · Slides 06',
  bouw(root) {
    tekst(root, `<h2>Variabelen invullen</h2>
      <p>Je weet dat elke student die een moeilijk vak volgt, moe is. Om dat op Lou toe te passen, vul je Lou in voor x. Dat schrijf je als {x/Lou}. Lees x/Lou als “vervang x door Lou”.</p>
      ${kader('Substitution', '<p>Een verzameling {x₁/t₁, …, xₙ/tₙ}. Elke xᵢ is een andere variabele en elke tᵢ is een term. Pas je substitution s toe op een uitdrukking E, dan schrijf je het resultaat als Es.</p>')}
      <p>Je vervangt alle variabelen <b>tegelijk</b>. Neem <code>Kent(x,y)</code> en {x/y, y/An}. Het resultaat is <code>Kent(y,An)</code>. De y die in de plaats van x komt, vervang je dus niet opnieuw.</p>
      <h2>Twee substitutions na elkaar</h2>
      <p>Je past eerst s₁ toe en daarna s₂. Je kan ze ook samenvoegen tot één substitution, s₁s₂:</p>
      <ol><li>Pas s₂ toe op de termen rechts van de streep in s₁.</li><li>Voeg de paren van s₂ toe waarvan de variabele nog niet in s₁ zit.</li><li>Schrap paren zoals x/x, want die veranderen niets.</li></ol>`);
    veld6(demo(root, 'Voeg twee substitutions samen', '<p>Schrijf s₁ en s₂ achter elkaar.</p>'), 'f6-sub', 's₁ en s₂', '{x/f(y)} {y/A, x/B}', t => {
      const m = /^\s*(\{[^{}]*\})\s*(\{[^{}]*\})\s*$/.exec(t); if (!m) throw Error('schrijf twee keer { … } achter elkaar'); const a = leesSub(m[1]), b = leesSub(m[2]), c = Fol.naElkaar(a, b), d = Fol.naElkaar(b, a), E = leesTerm('P(x,y,z)'), w = schrijfTerm;
      return tabel(null, [['Neem', C6('P(x,y,z)')], ['Na s₁', C6(w(Fol.pas(E, a)))], ['Daarna s₂', C6(w(Fol.pas(Fol.pas(E, a), b)))], ['<b>s₁s₂</b> in één keer', `${C6(toonSub(c))}<br>geeft ${C6(w(Fol.pas(E, c)))}`], ['<b>s₂s₁</b>, omgekeerd', `${C6(toonSub(d))}<br>geeft ${C6(w(Fol.pas(E, d)))}`]], { cls: 'smal vast3' });
    }, [['Voorbeeld', '{x/f(y)} {y/A, x/B}'], ['Drie variabelen', '{x/g(y,z)} {y/A, z/f(x)}'], ['Paar valt weg', '{x/y} {y/x}']]);
    tekst(root, `<p>In het eerste voorbeeld valt x/B weg. Na s₁ is er geen x meer om te vervangen. Je ziet ook dat de volgorde uitmaakt: s₁s₂ is meestal niet gelijk aan s₂s₁. Waar je haakjes zet, maakt niet uit: (s₁s₂)s₃ = s₁(s₂s₃).</p>`);
    check(root, 'Wat is P(x,y) na {x/f(y), y/A}?', [
      [C6('P(f(A),A)'), 'Alle vervangingen gebeuren tegelijk. De y in f(y) is nieuw en blijft staan.'], [C6('P(f(y),A)'), 'x wordt f(y), en tegelijk wordt de oude y vervangen door A.'], [C6('P(f(y),y)'), 'Ook y moet je vervangen.'],
    ], 1);
  },
});

deel(6, 10, 'unification', 'Unification', {
  lead: 'Met <b>unification</b> zoek je een substitution die twee uitdrukkingen gelijk maakt. Je hebt dat nodig bij elke stap van resolution.',
  bron: 'Russell &amp; Norvig §9.2.1 · Slides 06 · Formularium 7',
  bouw(root) {
    tekst(root, `<h2>Zo weinig mogelijk invullen</h2>
      <p>Neem <code>Volgt(x,y)</code> en <code>Volgt(Lou,z)</code>. Met {x/Lou, y/z} worden ze allebei <code>Volgt(Lou,z)</code>. Met {x/Lou, y/AI, z/AI} worden ze ook gelijk, maar dan heb je zonder reden gekozen dat het vak AI is. De eerste substitution is beter, want z kan nog alles worden.</p>
      ${kader('Most general unifier', '<p>Een <b>unifier</b> van twee uitdrukkingen is een substitution die ze gelijk maakt. De <b>most general unifier</b>, kort <b>mgu</b>, vult niet meer in dan nodig. Elke andere unifier krijg je door na de mgu nog een substitution toe te passen. De mgu is uniek, op de namen van de variabelen na.</p>')}
      <h2>Het algoritme</h2>
      <p>Lees beide uitdrukkingen van links naar rechts, tot je het eerste verschil vindt. De twee termen op die plaats vormen de <b>disagreement set</b>. Een ervan moet een variabele zijn. Vervang die overal door de andere term, en begin opnieuw.</p>`);
    const u = Fol.unify(leesTerm('P(x,f(y),y)'), leesTerm('P(A,z,g(x))')), w = schrijfTerm;
    const stap = (s, i) => ({ soort: s.fout ? 'laat' : s.D ? '' : 'goed', t: s.D ? `Het eerste verschil is {${w(s.D[0])}, ${w(s.D[1])}}. ${w(s.v)} is een variabele en komt niet voor in ${w(s.t)}. Vervang ${w(s.v)} dus overal door ${w(s.t)}.` : `Er is geen verschil meer. De mgu is ${C6(toonSub(s.s))}.`, fig: `<h2>${s.D ? `Verschil ${i + 1}` : 'Klaar'}</h2>${alsRegels([w(s.a), w(s.b)], s.D ? '' : 'klaar')}`, rest: tabel(null, [['Disagreement set', s.D ? C6(`{${w(s.D[0])}, ${w(s.D[1])}}`) : 'leeg'], ['Substitution tot nu', C6(toonSub(s.s))]], { cls: 'smal' }) });
    const stop = stapblad(root, u.st.map(stap), { min: 120 });
    tekst(root, `<p>Bij elke stap pas je de nieuwe vervanging ook toe op de substitution die je al had.</p>
      <h2>Wanneer lukt het niet?</h2>
      <ul><li><b>Geen van beide is een variabele.</b> <code>P(A)</code> en <code>P(B)</code> worden nooit gelijk, want A en B zijn verschillende constants. Ook A en f(x) worden nooit gelijk.</li>
      <li><b>De variabele zit in de andere term.</b> Neem x en f(x). Vul je f(x) in voor x, dan wordt de andere f(f(x)). Er zit altijd een f te veel in. Die controle heet de <b>occurs check</b>.</li></ul>`);
    veld6(demo(root, 'Unificeer twee uitdrukkingen', '<p>Zet = tussen de twee uitdrukkingen. De letters u tot z zijn variabelen.</p>'), 'f6-unify', 'Uitdrukkingen', 'P(x,g(x),y) = P(z,g(A),f(z))', t => {
      const d = t.split('='); if (d.length !== 2) throw Error('zet één = tussen de twee uitdrukkingen'); if (t.length > 120) throw Error('dat is te lang'); const r = Fol.unify(...d.map(leesTerm)), f = r.st.at(-1).fout, L = r.st.at(-1);
      return `${tabel(['', 'De twee uitdrukkingen', 'Verschil', 'Vervang'], r.st.map((s, i) => [i + 1, `${C6(w(s.a))}<br>${C6(w(s.b))}`, s.D ? C6(`{${w(s.D[0])}, ${w(s.D[1])}}`) : 'geen', s.v ? C6(`${w(s.v)}/${w(s.t)}`) : '–']))}<div class="bericht ${f ? 'laat' : 'goed'}" style="margin-top:12px"><div>${f === 'occurs' ? `<b>Er is geen unifier.</b> De variabele komt voor in de andere term van {${w(L.D[0])}, ${w(L.D[1])}}.` : f ? `<b>Er is geen unifier.</b> ${w(L.D[0])} en ${w(L.D[1])} zijn geen van beide een variabele.` : `<b>De mgu is</b> ${C6(toonSub(r.s))}.`}</div></div>`;
    }, [['Lukt', 'P(x,g(x),y) = P(z,g(A),f(z))'], ['Botst', 'P(x,f(x)) = P(A,f(B))'], ['Occurs check', 'P(x,f(x)) = P(y,y)']]);
    const Q = [['P(x,B)', 'P(A,y)'], ['P(x,x)', 'P(A,B)'], ['P(f(x),y)', 'P(y,f(A))'], ['P(x,g(y))', 'P(g(y),x)'], ['P(x,y)', 'P(f(y),x)']];
    quiz(root, 'Is er een mgu?', Q.map(([a, b]) => { const r = Fol.unify(leesTerm(a), leesTerm(b)), L = r.st.at(-1); return { v: `${C6(a)} en ${C6(b)}`, juist: r.s ? 0 : 1, uitleg: r.s ? `De mgu is ${C6(toonSub(r.s))}.` : L.fout === 'occurs' ? `Je komt uit bij het verschil {${w(L.D[0])}, ${w(L.D[1])}}. De occurs check mislukt.` : `Je komt uit bij het verschil {${w(L.D[0])}, ${w(L.D[1])}}. Geen van beide is een variabele.`, opties: [['Ja'], ['Nee']] }; }));
    return stop;
  },
});

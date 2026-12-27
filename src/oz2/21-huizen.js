/* Opgave 2.1 · Vier families in vier huizen */
(() => {
  const CSP = {
    vars: [...'ABCD'], dom: [1, 2, 3, 4],
    unair: { B: [b => b !== 1, 'B ≠ 1'], C: [c => c !== 3, 'C ≠ 3'] },
    binair: [['A', 'B', (a, b) => a !== b, 'A ≠ B'], ['A', 'C', (a, c) => a !== c, 'A ≠ C'], ['B', 'C', (b, c) => b !== c, 'B ≠ C'], ['A', 'D', (a, d) => d === a - 1, 'D = A−1'], ['B', 'D', (b, d) => Math.abs(b - d) >= 2, '|B−D| ≥ 2'], ['C', 'D', (c, d) => c > d, 'C > D']],
  };
  function opgave(root) {
    add(root, `<section class="vak"><h2>Opgave</h2><p>De families A, B, C en D wonen in vier verschillende huizen, genummerd van 1 tot 4.</p><ul>
      <li>C woont in een huis met een hoger nummer dan D.</li><li>D woont naast A, in het huis met het lagere nummer.</li><li>Tussen D en B staat minstens één huis.</li><li>C woont niet in huis 3 en B niet in huis 1.</li></ul>
      <p>Wie woont waar? Los op met <a href="#oz2-huizen/backtracking">backtracking</a>. Ga daarna na welke gedeeltelijke toewijzingen je volgens <a href="#oz2-huizen/filteren">forward checking en arc consistency</a> niet meer kan aanvullen.</p></section>`);
    cspSpel(root, CSP, 'Kies voor elke familie een huis. Een lijn is een voorwaarde tussen twee families. Dat alle huizen verschillen, volgt voor D al uit de andere voorwaarden.', () => 'Opgelost: D woont in 1, A in 2, B in 3 en C in 4. Dit is de enige oplossing.');
  }
  /* Elke geprobeerde waarde is één stap: { pad: [waarden], fout: naam van de geschonden voorwaarde of '' , ok: gecontroleerde voorwaarden } */
  function backtrack() {
    const st = [];
    const ga = pad => {
      if (pad.length === 4) return true;
      const x = CSP.vars[pad.length];
      for (const w of CSP.dom) {
        const s = { pad: [...pad, w], x, w, fout: '', ok: [] }; st.push(s);
        if (CSP.unair[x] && !CSP.unair[x][0](w)) s.fout = CSP.unair[x][1];
        else for (let i = 0; i < pad.length && !s.fout; i++) { const e = eis(CSP, CSP.vars[i], x); if (past(CSP, CSP.vars[i], pad[i], x, w)) s.ok.push(e); else s.fout = e; }
        if (!s.fout && ga(s.pad)) return true;
      }
      return false;
    };
    ga([]); return st;
  }
  function backtracking(root) {
    const st = backtrack(), id = p => p.join(''), ouders = new Map([['', null]]);
    st.forEach(s => ouders.set(id(s.pad), id(s.pad.slice(0, -1))));
    const pl = plan(ouders, 22, 6, 62);
    add(root, `<section class="vak"><h2>Backtracking</h2><p>Geef de families in de volgorde A, B, C, D een huis en probeer telkens 1, 2, 3, 4. Controleer na elke keuze enkel de voorwaarden met wat al ingevuld is. Lukt geen enkele waarde, keer dan terug naar de vorige familie.</p></section>`);
    const balk = add(root, '<div></div>');
    const z = add(root, `<section class="vak spel"><div class="bericht" aria-live="polite"></div><div data-b></div><ul class="sleutel"><li><i class="nu"></i>nu geprobeerd</li><li><i class="wacht"></i>huidige toewijzing</li><li><i></i>eerder toegelaten, liep vast</li><li><i class="weg"></i>schendt een voorwaarde</li></ul></section>`);
    return speler(balk, st.length, i => {
      const s = st[i], kn = new Map([['', { cls: 'klaar', tekst: ['·'] }]]), klaar = i === st.length - 1;
      st.slice(0, i + 1).forEach(t => { const op = !t.fout && id(s.pad).startsWith(id(t.pad)); kn.set(id(t.pad), { cls: klaar && op ? 'doel' : t === s ? (t.fout ? 'nu mis' : 'nu') : t.fout ? 'afgekeurd' : op ? 'wacht' : 'klaar', tekst: [String(t.w)], lijn: id(s.pad).startsWith(id(t.pad)) ? 'pad' : '' }); });
      const svg = boomSvg(pl, kn, { hk: 26, min: 760, aria: `Zoekboom na ${i + 1} keuzes` });
      // namen van de families links van de boom
      toonBoom($('[data-b]', z), svg.replace(/viewBox="0 0 ([\d.]+) ([\d.]+)"/, (_, b, h) => `viewBox="-34 0 ${+b + 34} ${h}"`).replace('</svg>', `${CSP.vars.map((v, k) => `<text class="nr groot" x="-20" y="${(k + 1) * 62 + 15}">${v}</text>`).join('')}</svg>`));
      const toe = s.pad.map((w, k) => `${CSP.vars[k]}=${w}`).join(', ');
      const vol = s.fout && s.w === 4;
      $('.bericht', z).className = `bericht${klaar ? ' goed' : s.fout ? ' laat' : ''}`;
      $('.bericht', z).innerHTML = `<div>Probeer <b>${s.x} = ${s.w}</b>. ${klaar ? `Alle voorwaarden kloppen: opgelost na ${st.length} geprobeerde waarden.` : s.fout ? `Mag niet: <b>${s.fout}</b> is geschonden.${vol ? ` Alle waarden voor ${s.x} zijn op: keer terug.` : ''}` : `${s.ok.length ? `${lijst(s.ok)} ${s.ok.length > 1 ? 'kloppen' : 'klopt'}` : 'Er is nog niets om mee te vergelijken'}: ga verder met ${CSP.vars[s.pad.length]}.`}</div><div class="zacht">Toewijzing: <code>{${toe}}</code></div>`;
    }, 900);
  }

  const SETS = [{ A: 1 }, { A: 2, B: 2 }, { A: 2, B: 3 }, { A: 2, B: 3, C: 1 }, { A: 2, B: 4 }];
  const naam = t => `{${Object.entries(t).map(([v, w]) => `${v}=${w}`).join(', ')}}`;
  function forward(doel) {
    let doms = begin(CSP), toe = {}; const st = [{ doms, toe, weg: {}, t: 'Begin: de domeinen na B ≠ 1 en C ≠ 3.' }];
    for (const [x, w] of Object.entries(doel)) {
      if (!doms[x].includes(w)) { st.push({ doms, toe, weg: {}, nu: x, mis: true, t: `<b>${x} = ${w}</b> kan niet meer: ${w} is al uit het domein van ${x} verdwenen.` }); return st; }
      toe = { ...toe, [x]: w }; const r = filter(CSP, doms, toe, x);
      doms = r.na;
      st.push({ doms, toe, weg: r.weg, nu: x, mis: r.leeg.length > 0, t: `Wijs <b>${x} = ${w}</b> toe. ${Object.keys(r.weg).length ? `Schrap ${wegTekst(r.weg)}.` : 'Er valt niets te schrappen.'}${r.leeg.length ? ` Het domein van ${lijst(r.leeg)} is leeg.` : ''}` });
      if (r.leeg.length) return st;
    }
    return st;
  }
  /* AC-3 zoals in de modeloplossing: na een wijziging van X komen alle bogen (Y,X) terug in de rij, als ze er niet meer in staan. */
  function ac3(doel) {
    let doms = begin(CSP); for (const x in doel) doms[x] = doms[x].filter(w => w === doel[x]);
    let rij = CSP.binair.map(b => b[0] + b[1]).sort().flatMap(r => [r, r[1] + r[0]]); const gedaan = [];
    const st = [{ doms, toe: doel, weg: {}, rij, gedaan: [], t: 'Begin: zet alle bogen in de rij, in beide richtingen. Een toegewezen variabele houdt één waarde over.' }];
    while (rij.length) {
      const [b, ...rest] = rij, [x, y] = b, uit = doms[x].filter(v => !doms[y].some(w => past(CSP, x, v, y, w)));
      const erbij = uit.length ? CSP.vars.filter(k => k !== x).map(k => k + x).filter(k => !rest.includes(k)) : [];
      doms = { ...doms, [x]: doms[x].filter(v => !uit.includes(v)) }; gedaan.push(b); rij = [...rest, ...(doms[x].length ? erbij : [])];
      const leeg = !doms[x].length;
      st.push({ doms, toe: leeg ? Object.fromEntries(Object.entries(doel).filter(([v]) => v !== x)) : doel, weg: uit.length ? { [x]: uit } : {}, nu: x, boog: b, rij, gedaan: [...gedaan], mis: leeg, erbij, t: `Boog <b>(${x},${y})</b>, met ${eis(CSP, x, y)}. ${uit.length ? `${lijst(uit)} in ${x} ${uit.length > 1 ? 'hebben' : 'heeft'} geen steun in ${y} = ${set(doms[y])}: schrappen.${leeg ? ` Het domein van ${x} is leeg.` : erbij.length ? ` Terug in de rij: ${lijst(erbij.map(k => `(${k[0]},${k[1]})`))}.` : ' De bogen naar ' + x + ' staan nog in de rij.'}` : `Elke waarde van ${x} heeft steun in ${y}.`}` });
      if (leeg) break;
    }
    return st;
  }
  function filteren(root) {
    let k = 0, m = 'fc';
    const kop = add(root, `<section class="vak"><h2>Kan deze toewijzing nog een oplossing worden?</h2><p><b>Forward checking</b> schrapt na elke toewijzing enkel in de domeinen van de buren. <b>Arc consistency</b> (AC-3) controleert alle paren, ook tussen variabelen die nog niet ingevuld zijn.</p><div class="rij"></div></section>`);
    const vak = add(root, '<div class="blad"></div>'), w = wissel(vak);
    const toon = () => w.zet(v => {
      const st = m === 'fc' ? forward(SETS[k]) : ac3(SETS[k]), balk = add(v, '<div></div>'), mis = st.at(-1).mis;
      const z = add(v, `<div class="twee"><section class="vak"><div data-n></div></section><section class="vak stapkaart"><div class="bericht" style="min-height:100px" aria-live="polite"></div>${m === 'ac' ? '<div><h3 style="margin:0 0 6px;font-size:var(--t-klein)" class="zacht">Rij van bogen</h3><div class="bogen"></div></div>' : ''}<div class="slot"></div></section></div>`);
      return speler(balk, st.length, i => {
        const s = st[i], eind = i === st.length - 1;
        $('[data-n]', z).innerHTML = netwerk(CSP, s.doms, { toe: s.toe, weg: s.weg, punt: x => x === s.nu ? (s.mis ? 'fout' : 'nu') : s.doms[x].length ? '' : 'fout', rand: r => s.boog ? ([...r].every(x => s.boog.includes(x)) ? (s.mis ? 'fout' : 'dik') : '') : Object.keys(s.weg).some(y => [...r].includes(y) && [...r].includes(s.nu)) ? 'dik' : '' });
        $('.bericht', z).className = `bericht${s.mis ? ' laat' : ''}`; $('.bericht', z).innerHTML = `<div>${s.t}</div>`;
        if (m === 'ac') $('.bogen', z).innerHTML = [...s.gedaan.map((b, j) => `<span class="${j === s.gedaan.length - 1 ? 'nu' : 'klaar'}">${b[0]},${b[1]}</span>`), ...s.rij.map(b => `<span class="${s.erbij?.includes(b) ? 'nieuw' : ''}">${b[0]},${b[1]}</span>`)].join('');
        $('.slot', z).innerHTML = eind ? `<div class="bericht ${mis ? 'laat' : 'goed'}"><div>${mis ? `<b>Niet uit te breiden</b> volgens ${m === 'fc' ? 'forward checking' : 'arc consistency'}.` : `<b>Geen probleem gevonden</b> door ${m === 'fc' ? 'forward checking' : 'arc consistency'}.${k === 4 ? ' Toch is er geen oplossing: C en D houden allebei enkel 1 over. Forward checking kijkt niet tussen C en D, arc consistency wel.' : ' De oplossing is A=2, B=3, C=4, D=1.'}`}</div></div>` : '';
      }, m === 'fc' ? 2600 : 1800);
    });
    keuze($('.rij', kop), 'Toewijzing', SETS.map((s, i) => [i, naam(s)]), 0, v => { k = +v; if (root.children.length > 1) toon(); });
    keuze($('.rij', kop), 'Methode', [['fc', 'Forward checking'], ['ac', 'Arc consistency']], 'fc', v => { m = v; toon(); });
    return w.stop;
  }
  function antwoord(root) {
    const o = f => f.at(-1).mis ? '<span class="nee">Niet uit te breiden</span>' : '<span class="ja">Lijkt mogelijk</span>';
    add(root, `<section class="vak"><h2>Wie woont waar?</h2><p><b>D in 1, A in 2, B in 3, C in 4.</b></p></section>
      <section class="vak"><h2>De gedeeltelijke toewijzingen</h2><div class="schuif"><table><tr><th scope="col">Toewijzing</th><th scope="col">Forward checking</th><th scope="col">Arc consistency</th></tr>${SETS.map(s => `<tr><td><code>${naam(s)}</code></td><td>${o(forward(s))}</td><td>${o(ac3(s))}</td></tr>`).join('')}</table></div>
      <p style="margin-top:8px">Alleen bij <code>{A=2, B=4}</code> verschillen ze. Na forward checking zijn C en D allebei {1}. Dat botst met C &gt; D, maar forward checking kijkt enkel naar de buren van wat net toegewezen is. Arc consistency controleert ook het paar (C,D).</p></section>
      <section class="vak"><h2>De bogen in AC-3</h2><p>In de pseudocode uit het boek komt boog (Y,X) niet terug in de rij als X net door Y gewijzigd is. De modeloplossing voegt die boog wel toe. Dat kost een paar extra controles, maar het resultaat is hetzelfde.</p></section>`);
  }
  registerOpgave({ id: 'oz2-huizen', zitting: 2, nr: '2.1', titel: 'Vier huizen', tabs: [{ id: 'opgave', titel: 'Opgave', bouw: opgave }, { id: 'backtracking', titel: 'Backtracking', bouw: backtracking }, { id: 'filteren', titel: 'FC en AC-3', bouw: filteren }, { id: 'antwoord', titel: 'Antwoorden', bouw: antwoord }] });
})();

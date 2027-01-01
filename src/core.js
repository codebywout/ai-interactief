/* Geraamte van de site: menu met lessen en oefenzittingen, tabbladen per opgave, navigatie op de hash (#oz1-boer/dfs). */
const COURSE = [
  [-19, 'Inleiding', 'Les 1'], [-18, 'Zoeken 1', 'Les 2'], [-17, 'Zoeken 2', 'Les 3'], [-16, 'Constraints', 'Les 4'], [-15.5, 'Spelbomen en games', 'Zelfstudie'], [-15, 'Propositional logic', 'Les 5'], [-14, 'First-order logic', 'Les 6'], [-13, 'Bayesian networks', 'Les 7'], [-12, 'Bayesian learning', 'Les 8'], [-11, 'Markov decision processes', 'Les 9'], [-10, 'Reinforcement learning', 'Les 10'], [-9, 'Machine learning', 'Les 11'], [-8, 'Neural networks', 'Les 12'], [-7, 'Language models', 'Les 13'], [-6, 'Het AI-debat', 'Les 14'], // lessen hebben een negatief nummer en staan dus eerst
  [1, 'Zoeken'], [2, 'Geavanceerd zoeken en CSP’s'], [3, 'CSP’s en spelen'], [4, 'Propositional logic en solvers'],
  [5, 'Solvers en first-order logic'], [6, 'Bayesian networks en HMM’s'], [7, 'Bayesian networks en learning'], [8, 'MDP’s'],
  [9, 'Reinforcement learning'], [10, 'Machine learning'], [11, 'Language models'], [12, 'Machine learning in de praktijk'], [13, 'Kansrekenen', 'Extra oefenzitting'],
  [20, 'Per onderwerp', 'Examenvragen'], [21, '60 punten in 2 uur en 45 minuten', 'Proefexamen'],
];
const menugroep = n => n < 0 ? 'Lessen' : n < 20 ? 'Oefenzittingen' : 'Examen';
const $ = (s, r = document) => r.querySelector(s);
const add = (root, html) => { root.insertAdjacentHTML('beforeend', html); return root.lastElementChild; };
const ico = n => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONEN[n]}"/></svg>`;

/* { id, zitting, nr, titel, tabs: [{ id, titel, bouw(root) }] }
   bouw mag een functie teruggeven die bij het verlaten van het tabblad loopt (timers stoppen). */
const opgaven = [];
const registerOpgave = o => { opgaven.push(o); opgaven.sort((a, b) => a.zitting - b.zitting || a.nr - b.nr); };

/* Staan er meerdere stappenbalken op de pagina, dan gaan de pijltjestoetsen naar de demo in het midden van het scherm, of anders de dichtste */
const dichtste = () => { const ver = x => { const r = (x.closest('.speelgroep') || x).getBoundingClientRect(), m = innerHeight / 2; return Math.max(r.top - m, m - r.bottom, 0); }; return [...document.querySelectorAll('.speler')].sort((a, b) => ver(a) - ver(b))[0]; };

/* Stappenbediening: vorige, volgende, afspelen, schuifbalk en pijltjestoetsen.
   Alles wat bij de aanroep na de balk staat, is de demo. Samen vormen ze een groep, zodat de balk bovenaan blijft staan zolang je de demo ziet.
   toon(i) tekent stap i. meet = hoeveel stappen we vooraf meten; 1 volstaat als de demo een vaste hoogte heeft.
   Geeft een functie terug die alles stopt. */
function speler(root, aantal, toon, tempo = 2600, meet = aantal) {
  const max = aantal - 1;
  if (root.nextElementSibling && !root.parentElement.matches('.speelgroep')) {
    const groep = document.createElement('div'); groep.className = 'speelgroep'; root.before(groep);
    for (let e = root; e;) { const na = e.nextElementSibling; groep.append(e); e = na; }
  }
  root.classList.add('speelplek');
  const punten = max < 21 ? Array.from({ length: aantal }, (_, k) => `<i style="left:${k / (max || 1) * 100}%"></i>`).join('') : '';
  const sp = add(root, `<section class="vak speler" aria-label="Stappen"><button type="button" class="rond" data-d="-1" aria-label="Vorige stap" title="Vorige stap (←)">${ico('links')}</button><button type="button" class="p" data-d="1" title="Volgende stap (→)">Volgende${ico('rechts')}</button><button type="button" class="rond speel"></button><div class="spoorweg"><span aria-hidden="true">${punten}</span><input type="range" min="0" max="${max}" value="0" aria-label="Stap"></div><output></output></section>`);
  const schuif = $('input', sp), speel = $('.speel', sp), weg = $('.spoorweg', sp), stippen = [...weg.querySelectorAll('i')];
  const knop = (icoon, naam) => { speel.innerHTML = ico(icoon); speel.title = naam; speel.setAttribute('aria-label', naam); };
  const rust = () => i === max && max ? knop('opnieuw', 'Speel opnieuw af') : knop('speel', 'Speel af');
  const stand = n => `<b>${n}</b> / ${aantal}`;
  let i = 0, timer = 0;
  const zet = n => {
    i = Math.max(0, Math.min(max, n));
    schuif.value = i; schuif.setAttribute('aria-valuetext', `stap ${i + 1} van ${aantal}`);
    $('output', sp).innerHTML = stand(i + 1);
    weg.style.setProperty('--v', max ? i / max : 1); stippen.forEach((p, k) => p.classList.toggle('af', k <= i));
    $('[data-d="-1"]', sp).disabled = i === 0; $('[data-d="1"]', sp).disabled = i === max;
    if (!timer) rust();
    toon(i);
  };
  const pauze = () => { clearInterval(timer); timer = 0; sp.classList.remove('loopt'); rust(); };
  speel.addEventListener('click', () => {
    if (timer) return pauze();
    if (i === max) zet(0);
    knop('pauze', 'Pauze'); sp.classList.add('loopt');
    timer = setInterval(() => { zet(i + 1); if (i === max) pauze(); }, tempo);
  });
  sp.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b) { pauze(); zet(i + +b.dataset.d); } });
  schuif.addEventListener('input', () => { pauze(); zet(+schuif.value); });
  const toets = e => {
    if (e.target.matches?.('input,select') || e.ctrlKey || e.altKey || e.metaKey) return;
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (d && sp === dichtste()) { e.preventDefault(); pauze(); zet(i + d); }
  };
  addEventListener('keydown', toets);
  pauze(); zet(0);
  const uitvoer = $('output', sp);
  Vast.plan({ anker: sp, n: meet, doe: toon, herstel: () => { uitvoer.style.minWidth = ''; uitvoer.innerHTML = stand(aantal); uitvoer.style.minWidth = `${Math.ceil(uitvoer.getBoundingClientRect().width)}px`; zet(i); } });
  const uit = () => { clearInterval(timer); removeEventListener('keydown', toets); };
  uit.naar = n => { pauze(); zet(n); };
  return uit;
}

/* Keuzeknoppen naast elkaar. opties: [[waarde, tekst], …] */
/* Bouwstenen voor een spel: kop, voet met Terug / Opnieuw / Toon oplossing, melding met statusregel, en toetsenbord. */
const spelkop = (titel = 'Probeer het zelf', rechts = '') => `<div class="rij spelkop"><h2>${titel}</h2>${rechts}</div>`;
const spelvoet = ({ terug = true, los = true, extra = '' } = {}) => `<div class="rij spelvoet">${terug ? '<button type="button" data-terug>Terug</button>' : ''}<button type="button" data-opnieuw>Opnieuw</button>${extra}${los ? '<button type="button" data-los></button>' : ''}</div>`;
const losKnop = (el, speelt = false) => { $('[data-los]', el).innerHTML = speelt ? `${ico('pauze')}Stop` : `${ico('speel')}Toon oplossing`; };
const meld = (el, soort, tekst, links = '', rechts = '') => {
  const b = $('.bericht', el); b.className = `bericht ${soort}`;
  b.innerHTML = `<div>${tekst}</div>${links || rechts ? `<div class="rij zacht stand"><span>${links}</span><span>${rechts}</span></div>` : ''}`;
};
const aantal = (n, een, meer) => `${n} ${n === 1 ? een : meer}`;
const opToets = (el, kiezer, f) => el.addEventListener('keydown', e => { const g = e.target.closest?.(kiezer); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); f(g); } });
function keuze(root, label, opties, begin, kies) {
  const el = add(root, `<div class="seg" role="group" aria-label="${label}">${opties.map(([v, t]) => `<button type="button" data-v="${v}">${t}</button>`).join('')}</div>`);
  let nu = begin;
  const zet = v => { nu = v; el.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(v))); kies(v); };
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (b) zet(b.dataset.v); });
  zet(begin);
  Vast.plan({ anker: el, keuze: true, n: opties.length, doe: k => kies(String(opties[k][0])), herstel: () => kies(nu) });
}
/* Speler met keuze tussen early en late stopping, in de kaart kop. opgave: 'vroeg' of 'laat', de keuze van de opgave.
   maak(laat) berekent de stappen en geeft hun aantal, toon(i) tekent stap i. Geeft een stopfunctie terug. */
function stopSpeler(kop, balk, opgave, maak, toon, tempo, merk = ' (opgave)') {
  const rij = add(kop, '<div class="rij"></div>'), vak = add(rij, '<div></div>'), tekst = add(rij, '<span class="zacht" style="flex-basis:100%" aria-live="polite"></span>');
  const opties = [['vroeg', 'Early stopping'], ['laat', 'Late stopping']].map(([v, t]) => [v, t + (v === opgave ? merk : '')]);
  let nu = 0, vorige, stop;
  keuze(vak, 'Wanneer stoppen', opties, opgave, v => {
    if (v === vorige) return;
    vorige = v;
    const i = nu, aantal = maak(v === 'laat'); // blijf bij dezelfde stap: zo zie je wat de andere keuze verandert
    tekst.innerHTML = v === 'laat' ? 'Test een pad pas als het <b>aan de beurt</b> is.' : 'Test een pad zodra je het <b>maakt</b>.';
    stop?.(); balk.innerHTML = '';
    stop = speler(balk, aantal, k => { nu = k; toon(k); }, tempo);
    stop.naar(i);
  });
  return () => stop();
}

const App = {
  init() {
    const menu = $('#menu'), knop = $('#menuknop'), doek = $('#doek');
    this.menu = open => { menu.classList.toggle('open', open); doek.hidden = !open; knop.setAttribute('aria-expanded', open); };
    knop.innerHTML = ico('menu');
    knop.addEventListener('click', () => this.menu(!menu.classList.contains('open')));
    doek.addEventListener('click', () => this.menu(false));
    menu.addEventListener('click', e => { if (e.target.closest('a')) this.menu(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape') this.menu(false); });
    $('.skip').addEventListener('click', e => { e.preventDefault(); $('#app').focus(); });
    Zoekbalk.init();
    addEventListener('hashchange', () => this.toon());
    this.toon();
  },
  toon() {
    const menu = $('#menu');
    const [oid, tid] = location.hash.slice(1).split('/');
    const o = opgaven.find(x => x.id === oid) || opgaven[0], tab = o.tabs.find(t => t.id === tid) || o.tabs[0];
    this.opruimen?.(); this.hier = `${o.id}/${tab.id}`;
    document.title = `${tab.titel} · ${o.titel}`;
    $('#titel').textContent = o.titel;
    $('#balk').innerHTML = o.tabs.map(t => `<a href="#${o.id}/${t.id}"${t === tab ? ' aria-current="page"' : ''}>${t.titel}</a>`).join('');
    $('#balk [aria-current]').scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const klaar = COURSE.filter(([n]) => opgaven.some(x => x.zitting === n)), later = COURSE.filter(c => !klaar.includes(c));
    $('#menu').innerHTML = `<a class="merk" href="#${opgaven[0].id}"><svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="6" fill="#0f6cbd"/><path d="M16 9 9 22M16 9l7 13" stroke="#fff" stroke-width="2.4"/><g fill="#fff"><circle cx="16" cy="9" r="4"/><circle cx="9" cy="22" r="4"/><circle cx="23" cy="22" r="4"/></g></svg><span><b>AI interactief</b>Lessen en oefeningen</span></a>`
      + klaar.map(([n, t, naam], i) => `${i && menugroep(n) === menugroep(klaar[i - 1][0]) ? '' : `<p>${menugroep(n)}</p>`}<details${n === o.zitting ? ' open' : ''}><summary><b>${naam || `Oefenzitting ${n}`}</b>${t}</summary>` + opgaven.filter(x => x.zitting === n).map(x => `<a href="#${x.id}"${x === o ? ' aria-current="page"' : ''}><span class="nr">${x.nr}</span>${x.titel}</a>`).join('') + '</details>').join('')
      + (later.length ? '<p>Nog niet uitgewerkt</p>' : '') + later.map(([n, t]) => `<span class="soon"><span class="nr">${n}</span>${t}</span>`).join('');
    menu.querySelector('details[open]')?.scrollIntoView({ block: 'nearest' });
    const app = $('#app');
    app.innerHTML = '<div class="blad"></div>'; app.scrollTop = 0;
    Vast.nieuw();
    this.opruimen = tab.bouw(app.firstElementChild);
    Vast.nu();
    Zoekbalk.land();
  },
};

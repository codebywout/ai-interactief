/* Geraamte van de site: menu met oefenzittingen, tabbladen per opgave, navigatie op de hash (#oz1-boer/dfs). */
const COURSE = [
  [1, 'Zoeken'], [2, 'Geavanceerd zoeken en CSP’s'], [3, 'CSP’s en spelen'], [4, 'Propositielogica en solvers'],
  [5, 'Solvers en eersteordelogica'], [6, 'Bayesiaanse netwerken en HMM’s'], [7, 'Bayesiaanse netwerken en leren'], [8, 'MDP’s'],
  [9, 'Machine learning'], [10, 'Machine learning (vervolg)'], [11, 'Taalmodellen'], [12, 'Machine learning in de praktijk'],
];
const $ = (s, r = document) => r.querySelector(s);
const add = (root, html) => { root.insertAdjacentHTML('beforeend', html); return root.lastElementChild; };
const ico = n => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONEN[n]}"/></svg>`;

/* { id, zitting, nr, titel, tabs: [{ id, titel, bouw(root) }] }
   bouw mag een functie teruggeven die bij het verlaten van het tabblad loopt (timers stoppen). */
const opgaven = [];
const registerOpgave = o => opgaven.push(o);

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
    addEventListener('hashchange', () => this.toon());
    this.toon();
  },
  toon() {
    const [oid, tid] = location.hash.slice(1).split('/');
    const o = opgaven.find(x => x.id === oid) || opgaven[0], tab = o.tabs.find(t => t.id === tid) || o.tabs[0];
    this.opruimen?.();
    document.title = `${tab.titel} · ${o.titel}`;
    $('#titel').textContent = o.titel;
    $('#balk').innerHTML = o.tabs.map(t => `<a href="#${o.id}/${t.id}"${t === tab ? ' aria-current="page"' : ''}>${t.titel}</a>`).join('');
    $('#balk [aria-current]').scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const klaar = COURSE.filter(([n]) => opgaven.some(x => x.zitting === n)), later = COURSE.filter(c => !klaar.includes(c));
    $('#menu').innerHTML = `<a class="merk" href="#${opgaven[0].id}"><svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="6" fill="#0f6cbd"/><path d="M16 9 9 22M16 9l7 13" stroke="#fff" stroke-width="2.4"/><g fill="#fff"><circle cx="16" cy="9" r="4"/><circle cx="9" cy="22" r="4"/><circle cx="23" cy="22" r="4"/></g></svg><span><b>AI interactief</b>Oefenzittingen</span></a>`
      + klaar.map(([n, t]) => `<p>Oefenzitting ${n} · ${t}</p>` + opgaven.filter(x => x.zitting === n).map(x => `<a href="#${x.id}"${x === o ? ' aria-current="page"' : ''}><span class="nr">${x.nr}</span>${x.titel}</a>`).join('')).join('')
      + '<p>Nog niet uitgewerkt</p>' + later.map(([n, t]) => `<span class="soon"><span class="nr">${n}</span>${t}</span>`).join('');
    const app = $('#app');
    app.innerHTML = '<div class="blad"></div>'; app.scrollTop = 0;
    this.opruimen = tab.bouw(app.firstElementChild);
  },
};

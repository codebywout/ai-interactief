/* Examenvragen: antwoorden invullen, nakijken met giscorrectie en bewaren in de browser.
   vraag = { id, titel, p, html, delen }; elk deel heeft een soort t uit SOORT, een vraag v, punten p en een uitleg (tekst of functie).
   Een antwoord a is altijd gewone data, zodat het in localStorage past. */
const pt = n => komma(n, 2), ptn = n => `${pt(n)} ${n === 1 ? 'punt' : 'punten'}`;
const SLEUTEL = 'ai-interactief-examen';
const Stand = (() => {
  let d = {}; try { d = JSON.parse(localStorage.getItem(SLEUTEL)) || {}; } catch { /* zonder opslag werkt de pagina ook */ }
  return { van: id => d[id] ??= { a: [], klaar: false }, wis(id) { delete d[id]; this.bewaar(); }, bewaar() { try { localStorage.setItem(SLEUTEL, JSON.stringify(d)); } catch { /* idem */ } } };
})();

/* Rekent invoer uit zoals 3/7, 0,43, √2 of (8/3)^(1/4). Geeft NaN als het geen getal is. */
function getal(tekst) {
  const s = tekst.replace(/\s/g, '').replace(/,/g, '.').replace(/[−–]/g, '-').replace(/[·×]/g, '*').replace(/:/g, '/'); let i = 0;
  const eet = c => s[i] === c && ++i;
  const atoom = () => {
    if (eet('-')) return -macht();
    if (eet('√')) return Math.sqrt(atoom());
    if (eet('(')) { const v = som(); return eet(')') ? v : NaN; }
    const m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i)); if (!m) return NaN;
    i += m[0].length; return eet('%') ? +m[0] / 100 : +m[0];
  };
  const macht = () => { const a = atoom(); return eet('^') ? a ** macht() : a; };
  const maal = () => { let a = macht(); for (;;) { if (eet('*')) a *= macht(); else if (eet('/')) a /= macht(); else return a; } };
  const som = () => { let a = maal(); for (;;) { if (eet('+')) a += maal(); else if (eet('-')) a -= maal(); else return a; } };
  const v = som(); return i === s.length && s ? v : NaN;
}
const letters0 = s => s.toUpperCase().replace(/[^A-Z0-9]/g, '');
const veldJuist = (w, t = '') => typeof w === 'number' ? Math.abs(getal(t) - w) < .0051 : letters0(t) === letters0(w);
const zelfde = (a, b) => a.length === b.length && a.every(x => b.includes(x));
/* Aanduiden op een figuur: elk juist vakje telt mee, elk fout vakje gaat eraf */
const aanduid = (p, a = [], juist) => zelfde(a, juist) ? p : Math.max(0, Math.floor((a.filter(x => juist.includes(x)).length - a.filter(x => !juist.includes(x)).length) / juist.length * p * 2) / 2);
const roep = x => typeof x === 'function' ? x() : x || '';
const knopKlas = (klaar, gekozen, juist) => klaar ? juist ? 'juist' : gekozen ? 'fout' : '' : gekozen ? 'gekozen' : '';

const SOORT = {
  waar: {
    punten: (d, a) => a === undefined || a === null ? 0 : a === d.juist ? d.p : -d.p,
    html: (d, a, k) => `<div class="rij">${[true, false].map(w => `<button type="button" data-w="${+w}" aria-pressed="${a === w}" class="${knopKlas(k, a === w, d.juist === w)}"${k ? ' disabled' : ''}>${w ? 'Waar' : 'Onwaar'}</button>`).join('')}</div>`,
    klik: (d, a, b) => { const w = b.dataset.w === '1'; return a === w ? null : w; }, kies: '[data-w]', antwoord: d => d.juist ? 'Waar' : 'Onwaar',
  },
  kies: {
    punten: (d, a) => a === d.juist ? d.p : 0,
    html: (d, a, k) => `<div class="rij">${d.opties.map((o, j) => `<button type="button" data-w="${j}" aria-pressed="${a === j}" class="${knopKlas(k, a === j, d.juist === j)}"${k ? ' disabled' : ''}>${o}</button>`).join('')}</div>`,
    klik: (d, a, b) => a === +b.dataset.w ? null : +b.dataset.w, kies: '[data-w]', antwoord: d => d.opties[d.juist],
  },
  vul: {
    punten: (d, a = []) => d.velden.filter(([, w], i) => veldJuist(w, a[i])).length / d.velden.length * d.p,
    html: (d, a = [], k) => `<div class="velden20">${d.velden.map(([l, w], i) => `<label><span>${l}</span><input type="text" data-i="${i}" value="${(a[i] || '').replace(/[&"<]/g, c => `&#${c.charCodeAt(0)};`)}" autocomplete="off" autocapitalize="off" spellcheck="false"${k ? ` disabled class="${veldJuist(w, a[i]) ? 'juist' : a[i] ? 'fout' : ''}"` : ''}></label>`).join('')}</div>`,
    antwoord: d => d.velden.map(([l, w, toon]) => `${d.velden.length > 1 ? `${l}${/=$/.test(l) ? '' : ':'} ` : ''}${toon ?? (typeof w === 'number' ? alsBreuk(w) : w)}`).join(', '),
  },
  streep: {
    punten: (d, a = []) => { const R = Object.entries(d.rijen); return R.filter(([x, w]) => w.every(v => a.includes(x + v) === d.weg.includes(x + v))).length / R.length * d.p; },
    html: (d, a = [], k) => `<div class="schuif"><table class="smal streep20">${Object.entries(d.rijen).map(([x, w]) => `<tr><th scope="row">${x}</th>${w.map(v => { const weg = a.includes(x + v), ok = weg === d.weg.includes(x + v); return `<td><button type="button" data-w="${x}${v}" aria-pressed="${weg}" aria-label="${x} = ${v} schrappen" class="${k && !ok ? 'fout' : ''}"${k ? ' disabled' : ''}>${weg ? `<s>${v}</s>` : v}</button></td>`; }).join('')}</tr>`).join('')}</table></div>`,
    klik: (d, a = [], b) => a.includes(b.dataset.w) ? a.filter(x => x !== b.dataset.w) : [...a, b.dataset.w], kies: '[data-w]',
    antwoord: d => Object.entries(d.rijen).map(([x, w]) => `${x} = {${w.filter(v => !d.weg.includes(x + v)).join(', ')}}`).join(', '),
  },
  /* teken(a, klaar) geeft een figuur waarin elk aanklikbaar stuk data-w heeft */
  figuur: {
    punten: (d, a) => aanduid(d.p, a, d.juist), html: (d, a = [], k) => d.teken(a, k),
    klik: (d, a = [], b) => a.includes(b.dataset.w) ? a.filter(x => x !== b.dataset.w) : [...a, b.dataset.w], kies: '[data-w]', antwoord: d => d.toon || d.juist.join(', '),
  },
  /* Op papier oplossen en daarna zelf verbeteren */
  open: {
    punten: (d, a) => a || 0, html: () => '<p class="zacht">Schrijf je antwoord op papier.</p>', antwoord: () => '',
    na: (d, a) => `<div class="kader"><b>Modelantwoord</b><div>${roep(d.opl)}</div></div><div class="rij zelf20"><span>Hoeveel punten geef je jezelf?</span>${[0, d.p / 2, d.p].map(x => `<button type="button" data-z="${x}" aria-pressed="${a === x}" class="${a === x ? 'gekozen' : ''}">${pt(x)}</button>`).join('')}</div>`,
  },
};
const scoreVan = (q, s = Stand.van(q.id)) => Math.max(0, q.delen.reduce((t, d, i) => t + SOORT[d.t].punten(d, s.a[i]), 0));
const maxVan = q => q.delen.reduce((t, d) => t + d.p, 0);
const openOver = q => q.delen.some((d, i) => d.t === 'open' && typeof Stand.van(q.id).a[i] !== 'number');

/* Eén vraag. examen = true: geen eigen knoppen, want het hele examen wordt samen nagekeken. */
function examenvraag(root, q, nr, { examen = false, wijzig = () => {} } = {}) {
  const el = add(root, `<section class="vak vraag20" aria-label="Vraag ${nr}">${spelkop(`Vraag ${nr}. ${q.titel}`, '<span class="zacht" data-score></span>')}<div class="opgave20">${q.html || ''}</div>${q.delen.map((d, i) => `<div class="deel20" data-deel="${i}"><p>${q.delen.length > 1 ? `<b>(${'abcdefghijklmnop'[i]})</b> ` : ''}${d.v} <small class="zacht">${d.t === 'waar' ? `+${pt(d.p)} / −${pt(d.p)}` : ptn(d.p)}</small></p><div data-in></div><div data-na></div></div>`).join('')}${examen ? '' : '<div class="rij spelvoet"><button type="button" class="p" data-kijk>Kijk na</button><button type="button" data-opnieuw>Opnieuw</button></div>'}</section>`);
  const teken = i => {
    const s = Stand.van(q.id), d = q.delen[i], S = SOORT[d.t], a = s.a[i] ?? undefined, vak = $(`[data-deel="${i}"]`, el), na = $('[data-na]', vak), p = S.punten(d, a);
    const f = vak.contains(document.activeElement) ? document.activeElement.dataset.w : undefined, z = vak.contains(document.activeElement) ? document.activeElement.dataset.z : undefined, schuif = $('.schuif', vak)?.scrollLeft;
    $('[data-in]', vak).innerHTML = S.html(d, a, s.klaar);
    if (schuif) $('.schuif', vak).scrollLeft = schuif;
    if (!s.klaar) na.innerHTML = '';
    else if (S.na) na.innerHTML = S.na(d, a);
    else { const leeg = a === undefined || a === null || (Array.isArray(a) && !a.some(Boolean)), goed = p === d.p; na.innerHTML = `<div class="bericht ${goed ? 'goed' : leeg ? '' : 'laat'}"><div><b>${goed ? 'Juist.' : leeg ? 'Niet beantwoord.' : p > 0 ? `Deels juist: ${ptn(p)}.` : 'Niet juist.'}</b>${goed && (d.t === 'waar' || d.t === 'kies') ? '' : ` Antwoord: <b>${S.antwoord(d)}</b>.`} ${roep(d.uitleg)}</div></div>`; }
    if (f !== undefined) $(`[data-w="${f}"]`, vak)?.focus({ preventScroll: true });
    if (z !== undefined) $(`[data-z="${z}"]`, vak)?.focus({ preventScroll: true });
  };
  const score = () => {
    const s = Stand.van(q.id), m = maxVan(q); $('[data-score]', el).textContent = s.klaar ? `${pt(scoreVan(q))} van ${ptn(m)}${openOver(q) ? ', nog zelf te verbeteren' : ''}` : ptn(m);
    if (!examen) { $('[data-kijk]', el).disabled = s.klaar; $('[data-opnieuw]', el).disabled = !s.klaar && !s.a.some(x => x !== undefined && x !== null); }
  };
  const alles = () => { q.delen.forEach((_, i) => teken(i)); score(); };
  const zet = (i, a) => { Stand.van(q.id).a[i] = a; Stand.bewaar(); score(); wijzig(); };
  const doe = b => {
    const i = +b.closest('[data-deel]').dataset.deel, d = q.delen[i], s = Stand.van(q.id);
    if (b.dataset.z !== undefined) { zet(i, +b.dataset.z); return teken(i); }
    if (!s.klaar) { zet(i, SOORT[d.t].klik(d, s.a[i] ?? undefined, b)); teken(i); }
  };
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-w],[data-z]'); if (b && !b.disabled) return doe(b);
    if (e.target.closest('[data-kijk]')) { Stand.van(q.id).klaar = true; Stand.bewaar(); alles(); wijzig(); $('[data-opnieuw]', el).focus({ preventScroll: true }); }
    if (e.target.closest('[data-opnieuw]')) { Stand.wis(q.id); alles(); wijzig(); $('[data-kijk]', el).focus({ preventScroll: true }); }
  });
  opToets(el, 'svg [data-w]', doe);
  el.addEventListener('input', e => { const i = e.target.closest('[data-deel]')?.dataset.deel; if (i === undefined) return; const a = [...(Stand.van(q.id).a[i] || [])]; a[+e.target.dataset.i] = e.target.value; zet(+i, a); });
  alles();
  return alles;
}

/* Vragen per onderwerp: één pagina in het menu. wat = wat je op voorhand moet kunnen, met links naar de lessen */
const THEMA = [];
function thema(nr, id, titel, wat, maakVragen) {
  let vr; const vragenVan = () => vr ??= maakVragen();
  THEMA.push({ id: `ex-${id}`, titel, vragenVan });
  registerOpgave({ id: `ex-${id}`, zitting: 20, nr, titel, tabs: [{ id: 'vragen', titel: 'Vragen', bouw(root) {
    root.classList.add('handboek'); vak(root, '', `<p>${wat}</p>`);
    vragenVan().forEach((q, i) => examenvraag(root, q, i + 1));
  } }] });
}
const wa = (v, juist, uitleg, p = 1) => ({ t: 'waar', v, juist, uitleg, p });
const vul = (v, velden, p, uitleg) => ({ t: 'vul', v, velden, p, uitleg });
const open = (v, p, opl) => ({ t: 'open', v, p, opl });
const L20 = s => `<code class="lf">${s}</code>`;
const ggd = (a, b) => b ? ggd(b, a % b) : a;
const br = (t, n) => { const g = ggd(t, n) || 1; return n / g === 1 ? `${t / g}` : `${t / g}/${n / g}`; };

/* Spel: leg elk kaartje in het juiste van vier vakken.
   vakken: [[id, naam, onderschrift]], items: [{ t, v: id, u: uitleg }] */
function plaatsSpel(root, titel, vakken, items) {
  const el = add(root, `<section class="vak spel">${spelkop(titel)}<p class="kaartje" aria-live="polite"></p><div class="zones">${vakken.map(([id, naam, sub]) => `<button type="button" data-v="${id}"><b>${naam}</b>${sub ? `<small>${sub}</small>` : ''}${items.map((x, i) => x.v === id ? `<span class="onzicht" data-i="${i}">${x.t}</span>` : '').join('')}</button>`).join('')}</div><div class="bericht" role="status"></div>${spelvoet({ terug: false })}</section>`);
  let n = 0;
  const teken = (tekst, soort = '') => {
    const klaar = n === items.length;
    $('.kaartje', el).innerHTML = klaar ? 'Alles ligt juist.' : `Waar hoort dit? <b>${items[n].t}</b>`;
    el.querySelectorAll('[data-i]').forEach(s => { s.classList.toggle('onzicht', +s.dataset.i >= n); });
    $('[data-opnieuw]', el).disabled = !n; $('[data-los]', el).disabled = klaar; losKnop(el);
    meld(el, soort, tekst || 'Klik op het juiste vak.', '', `${n} van ${items.length}`);
  };
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-opnieuw')) { n = 0; return teken(); }
    if (b.hasAttribute('data-los')) { n = items.length; return teken('Dit is de oplossing.', 'goed'); }
    if (n === items.length) return;
    const x = items[n], naam = vakken.find(v => v[0] === b.dataset.v)[1];
    if (b.dataset.v !== x.v) return teken(`Niet bij “${naam}”.`, 'laat');
    n++; teken(`<b>Juist.</b> ${x.u || ''}`, 'goed');
  });
  teken();
}

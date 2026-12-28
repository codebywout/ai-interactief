/* Les 13 · gedeeld: n-grams tellen, zinnen maken, softmax met temperature, beam search, embeddings. Het toeval heeft een vast startgetal. */
const som13 = l => l.reduce((a, b) => a + b, 0);
const rng13 = z => () => { z = z + 0x6D2B79F5 | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const BOS = '<bos>', EOS = '<eos>', esc13 = w => w.replace('<', '&lt;').replace('>', '&gt;');
const g13 = (v, n = 3) => komma(Math.abs(v) < .5 * 10 ** -n ? 0 : v, n).replace('-', '−');
/* Een bigram model uit een lijst zinnen */
function bigram13(zinnen) {
  const Z = zinnen.map(z => [BOS, ...z.split(' '), EOS]), T = {}; Z.forEach(z => z.slice(1).forEach((w, i) => { (T[z[i]] ??= {})[w] = (T[z[i]][w] || 0) + 1; }));
  const alle = Z.flatMap(z => z.slice(1)), V = [...new Set(alle)], n = v => som13(Object.values(T[v] || {})), tel = (v, w) => T[v]?.[w] || 0;
  return { Z, T, V, n, tel, uni: w => alle.filter(x => x === w).length, N: alle.length, P: (w, v) => n(v) ? tel(v, w) / n(v) : 0 };
}
const stukken13 = z => { const t = [BOS, ...z.split(' '), EOS]; return t.slice(1).map((w, i) => [t[i], w]); };
/* Het voorbeeldcorpus van deze les */
const KAT13 = ['de kat ziet de hond', 'de hond ziet de vogel', 'de kat ziet een vogel', 'de kat slaapt'], BM = bigram13(KAT13);
const kansZin13 = (z, M = BM) => stukken13(z).reduce((p, [v, w]) => p * M.P(w, v), 1);
const perp13 = (p, n) => p ** (-1 / n);
/* Breuk als tekst */
const br13 = (a, b) => { const g = (x, y) => y ? g(y, x % y) : x, d = g(a, b) || 1; return !a ? '0' : a === b ? '1' : `${a / d}/${b / d}`; };

/* Groter corpus om zinnen mee te maken */
const CORPUS13 = ['de student leest een boek in de bib', 'de student drinkt koffie in de keuken', 'de student fietst naar de les', 'de prof geeft les in de aula', 'de prof drinkt koffie in de aula', 'de prof leest een vraag van de student', 'een vriend van de student kookt pasta in de keuken', 'een vriend fietst naar de bib', 'de student maakt een oefening in de bib', 'de prof maakt een fout in de oefening', 'de kat slaapt in de zetel', 'de kat van de buren slaapt in de keuken', 'de buren eten pasta in de tuin', 'een student stelt een vraag in de les', 'de vriend van de prof leest een boek in de tuin', 'de buren drinken koffie met een vriend'];
function maak13(n, u, max = 16) {
  const C = {}; CORPUS13.forEach(z => { const t = [...Array(n - 1).fill(BOS), ...z.split(' '), EOS]; for (let i = n - 1; i < t.length; i++) (C[t.slice(i - n + 1, i).join(' ')] ??= []).push(t[i]); });
  const uit = Array(n - 1).fill(BOS); for (let k = 0; k < max; k++) { const l = C[n > 1 ? uit.slice(-(n - 1)).join(' ') : ''], w = l[Math.floor(u() * l.length)]; if (w === EOS) { if (n > 1 || k) break; k--; continue; } uit.push(w); if (k === max - 1) uit.push('…'); }
  return uit.slice(n - 1).join(' ');
}

const softmaxT13 = (x, T) => { if (T <= 0) { const m = x.indexOf(Math.max(...x)); return x.map((_, i) => +(i === m)); } const m = Math.max(...x), e = x.map(v => Math.exp((v - m) / T)), s = som13(e); return e.map(v => v / s); };

/* Boom met kansen voor beam search: woord: [kans, vervolg] */
const BOOM13 = { naar: [.5, { huis: [.4, {}], zee: [.35, {}], school: [.25, {}] }], met: [.4, { vrienden: [.9, {}], jou: [.1, {}] }], slapen: [.1, { nu: [1, {}] }] };
function beam13(k, diep = 2) { let B = [{ w: [], p: 1, k: BOOM13 }]; const L = []; for (let i = 0; i < diep; i++) { const C = B.flatMap(b => Object.entries(b.k).map(([w, [p, v]]) => ({ w: [...b.w, w], p: b.p * p, k: v }))).sort((a, b) => b.p - a.p); B = C.slice(0, k); L.push({ C, B }); } return L; }

const punt13 = (a, b) => som13(a.map((x, i) => x * b[i])), len13 = a => Math.sqrt(punt13(a, a)), cos13 = (a, b) => punt13(a, b) / len13(a) / len13(b);
/* Embeddings door te tellen: hoe vaak staat een woord hoogstens twee plaatsen van een ander woord? Kleine woordjes tellen niet mee. */
const STOP13 = ['de', 'het', 'een', 'op', 'in', 'naar'], EMB13 = ['de kat eet vis', 'de hond eet vlees', 'de kat eet brokjes', 'de hond eet brokjes', 'de kat slaapt in de zetel', 'de hond slaapt in de zetel', 'de kat slaapt', 'de hond blaft', 'het katje eet brokjes', 'het katje slaapt in de zetel', 'de auto rijdt op de weg', 'de bus rijdt op de weg', 'de auto rijdt naar de garage', 'de bus rijdt naar de halte'];
const EW13 = ['kat', 'hond', 'katje', 'auto', 'bus'], EK13 = ['eet', 'slaapt', 'blaft', 'rijdt', 'brokjes', 'vis', 'vlees', 'zetel', 'weg', 'garage', 'halte'];
const buur13 = (z, i, r = 2) => z.map((_, j) => j).filter(j => j !== i && Math.abs(j - i) <= r);
const EV13 = Object.fromEntries(EW13.map(w => [w, EK13.map(k => som13(EMB13.map(s => { const z = s.split(' ').filter(x => !STOP13.includes(x)), i = z.indexOf(w); return i < 0 ? 0 : buur13(z, i).filter(j => z[j] === k).length; })))]));

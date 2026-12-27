# Artificiële intelligentie · interactief

Interactieve uitwerkingen bij de oefenzittingen van het vak *Artificiële intelligentie*.

Online: https://codebywout.github.io/ai-interactief/

## Lokaal bekijken

```
node serve.js
```

Open daarna http://localhost:8766. Stoppen met Ctrl+C.

## Een nieuwe versie online zetten

```
git add -A
git commit -m "Korte beschrijving van de wijziging"
git push
```

GitHub Actions bouwt de site dan automatisch en zet ze op GitHub Pages. De voortgang zie je in het tabblad **Actions**.

## Opbouw

| Pad | Inhoud |
|---|---|
| `src/core.js` | lijst van oefenzittingen, menu, tabbladen, navigatie, stappenbediening (`speler`) en keuzeknoppen (`keuze`) |
| `src/oz1/` | oefenzitting 1; het nummer vooraan is dat van de opgave (`31-pad.js` is 3.1) |
| `src/bomen.js` | tekent gewogen grafen en zoekbomen, gedeeld door de oefenzittingen |
| `src/oz2/` | oefenzitting 2; `20-csp.js` tekent constraintgrafen |
| `src/oz3/` | oefenzitting 3 |
| `src/oz4/` | oefenzitting 4; `00-logica.js` leest formules en maakt waarheidstabellen |
| `src/ontwerp.css` | design system naar Fluent 2 (kleuren, maten, knoppen), licht en donker volgens het toestel |
| `src/styles.css` | opmaak van de site, met de variabelen uit `ontwerp.css` |
| `src/iconen.js` | symbolen |
| `src/shell.html` | paginaschil |
| `build.js` | voegt alles samen tot `dist/index.html` |
| `serve.js` | lokale server |

## Een opgave toevoegen

1. Maak een bestand in `src/ozN/` dat `registerOpgave({ id, zitting, nr, titel, tabs })` oproept.
2. Is het een nieuwe oefenzitting? Zet `'ozN'` dan in `ZITTINGEN` in `build.js`.

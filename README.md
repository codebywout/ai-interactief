# Artificiële intelligentie · interactief

Interactieve uitwerkingen bij de lessen en oefenzittingen van het vak *Artificiële intelligentie*.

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
| `src/core.js` | lijst van oefenzittingen, menu, tabbladen, navigatie, stappenbediening (`speler`, blijft bovenaan staan zolang de demo in beeld is) en keuzeknoppen (`keuze`) |
| `src/vast.js` | houdt blokken even hoog bij elke stap, schuif of keuze, zodat niets verspringt (`Vast.plan`, `Vast.schuif`) |
| `src/les.js` | bouwstenen van het handboek: `deel` (één pagina van een les), `tekst`, `kader`, `demo` en `check` |
| `src/zoeken.js` | gedeeld door de lessen over zoeken: gerichte grafen, de kaart van Roemenië en de 8-puzzel |
| `src/doolhof.js` | doolhof van les 2 en 3: tekenen, stap voor stap zoeken en voorspellen |
| `src/logica.js` | gedeeld door les 5 en oefenzitting 4: formules lezen, uitrekenen en in een truth table zetten |
| `src/termen.js`, `src/predicaten.js` | gedeeld door les 6 en oefenzitting 5: terms, unification, clauses en bewijzen; en formules in first-order logic lezen, uitrekenen en omzetten naar clausal form |
| `src/les1/` … `src/les14/` | lessen 1 (inleiding), 2 (zoeken 1), 3 (zoeken 2), 4 (constraints), 5 (propositional logic), 6 (first-order logic), 7 (Bayesian networks), 8 (Bayesian learning), 9 (Markov decision processes), 10 (reinforcement learning), 11 (machine learning), 12 (neural networks), 13 (language models) en 14 (het AI-debat), met nummer −19 tot −6 zodat ze eerst in het menu staan; `0x-….js` zijn gedeelde figuren en demo’s, de rest zijn de delen in leesvolgorde |
| `src/games/` | zelfstudie over spelbomen en games, tussen les 4 en les 5 in het menu (zie `ZELFSTUDIE` in `src/les.js`); `00-spellen.js` bevat lucifers, Vier op een rij en Monte Carlo tree search |
| `src/spelboom.js` | minimax en alpha-beta pruning op een boom, gedeeld door de zelfstudie en oefenzitting 3 |
| `src/mcts.js` | het lucifersspel, UCB1 en Monte Carlo tree search, gedeeld door de zelfstudie en oefenzitting 3 |
| `src/oz1/` | oefenzitting 1; het nummer vooraan is dat van de opgave (`31-pad.js` is 3.1) |
| `src/bomen.js` | tekent gewogen grafen en zoekbomen, gedeeld door de oefenzittingen |
| `src/oz2/` | oefenzitting 2; `20-csp.js` tekent constraintgrafen |
| `src/oz3/` | oefenzitting 3 |
| `src/oz4/` | oefenzitting 4 |
| `src/oz5/` … `src/oz12/` | oefenzitting 5 tot 12 |
| `src/extra/` | extra oefenzitting over kansrekenen (nummer 13 in het menu) |
| `src/examen/` | examenvragen per onderwerp en een proefexamen (nummer 20 en 21 in het menu); `00-motor.js` kijkt na met giscorrectie en bewaart antwoorden in de browser, `05-bouwers.js` maakt vragen uit gegevens en berekent zelf het antwoord en de uitleg |
| `src/hulp.js` | gedeeld vanaf oefenzitting 5: tabellen, stappen, vragen, schuifregelaars, Bayesiaanse netwerken en grafieken |
| `src/elimineer.js` | variabele-eliminatie, voor oefenzitting 6 en 7 |
| `src/nn.js` | speeltuin met een klein neuraal netwerk, voor oefenzitting 10 en 12 |
| `src/zoekbalk.js` | zoekbalk rechtsboven: leest bij het eerste gebruik de tekst van alle pagina's en springt naar het gekozen stuk |
| `src/ontwerp.css` | design system naar Fluent 2 (kleuren, maten, knoppen), licht en donker volgens het toestel |
| `src/styles.css` | opmaak van de site, met de variabelen uit `ontwerp.css` |
| `src/iconen.js` | symbolen |
| `src/shell.html` | paginaschil |
| `build.js` | voegt alles samen tot `dist/index.html` |
| `serve.js` | lokale server |

## Een opgave toevoegen

1. Maak een bestand in `src/ozN/` dat `registerOpgave({ id, zitting, nr, titel, tabs })` oproept.
2. Is het een nieuwe oefenzitting? Zet `'ozN'` dan in `ZITTINGEN` in `build.js`.

## Een examenvraag toevoegen

Zet de vraag in `src/examen/` bij het juiste `thema(…)`. Gebruik waar het kan een bouwer uit `05-bouwers.js`, bijvoorbeeld `boomvraag('boom3', [[[6, 3], [11, 7]], …])`: die berekent het antwoord zelf. Anders schrijf je `{ id, titel, html, delen }`, met delen zoals `wa(uitspraak, juist, uitleg)`, `vul(vraag, velden, punten, uitleg)` en `open(vraag, punten, modelantwoord)`. Elke `id` is uniek, want daaronder worden de antwoorden bewaard.

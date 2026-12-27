/* Les 1 · Wat is AI? De vier benaderingen. */
(() => {
  function bouw(root) {
    vak(root, 'Vier manieren om naar AI te kijken', '<p>Gaat het om <b>denken</b> of om <b>handelen</b>? En is de maatstaf de <b>mens</b>, met al zijn fouten, of wat <b>rationeel</b> is?</p>');
    plaatsSpel(root, 'Leg elk voorbeeld in een vak', [
      ['dm', 'Denken als een mens'], ['dr', 'Rationeel denken'], ['hm', 'Handelen als een mens'], ['hr', 'Rationeel handelen'],
    ], [
      { t: 'Een machine slaagt voor de Turingtest', v: 'hm', u: 'De ondervrager merkt niet dat hij met een machine praat. Enkel het gedrag telt.' },
      { t: 'Een model maakt dezelfde denkfouten als proefpersonen', v: 'dm', u: 'Dat is cognitieve wetenschap: denken zoals een mens is hier belangrijker dan juist denken.' },
      { t: 'Een programma leidt met logica geldige conclusies af', v: 'dr', u: 'Dat zijn de “wetten van het denken”. Naast logica kan het ook met kansen.' },
      { t: 'Een agent kiest de actie met het hoogste verwachte nut', v: 'hr', u: 'Dat is de rationele agent, de kijk van dit vak.' },
    ]);
    vragen(root, 'Vragen', [
      ['Wat is een rationele agent?', 'Een agent die handelt om zijn doel te bereiken, op basis van wat hij waarneemt en gelooft. Hij <b>maximaliseert het verwachte nut</b>. Dat kan ook met onvolledige informatie.'],
      ['Moet je rationeel denken om rationeel te handelen?', 'Niet altijd. Het helpt vaak, maar je hand van een hete kachel trekken is rationeel zonder dat je erover nadenkt.'],
      ['Wat heeft een vliegtuig met AI te maken?', 'Een vliegtuig vliegt zonder een vogel na te doen. Zo kan een machine ook iets intelligents doen zonder het menselijke denken na te bootsen.'],
      ['Wat is het probleem van value alignment?', 'Het doel dat je de machine geeft, moet overeenkomen met wat mensen echt willen.'],
    ]);
  }
  registerOpgave({ id: 'les1-ai', zitting: -19, nr: '1', titel: 'Wat is AI?', tabs: [{ id: 'benaderingen', titel: 'Vier benaderingen', bouw }] });
})();

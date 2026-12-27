/* Les 1 · deel 8: begrip toetsen */
deel(1, 8, 'begrip', 'Begrip toetsen', {
  lead: 'Zeven vragen over de hele les. Een fout antwoord kost niets: lees de uitleg en probeer opnieuw.',
  bron: 'Les 1 herhaald',
  bouw(root) {
    quiz(root, 'Meerkeuze', [
      { v: 'Welke kijk op AI volgt dit vak?', juist: 3, uitleg: 'De rational agent maximaliseert zijn verwachte prestatie.', opties: [['Thinking humanly'], ['Acting humanly'], ['Thinking rationally'], ['Acting rationally']] },
      { v: 'Wat was de belangrijkste oorzaak van de AI-winter rond 1988?', juist: 1, uitleg: 'De verwachtingen waren te hoog, en de systemen konden niet leren of met onzekerheid omgaan.', opties: [['Neural networks hadden te veel data nodig'], ['Expert systems maakten hun beloftes niet waar'], ['Computers werden te duur']] },
      { v: 'Wat is het verschil tussen een agent function en een agent program?', juist: 0, uitleg: 'Eén functie kan door veel verschillende programma’s uitgevoerd worden.', opties: [['De functie beschrijft het gedrag, het programma voert het uit'], ['De functie is de code, het programma is de tabel'], ['Er is geen verschil']] },
      { v: 'Een rational agent …', juist: 2, uitleg: 'Het gaat om de verwachting, met wat hij weet.', opties: [['… maakt nooit fouten'], ['… kent de gevolgen van al zijn acties'], ['… kiest wat naar verwachting het best is']] },
      { v: 'Backgammon speel je met dobbelstenen. Beide spelers zien het hele bord. Dit is …', juist: 1, uitleg: 'Je ziet alles, maar de worp is toeval.', opties: [['fully observable en deterministic'], ['fully observable en stochastic'], ['partially observable en stochastic']] },
      { v: 'Wanneer volstaat een simple reflex agent?', juist: 0, uitleg: 'Anders mist hij informatie die hij had moeten onthouden.', opties: [['Als het huidige percept genoeg zegt om juist te kiezen'], ['Als de omgeving partially observable is'], ['Als er meerdere doelen zijn']] },
      { v: 'Twee routes bereiken het doel, maar de ene is veiliger. Welke agent kan daartussen kiezen?', juist: 2, uitleg: 'Een doel zegt enkel ja of nee. Utility kan je vergelijken.', opties: [['Reflex agent'], ['Goal-based agent'], ['Utility-based agent']] },
    ]);
    vragen(root, 'Leg uit in eigen woorden', [
      ['Waarom is “veiligheid” als enig doel voor een zelfrijdende auto een slecht idee?', 'De auto blijft dan best stilstaan. Het doel komt niet overeen met wat we echt willen. Dat is het value-alignmentprobleem.'],
      ['Waarom moet de maatstaf van de critic buiten de agent liggen?', 'Anders kan de agent de maatstaf aanpassen aan zijn eigen gedrag, in plaats van zijn gedrag te verbeteren.'],
      ['Een omgeving is known, maar partially observable. Geef een voorbeeld.', 'Een kaartspel zoals patience: je kent de regels, maar je ziet de omgekeerde kaarten niet.'],
    ]);
  },
});

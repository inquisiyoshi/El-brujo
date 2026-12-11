// Datos narrativos y de balance. Puedes editar este archivo para ampliar el juego.
const SCHOOLS = {
  wolf:{name:"Escuela del Lobo",desc:"Equilibrio entre espada, señales y adaptación. Una tradición asociada a Kaer Morhen.",bonus:"Equilibrio",health:100,stamina:100,damage:15},
  cat:{name:"Escuela del Gato",desc:"Movilidad, precisión y ataques rápidos. Su estilo favorece el riesgo y la velocidad.",bonus:"Agilidad",health:90,stamina:115,damage:18},
  bear:{name:"Escuela del Oso",desc:"Resistencia, defensa y golpes contundentes. Ideal para soportar enfrentamientos largos.",bonus:"Resistencia",health:125,stamina:90,damage:17},
  griffin:{name:"Escuela del Grifo",desc:"Estudio, disciplina y dominio de las señales. Sus técnicas favorecen la magia.",bonus:"Señales",health:100,stamina:105,damage:13},
  viper:{name:"Escuela de la Víbora",desc:"Precisión, preparación y uso táctico de venenos y espadas.",bonus:"Precisión",health:95,stamina:105,damage:19},
  manticore:{name:"Escuela de la Mantícora",desc:"Conocimiento alquímico y preparación minuciosa antes de cada cacería.",bonus:"Alquimia",health:100,stamina:100,damage:15}
};
const SIGNS = [
  {name:"Aard",description:"Una onda telequinética que empuja a los enemigos.",cost:18},
  {name:"Igni",description:"Una llamarada que hiere a los enemigos cercanos.",cost:22},
  {name:"Yrden",description:"Una trampa que ralentiza a los enemigos próximos.",cost:20},
  {name:"Quen",description:"Un escudo que absorbe parte del siguiente daño.",cost:25},
  {name:"Axia",description:"Una descarga mental que aturde brevemente a un enemigo.",cost:20}
];
const DIALOGUES = {
  alda:[
    "No eres de por aquí, ¿verdad? Desde hace tres noches algo ronda los campos. Los perros no dejan de aullar.",
    "Mi hermano vio huellas junto al viejo camino. Eran demasiado grandes para un lobo... y olían a tumba.",
    "Si de verdad eres brujo, revisa el bosque al este. Te pagaré cuando regreses. No tenemos mucho, pero tenemos esperanza."
  ],
  guard:[
    "Mantén tu espada cerca, forastero. La niebla trae cosas que no deberían caminar bajo el sol.",
    "Vi a dos figuras cerca del molino. Una parecía arrastrarse. La otra... caminaba como un hombre."
  ]
};

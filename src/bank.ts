import { shuffle, type Question } from "./engine.ts";
const skills = [
  "Gramática",
  "Vocabulario",
  "Lectura",
  "Escritura",
  "Escucha",
  "Inglés técnico",
];
export { skills };
// Enunciado, solución, explicación, distractores opcionales. Para audio, la consigna es la frase hablada.
type Item = [number, string, string, string, ...string[]];
const bank: Item[][] = [
  [
    [
      1,
      "Llegás al laboratorio a las 9 de la mañana. ¿Cómo saludás?",
      "Good morning",
      "Morning es mañana. Good night se usa al despedirse para dormir.",
      "Good night",
      "See you",
    ],
    [
      3,
      "Traducí con My name · Mi nombre es Lee",
      "My name is Lee",
      "My name es el sujeto singular y necesita is antes del nombre.",
    ],
    [
      4,
      "Hi, I am Kim from support.",
      "Kim trabaja en soporte",
      "From indica procedencia o equipo. Support significa soporte.",
      "Kim pide soporte",
      "Kim se despide",
    ],
    [
      2,
      "Hi, I’m Jo. Meet Ari, our new tester. ¿Quién se presenta como hablante?",
      "Jo",
      "I’m equivale a I am. Meet introduce a otra persona.",
      "Ari",
      "No se sabe",
    ],
    [
      5,
      "¿Qué frase presenta a un compañero del equipo?",
      "This is my teammate",
      "This is presenta a otra persona. Teammate significa compañero de equipo.",
      "I am your teammate",
      "See you tomorrow",
    ],
  ],
  [
    [
      0,
      "Kai and I share a laptop. ___ share a laptop.",
      "We",
      "Al incluirte en el grupo usá we, primera persona plural.",
      "They",
      "It",
    ],
    [
      1,
      "Elegí el pronombre para dos servidores.",
      "They",
      "They también reemplaza objetos en plural. It es singular.",
      "It",
      "He",
    ],
    [
      3,
      "Reescribí con pronombre · The app is ready",
      "It is ready",
      "Una aplicación es un objeto singular, por eso se reemplaza por it.",
    ],
    [
      2,
      "You and I write tests. Leo and Bea run them. ¿A qué se refiere them?",
      "tests",
      "Them reemplaza el objeto plural que se ejecuta, los tests.",
      "Leo and Bea",
      "You and I",
    ],
    [
      0,
      "Corregí solo el pronombre sujeto · Us are developers",
      "We",
      "Us se usa como objeto. Como sujeto corresponde we.",
    ],
  ],
  [
    [
      0,
      "The servers ___ online.",
      "are",
      "Servers es plural y se combina con are.",
    ],
    [
      4,
      "The database is ready but the servers are not.",
      "Solo la base está lista",
      "But marca contraste. Are not niega que los servidores estén listos.",
      "Todo está listo",
      "Solo los servidores están listos",
    ],
    [
      3,
      "Corregí la oración completa · My teammates is busy",
      "My teammates are busy",
      "Teammates está en plural. El verbo debe concordar con are.",
    ],
    [
      5,
      "Estado del servicio · The API is down. ¿Qué significa?",
      "La API está caída",
      "Is expresa un estado. Down indica indisponibilidad en este contexto.",
      "La API está actualizada",
      "La API está disponible",
    ],
    [
      0,
      "Ordená para preguntar si el servidor está listo",
      "Is the server ready",
      "Para preguntar con be, colocá is antes del sujeto.",
    ],
  ],
  [
    [
      1,
      "Escribí 12 en inglés.",
      "twelve",
      "Twelve tiene una forma propia. La terminación teen empieza en thirteen.",
    ],
    [
      2,
      "There are twenty tickets. Five are closed. ¿Cuántos siguen abiertos?",
      "15",
      "Twenty son veinte y five son cinco. Restá los cerrados.",
    ],
    [
      4,
      "The meeting starts at thirteen, not thirty.",
      "13",
      "Thirteen termina en teen y significa trece. Thirty significa treinta.",
      "30",
      "3",
    ],
    [
      5,
      "Build 42 failed twice. ¿Cuántas veces falló?",
      "2",
      "Twice indica dos veces. 42 identifica la compilación.",
    ],
    [
      3,
      "Escribí en inglés la cantidad 16, sin cifras.",
      "sixteen",
      "Six más teen forma sixteen. Sixty es sesenta.",
    ],
  ],
  [
    [
      0,
      "We need ___ engineer. Usá un artículo indefinido.",
      "an",
      "Engineer empieza con sonido vocálico y necesita an.",
    ],
    [
      3,
      "Traducí usando file · Abrí el archivo (orden)",
      "Open the file",
      "El imperativo empieza con open. El archivo específico lleva the.",
    ],
    [
      0,
      "Corregí solo el artículo · an user",
      "a",
      "User empieza con el sonido consonántico de you. Importa el sonido inicial.",
    ],
    [
      2,
      "I found a bug. The bug blocks login. ¿Por qué cambia el artículo?",
      "Es el mismo error",
      "A presenta algo nuevo. The recupera una referencia ya conocida.",
      "Es otro error",
      "Es plural",
    ],
    [
      5,
      "Elegí el artículo indefinido para ___ HTML file (leé la H como aitch).",
      "an",
      "Aitch empieza con un sonido de vocal, aunque la letra sea consonante.",
    ],
  ],
  [
    [
      1,
      "¿Qué necesitás para cargar una laptop sin batería?",
      "A charger",
      "Charge significa cargar. Charger es el dispositivo que carga la batería.",
      "A keyboard",
      "A desk",
    ],
    [
      4,
      "Please bring water and leave the coffee here.",
      "Llevar agua",
      "Bring pide traer. Leave here indica dejar en este lugar.",
      "Llevar café",
      "Traer ambas bebidas",
    ],
    [
      2,
      "I left my keys at home, so I cannot open the office. ¿Qué impide entrar?",
      "Faltan las llaves",
      "So introduce la consecuencia de dejar las llaves en casa.",
      "La oficina está llena",
      "Se rompió la puerta",
    ],
    [
      3,
      "Ordená para pedir un cable de repuesto",
      "I need a spare cable",
      "Spare significa de repuesto y se coloca antes del sustantivo cable.",
    ],
    [
      1,
      "Traducí al español en dos palabras · wireless keyboard",
      "teclado inalámbrico",
      "Wireless significa sin cables. En español el adjetivo suele ir después de teclado.",
    ],
  ],
  [
    [
      0,
      "My team lead ___ (check) the logs daily.",
      "checks",
      "El sujeto es una persona singular. En presente simple agregá s.",
    ],
    [
      5,
      "The script runs every hour. ¿Con qué frecuencia se ejecuta?",
      "Cada hora",
      "Runs significa se ejecuta y every hour indica frecuencia.",
      "Una vez al día",
      "Durante una hora",
    ],
    [
      3,
      "Corregí la oración completa · She fix bugs every day",
      "She fixes bugs every day",
      "Los verbos terminados en x agregan es en tercera persona singular.",
    ],
    [
      4,
      "We usually deploy on Fridays, but today we only test.",
      "Hoy solo hacemos pruebas",
      "Usually marca el hábito. But introduce una excepción para hoy.",
      "Hoy publicamos",
      "Siempre probamos los viernes",
    ],
    [
      2,
      "Max reviews code before he merges it. What happens first?",
      "Code review",
      "Before indica que la revisión ocurre antes de integrar los cambios.",
      "Merge",
      "Deployment",
    ],
  ],
  [
    [
      0,
      "___ your laptop work? (presente simple)",
      "Does",
      "Laptop es singular. Para preguntar con work usá does seguido del sujeto.",
    ],
    [
      3,
      "Ordená para preguntar si trabajan desde casa",
      "Do they work from home",
      "Con they usá do al principio y el verbo base después del sujeto.",
    ],
    [
      2,
      "I do not work on Sundays unless there is an emergency. ¿Cuándo trabajo un domingo?",
      "En una emergencia",
      "Unless equivale a a menos que. Introduce la excepción.",
      "Todos los domingos",
      "Nunca",
    ],
    [
      0,
      "Corregí sin contracciones · He does not uses Git",
      "He does not use Git",
      "Does ya lleva la marca de tercera persona. Use queda en forma base.",
    ],
    [
      4,
      "Does the app save drafts? No, it only saves published posts.",
      "Solo guarda publicaciones",
      "Only limita lo que se guarda. Drafts son borradores y la respuesta es negativa.",
      "Guarda borradores",
      "No guarda nada",
    ],
  ],
  [
    [
      5,
      "File not found. ¿Qué revisarías primero?",
      "La ruta del archivo",
      "Not found indica que el sistema no encontró el recurso en la ubicación indicada.",
      "El brillo",
      "El idioma",
    ],
    [
      1,
      "Traducí al español con una palabra · folder",
      "carpeta",
      "Una folder agrupa archivos. File significa archivo.",
    ],
    [
      5,
      "Permission denied while writing. El archivo existe. ¿Qué falta comprobar?",
      "Permisos de escritura",
      "Denied señala un rechazo y writing especifica la operación de escritura.",
      "La extensión",
      "El tamaño de la pantalla",
    ],
    [
      4,
      "Back up the folder before you delete the files.",
      "Primero hacer una copia",
      "Back up es crear un respaldo. Before indica que debe hacerse antes de borrar.",
      "Primero borrar",
      "Solo abrir la carpeta",
    ],
    [
      3,
      "Ordená la instrucción para reiniciar después de actualizar",
      "Restart the server after the update",
      "El imperativo comienza con restart. After significa después de.",
    ],
  ],
];
export const notes = [
  "Good morning se usa por la mañana. I’m abrevia I am. This is presenta a alguien. Meet significa conocé. From support significa del equipo de soporte y teammate es compañero de equipo.",
  "It reemplaza un objeto singular. Para objetos plurales usá they como sujeto y them como objeto. We es sujeto y us es objeto. Share significa compartir.",
  "Are not niega un estado plural. Para preguntar invertí sujeto y verbo. Is the server ready? significa ¿Está listo el servidor? Down indica que un servicio está caído y busy significa ocupado.",
  "Twelve es 12, thirteen es 13 y sixteen es 16. Twenty es 20 y thirty es 30. Twice significa dos veces. Closed indica cerrado.",
  "El sonido inicial decide entre a y an. User empieza como you, pero la H inglesa se pronuncia aitch. Usá the al volver a mencionar algo. Engineer significa profesional de ingeniería.",
  "Charger es cargador, wireless keyboard significa teclado inalámbrico. Bring pide traer y leave indica dejar. Spare se usa antes del objeto para indicar que es de repuesto.",
  "Check significa revisar. Con he o she, fix cambia a fixes. Run se usa para ejecutar. Usually marca hábitos, before significa antes y deploy es publicar una versión.",
  "From home significa desde casa. Unless expresa una excepción. Only significa solo y draft es borrador. En does not use, el auxiliar ya marca la tercera persona.",
  "Folder es carpeta. Not found sugiere revisar la ruta y permission denied indica falta de permisos. Back up significa hacer un respaldo, restart es reiniciar y after indica después de.",
];
export function item(id: number, index: number): Question {
  const [s, text, answer, why, ...options] = bank[id][index];
  const audio = s === 4 ? text : "";
  const order = text.startsWith("Ordená");
  return {
    id,
    skill: skills[s],
    prompt: audio ? "Escuchá e interpretá el mensaje" : text,
    answer,
    why,
    audio,
    kind: audio
      ? "listen"
      : order
        ? "order"
        : options.length
          ? "pick"
          : "write",
    options: shuffle(
      order ? answer.split(" ") : options.length ? [answer, ...options] : [],
    ),
  };
}

// Situaciones de transferencia para la última ronda y la práctica avanzada.
const cases: Item[] = [
  [
    2,
    "Hi, I’m Devon, covering for Mia while she’s on leave. Please send urgent requests to me instead. ¿A quién le corresponde atender una urgencia hoy?",
    "Devon",
    "Covering for significa reemplazar temporalmente. Me se refiere a Devon, quien firma el mensaje.",
    "Mia",
    "A ninguno hasta que vuelva Mia",
  ],
  [
    3,
    "Evitá repetir los dos nombres. Reescribí la oración completa con dos pronombres · The developers review the changes",
    "They review them",
    "Los desarrolladores son el sujeto plural (they). Los cambios reciben la acción, así que usá el pronombre objeto them.",
  ],
  [
    0,
    "Corregí solo el verbo · Neither of these two updates are compatible with our server. Usá concordancia singular formal.",
    "is",
    "Neither indica que ninguna de las dos sirve. En registro formal el núcleo singular neither rige is aunque updates esté cerca.",
  ],
  [
    4,
    "We used to get forty alerts per day. Since the patch we get fourteen.",
    "Ahora llegan catorce alertas",
    "Used to describe el pasado. Since the patch marca la situación actual. Fourteen termina en teen, a diferencia de forty.",
    "Ahora llegan cuarenta alertas",
    "Ahora llegan cuatro alertas",
  ],
  [
    1,
    "En una revisión te piden “a workaround, not a permanent fix”. ¿Qué esperan?",
    "Una solución provisional",
    "Workaround permite esquivar un problema sin corregir su causa. A presenta una solución todavía sin especificar.",
    "Una corrección definitiva",
    "Una lista de causas",
  ],
  [
    3,
    "Ordená el pedido de préstamo de un cargador hasta mañana",
    "Could I borrow your charger until tomorrow",
    "Could I suaviza el pedido. Borrow significa recibir algo prestado. Until introduce el límite temporal.",
  ],
  [
    4,
    "We normally merge after lunch, unless the build fails. Today the build failed.",
    "Hoy se aplica la excepción",
    "Normally expresa la rutina y unless introduce la condición que la interrumpe. Failed confirma que ocurrió.",
    "Hoy se integra como siempre",
    "Siempre se integra antes del almuerzo",
  ],
  [
    0,
    "Corregí la pregunta indirecta completa, sin contracciones · Do you know why does the server restart?",
    "Do you know why the server restarts",
    "La pregunta principal ya lleva do. Después de why usá sujeto y verbo en orden afirmativo, con s para the server.",
  ],
  [
    5,
    "Deployment aborted. Migration completed, but health checks timed out. Do not retry until the database is reachable. ¿Qué hay que hacer antes de reintentar?",
    "Verificar que la base responda",
    "Timed out indica que se agotó el tiempo de espera. Until exige recuperar la conectividad. La migración ya terminó.",
    "Volver a ejecutar la migración",
    "Reintentar inmediatamente",
  ],
];
cases.forEach((entry, id) => bank[id].push(entry));
export const advancedNotes = [
  "Cover for significa reemplazar a alguien. On leave indica licencia e instead marca una sustitución.",
  "En una oración con dos plurales, they realiza la acción y them la recibe. Review significa revisar.",
  "En registro formal, neither of (ninguno de los dos) concuerda con is aunque el grupo siguiente sea plural.",
  "Forty es 40 y fourteen es 14. Used to describe un hábito anterior y since indica desde cuándo cambió.",
  "Workaround es una solución provisional. Permanent fix corrige el problema de forma definitiva.",
  "Could I borrow…? pide algo prestado con cortesía. Until introduce el límite de tiempo.",
  "Unless significa a menos que. Merge es integrar cambios y build failed indica que falló la compilación.",
  "En una pregunta indirecta como Do you know why it works?, el auxiliar va al principio y después de why va el sujeto seguido del verbo.",
  "Timed out indica espera agotada. Reachable significa accesible. Do not retry until… pide esperar hasta que se cumpla una condición.",
];

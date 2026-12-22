// Identificador persistente, nivel, objetivo, regla, tres pares, situación,
// solución, dos distractores y una oración para corregir con el primer modelo.
const source = `
16|A0|Reconocer colores|El color va antes del objeto. Red es rojo, blue es azul y green es verde.|a red car|un auto rojo|a blue pen|una lapicera azul|a green bag|un bolso verde|Choose the green bag, not the blue one. ¿Qué color buscás?|Verde|Azul|Rojo|a car red
17|A0|Seguir instrucciones|El imperativo empieza con el verbo. Open abre, close cierra y wait pide esperar.|Open the door|Abrí la puerta|Close the window|Cerrá la ventana|Wait here|Esperá acá|Close the window and then wait here. ¿Qué hacés primero?|Cerrar la ventana|Esperar|Abrir la puerta|Opens the door
18|A1|Describir rutinas|Every day indica hábito. Con he o she agregá s al verbo. At introduce la hora.|She works at six|Ella trabaja a las seis|I walk every day|Camino todos los días|We study at night|Estudiamos de noche|Leo works at six but studies at night. What does he do at night?|He studies|He walks|He works|She work at six
19|A1|Ubicar objetos|Usá on para una superficie, under para debajo e in para dentro.|It is on the desk|Está sobre el escritorio|It is in the box|Está dentro de la caja|It is under the bed|Está debajo de la cama|The keys are in the box on the desk. ¿Qué abrís para sacar las llaves?|La caja|El escritorio|La puerta|It are on the desk
20|A1|Hablar de la familia|My indica posesión. En una afirmación con una sola persona usá has en lugar de have.|My sister has a dog|Mi hermana tiene un perro|My parents cook together|Mis padres cocinan juntos|My brother reads|Mi hermano lee|My sister has a dog. My brother walks it. Who owns the dog?|My sister|My brother|My parents|My sister have a dog
21|A1|Expresar preferencias|Después de enjoy usá la forma en -ing. Prefer A to B indica preferencia por A.|I enjoy dancing|Disfruto bailar|I prefer tea to coffee|Prefiero el té al café|I like swimming|Me gusta nadar|I like tea but prefer coffee to tea. What should you offer first?|Coffee|Tea|Water|I enjoy dance
22|A1|Pedir ayuda con cortesía|Could you introduce un pedido amable. Usá el verbo sin to. Sure expresa aceptación.|Could you help me|¿Podrías ayudarme?|Could you repeat that|¿Podrías repetir eso?|Sure, no problem|Claro, sin problema|A: Could you repeat that? B: ___ Elegí una respuesta afirmativa.|Sure, no problem|Sorry, I cannot|What time is it|Could you to help me
23|A2|Contar hechos pasados|Yesterday marca un pasado cerrado. Go cambia a went. Después de did usá la forma base.|We went home|Fuimos a casa|They arrived yesterday|Llegaron ayer|Did you call|¿Llamaste?|We went home before the show started. Did we see the show there?|No, we left early|Yes, we stayed|It started yesterday|We goed home
24|A2|Describir una interrupción|Was o were más verbo en -ing presenta el fondo. When introduce el hecho puntual.|We were cooking|Estábamos cocinando|She was reading|Ella estaba leyendo|The phone rang|Sonó el teléfono|The phone rang while we were cooking. What was already happening?|Cooking|A phone call|Dinner was over|We was cooking
25|A2|Explicar planes|Be going to más verbo expresa intención previa. Will puede expresar una decisión inmediata.|I am going to travel|Voy a viajar|We are going to move|Vamos a mudarnos|I will help you|Te ayudaré|The tickets are booked. We ___ visit Lima. ¿Qué forma marca un plan previo?|are going to|going to|are go to|I am going travel
26|A2|Comparar opciones|Usá -er con adjetivos cortos y more con largos. The fastest indica el máximo del grupo.|This train is faster|Este tren es más rápido|It is more expensive|Es más caro|This is the cheapest|Este es el más barato|A is cheaper than B. C is cheaper than A. Which is the cheapest?|C|A|B|This train is more faster
27|A2|Distinguir consejos y obligaciones|Should aconseja, must exige y must not prohíbe. Después de un modal va el verbo base.|You should rest|Deberías descansar|You must register|Debés registrarte|You must not enter|No debés entrar|You should bring water but you must carry ID. What is required?|ID|Water|Both|You should to rest
28|A2|Resolver un viaje|A single ticket cubre la ida. Return incluye la vuelta. From indica origen y to destino.|A ticket to York|Un pasaje a York|A return ticket|Un pasaje de ida y vuelta|Which platform|¿Qué andén?|A: Are you coming back today? B: Yes. A: Then you need ___ .|a return ticket|a single ticket|a platform|A ticket at York
29|A2|Hablar de experiencias|Have o has más participio conecta la experiencia con el presente. Yet suele ir al final de preguntas y negativas.|She has visited Rome|Ella ha visitado Roma|I have never flown|Nunca he volado|Have you finished yet|¿Ya terminaste?|I have never flown but I have taken a train. Which experience is new to me?|Flying|Taking a train|Both|She have visited Rome
30|A2|Coordinar una reunión|Can we sugiere una acción conjunta. Usá on con días y at con horas. Postpone significa aplazar.|Can we meet on Friday|¿Podemos reunirnos el viernes?|I am free at noon|Estoy libre al mediodía|Please postpone the meeting|Por favor aplazá la reunión|We cannot meet on Friday. Can we meet on Monday instead? ¿Qué día proponen ahora?|Monday|Friday|Sunday|Can we meet in Friday
31|B1|Elegir el tiempo según el contexto|Con fechas cerradas usá pasado simple. Since marca el inicio de una situación todavía vigente.|I moved here in May|Me mudé acá en mayo|I have lived here since May|He vivido acá desde mayo|We met last year|Nos conocimos el año pasado|I joined in June and still work here. Which sentence stresses continuity?|I have worked here since June|I have worked here last June|I work here yesterday|I have moved here in May
32|B1|Prever consecuencias|En una condición futura posible usá if más presente y will en la consecuencia.|If it rains, we will stay|Si llueve, nos quedaremos|If you ask, I will explain|Si preguntás, te explicaré|We will leave if it stops|Nos iremos si para|If the weather improves, we will hike. It is still raining heavily. What is uncertain?|Whether we will hike|Whether it is raining|Whether we own boots|If it will rain, we will stay
33|B1|Narrar una experiencia|Usá had más participio para el hecho anterior a otro pasado. By the time fija el punto de referencia.|The film had already started|La película ya había empezado|We arrived late|Llegamos tarde|We missed the opening|Nos perdimos el comienzo|By the time I reached the station, the train had left. I called a taxi and reached the office at nine. What happened first?|The train left|I called a taxi|I arrived at work|The film had already start
34|B1|Sostener una opinión|In my opinion introduce una postura. Although marca contraste y because agrega una razón.|In my opinion, it works|En mi opinión, funciona|I agree with you|Estoy de acuerdo con vos|It helps because it saves time|Ayuda porque ahorra tiempo|Although remote work can feel lonely, I support it because it reduces travel. What is the main argument in favor?|Less commuting|More loneliness|Longer days|On my opinion, it works
35|B1|Expresar grados de certeza|Might indica posibilidad. Must expresa deducción fuerte y cannot descarta una hipótesis.|She might be busy|Puede que esté ocupada|He must be tired|Debe de estar cansado|It cannot be true|No puede ser cierto|The light is on but nobody answers. Which option leaves room for doubt?|They might be asleep|They must be asleep|They cannot be asleep|She might is busy
36|B1|Explicar procesos en pasiva|Be más participio centra la atención en el resultado. El auxiliar concuerda con el sujeto.|Orders are checked daily|Los pedidos se revisan a diario|The file was deleted|El archivo fue eliminado|Tea is grown here|Acá se cultiva té|Orders are checked daily. Damaged items are returned before payment. Which detail is missing?|Who checks the orders|How often checks happen|When returns happen|Orders is checked daily
37|B1|Interpretar documentación|Before establece un requisito previo. Otherwise introduce la consecuencia de ignorarlo. Retry significa volver a intentar.|Back up your files|Hacé una copia de tus archivos|Restart the service|Reiniciá el servicio|Retry the request|Volvé a intentar la solicitud|Error: configuration missing. Restore the backup before restarting the service. Otherwise the process will stop again. What should you do first?|Restore the backup|Restart immediately|Delete the backup|Backs up your files
38|B1|Proponer una solución profesional|Suggest admite una acción en -ing. Would you mind más -ing permite pedir colaboración con tacto.|I suggest checking the logs|Sugiero revisar los registros|Could we try again|¿Podríamos intentarlo otra vez?|Would you mind waiting|¿Te molestaría esperar?|A client reports slow uploads. The network looks fine, but the logs show repeated timeouts. We need evidence before changing settings. What is the best next step?|Investigate the timeouts|Change everything now|Ignore the report|I suggest to check the logs
39|B2|Revisar decisiones pasadas|El tercer condicional combina if más had y participio con would have y participio. Describe una alternativa irreal del pasado.|If we had known, we would have waited|Si lo hubiéramos sabido, habríamos esperado|I would have called|Habría llamado|Had I known, I would have stayed|De haberlo sabido, me habría quedado|Had the warning reached us earlier, we would have postponed the launch. The release went ahead as scheduled. What can we infer?|The warning came too late|The release was postponed|The team ignored a timely warning|If we would have known, we would have waited
40|B2|Informar con pasivas avanzadas|Is believed to señala una atribución. To have más participio sitúa el hecho antes de la creencia actual.|The data is believed to have leaked|Se cree que los datos se filtraron|The cause remains unknown|La causa sigue siendo desconocida|The flaw has been fixed|La falla ha sido corregida|The incident is thought to have affected a small number of accounts. An independent audit is still underway. Which headline preserves the uncertainty?|Some accounts may have been affected|All accounts compromised|Audit rules out any impact|The data is believed to has leaked
41|B2|Transmitir lo que alguien dijo|Al narrar desde el pasado, will suele pasar a would. En preguntas indirectas usá el orden de una afirmación.|She said she would resign|Dijo que renunciaría|He asked where I lived|Preguntó dónde vivía|They said they had finished|Dijeron que habían terminado|On Monday Maya said, “I will reply tomorrow.” On Friday a colleague reports her promise. Which date did Maya mean?|Tuesday|Saturday|Monday|She told she would resign
42|B2|Matizar argumentos|Admittedly concede una objeción. Nevertheless recupera la tesis. Distinguí una correlación de una prueba causal.|Admittedly, the sample was small|Hay que admitir que la muestra era pequeña|The findings suggest a trend|Los resultados sugieren una tendencia|Further research is needed|Hace falta más investigación|Users who chose reminders studied more often. Admittedly, they were also more motivated at baseline. Without random assignment, the impact of reminders remains unclear. Which conclusion is defensible?|Motivation may explain the difference|Reminders definitely caused the increase|Motivation was identical|Admittedly, the sample were small
43|B2|Conectar ideas en informes|Despite admite sustantivo o gerundio. Although introduce una oración. Consequently presenta un efecto.|Despite the delay, we finished|A pesar de la demora, terminamos|Although it rained, we played|Aunque llovió, jugamos|Consequently, costs rose|En consecuencia, subieron los costos|Demand fell sharply. ___, the company increased output to build inventory for the holiday season. Which connector signals an unexpected decision?|Nevertheless|Therefore|For instance|Despite of the delay, we finished
44|B2|Dominar phrasal verbs|Put off significa aplazar. Con un pronombre colocá el objeto entre verbo y partícula. Carry out significa ejecutar.|We put it off|Lo aplazamos|They carried out the audit|Realizaron la auditoría|We ruled it out|Lo descartamos|The team ruled out a hardware fault, carried out a review and put off the upgrade until May. What was delayed?|The upgrade|The review|The hardware diagnosis|We put off it
45|B2|Argumentar en una entrevista|Una respuesta sólida enlaza problema, acción y resultado. Take ownership of significa asumir responsabilidad. By más gerundio explica el método.|I took ownership of the issue|Asumí la responsabilidad del problema|I reduced delays by automating tests|Reduje demoras automatizando pruebas|We met the deadline|Cumplimos el plazo|Asked about leadership, a candidate says: “We missed two deadlines. I introduced shorter reviews and late deliveries fell by a third.” Which follow-up best tests the claim without assuming causation?|What other changes occurred during that period?|Why did the reviews fail?|Why were all deliveries late?|I took ownership on the issue
46|B2|Evaluar decisiones técnicas|Provided that impone una condición. Whereas contrasta alternativas. A trade-off implica sacrificar una ventaja para obtener otra.|We can proceed provided that tests pass|Podemos avanzar siempre que pasen las pruebas|The trade-off is acceptable|La contrapartida es aceptable|Latency fell whereas costs rose|La latencia bajó mientras que los costos subieron|A proposed cache halves response times but can serve outdated prices. The team approves deployment provided that price changes invalidate entries immediately. A nightly refresh is cheaper but leaves a gap. Which design meets the stated condition?|Invalidate entries on each price change|Refresh only at midnight|Retain cached prices indefinitely|We can proceed provided that tests passes
`;
export const additions = source
  .trim()
  .split("\n")
  .map((row) => {
    const [
      key,
      level,
      title,
      rule,
      a,
      b,
      c,
      d,
      e,
      f,
      prompt,
      answer,
      x,
      y,
      error,
    ] = row.split("|");
    return {
      id: Number(key),
      level,
      title,
      rule,
      pairs: [
        [a, b],
        [c, d],
        [e, f],
      ] as [string, string][],
      prompt,
      answer,
      choices: [answer, x, y],
      error,
    };
  });

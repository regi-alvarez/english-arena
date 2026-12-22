# Arquitectura

SPA de React y TypeScript estricto compilada por Vite. Tailwind aporta utilidades y style.css define los componentes visuales. Las fuentes se empaquetan localmente. Landscape dibuja una escena SVG determinista.

- main.tsx coordina navegación, perfil y estado. Dashboard y Quiz reciben datos por propiedades.
- content.ts contiene las unidades. engine.ts genera preguntas tipadas sin depender del DOM. Quiz maneja interacción, síntesis de voz y ciclo de partida.
- progress.ts calcula estadísticas, repaso, umbrales y récords a partir de intentos fechados. Desde v0.3.0 el historial incluye también la respuesta enviada.
- storage.ts implementa Repository con localStorage bajo english-arena:v2. La navegación y las partidas incompletas son efímeras.

El modo local es independiente de la sesión en la nube. El historial actual crece con cada respuesta y está limitado por la cuota del navegador.

## v0.2.0

Placement controla la elección inicial y el informe. Quiz comparte Exercise con el diagnóstico, incluida la alternativa de lectura. bank.ts aporta 54 casos con soluciones y explicaciones. assessment.ts selecciona ítems, recomienda temas y estima dominio con funciones independientes del navegador. progress.ts calcula recompensas y excluye exámenes y diagnósticos de los XP. El estado provisional del diagnóstico se confirma al solicitar el informe.

Repository<T> define lectura y guardado. progressStore recibe un adaptador de almacenamiento inyectable para las pruebas. Al cargar se prioriza english-arena:v2 y se admite v1 con los mismos índices. La siguiente escritura conserva v1 intacta. Los intentos sin origen conservan su puntuación histórica. Los datos se comparten solo dentro del mismo origen y perfil del navegador. Dos pestañas pueden sobrescribirse entre sí.

Desde v0.3.0 la sincronización usa una cola en memoria. Ver [modelo de datos y seguridad](SUPABASE.md).

## Enrutamiento estático

routes.ts traduce las rutas a pestañas y unidades. La URL usa numeración desde 1 dentro de cada sección. El almacenamiento mantiene los índices anteriores desde 0. La API History gestiona la navegación y popstate restaura la vista. Vercel reescribe únicamente las secciones admitidas y sus unidades. Al ampliar el catálogo, actualizá el enrutamiento, vercel.json y tests/routes.test.ts juntos. El estado transitorio de cada ejercicio se conserva en memoria.

## v0.3.0 · Cuentas y servicios

- Account.tsx controla sesión y perfil. Supabase Auth administra contraseñas, confirmación, recuperación y renovación de sesión. Gate protege todas las pantallas cuando se configura el cliente. El menú de cuenta abre /cuenta, /grupos y /lab. Al cambiar de usuario se vuelve a montar el árbol para descartar el estado anterior. La autorización efectiva se implementa en PostgreSQL.
- cloud.ts contiene el cliente, contratos TypeScript, llamadas remotas y mensajes. El código fuente se comprueba en modo estricto. Se usa skipLibCheck para omitir conflictos entre las declaraciones externas de WebAuthn del SDK y DOM y las referencias de Node en paquetes compartidos.
- useLearning.ts elige almacenamiento por navegador o cuenta y serializa escrituras. learning guarda un documento JSONB por usuario. state contiene intentos, respuestas, aciertos, fechas, recorrido, último diagnóstico, acreditaciones y récords. summary conserva la última estimación de habilidades, nivel, XP, racha y logros. La interfaz recalcula lo dependiente del día. Los intentos diagnósticos se guardan al finalizar. Los datos heredados sin respuesta no se inventan.
- save_learning exige el UUID autenticado y la revisión leída. La revisión cero crea una única fila. Una importación posterior falla. Un segundo escritor obsoleto recibe un conflicto y debe recargar. Los cambios locales pendientes pueden perderse al salir o recargar. No hay mezcla automática ni cola duradera sin conexión. Las partidas de Arena siguen siendo efímeras. Para grandes historiales se prevé normalizar intentos con identificadores idempotentes, paginación y sincronización incremental.
- Community.tsx consulta grupos y actividad por my_groups. manage_group valida roles y bloquea la fila del grupo durante mutaciones. Solo propietario y administradores obtienen el código. El resto de los integrantes ve alias, nombre, rol y fecha de actividad opcional. Las respuestas y métricas privadas no se comparten.
- Community Lab requiere sesión. Las escrituras ordinarias usan permisos por columna y RLS. Los votos tienen clave compuesta. lab_feed devuelve autores por alias y conteos. moderate exige un moderador global en ea_private. La condición de administrador de equipo no concede esa capacidad. Las novedades se distribuyen con el frontend. No hay mensajes privados. El feed se recarga a pedido y aún no tiene paginación ni protección específica contra spam.
- Los procedimientos SECURITY DEFINER usan search_path vacío, objetos calificados, actor obtenido de auth.uid() y permisos de ejecución explícitos. Las tablas privadas tienen RLS sin políticas de cliente. Los datos de aprendizaje son editables por su titular y nunca determinan el puntaje competitivo. Desde v0.4 daily_round genera la consigna en servidor y conserva la solución privada hasta registrar la única respuesta diaria. El resultado y la recompensa se fijan en una actualización condicional por jugador y día UTC. Total competitivo se obtiene sumando esos resultados. Los retos locales con respuestas en el cliente son solamente entrenamiento.
- Para desafíos futuros se prevén challenges (grupo, período, modo), challenge_players (desafío, usuario, estado), rondas privadas y recompensas únicas por participante y ronda. Los rankings se derivarán de resultados validados filtrados por membresía. Para v0.5 los duelos añadirán rondas con tiempos y estado de reconexión en servidor.

## Acceso y bienvenida

Gate deriva la sesión de Supabase Auth y atiende PASSWORD_RECOVERY antes de cargar el perfil. Access y Welcome comparten los controles de controls.tsx. Private solicita la identidad cuando falta el perfil, ofrece la importación local antes de la primera escritura y abre la bienvenida cuando falta learning o existe state.welcome. Un registro anterior sin ese campo se considera completo.

El nombre, avatar y objetivo se editan en profiles. Los objetivos múltiples se unen con « · ». Las preferencias privadas viajan en learning.state mediante save_learning con control de revisión. interests guarda los temas y welcome el próximo paso. El paso inicial se deduce del perfil ausente. Una actualización del perfil y el guardado del paso son operaciones separadas. Ante conflicto de revisión, recargá para recibir la versión vigente. El borrador diagnostic contiene el orden de unidades y respuestas confirmadas. Se elimina al cancelar o finalizar y solo al finalizar se incorpora al historial.

## v0.4.0 · Academia y comunidad

Los identificadores 0–8 y 9–15 siguen vinculados a Academia y Developers. curriculum.ts agrega 16–46 y scenarios.ts define situaciones con explicación. Las URL nuevas van de /academia/17 a /academia/47. Academy presenta el nivel en el fragmento de URL y módulos desplegables. course.ts separa estados, sugerencias y selección de preguntas. Progress almacena completed, accredited, lastUnit y resume con mazo de práctica, índice y aciertos. Nunca contiene las claves de las rondas oficiales.

Competition consume daily_round y standings. El calendario privado tiene clave por día y el intento por jugador y día. El intento condicional protege de reenvíos simultáneos. Al cambiar la fecha UTC se solicita una ronda nueva. El temporizador visual usa el reloj local. Los fallos permiten volver a consultar el resultado. La tabla de intentos conserva también los puntajes anteriores.

El disparador capture corre dentro de la transacción de save_learning. Revisa intentos nuevos por posición frente a un catálogo privado y registra recompensas idempotentes. El catálogo se genera con node scripts/catalog.mjs. Al modificar el contenido hacé una nueva migración, conservá las claves unidad y posición y actualizá la prueba de correspondencia.

standings comprueba membresía o visibilidad global, agrega eventos, ordena y devuelve únicamente posición, avatar, nombre de usuario, nivel, puntaje y marca de usuario actual. La actividad comparte fecha UTC, nombre y tipo de hito si el titular habilitó ese ámbito. No se reconstruyen fechas de ingreso anteriores. Se consulta al entrar, filtrar, registrar un resultado diario o pedir actualización. Para grandes cohortes hará falta paginación y separar eventos del documento histórico. Los futuros modos pueden conservar el contrato de eventos por participante, período y origen con validación en servidor.

## Perfil e historial

Player usa /progreso y /historial. La primera vista resume tres actividades. La segunda filtra fechas inclusivas y modalidad antes de mostrar bloques de 20. La carga progresiva es visual. El documento de aprendizaje se sigue leyendo completo. my_activity() no acepta un usuario de destino. Devuelve únicamente la posición competitiva semanal del solicitante y sus rondas oficiales finalizadas. Las soluciones de rondas pendientes permanecen privadas. Se conservan las políticas de los grupos y las preferencias independientes de actividad.

history.ts reúne ambas fuentes en memoria. Los intentos nuevos incluyen hora y modalidad detallada. Los antiguos usan la fecha y la categoría disponible. Las rondas antiguas conservan su fecha UTC sin inventar una hora. earnedXP asigna el bono al intento que cumplió la misión antes de aplicar filtros. Es una reconstrucción de XP personales, independiente de los puntos oficiales.

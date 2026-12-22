# English Arena v0.4.0 — Academy & Community Evolution

## Evidencia local

- Antes del cambio, el banco de pruebas de v0.3 pasó. En Chromium a 375 px con la API interceptada el campo del desafío tenía 117 px de ancho interior, incluidos 32 px de relleno, aunque había 307 px disponibles. El formulario compartía fila con el botón. El procedimiento asignaba números por jugador, aceptaba solo enteros y omitía el envío vencido sin informar. No se detectó un fallo de RLS en PostgreSQL local. No se pudo determinar si había otro fallo remoto.
- Después del cambio el control midió 305 px. En Chromium se verificaron el error de red, reintento, envío, refresco del tablero, recarga y práctica sin segundo envío. Se probaron 320, 375, 768 y 1280 px en Arena. El flujo de registro, acceso, perfil, cierre y recuperación utilizó respuestas HTTP de prueba con el cliente de Supabase.
- A 375 px se abrieron A2, B1 y B2, su segundo módulo, una unidad y una práctica. Se verificó la reanudación en la segunda consigna tras recargar, la apertura de examen e integrador y la navegación directa. También se probaron teclado, una práctica de diez preguntas, los tres modos locales y la migración v1.
- npm test pasó 20 pruebas, incluidas las seis migraciones en PGlite con perfiles heredados, dos cuentas nuevas y rol anónimo. Se probaron aislamiento, roles, visibilidad, ranking vacío, uno y dos jugadores, empates, períodos, catálogo, importación, fecha vencida, cambio de día simulado, texto, cifras y reenvíos. npm run build pasó TypeScript y Vite. Las advertencias de lucide-react sobre use client no impidieron generar dist. npm ls y npm audit no informaron problemas.
- Sin conexión al Supabase alojado ni publicación de esta versión en Vercel. La prueba de rutas compara las reglas locales, no el enrutador de producción.

## Prueba de aceptación en Preview

1. Aplicá [la guía de actualización](SUPABASE.md#actualizar-desde-v030). Abrí dos perfiles de navegador independientes A y B. Registrá correos de prueba, confirmá y verificá cierre, recuperación e ingreso. Revisá en Auth que son UUID diferentes.
2. En una base aislada sin participantes, el ranking debe quedar vacío. Tras crear los perfiles A y B, verificá que aparezcan con cero puntos y su usuario en vez del nombre visible. Alterná semana, mes, histórico, competencia y XP. Ocultá B en ajustes y actualizá en A. Solo debe verse A. El grupo sigue mostrando a ambos si son miembros. Verificá la posición semanal de A y el estado oculto de B. Revisá /historial, filtros por fecha y modalidad, carga progresiva y acceso tras recargar.
3. A crea un grupo. B no debe verlo sin invitación. Incorporá B y activá la actividad de grupo. Revisá que no aparezcan correos, respuestas ni errores en el tablero. Salí y verificá que el ranking privado ya no sea accesible. Revisá también Community Lab.
4. A y B deben recibir la misma pregunta y fecha UTC. En Network verificá solution y why nulos antes del envío. Acertá en A y fallá en B. Esperá 10 y 0 puntos. Recargá en otra sesión de A. Practicá y comprobá que no haya otro envío oficial. Repetí al cruzar las 00:00 UTC sin modificar datos ni el reloj del servidor.
5. Compará historial, progreso y récords antes y después de la migración. En A practicá una traducción del catálogo, esperá el guardado y actualizá el ranking de XP. Repetila y verificá que no sume de nuevo. Comprobá que el perfil conserve sus XP personales.
6. Probá /academia, /academia#B2, /academia/47, /developers/7, /arena, /cuenta y /grupos con recarga directa, teclado y móvil. Revisá consola y los registros de Auth y Data API ante errores. Evitá compartir tokens o claves.

## Límites

La evaluación inicial cubre A0–A1. El diagnóstico avanzado requiere calibración pedagógica. Las doce rondas pueden volver después del período de exclusión. Como cualquier banco fijo, pueden memorizarse. El catálogo de práctica valida respuestas, no identidad de autoría. La actividad incluye ingresos nuevos, práctica, primer acierto registrado y desafío superado. No se publican diagnósticos, récords privados ni posiciones anteriores. Las listas todavía no tienen paginación. Se recomienda revisar accesibilidad con lectores de pantalla y hacer pruebas con estudiantes antes de ampliar la audiencia.

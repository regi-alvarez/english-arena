# Desarrollo de English Arena

- Usá Node 24, npm ci y TypeScript estricto. Ejecutá npm test y npm run build antes de entregar.
- Conservá los identificadores persistidos. Antes de reordenar unidades, migrá las claves que hoy dependen de su posición.
- Escribí las consignas y explicaciones en español con voseo. Introducí cada concepto antes de evaluarlo. Verificá soluciones, distractores y alternativa de texto.
- Mantené la lógica educativa fuera de la interfaz. Probá nuevas reglas en tests y revisá la navegación con teclado y a 375 px.
- Diferenciá los datos simulados, el dominio didáctico, la experiencia y los récords. Evitá credenciales en el cliente y servicios pagos.
- Actualizá docs y CHANGELOG.md cuando cambie el comportamiento.

## Desde v0.2.0

- Preservá las claves english-arena:v1 y english-arena:v2. Probá migraciones con historial, XP, acreditaciones y récords existentes.
- Mantené Academia abierta y las tres rutas de inicio. Al cambiar el banco, probá ambas ramas adaptativas y la cobertura de habilidades.
- Separá precisión de dominio. No otorgues XP por exámenes ni diagnósticos. No confíes en puntajes locales para competencias reales.
- Usá el contrato Repository para persistencia. Consultá docs/SUPABASE.md antes de incorporar sincronización.

## Desde v0.3.0

- Usá el proyecto local sin variables o un Supabase aislado de prueba. No apliques migraciones a producción sin autorización. Añadí cambios de esquema con migraciones nuevas y ordenadas.
- Mantené RLS, privilegios mínimos y pruebas de autorización entre cuentas. Los permisos del frontend son indicativos. Validá roles, calificación y unicidad de premios en servidor.
- Nunca incluyas claves privadas en Vite. Solo se admiten la URL del proyecto y una clave publicable. Conservá el aislamiento por cuenta y la importación voluntaria al iniciar un perfil vacío.
- npm test incluye PostgreSQL local con PGlite y un contexto Auth de prueba. Documentá por separado lo validado contra Supabase alojado.
- Probá la bienvenida con perfil nuevo y progreso previo. Verificá reanudación, omisión, teclado y movimiento reducido. Conservá la privacidad de intereses y borradores y mantené la personalización fuera de la competencia.

## Desde v0.4.0

- No reasignes los IDs 0–46. Los talleres permanecen en 9–15. Verificá la correspondencia con el catálogo SQL usando npm test. Mantené scripts/catalog.mjs sincronizado y versioná los cambios en nuevas migraciones.
- Probá la ronda UTC con dos usuarios y doble envío. No empaquetes claves de respuestas oficiales en dist. El ranking global incluye a todo perfil salvo exclusión en ajustes. Las opciones de compartir actividad pública y de grupo requieren decisiones independientes. No reejecutes el alta masiva de 006.
- Separá los XP personales, las evidencias del catálogo y los puntos oficiales. No agregues participantes de prueba a las vistas reales. Validá el cambio conjunto de RPC y cliente en un entorno aislado antes de producción.

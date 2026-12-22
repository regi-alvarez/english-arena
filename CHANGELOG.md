# Historial de cambios

## English Arena v0.4.0 — Academy & Community Evolution

- Nombres de jugador de 3 a 24 caracteres con mayúsculas, tildes, ñ, ü, números y ambos guiones. La migración 008 evita duplicados equivalentes en Unicode.
- Royal Pets reemplaza los avatares por seis mascotas gratuitas en la bienvenida, el perfil, los rankings, los grupos y Community Lab.
- Academia jerárquica con cinco niveles, diez módulos, 31 unidades nuevas, cinco integradores y reanudación de prácticas. Se preservan las rutas anteriores.
- Reemplazo del ejercicio aritmético aleatorio por una ronda de inglés común por fecha UTC. Se corrigieron el campo comprimido, el tratamiento de envíos vencidos y la repetición después del intento oficial.
- Se retiraron nombres y puntajes inventados. Hay tableros de grupo y global, filtros, participación global automática con opción de ocultarse y actividad configurable.
- Perfil compacto con posición global semanal, últimas tres actividades e historial independiente con filtros y carga progresiva. Las clasificaciones muestran el usuario en lugar del nombre visible.
- Requiere 005 y 006 sobre v0.3.0. En instalaciones con 005 aplicá solo 006. No se migran XP personales al ranking competitivo.

## Rediseño de acceso y bienvenida

- Acceso, alta y recuperación con ilustración original, campos accesibles, controles de contraseña y avisos de carga y error.
- Bienvenida en cuatro pasos con preferencias editables y reanudación del diagnóstico inicial desde la última pregunta guardada.
- Ejemplos de Academia y traducciones del desafío individual según intereses. Se mantienen las reglas del desafío diario.

## English Arena v0.3.0

- Supabase Auth, rutas protegidas, perfiles y guardado remoto por revisión con importación local opcional.
- Grupos privados con invitaciones rotables, Community Lab y moderación global.
- Desafío diario validado en PostgreSQL y XP competitivo separado.
- Migraciones SQL, pruebas de aislamiento con dos identidades y guía para Vercel.

## English Arena v0.2.0

- Rutas directas de secciones y unidades, navegación con historial del navegador y preparación para Vercel.

- Tres opciones de inicio, diagnóstico adaptativo de 27 actividades e informe por habilidad.
- Academia abierta con práctica, exámenes, acreditación, recomendaciones y 54 casos contextualizados.
- Dominio estimado separado de precisión y evidencia. Recompensas limitadas y migración local compatible con v1.
- Pruebas de diagnóstico, persistencia y puntuación. Propuesta de datos y seguridad para Supabase.

## English Arena v0.1.0

- Primera entrega navegable con panel, Academia, Arena, Developers y Progreso.
- Incluye 16 unidades, síntesis de voz opcional, historial local, misiones, logros y repaso.
- Incluye pruebas del motor educativo y reglas de progreso.

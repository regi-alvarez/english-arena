# Propuesta para PostgreSQL y Supabase

Diseño futuro. Esta versión no crea tablas, usuarios ni conexiones externas.

| Entidad | Campos y restricciones principales |
|---|---|
| auth.users | UUID administrado por Supabase Auth. Maneja credenciales y sesiones. |
| profiles | user_id PK y FK a auth.users, alias, avatar, zona horaria y punto inicial. |
| groups | id UUID PK, owner_id FK a profiles, nombre, fecha de creación. Privados por defecto. |
| memberships | PK (group_id, user_id), rol, estado y fecha. Solo una membresía por persona y grupo. |
| units, items | Identificadores estables, versión de contenido, habilidad y dificultad. Claves de respuesta en esquema privado. |
| unit_progress | PK (user_id, unit_id), estado, método y fecha de acreditación, próximo repaso y versión. |
| assessments | id, user_id, versión del banco, fechas, resultados por habilidad y ruta recomendada. |
| attempts | id UUID, user_id, item_id, versión, assessment_id o challenge_id opcionales, origen, fecha del servidor y resultado validado. UNIQUE (user_id, client_event_id). |
| xp_events | id, user_id, attempt_id opcional, motivo, reward_key, cantidad y fecha. UNIQUE (user_id, reward_key). |
| challenges | id, group_id, creador, modo, versión, inicio, fin y estado. |
| challenge_players | PK (challenge_id, user_id), estado, puntaje validado y hora de cierre. |
| rankings | Vista agregada por grupo, período y jugador a partir de partidas finalizadas. Desempate por hora y UUID. |

## Acceso y validación

Habilitar RLS con denegación predeterminada en todas las tablas expuestas. Identificar al solicitante mediante auth.uid(). Permitir lectura propia de progreso, evaluaciones, intentos y XP. Permitir edición de campos de perfil autorizados, limitando la vista de compañeros al alias y avatar. Grupos, participantes y rankings requieren membresía activa en ese grupo. Solo el dueño o administradores autorizados gestionan invitaciones y roles mediante funciones controladas. Evitar políticas recursivas de membresía mediante una función privada con permisos mínimos y search_path fijo. Usar vistas con security_invoker y comprobar el aislamiento con usuarios de dos grupos distintos.

El cliente envía la respuesta, el ID de ítem asignado y un ID de evento, nunca el puntaje efectivo. El servidor valida sesión, membresía, partida abierta, plazo, orden y respuesta contra la versión privada. En una transacción bloquea la participación, registra el intento y actualiza progreso y puntaje. Imponer unicidad por jugador, partida y posición. Un reintento devuelve el resultado previo. Para recompensas usar claves estables por ejercicio o por misión y día determinado en servidor. Insertar con ON CONFLICT DO NOTHING y sumar únicamente eventos confirmados. Separar XP formativo de puntuación competitiva. Prohibir escritura directa de resultados y mantener claves privilegiadas fuera del cliente.

La importación local requiere consentimiento y un mapeo explícito de los índices 0–15. Marcar los intentos heredados como evidencia local sin validar, deduplicar por lote e índice y excluirlos de rankings y recompensas competitivas. Probar solicitudes simultáneas, reenvíos, bajas de miembros y partidas vencidas antes de activar grupos.

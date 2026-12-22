# English Arena v0.4.0 · Activación de cuentas

La aplicación se sirve desde Vercel. Supabase aloja Auth y PostgreSQL. La configuración se realiza una vez por entorno. Si faltan ambas variables, la aplicación sigue en modo local y las funciones compartidas quedan desactivadas.

## 1. Crear el proyecto

1. Entrá a [Supabase](https://supabase.com/dashboard), elegí una organización gratuita y seleccioná **New project**. Usá una región cercana, generá una contraseña de base de datos y guardala en un gestor seguro. No la agregues a Vercel ni al repositorio. Si el panel requiere contratar un plan, detenete.
2. En **Authentication → Providers / Sign In → Email** habilitá correo y contraseña, permití nuevos registros y configurá un mínimo de ocho caracteres. Activá **Confirm email** si querés verificar direcciones antes del acceso. Sin esa opción, el ingreso puede ocurrir al registrarse.
3. En **Authentication → URL Configuration**, poné en **Site URL** el origen HTTPS estable de tu app, con barra final. En **Redirect URLs** agregá esa misma URL, la URL exacta de la preview que vayas a probar y, para desarrollo, `http://localhost:5173/`. Los enlaces de confirmación y recuperación vuelven a la raíz de ese origen. Evitá comodines que incluyan proyectos de terceros. Conservá las plantillas de correo que usan `{{ .ConfirmationURL }}`.
4. Verificá los límites actuales del correo integrado. Supabase puede limitar el envío a integrantes del equipo y restringir el volumen. Para usuarios externos puede ser necesario configurar SMTP propio en Auth. No desactives la verificación en producción solo para eludir esta limitación. Las credenciales SMTP pertenecen al panel de Auth.
5. En la configuración de la **Data API**, comprobá que esté activa y exponga `public`. Mantené `ea_private` fuera de los esquemas expuestos. En proyectos que no otorgan acceso por defecto, confirmá que `authenticated` tenga USAGE sobre public. Las migraciones otorgan los permisos de tablas y funciones necesarios.

## 2. Base de datos

En un proyecto vacío, abrí **SQL Editor → New query**. Ejecutá cada archivo completo como propietario, una vez y en orden. Cada archivo incluye su propia transacción. Si falla, revisá el error antes de continuar. Registrá qué archivos aplicaste y no mezcles este procedimiento con una segunda ejecución mediante CLI.

1. [Cuentas y progreso](../supabase/migrations/202609010001_accounts.sql)
2. [Grupos](../supabase/migrations/202609010002_groups.sql)
3. [Community Lab](../supabase/migrations/202609010003_lab.sql)
4. [Desafío diario](../supabase/migrations/202609010004_challenge.sql)
5. [Academia, actividad y clasificación](../supabase/migrations/202609010005_evolution.sql)
6. [Perfil e historial](../supabase/migrations/202609010006_profile.sql)
7. [Royal Pets](../supabase/migrations/202609010007_royal_pets.sql)
8. [Nombres de jugador](../supabase/migrations/202609010008_usernames.sql)

En una base ya utilizada revisá colisiones de nombres y hacé una copia de seguridad antes de aplicar cambios. Las migraciones asumen el esquema auth administrado por Supabase. El contexto de prueba de tests/security.test.ts es exclusivo de PostgreSQL local.

Comprobá que la consulta siguiente devuelva las siete tablas públicas de la aplicación con RLS activo.

```sql
select tablename, rowsecurity from pg_tables
where schemaname='public' and tablename in
('profiles','learning','study_groups','memberships','proposals','comments','votes');
```

Para nombrar un moderador global, esperá a que complete su perfil. Verificá su identidad en **Authentication → Users** y reemplazá el marcador por el UUID correspondiente en SQL Editor. Para revocar, ejecutá únicamente el segundo comando.

```sql
insert into ea_private.moderators(player) values ('UUID_VERIFICADO') on conflict do nothing;
-- delete from ea_private.moderators where player='UUID_VERIFICADO';
```

La moderación global permite cambiar estados y eliminar comentarios o propuestas. El administrador de un grupo solo puede gestionar miembros ordinarios y renovar invitaciones. El propietario puede además asignar administradores, transferir la propiedad y disolver un grupo vacío de otros miembros. El código es una invitación reutilizable aleatoria. Renovalo si se divulga. La expulsión y los cambios de rol lo rotan automáticamente.

## 3. Conectar Vercel

En **Connect** o **Project Settings → API Keys**, copiá la URL del proyecto y la clave **Publishable**. En **Vercel → Project → Settings → Environment Variables** creá únicamente estas variables para la aplicación.

| Variable | Valor |
|---|---|
| VITE_SUPABASE_URL | URL HTTPS del proyecto, sin rutas de API |
| VITE_SUPABASE_PUBLISHABLE_KEY | Clave pública con prefijo sb_publishable_ |

Nunca uses una clave secreta, service_role, contraseña de PostgreSQL o token personal. Estas variables se incorporan al JavaScript en la compilación. Para desarrollo copiá .env.example a .env.local, completá las dos variables y reiniciá Vite. No compartas cuentas de producción con previews que ejecuten código sin revisar.

Primero probá en Preview desde develop, idealmente con un proyecto de prueba aislado. Usá Node 24, preset Vite, instalación npm ci, build npm run build y salida dist. Tras validar, configurá las variables en Production e integrá el commit aprobado en main. Redeploy es necesario si cambian las variables. No hace falta modificar el dominio existente. En caso de incidente restaurá la versión estable anterior en Vercel. El frontend v0.3.0 conserva el acceso a cuentas, pero su RPC antigua de desafío queda bloqueada tras la migración 005. No borres las tablas al revertir el frontend.

## 4. Validación alojada con dos cuentas

1. Abrí /grupos sin sesión. Debe aparecer el acceso. Usá dos navegadores aislados, A y B, con correos que controles. Registrá, verificá si corresponde y elegí usuarios distintos. Un nombre repetido debe rechazarse. Probá cerrar sesión, recuperar la contraseña por correo y volver a entrar.
2. En un navegador con progreso anterior, importá solo datos propios en A antes del primer guardado. Completá una lección y esperá el aviso de guardado. Abrí A en otro dispositivo, verificá historial y acreditaciones. B debe tener su propio progreso. La importación no acredita puntos competitivos.
3. Creá un grupo como A. Antes de invitar a B, confirmá que no lo vea. Probá un código incorrecto y luego el correcto. B no puede asignarse un rol. Cambiá la preferencia de actividad de A y actualizá el grupo de B. Solo debería compartirse la fecha. Expulsá a B y comprobá que el código anterior ya no permite entrar.
4. Publicá como A en /lab. Comentá y votá como B. Recargá y comprobá que el voto no se pueda repetir. Concedé moderación a A desde SQL Editor, actualizá y verificá que solo A pueda cambiar el estado y moderar.
5. Abrí /arena y enviá una respuesta al desafío diario. Recargá en el segundo dispositivo de la misma cuenta. Deben coincidir el resultado y los puntos. Las prácticas individuales y los XP importados quedan fuera del total competitivo.
6. Revisá las rutas /cuenta, /grupos y /lab con recarga directa en móvil y escritorio. Mirá los registros de Auth y la Data API para diagnosticar errores sin copiar credenciales ni tokens.

## Validar la bienvenida en Preview

Una vez aplicada la migración 005, la bienvenida no requiere SQL adicional. Usá una URL de retorno permitida para el entorno de prueba y activá Confirm email para comprobar el flujo con verificación.

1. Registrá una dirección nueva y abrí el enlace recibido. Elegí avatar y usuario. Volvé atrás desde intereses y comprobá que se mantengan ambos.
2. Elegí un tema, avanzá y recargá. Verificá el paso de objetivos también en otro dispositivo. Probá Omitir y elegí el diagnóstico. Avanzá una pregunta, esperá el guardado y recargá. Comprobá que solo al finalizar se sumen las respuestas al historial.
3. Cambiá los intereses en /cuenta y revisá los ejemplos en /academia/1 y las traducciones de Desafío individual. Con otra cuenta probá empezar desde cero o elegir una unidad.
4. Cerrá sesión, pedí recuperar el acceso y abrí el correo más reciente. Guardá una contraseña diferente, cerrá sesión y comprobá el ingreso con la contraseña nueva. Confirmá que el perfil y el historial sigan disponibles.

## Actualizar desde v0.3.0

Usá primero un entorno aislado. Estos pasos no se han ejecutado en tu instancia alojada. La versión 005 mantiene los intentos existentes y revoca el acceso a la RPC antigua para que no se pueda elegir la prueba más fácil. Coordiná la migración con el cambio de frontend. Mientras se usa v0.3 con el esquema nuevo, el desafío anterior deja de estar disponible. No reactives el procedimiento antiguo.

1. Confirmá el proyecto y la rama en Supabase. Guardá una copia de seguridad. En Data API mantené public expuesto, ea_private privado y las concesiones automáticas deshabilitadas. Mantené RLS automático habilitado. En SQL Editor, como postgres, ejecutá esta comprobación.

```sql
select to_regprocedure('public.daily_challenge(integer,date)') as anterior,
       to_regprocedure('public.save_learning(uuid,bigint,jsonb,jsonb,boolean)') as progreso,
       to_regclass('ea_private.daily_attempts') as intentos,
       to_regprocedure('public.daily_round(text,date)') as nueva;
```

2. Las tres primeras columnas deben tener valor y la última debe estar vacía. Si ya existe daily_round, verificá el estado antes de repetir la migración. Si falta un objeto, compará con las migraciones originales. No reinicialices la base.
3. Abrí **SQL Editor → New query**. Cargá solo [202609010005_evolution.sql](../supabase/migrations/202609010005_evolution.sql) completo, desde begin hasta commit, y pulsá **Run** una vez. No ejecutes las cuatro migraciones anteriores sobre la instalación existente. Si el portapapeles corta el contenido, usá la terminal de una máquina de confianza con PostgreSQL instalado. En Supabase → Connect elegí Session pooler y reemplazá host y usuario por los que figuran ahí. Desde la raíz del repositorio ejecutá el comando siguiente. La contraseña se ingresa en el prompt local y nunca en Vercel.

```sh
psql "host=HOST_DEL_POOLER port=5432 dbname=postgres user=USUARIO_DEL_POOLER sslmode=require" -W -v ON_ERROR_STOP=1 -f supabase/migrations/202609010005_evolution.sql
```

4. Comprobá privilegios. Los resultados esperados son true, true, false y false. Las cinco filas de la segunda consulta deben tener RLS activo.

```sql
select has_function_privilege('authenticated','public.daily_round(text,date)','execute'),
       has_function_privilege('authenticated','public.standings(uuid,text,text)','execute'),
       has_function_privilege('anon','public.daily_round(text,date)','execute'),
       has_function_privilege('authenticated','public.daily_challenge(integer,date)','execute');
select tablename,rowsecurity from pg_tables where schemaname='ea_private'
and tablename in ('prompts','calendar','daily_attempts','practice','catalog');
```

5. Completá también la migración de perfil 006 descrita abajo. En Vercel configurá las dos variables de la sección 3 solo para Preview con el proyecto de prueba. Añadí la URL de retorno exacta en Auth. Compilá desde la rama de revisión con Node 24, npm ci, npm run build y dist. Seguí [la prueba con dos cuentas](VALIDATION.md). La sesión de SQL Editor como propietario no reemplaza esta prueba.
6. Solo con aprobación, respaldá la base de producción, verificá el esquema, aplicá las migraciones pendientes en orden en producción y publicá el commit revisado mediante main. Confirmá el estado Ready y las rutas de producción. Si hay un fallo, conservá los datos y corregí hacia adelante. No borres tablas para revertir.

## Perfil e historial en v0.4.0

Si ya corriste 005, aplicá únicamente [202609010006_profile.sql](../supabase/migrations/202609010006_profile.sql). No cambian las variables de Vercel. Verificá primero la base en un entorno de prueba y guardá un respaldo antes de producción.

1. En SQL Editor ejecutá la consulta siguiente. La primera columna debe tener valor y la segunda debe ser NULL. Si la segunda ya tiene valor, no repitas la migración.

```sql
select to_regprocedure('public.standings(uuid,text,text)') as ranking,
       to_regprocedure('public.my_activity()') as historial;
```

2. Antes de ejecutar el archivo revisá las solicitudes previas de exclusión. Antes de 006 el valor false no distinguía una decisión de ocultarse del valor inicial. Se incorporan los perfiles sin evidencia de exclusión. Si hay solicitudes documentadas, en la copia que vas a ejecutar reemplazá el array vacío de la expresión any(array[]::text[]) por los usuarios correspondientes en minúsculas y sin arroba, por ejemplo any(array['ana','juan']::text[]). Conservá esa lista fuera de Git. La migración no puede reconstruir decisiones que nunca se registraron.
3. En una consulta nueva ejecutá el archivo completo una vez. La transacción cambia el valor inicial, actualiza la visibilidad heredada, conserva el historial y agrega una marca de tiempo para los próximos intentos oficiales. No cambia los permisos de los grupos ni las opciones de actividad compartida.
4. Confirmá que la consulta devuelva true y false. En Preview probá el registro, la exclusión y los filtros con dos cuentas antes de integrar el cliente a main.

```sql
select has_function_privilege('authenticated','public.my_activity()','execute') as usuario,
       has_function_privilege('anon','public.my_activity()','execute') as anonimo;
```

## Royal Pets

Si ya aplicaste 006, ejecutá únicamente 007 en SQL Editor antes de publicar el cliente. Conserva los índices 0–4, admite el 5 y añade el avatar a los miembros y autores sin cambiar permisos. Los perfiles actuales pasan a mostrar la mascota del mismo índice. El orden fijo es perro con anteojos, mono, pato, gato con anteojos, gato gamer y perro piloto. Los WebP se sirven desde public/avatars/royal-pets.

Probá guardar el perro piloto desde Configuración de cuenta, recargá y verificá el perfil, los rankings, los grupos y Community Lab desde otra cuenta autorizada.

## Nombres de jugador

Después de 007, aplicá 008 antes de desplegar el cliente. El registro por correo continúa con la elección del nombre durante la bienvenida. El mismo formulario permite editarlo. La validación cuenta de 3 a 24 caracteres después de normalizar a NFC. El índice único compara sin distinguir mayúsculas y conserva los acentos. Por ejemplo, ÁNGEL y Ángel coinciden, Angel es distinto. La migración no actualiza filas ni modifica las políticas de acceso.

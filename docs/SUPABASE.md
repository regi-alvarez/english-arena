# English Arena v0.3.0 · Activación de cuentas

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

Primero probá en Preview desde develop, idealmente con un proyecto de prueba aislado. Usá Node 24, preset Vite, instalación npm ci, build npm run build y salida dist. Tras validar, configurá las variables en Production e integrá el commit aprobado en main. Redeploy es necesario si cambian las variables. No hace falta modificar el dominio existente. En caso de incidente restaurá la versión estable anterior en Vercel. Esa versión usa su almacenamiento local y no sincroniza datos nuevos con PostgreSQL. No borres las tablas al revertir el frontend.

## 4. Validación alojada con dos cuentas

1. Abrí /grupos sin sesión. Debe aparecer el acceso. Usá dos navegadores aislados, A y B, con correos que controles. Registrá, verificá si corresponde y elegí usuarios distintos. Un nombre repetido debe rechazarse. Probá cerrar sesión, recuperar la contraseña por correo y volver a entrar.
2. En un navegador con progreso anterior, importá solo datos propios en A antes del primer guardado. Completá una lección y esperá el aviso de guardado. Abrí A en otro dispositivo, verificá historial y acreditaciones. B debe tener su propio progreso. La importación no acredita puntos competitivos.
3. Creá un grupo como A. Antes de invitar a B, confirmá que no lo vea. Probá un código incorrecto y luego el correcto. B no puede asignarse un rol. Cambiá la preferencia de actividad de A y actualizá el grupo de B. Solo debería compartirse la fecha. Expulsá a B y comprobá que el código anterior ya no permite entrar.
4. Publicá como A en /lab. Comentá y votá como B. Recargá y comprobá que el voto no se pueda repetir. Concedé moderación a A desde SQL Editor, actualizá y verificá que solo A pueda cambiar el estado y moderar.
5. Abrí /arena y enviá una respuesta al desafío diario. Recargá en el segundo dispositivo de la misma cuenta. Deben coincidir el resultado y los puntos. Las prácticas individuales y los XP importados quedan fuera del total competitivo.
6. Revisá las rutas /cuenta, /grupos y /lab con recarga directa en móvil y escritorio. Mirá los registros de Auth y la Data API para diagnosticar errores sin copiar credenciales ni tokens.

## Validar la bienvenida en Preview

Con el esquema de v0.3.0 no hace falta ejecutar más SQL. Usá una URL de retorno permitida para el entorno de prueba y activá Confirm email para comprobar el flujo con verificación.

1. Registrá una dirección nueva y abrí el enlace recibido. Elegí avatar y usuario. Volvé atrás desde intereses y comprobá que se mantengan ambos.
2. Elegí un tema, avanzá y recargá. Verificá el paso de objetivos también en otro dispositivo. Probá Omitir y elegí el diagnóstico. Avanzá una pregunta, esperá el guardado y recargá. Comprobá que solo al finalizar se sumen las respuestas al historial.
3. Cambiá los intereses en /cuenta y revisá los ejemplos en /academia/1 y las traducciones de Desafío individual. Con otra cuenta probá empezar desde cero o elegir una unidad.
4. Cerrá sesión, pedí recuperar el acceso y abrí el correo más reciente. Guardá una contraseña diferente, cerrá sesión y comprobá el ingreso con la contraseña nueva. Confirmá que el perfil y el historial sigan disponibles.

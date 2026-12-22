# English Arena v0.4.0 — Academy & Community Evolution

**Don't just study English. Play it.**

La Academia tiene 40 unidades de acceso libre en diez módulos, desde A0 hasta B2. Cada nivel ofrece un integrador. Los siete talleres técnicos siguen en Developers. Arena incluye tres entrenamientos y un desafío oficial diario. Con una cuenta podés compartir actividad y comparar resultados reales por grupo o en el ranking global. Cada perfil participa automáticamente y puede ocultarse en Configuración de cuenta. El ranking usa el nombre de usuario, nunca el correo.

**Royal Pets.** Después de la 006 aplicá [la migración 007](docs/SUPABASE.md#royal-pets) antes de publicar. Si ya tenés la 006, no la repitas.

**Instalación que ya tiene la migración 005.** Revisá las excepciones documentadas y aplicá [la 006](docs/SUPABASE.md#perfil-e-historial-en-v040) antes de desplegar el ajuste. En Mi perfil o Progreso se ven las tres últimas actividades y la posición competitiva semanal. Ver historial completo abre /historial con fechas, modalidad y carga de 20 en 20.

**Actualización desde v0.3.0.** Antes de habilitar esta versión en Vercel, probá [la migración 005 y los controles con dos cuentas](docs/SUPABASE.md#actualizar-desde-v030) en una base aislada. Conservá las mismas dos variables. El cambio de la RPC diaria requiere coordinar base y frontend. Consultá [reglas y límites](docs/LEARNING_MODEL.md) y [validación de la entrega](docs/VALIDATION.md).

## Bienvenida con Supabase

Registrate con correo y contraseña. Si el proyecto pide confirmación, abrí el enlace del correo. Elegí un nombre de jugador y un avatar, seleccioná intereses y objetivos opcionales y decidí si querés hacer el diagnóstico, empezar desde cero o elegir una unidad. Al cambiar de paso, se guarda el avance. En el diagnóstico iniciado desde la bienvenida, cada vez que pulsás **Siguiente** se guarda el borrador. Esperá la confirmación de guardado antes de cerrar.

Las cuentas con progreso previo entran directamente. En **Perfil → Configuración de cuenta** podés cambiar el avatar, los nombres, los intereses y el objetivo. Para cambiar de recorrido usá **Progreso → Cambiar punto de partida**. Consultá la [validación con cuentas reales](docs/SUPABASE.md).

## Usuarios y comunidad

La v0.3.0 incorpora cuentas por correo, perfil, historial sincronizado, grupos privados, Community Lab y un desafío diario con validación en PostgreSQL.

**Para activar cuentas en la aplicación existente**, seguí [la guía de Supabase y Vercel](docs/SUPABASE.md). En un proyecto vacío aplicá las seis migraciones, configurá Auth y agregá `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` antes de recompilar. Usá .env.example como referencia. No se usan claves administrativas en Vite.

Sin ambas variables se conserva el modo local. Al activar Supabase se requiere iniciar sesión. La primera vez, antes de guardar en una cuenta nueva, podés importar el historial del mismo origen. No se borra la copia local. No importes datos de otras personas en dispositivos compartidos. Las respuestas de práctica se guardan en tu historial privado. Evitá introducir datos personales en ejercicios, publicaciones o comentarios.

Desde el avatar podés abrir la configuración, administrar preferencias o cerrar sesión. Para continuar en otro dispositivo esperá «Guardado en tu cuenta» y recargá allí. Grupos y Community Lab tienen un botón Actualizar.

## Desarrollo

Usá Node.js 24 y npm 11. Desde la raíz del proyecto ejecutá

```sh
npm ci
npm run dev
```

Abrí la dirección que indica Vite. Para trabajar en modo local dejá ambas variables vacías. Elegí empezar desde cero, seleccionar una unidad o evaluar tu nivel. En Progreso podés cambiar de recorrido. Para probar la acreditación, abrí Academia y rendí cualquier examen (4 de 5) o completá la práctica (7 de 10). Developers incluye 7 talleres de acceso libre.

- `npm test` ejecuta las pruebas con Node.
- `npm run build` comprueba los tipos y genera el sitio estático en dist.
- `npm run preview` sirve esa compilación para revisión local.

En modo local el perfil Player One pertenece al navegador. Al borrar los datos del sitio se pierde el historial. Si falta una voz en inglés, elegí Leer texto. No se graba audio.

Consultá [visión](docs/PRODUCT_VISION.md), [aprendizaje](docs/LEARNING_MODEL.md), [arquitectura](docs/ARCHITECTURE.md) y [plan](docs/ROADMAP.md).

## Actualización desde v0.1.0

Usá el mismo navegador, protocolo, host y puerto para recuperar los datos. La primera escritura guarda el perfil actualizado en una clave nueva. Si ya tenías un perfil, entrá en Progreso → Cambiar punto de partida para realizar el diagnóstico. Se guardan las evaluaciones diagnósticas completas. En modo local, si abandonás una antes del informe, tendrás que empezar de nuevo.

El diagnóstico dura aproximadamente 10–15 minutos, sin límite de tiempo. No otorga una certificación oficial. Los ejercicios escritos esperan la formulación indicada. El proyecto funciona sin Supabase ni credenciales. Consultá el [procedimiento de configuración](docs/SUPABASE.md).

## Primer despliegue en Vercel

La aplicación se entrega como sitio estático. El modo multiusuario usa Supabase como servicio externo. El contenido de `dist/`, incluido cualquier valor `VITE_*` usado por la aplicación, queda accesible en el navegador. Nunca incluyas secretos. No subas `.env`, `.vercel/`, `node_modules/` ni `dist/` a Git.

### Preparar la versión y las ramas

- Reservá `main` para producción. Integrá los cambios experimentales en `develop` mediante pull requests desde ramas cortas como `feature/diagnostico`.
- Para el primer lanzamiento, verificá con `git status -sb` y `git fetch origin` que la base de trabajo coincide con `origin/main`. Si todavía no existe `develop`, creala sobre esa base con `git switch -c develop` desde la copia con la versión candidata. Revisá y confirmá los archivos de la entrega y publicá esa rama con `git push -u origin develop`. Si ya existe, integrá la candidata mediante una rama y un pull request.
- Ejecutá los controles siguientes antes de integrar. Revisá el diff, el historial de cambios y las migraciones. Abrí un pull request de `develop` hacia `main`. Cuando esté aprobado, integralo y verificá que el commit de producción incluya la versión esperada en `package.json`, el lockfile y `vercel.json`.
- Para correcciones urgentes, partí de `main` y reintegrá la corrección en `develop`. Evitá pushes forzados. Si GitHub lo permite en el plan disponible, protegé `main` con revisiones y controles obligatorios.

### Controles locales

Con Node.js 24.x y npm 11, desde la raíz y sin otro Vite ejecutándose en esa copia, ejecutá

```sh
npm ci
npm ls --all
npm audit
npm test
npm run build
npm run preview
```

La compilación incluye TypeScript estricto. Revisá cualquier alerta de dependencias antes de promover la versión. Vite Preview sirve el paquete compilado y puede resolver rutas por su cuenta. Comprobá además las rutas en Vercel para validar sus reglas reales.

### Importar el proyecto

1. Confirmá que la versión que querés publicar ya está en GitHub en `main`. La importación inicial puede publicar esa rama de inmediato.
2. En Vercel elegí **Add New → Project** e importá `regi-alvarez/english-arena`. Usá el plan gratuito Hobby únicamente si el uso y la cuenta cumplen sus condiciones. Si se requiere un pago, detené el proceso.
3. Elegí el preset **Vite**, raíz del repositorio (`.`), Node.js **24.x**, instalación `npm ci`, compilación `npm run build` y salida `dist`. Configurá las dos variables públicas para habilitar cuentas.
4. Confirmá que la rama de producción sea `main`. Seleccioná **Deploy** cuando quieras publicar. En la configuración de entornos verificá que `develop` y las ramas de trabajo generen solo despliegues de previsualización (Preview). Una URL de Preview puede ser accesible a terceros según la configuración del proyecto.
5. Verificá el commit y la versión al pie de la pantalla. Tras la primera importación, probá cada cambio en Preview antes de integrarlo en `main`. Si una entrega falla, volvé a desplegar el último commit estable y corregí el problema en Git.

### Verificación posterior

- Abrí y recargá directamente `/`, `/academia`, `/academia/9`, `/academia/47`, `/arena`, `/developers`, `/developers/7`, `/historial` y `/progreso`. Probá Atrás y Adelante. Las reglas de `vercel.json` envían las rutas válidas a `index.html` y dejan los recursos estáticos fuera de la reescritura.
- Revisá el menú a 375 px y en escritorio. Completá una práctica y verificá el historial tras recargar. La URL identifica la sección o lección. Al recargar, las partidas, los exámenes y los diagnósticos iniciados desde Progreso no se reanudan.
- En modo local el almacenamiento está aislado por origen. Usá el mismo dominio de producción para conservar el progreso entre despliegues. Los perfiles de localhost, de cada Preview y de otros dominios no se trasladan automáticamente. Un rollback del código tampoco restaura datos del navegador.

# English Arena v0.2.0

Aplicación de práctica de inglés para hispanohablantes, con 9 unidades de acceso libre, 7 talleres para informática y 3 modalidades individuales de Arena. El ranking es ilustrativo y los duelos son una vista previa.

## Desarrollo

Usá Node.js 24 y npm 11. Desde la raíz del proyecto ejecutá

```sh
npm ci
npm run dev
```

Abrí la dirección que indica Vite. No hace falta configurar cuentas ni variables. Elegí empezar desde cero, seleccionar una unidad o evaluar tu nivel. En Progreso podés cambiar de recorrido. Para probar la acreditación, abrí Academia y rendí cualquier examen (4 de 5) o completá la práctica (7 de 10). Developers incluye 7 talleres de acceso libre.

- `npm test` ejecuta las pruebas con Node.
- `npm run build` comprueba los tipos y genera el sitio estático en dist.
- `npm run preview` sirve esa compilación para revisión local.

El perfil Player One pertenece al navegador. Al borrar los datos del sitio se pierde el historial. Si falta una voz en inglés, elegí Leer texto. No se graba audio.

Consultá [visión](docs/PRODUCT_VISION.md), [aprendizaje](docs/LEARNING_MODEL.md), [arquitectura](docs/ARCHITECTURE.md) y [plan](docs/ROADMAP.md).

## Actualización desde v0.1.0

Usá el mismo navegador, protocolo, host y puerto para recuperar los datos. La primera escritura guarda el perfil actualizado en una clave nueva. Si ya tenías un perfil, entrá en Progreso → Cambiar punto de partida para realizar el diagnóstico. Se guardan las evaluaciones diagnósticas completas. Si abandonás una antes del informe, tendrás que empezar de nuevo.

El diagnóstico dura aproximadamente 10–15 minutos, sin límite de tiempo. No otorga una certificación oficial. Los ejercicios escritos esperan la formulación indicada. El proyecto funciona sin Supabase ni credenciales. Consultá el [modelo de datos propuesto](docs/SUPABASE.md).

## Primer despliegue en Vercel

La aplicación se entrega como sitio estático. No requiere servidor propio, base de datos, cuenta de Supabase ni variables de entorno. El contenido de `dist/`, incluido cualquier valor `VITE_*` usado por la aplicación, queda accesible en el navegador. Nunca incluyas secretos. No subas `.env`, `.vercel/`, `node_modules/` ni `dist/` a Git.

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
3. Elegí el preset **Vite**, raíz del repositorio (`.`), Node.js **24.x**, instalación `npm ci`, compilación `npm run build` y salida `dist`. Dejá vacías las variables de entorno.
4. Confirmá que la rama de producción sea `main`. Seleccioná **Deploy** cuando quieras publicar. En la configuración de entornos verificá que `develop` y las ramas de trabajo generen solo despliegues de previsualización (Preview). Una URL de Preview puede ser accesible a terceros según la configuración del proyecto.
5. Verificá el commit y la versión al pie de la pantalla. Tras la primera importación, probá cada cambio en Preview antes de integrarlo en `main`. Si una entrega falla, volvé a desplegar el último commit estable y corregí el problema en Git.

### Verificación posterior

- Abrí y recargá directamente `/`, `/academia`, `/academia/9`, `/arena`, `/developers`, `/developers/7` y `/progreso`. Probá Atrás y Adelante. Las reglas de `vercel.json` envían las rutas válidas a `index.html` y dejan los recursos estáticos fuera de la reescritura.
- Revisá el menú a 375 px y en escritorio. Completá una práctica y verificá el historial tras recargar. La URL identifica la sección o lección. Al recargar, las partidas, los exámenes y los diagnósticos en curso no se reanudan.
- El almacenamiento local está aislado por origen. Usá el mismo dominio de producción para conservar el progreso entre despliegues. Los perfiles de localhost, de cada Preview y de otros dominios no se trasladan automáticamente. Un rollback del código tampoco restaura datos del navegador.

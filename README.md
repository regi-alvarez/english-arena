# English Arena v0.1.0

Aplicación de práctica de inglés para hispanohablantes, con 9 unidades secuenciales, 7 talleres para informática y 3 modalidades individuales de Arena. El ranking es ilustrativo y los duelos son una vista previa.

## Desarrollo

Usá Node.js 24 y npm 11. Desde la raíz del proyecto ejecutá

```sh
npm ci
npm run dev
```

Abrí la dirección que indica Vite. No hace falta configurar cuentas ni variables. Para probar, abrí Academia, leé la primera lección y acertá al menos 5 de sus 7 ejercicios. Recargá para verificar que se conserva el progreso en ese navegador y origen. Podés practicar Developers desde el inicio.

- `npm test` ejecuta las pruebas con Node.
- `npm run build` comprueba los tipos y genera el sitio estático en dist.
- `npm run preview` sirve esa compilación para revisión local.

El perfil Player One pertenece al navegador. Al borrar los datos del sitio se pierde el historial. Si falta una voz en inglés, elegí Leer texto. No se graba audio.

Consultá [visión](docs/PRODUCT_VISION.md), [aprendizaje](docs/LEARNING_MODEL.md), [arquitectura](docs/ARCHITECTURE.md) y [plan](docs/ROADMAP.md).

# Arquitectura

SPA de React y TypeScript estricto compilada por Vite. Tailwind aporta utilidades y style.css define los componentes visuales. Las fuentes se empaquetan localmente. Landscape dibuja una escena SVG determinista.

- main.tsx coordina navegación, perfil y estado. Dashboard y Quiz reciben datos por propiedades.
- content.ts contiene las unidades. engine.ts genera preguntas tipadas sin depender del DOM. Quiz maneja interacción, síntesis de voz y ciclo de partida.
- progress.ts calcula estadísticas, repaso, umbrales y récords a partir de intentos fechados. Las respuestas libres del usuario no se guardan.
- storage.ts implementa Repository con localStorage bajo english-arena:v1. La navegación y las partidas incompletas son efímeras.

Para sincronizar, introducir un repositorio asíncrono y estados de carga y error. Asignar identificadores estables a unidades e intentos antes de importar datos. Separar perfiles, grupos, membresías y partidas. El servidor deberá validar resultados competitivos porque el almacenamiento local es editable. El historial actual crece con cada respuesta y está limitado por la cuota del navegador.

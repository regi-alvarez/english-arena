# Arquitectura

SPA de React y TypeScript estricto compilada por Vite. Tailwind aporta utilidades y style.css define los componentes visuales. Las fuentes se empaquetan localmente. Landscape dibuja una escena SVG determinista.

- main.tsx coordina navegación, perfil y estado. Dashboard y Quiz reciben datos por propiedades.
- content.ts contiene las unidades. engine.ts genera preguntas tipadas sin depender del DOM. Quiz maneja interacción, síntesis de voz y ciclo de partida.
- progress.ts calcula estadísticas, repaso, umbrales y récords a partir de intentos fechados. Las respuestas libres del usuario no se guardan.
- storage.ts implementa Repository con localStorage bajo english-arena:v2. La navegación y las partidas incompletas son efímeras.

Para sincronizar, introducir un repositorio asíncrono y estados de carga y error. Asignar identificadores estables a unidades e intentos antes de importar datos. Separar perfiles, grupos, membresías y partidas. El servidor deberá validar resultados competitivos porque el almacenamiento local es editable. El historial actual crece con cada respuesta y está limitado por la cuota del navegador.

## v0.2.0

Placement controla la elección inicial y el informe. Quiz comparte Exercise con el diagnóstico, incluida la alternativa de lectura. bank.ts aporta 54 casos con soluciones y explicaciones. assessment.ts selecciona ítems, recomienda temas y estima dominio con funciones independientes del navegador. progress.ts calcula recompensas y excluye exámenes y diagnósticos de los XP. El estado provisional del diagnóstico se confirma al solicitar el informe.

Repository<T> define lectura y guardado. progressStore recibe un adaptador de almacenamiento inyectable para las pruebas. Al cargar se prioriza english-arena:v2 y se admite v1 con los mismos índices. La siguiente escritura conserva v1 intacta. Los intentos sin origen conservan su puntuación histórica. Los datos se comparten solo dentro del mismo origen y perfil del navegador. Dos pestañas pueden sobrescribirse entre sí.

Para migrar, introducir carga y guardado asíncronos en la capa de aplicación con una cola para reintentar escrituras, dejando los cálculos independientes de la red. Ver [modelo de datos y seguridad](SUPABASE.md).

## Enrutamiento estático

routes.ts traduce las rutas a pestañas y unidades. La URL usa numeración desde 1 dentro de cada sección. El almacenamiento mantiene los índices anteriores desde 0. La API History gestiona la navegación y popstate restaura la vista. Vercel reescribe únicamente las secciones admitidas y sus unidades. Al ampliar el catálogo, actualizá el enrutamiento, vercel.json y tests/routes.test.ts juntos. El estado transitorio de cada ejercicio se conserva en memoria.

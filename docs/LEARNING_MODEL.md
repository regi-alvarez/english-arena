# Modelo de aprendizaje v0.4.0

A0 es una introducción propia. A1 agrupa temas iniciales con extensiones profesionales de mayor dificultad. Las acreditaciones son internas. Ninguna equivale a un certificado MCER.

## Diagnóstico y elección

Se puede iniciar desde cero, elegir una unidad o realizar 27 actividades en tres rondas. El objetivo de 10–15 minutos es estimativo. No hay cuenta regresiva. Cada ronda cubre los nueve temas originales de A0 y A1. La primera recupera conceptos básicos. La segunda ajusta el ítem según el primer resultado con anclas de escritura, lectura y escucha. La tercera plantea casos avanzados tras dos aciertos, o refuerzo contextual en los demás casos. La lectura alternativa se registra como lectura.

Tres aciertos en un tema lo acreditan. El sistema recomienda el tema pendiente con menos aciertos y desempata por orden curricular. Continúa desde ahí y vuelve al principio si quedan temas. La elección manual permite repasar incluso unidades ya acreditadas. Cambiar el punto de partida conserva intentos y logros.

## Práctica y repaso

Cada unidad presenta una regla breve y tres ejemplos bilingües. Se aprueba con 7/10 en la práctica o 4/5 en el examen. La práctica combina siete actividades base y tres de aplicación, dando preferencia a ejemplos menos recientes. En los nueve temas originales el examen selecciona cinco de seis casos. En los nuevos incluye lectura, escucha con alternativa textual y tres ejercicios aleatorios. Developers conserva 5/7. El texto escrito admite diferencias de mayúsculas, acentos, signos básicos y espacios. Los sinónimos pueden requerir revisión.

En Progreso se priorizan errores pendientes y luego el repaso de temas acreditados tras 1, 3, 7 o 14 días de acuerdo con los días practicados.

## Indicadores

- La precisión incluye todos los intentos. La evidencia cuenta combinaciones distintas de unidad, consigna y solución. El progreso académico cuenta unidades acreditadas.
- Con menos de tres ítems distintos se muestra «Sin evaluar». Después se estima el dominio mediante (aciertos más recientes por ítem + 1) / (ítems distintos + 2). Este suavizado reduce extremos en muestras pequeñas. Es una heurística sin calibración psicométrica.
- Las fortalezas del informe requieren tres ítems distintos y pleno de aciertos. Los errores sugieren contenidos para reforzar.
- Se conservan los XP históricos. Práctica y Arena otorgan 10 XP por el primer acierto de cada ítem. Diagnósticos y exámenes quedan fuera de los XP y las misiones. Las misiones de cinco intentos, tres aciertos y lectura o escucha suman respectivamente 20, 15 y 10 XP una vez por día local. Hay un nivel cada 200 XP. La racha cuenta días con actividad y los récords se calculan por partida.

## Recorrido y volumen real

A0 First Steps y A1 The Explorer suman 16 unidades. A2 The Adventurer, B1 The Challenger y B2 The Strategist tienen ocho cada uno. Cada nivel se divide en dos módulos de cuatro unidades. C1 y C2 quedan fuera del catálogo activo. Son referencias pedagógicas, sin validez como certificación MCER.

- Discover presenta una regla, ejemplos y contexto. Practice recorre traducción, escritura, asociación, orden, escucha y huecos. Apply lleva el conocimiento a situaciones concretas. Challenge cierra la práctica y permite rendir examen independiente. Master usa el repaso de Progreso.
- Se agregan 31 unidades (2, 5, 8, 8 y 8 respectivamente), 93 pares bilingües y 31 situaciones dialogadas o de transferencia. Una vuelta completa genera 310 actividades nuevas, 217 del motor base y 93 de aplicación. No se cuentan como consignas únicas las permutaciones. El total de Academia es de 400 actividades por vuelta. Los siete talleres conservan 49 actividades adicionales.
- Los cinco integradores combinan una consigna por unidad de su nivel, guardan el récord sobre ocho y no otorgan XP ni acreditaciones. No se suman como contenido nuevo. Las prácticas aprobadas y acreditaciones se distinguen desde esta versión. Si se ignora el origen de una aprobación anterior se conserva como tal.
- Los ejercicios escritos son controlados. Se normalizan signos, espacios, capitalización y un conjunto de contracciones y grafías británicas y estadounidenses. No se evalúa escritura libre. Las respuestas de elección y orden se comparan con las alternativas exactas.
- Continuar retoma la última práctica guardada al pulsar Siguiente. Hay un borrador por cuenta. Empezar otra práctica y avanzar lo reemplaza. Al cambiar explícitamente de recorrido se preservan los intentos, no el borrador.

## Personalización

Ocho intereses alimentan ejemplos bilingües y dos consignas del desafío individual. Los ejemplos rotan por unidad y cada diez intentos. La recomendación combina el recorrido elegido o diagnosticado con las unidades pendientes. Los errores recurrentes tienen prioridad sobre coincidencias con objetivos de conversación, trabajo, viajes o documentación. La última habilidad fallada se practica antes. La prueba de nivel cubre los nueve temas originales, no clasifica niveles avanzados. Elegí A2–B2 manualmente.

## Puntuación y períodos

1. Los XP personales conservan las reglas históricas, los bonos y la importación local. El nivel personal aumenta cada 200 XP. El nivel educativo se elige por separado.
2. El ranking de aprendizaje reconoce desde la migración diez XP por elemento del catálogo verificado en PostgreSQL, una vez por cuenta. Incluye tres pares de traducción y una lectura por unidad o taller. Se valida la consigna y respuesta contra el catálogo. La traducción inversa admite diferencias de caja y espacios exteriores. Las variantes aceptadas solo por el motor local, misiones, importación inicial, diagnósticos, exámenes y repeticiones no dan XP de ranking. Su nivel visible es 1 más la parte entera de los XP verificados históricos divididos por 200. Es un indicador de práctica, no una prueba de autoría.
3. La clasificación competitiva suma únicamente los intentos oficiales. La primera respuesta diaria válida suma 10 puntos si es correcta o 0 en otro caso. Una categoría común, doce consignas privadas, diez días previos sin repetir. El servidor admite texto o cifras como texto. La práctica posterior no llama a la RPC. No hay rango competitivo todavía.
4. Los períodos comienzan a las 00:00 UTC del lunes o del primer día del mes y terminan al comenzar el siguiente período. Histórico abarca todos los eventos disponibles. El puntaje descendente desempata por UUID ascendente sin devolverlo. El grupo compara el historial del período de sus miembros actuales. El ranking global muestra todos los perfiles salvo los ocultos, incluso con cero puntos. Sin historial de posiciones no se muestran flechas.

# Sesión 4 · Tokens, contexto y cómo encuentra la IA tus datos

[![Ver en YouTube](https://img.shields.io/badge/ver-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/_XREIO0OWW0) [![Diapositivas](https://img.shields.io/badge/ver-diapositivas%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcripción](https://img.shields.io/badge/leer-transcripci%C3%B3n-lightgrey)](transcripci%C3%B3n/Sesi%C3%B3n%204%20-%20Tokens%2C%20contexto%20y%20c%C3%B3mo%20encuentra%20la%20IA%20tus%20datos%20-%20transcripci%C3%B3n.txt)

<a href="https://youtu.be/_XREIO0OWW0"><img src="thumbnail.png" width="560" alt="Ver Sesión 4: Tokens, contexto y cómo encuentra la IA tus datos"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/es/sessions/4/">Lección</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/4/playground/">Simulador</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/4/summary.pdf">Resumen (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/4/worksheet.pdf">Ejercicios y respuestas (PDF)</a></sub>

**Duración:** 8:17 · **Para:** Todos · **Versión en aula:** 90 minutos

Una búsqueda puede decirte cuántas cámaras tiene una biblioteca. Para ofrecerle una a quien la visita, necesitas saber cuántas hay disponibles y qué reglas de préstamo están vigentes.

## Vas a aprender

- Estima por separado el costo de entrada y de salida con un ejemplo resuelto.
- Explica cómo influyen el límite de contexto, el historial y el caché en los resultados y el costo.
- Elige cómo obtener la información y verifica si la persona tiene permiso para verla.

## La regla de oro

> **Manda menos. Guarda en caché lo que no cambia. Usa el buscador correcto.**

## Ideas clave

- **Cuenta según el modelo.** Un token es una unidad de texto. Cuatro caracteres por token es una aproximación para algunos textos en inglés. El idioma, la puntuación, las cifras y la forma en que el modelo divide el texto cambian el conteo. Usa el contador del modelo para planear. Si pagas por consumo, multiplica el conteo registrado de cada categoría por su tarifa y suma los cargos adicionales.
- **Reserva espacio para la respuesta.** Las instrucciones, las definiciones de herramientas, el historial, los documentos y la pregunta pueden ocupar contexto. Consulta los límites de entrada, de salida y del conjunto cuando corresponda. El sistema podría rechazar, recortar o resumir una solicitud larga. Incluso un fragmento que cabe puede pasar inadvertido.
- **Revisa el desglose del consumo.** Incluir más historial puede aumentar la entrada que se cobra en cada turno. Las aplicaciones también pueden resumir el historial o elegir mensajes relevantes. Reutilizar el inicio de la solicitud desde el caché puede reducir el cobro por entrada. Ese texto aún puede ocupar espacio en la ventana de contexto. Antes de calcular el ahorro revisa la longitud mínima, la vigencia y los cargos por escritura y almacenamiento.
- **Elige la fuente según la pregunta.** Para calcular totales, usa una consulta estructurada y revisa filtros, fechas y unidades. Combina palabras clave y búsqueda semántica cuando varíe la redacción. Verifica el documento de origen, la fecha y el fragmento pertinente antes de usar la respuesta.
- **Respeta los permisos.** Un índice puede contener texto, metadatos o representaciones numéricas de documentos. Aplica los permisos de la persona antes de devolver resultados. Comprueba que al quitarle acceso a una fuente también deje de aparecer su contenido en las búsquedas.

### ¿Cuántas cámaras puede prestar hoy la biblioteca?

A las 10 de la mañana, una persona le pregunta a la bibliotecaria si puede llevarse dos cámaras de la sucursal Norte. Una búsqueda indica que la sucursal tiene seis. Faltan dos datos para responder.

| Fuente del ejemplo ficticio | Qué consultar | Qué demuestra |
|---|---|---|
| Registro de equipo de las 10 a. m. | Filtra por sucursal Norte y por cámara. Cuenta cada equipo una vez según su estado. | Hay 2 en préstamo, 1 en reparación y 3 disponibles. En total son 6. |
| Política de préstamo vigente | Busca “visitante”, “cámara” y “préstamo de equipo”. Revisa la vigencia y las excepciones. | “Cada visitante puede llevarse una sola cámara a la vez”. |

**Respuesta.** La política permite una cámara por visitante a la vez. A las 10 a. m. había tres disponibles. Confirma de nuevo la disponibilidad antes de prometer la entrega.

**Aplícalo en otros casos.** Responde dos preguntas por separado. ¿Cuántas unidades hay disponibles? ¿Cuántas se permiten por persona? Dale al modelo las cantidades con la hora de consulta y el fragmento pertinente de la política. Puedes omitir los nombres de quienes pidieron préstamos y su historial.

## Sigue tres turnos de chat y una búsqueda

**Interpreta el conteo de tokens.** La diapositiva divide “El cierre trimestral es el viernes.” en ocho tokens y una clave de orden de compra con un importe en catorce. Son ejemplos ilustrativos. Los códigos y signos de puntuación pueden dividirse en muchos fragmentos. Otro tokenizador puede dividir la misma frase de otra manera.

El video muestra una aplicación que reenvía la conversación con cada solicitud. Lee cada fila y luego suma las columnas para estimar el intercambio completo.

| Turno | Qué se envía | Tokens de entrada | Tokens de salida |
|---|---|---|---|
| 1 | Instrucciones y primera pregunta | 1,200 | 300 |
| 2 | Intercambio anterior, pregunta nueva e instrucciones | 2,600 | 300 |
| 3 | Ambos intercambios, pregunta nueva e instrucciones | 4,100 | 300 |
| **Total** | **Tres solicitudes** | **7,900** | **900** |

Si solo cuentas la última solicitud, dejas fuera 3,800 tokens de entrada de las anteriores. Abre otro chat cuando cambies de tema. Para tareas relacionadas, conserva los datos necesarios. Revisa qué parte de la entrada repetida recibió un descuento por caché. Algunos servicios también cobran por razonamiento, imágenes, audio, llamadas a herramientas o creación de embeddings para búsquedas. Compara los cargos reales antes de decidir qué recortar.

Las respuestas largas pueden tardar más en generarse. Varias solicitudes simultáneas pueden alcanzar el límite de solicitudes o tokens por minuto aunque cada una quepa en la ventana de contexto. Prueba el volumen previsto para la hora de mayor demanda y repite las mediciones al cambiar de modelo.

**¿Qué proveedor obtuvo la calificación más baja en seguridad en sitio el trimestre pasado?** El video combina cuatro formas de encontrar evidencia.

1. La búsqueda semántica localiza un fragmento relacionado en la página 4 de un memorando, aunque use otras palabras.
2. Una búsqueda exacta por identificador ayuda a distinguir proveedores con nombres similares.
3. Una consulta estructurada obtiene las calificaciones del trimestre. Antes de ordenar a los proveedores, revisa el periodo, los registros faltantes, la escala y los empates.
4. La búsqueda multimodal encuentra una gráfica en una página escaneada. Revisa los ejes y las etiquetas en el original.

La respuesta del ejemplo identifica al proveedor C con 2.1 de 5. Verifica la posición en la tabla de calificaciones y consulta el memorando para entender el contexto. Dos métodos completan los seis del video. Puedes incluir un informe breve autorizado completo o dejar que un agente elija búsquedas sucesivas entre archivos autorizados cuando un resultado determine dónde buscar después.

## Términos clave

| Término | Qué significa |
|---|---|
| Tokenizador | Reglas y software que dividen el texto en tokens. |
| Entrada y salida | Lo que recibe y genera el modelo. Las tarifas varían según el modelo y el servicio. |
| Ventana de contexto | Cantidad de información que el modelo puede procesar en una solicitud. |
| Caché | Trabajo de procesamiento guardado para reutilizarlo, por ejemplo al repetir el inicio de una solicitud. |
| Tokens de razonamiento | Tokens que algunos modelos usan para pasos intermedios. Revisa cómo los cuenta y cobra el servicio. |
| Embedding | Representación numérica que permite comparar elementos por similitud. |
| Búsqueda semántica | Encuentra fragmentos por su significado aunque las palabras sean distintas. |
| Búsqueda por palabras clave | Localiza términos en texto indexado. Para un identificador, conviene filtrar por coincidencia exacta en su campo. |
| Consulta estructurada | Petición sobre campos concretos, como sumar importes de facturas por moneda. |
| RAG | Generación aumentada por recuperación. El sistema agrega al contexto material recuperado para generar una respuesta. |

## Pruébalo

**Calcula un estimado mensual (7 minutos).** Usa estas tarifas ficticias en dólares estadounidenses, sin caché ni cargos adicionales. Cada solicitud usa 1,200 tokens de entrada y 300 de salida. El millón de tokens de entrada cuesta $2 y el de salida $8. Tu equipo hace 1,000 solicitudes. ¿Cuánto paga? ¿Cuánto ahorrarías al quitar 300 tokens de entrada por solicitud? Si en cambio quitaras 75 tokens de salida, ¿ahorrarías más o menos?

<details><summary>Ver el cálculo</summary>

- La entrada cuesta 1,200 × 1,000 ÷ 1,000,000 × $2 = $2.40.
- La salida cuesta 300 × 1,000 ÷ 1,000,000 × $8 = $2.40.
- El total es de $4.80. Con 900 tokens de entrada y la misma salida, baja a $4.20. Ahorras $0.60.
- Quitar 75 tokens de salida también ahorra $0.60 porque la tarifa de salida equivale a cuatro veces la de entrada. Prueba ambas versiones con los mismos ejemplos. Descarta una respuesta más corta si omite una excepción importante.

</details>

**Elige la evidencia que cabe en la ventana (8 minutos).** Una coordinadora de viajes pregunta si se puede reembolsar un boleto de tren de $95 a una persona visitante. El modelo ficticio admite 2,000 tokens en total. Las instrucciones, la pregunta y las descripciones de herramientas ocupan 600. Reserva 300 para la respuesta. Los siguientes fragmentos están autorizados y su tamaño incluye las referencias.

| Fragmento | Tokens | Evidencia |
|---|---|---|
| A | 700 | Política vigente, sección 2. Se reembolsan boletos de tren de hasta $100, con las condiciones de la sección 5. |
| B | 350 | Política vigente, sección 5. Las personas visitantes necesitan autorización por escrito antes de reservar. |
| C | 300 | Guía del año pasado. Se reembolsan boletos de tren de hasta $80. |

Elige los fragmentos, calcula el espacio libre y redacta la respuesta. Si la búsqueda solo devuelve A y C, ¿qué buscarías después?

<details><summary>Revisa el cálculo y la condición</summary>

Puedes enviar 2,000 − 600 − 300 = **1,100 tokens** de evidencia. A y B ocupan 1,050 y dejan 50 libres. Los tres excederían el límite por 250. Sigue la referencia de A a la sección 5 de la misma versión de la política. C es más corto que B, pero no aclara la condición vigente.

“El boleto de $95 está dentro del límite de $100 de la sección 2. La sección 5 exige autorización por escrito antes de reservar. ¿Cuentas con esa autorización y su fecha?” Sin esa evidencia, el reembolso queda por confirmar.

</details>

**Relaciona las seis tareas del video con un método de búsqueda.** Elige cómo obtendrías la evidencia en cada caso antes de abrir la respuesta.

Busca la política vigente de trabajo a distancia, localiza el ticket `INC-20418`, suma las facturas aprobadas por proveedor, identifica a la persona responsable de un área en el organigrama, rastrea los reintentos en el código y resume un informe breve.

<details><summary>Compara los métodos</summary>

1. Combina palabras clave y búsqueda semántica para la política de trabajo a distancia. Verifica la fecha de entrada en vigor.
2. Filtra por el identificador exacto `INC-20418` y verifica la cuenta.
3. Suma las facturas aprobadas por proveedor mediante una consulta estructurada. Separa monedas y revisa duplicados.
4. Recupera la imagen original del organigrama y verifica quién le reporta a quién.
5. Busca por nombre de función o deja que un agente autorizado rastree los reintentos en el código vigente y las pruebas.
6. Incluye el informe breve completo si tienes autorización y cabe en la ventana. Coteja el resumen con el original.

</details>

## Pon a prueba lo aprendido

1. ¿Basta dividir los caracteres entre cuatro para contar tokens?
   <details><summary>Respuesta</summary>Solo sirve como aproximación para algunos textos en inglés. Usa el tokenizador del modelo.</details>

2. ¿Cada turno cuesta más que el anterior?
   <details><summary>Respuesta</summary>No. Depende del historial incluido, la longitud de la respuesta, el uso del caché y el plan de precios.</details>

3. ¿Una ventana amplia garantiza que el modelo use cada detalle?
   <details><summary>Respuesta</summary>No. Comprueba los datos importantes en el original aunque quepa todo el documento.</details>

4. ¿Cuándo puede ayudar el caché?
   <details><summary>Respuesta</summary>Cuando las solicitudes repiten un prefijo que cumple los requisitos, el caché sigue vigente y el ahorro supera los cargos adicionales.</details>

5. ¿Cómo verificarías el total de las facturas?
   <details><summary>Respuesta</summary>Revisa filtros, fechas y monedas de la consulta. Luego compara el total con los registros originales.</details>

6. ¿Por qué probar el acceso después de cambiar permisos?
   <details><summary>Respuesta</summary>Un índice puede tardar en actualizarse. Confirma que los registros restringidos queden fuera de los resultados.</details>

## Para leer más

- [La guía de tokens de OpenAI](https://help.openai.com/en/articles/4936856-understanding-and-counting-tokens) explica las diferencias entre idiomas y modelos (en inglés).
- Anthropic explica [las ventanas de contexto](https://platform.claude.com/docs/en/build-with-claude/context-windows) y [el uso del caché](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) en sus modelos (en inglés).
- [El estudio de Liu y su equipo](https://arxiv.org/abs/2307.03172) examinó cómo influye la posición de la información relevante (en inglés).
- Microsoft explica [la búsqueda híbrida](https://learn.microsoft.com/es-es/azure/search/hybrid-search-overview) y [los permisos por documento](https://learn.microsoft.com/es-es/azure/search/search-document-level-access-overview) en Azure AI Search.
- [La guía de funciones de agregación de PostgreSQL](https://www.postgresql.org/docs/current/tutorial-agg.html) muestra cómo filtrar filas antes de contarlas por grupo (en inglés).

## Capítulos

- 0:00 Bienvenida: ¿qué puede ver el modelo?
- 0:34 Lo que vas a poder hacer
- 0:57 Tres quejas, una sola causa
- 1:24 Qué es un token
- 2:01 Tipos de tokens
- 2:37 La ventana de contexto: un solo presupuesto
- 3:20 Por qué los chats largos cuestan más
- 3:52 Seis razones por las que importan los tokens
- 4:26 Cómo encuentra la IA tus datos
- 5:18 Seis formas en que la IA obtiene datos
- 5:59 Elige el buscador según los datos
- 6:27 La regla de oro
- 6:40 Ejercicio: cuéntalo y encuéntralo
- 7:20 Pon a prueba lo aprendido
- 7:53 Lo que sigue: APIs, endpoints y contenedores (Sesión 5)

## En esta carpeta

| Archivo | Qué es |
|---|---|
| [`slides.pdf`](slides.pdf) | Las diapositivas del video, una página por diapositiva |
| [`transcripción/Sesión 4 - Tokens, contexto y cómo encuentra la IA tus datos - transcripción.txt`](transcripci%C3%B3n/Sesi%C3%B3n%204%20-%20Tokens%2C%20contexto%20y%20c%C3%B3mo%20encuentra%20la%20IA%20tus%20datos%20-%20transcripci%C3%B3n.txt) | La narración en texto, con los tiempos de cada capítulo |

Ve la serie completa en orden en la [lista de YouTube](https://www.youtube.com/playlist?list=PLPYZqM8a_06M). [Volver al curso](../README.md) · [English version](../../Session%204%20-%20Tokens%2C%20Context%20and%20How%20AI%20Finds%20Your%20Data/)

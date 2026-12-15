# Sesión 4 · Tokens, contexto y cómo encuentra la IA tus datos

[![Ver en YouTube](https://img.shields.io/badge/ver-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/_XREIO0OWW0) [![Diapositivas](https://img.shields.io/badge/ver-diapositivas%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcripción](https://img.shields.io/badge/leer-transcripci%C3%B3n-lightgrey)](transcripci%C3%B3n/Sesi%C3%B3n%204%20-%20Tokens%2C%20contexto%20y%20c%C3%B3mo%20encuentra%20la%20IA%20tus%20datos%20-%20transcripci%C3%B3n.txt)

<a href="https://youtu.be/_XREIO0OWW0"><img src="thumbnail.png" width="560" alt="Ver Sesión 4: Tokens, contexto y cómo encuentra la IA tus datos"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/es/sessions/4/">Lección</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/4/playground/">Simulador</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/4/summary.pdf">Resumen (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/4/worksheet.pdf">Ejercicios y respuestas (PDF)</a></sub>

**Duración:** 8:17 · **Para:** Todos · **Versión en aula:** 90 minutos

Una respuesta depende de la evidencia que la aplicación incluya en la solicitud. Los tokens permiten medir cuánto cabe. El método de recuperación determina qué partes de tus archivos y registros llegan al modelo.

## Vas a aprender

- Interpretar un conteo de tokens y reservar espacio para la respuesta.
- Calcular el costo de una conversación de varios turnos y estimar el ahorro con la caché.
- Elegir entre seis formas de recuperar evidencia y comprobar quién puede verla.

## ¿Qué envió la aplicación?

<!-- chapter 3 request -->

Supón que el resumen de la sesión 3 omite el reporte del viernes. Tú ves el memorando completo en el chat. Al modelo pudo haberle llegado un fragmento, un resumen de un intercambio anterior o el documento original. Revisa la solicitud que se envió o el registro de fuentes de la aplicación antes de decidir qué falló.

La grabación presenta tres problemas. Si la factura te sorprende, cuenta las entradas repetidas. Si falta un dato que ya mencionaste, comprueba qué turnos se conservaron. Si desaparece una tabla, averigua si se recuperaron las filas y sus encabezados. Cada problema requiere una corrección distinta.

## Cómo divide el texto un tokenizador

<!-- chapter 4 units -->

Un **tokenizador** convierte el texto en unidades del vocabulario de un modelo. Un token puede contener una palabra, parte de ella, un espacio o un signo de puntuación. La estimación de cuatro caracteres por token se refiere a ciertos textos en inglés. El idioma, los nombres, los códigos y la puntuación cambian esa proporción.

La grabación divide “El cierre trimestral es el viernes.” en ocho fragmentos. Lee los bloques de izquierda a derecha. Los puntos medios dentro de los bloques representan espacios.

`El` `·cierre` `·trim` `estral` `·es` `·el` `·viernes` `.`

La línea `PO-2026-0412: $41,250.00` es más corta y ocupa catorce fragmentos en el ejemplo. La división de `0412` ilustra por qué contar caracteres puede dar una idea equivocada. Otro tokenizador del ejemplo cuenta nueve tokens en la oración original. Usa el contador del modelo elegido y confirma el consumo después de una ejecución.

### ¿Qué conteos entran en la factura?

<!-- chapter 5 usage -->

Cuenta cada unidad una vez a la tarifa correspondiente. Un informe de consumo puede mostrar un total y luego su desglose. Si sumas todas las líneas podrías contar dos veces el mismo trabajo.

| Categoría | Qué revisar |
|---|---|
| Entrada | Instrucciones del sistema, descripciones de herramientas, mensajes previos, material recuperado y pregunta actual. |
| Entrada en caché | El inicio repetido de una solicitud, llamado prefijo, puede tener una tarifa reducida. Sepáralo de la entrada total si el informe ya lo incluye ahí. |
| Salida y razonamiento | Algunos servicios incluyen el razonamiento interno en la salida facturada. Una respuesta breve puede implicar muchos más tokens de los que ves. |
| Imágenes y audio | Revisa cómo mide el proveedor cada tipo de contenido y qué tarifa de entrada o salida corresponde. |
| Búsqueda y herramientas | Crear **embeddings**, representaciones numéricas que permiten buscar por similitud, puede generar cargos de indexación. Algunas herramientas cobran por llamada. |

## ¿Cuánta evidencia cabe?

<!-- chapter 6 capacity -->

La **ventana de contexto** limita lo que un modelo puede procesar en una solicitud. En el ejemplo de la grabación, las instrucciones, las definiciones de herramientas, el historial, los documentos recuperados y la pregunta nueva comparten espacio con la respuesta. Revisa los límites de entrada y salida del modelo, además del límite combinado.

Supón una ventana de **4,000 tokens**. Las instrucciones y la pregunta ocupan 600. Reserva 1,000 para la respuesta. Quedan 4,000 − 600 − 1,000 = **2,400 tokens** para ocho fragmentos iguales de hasta **300 tokens cada uno**, incluidas sus referencias. Si cada uno ocupa 350, rebasas el límite por 400 tokens.

Reservar 1,000 tokens ayuda a planear el espacio. El consumo real de salida depende de lo que genere el modelo. Un descuento por caché puede abaratar la entrada repetida, que sigue ocupando el mismo espacio.

### ¿Por qué cuesta más la tercera pregunta?

<!-- chapter 7 conversation -->

En el video, una aplicación reenvía la conversación con cada solicitud. Cada respuesta pasa a formar parte de la entrada siguiente. Otras aplicaciones seleccionan, recortan o resumen el historial. Sigue las tres solicitudes del video. Para el primer cálculo, supón que no hay descuento por caché.

<!-- figure trace -->

[Sigue los tres turnos y suma los tokens](https://kinvecta.github.io/ai-training/es/sessions/4/#trace)

La última llamada usa **4,100 tokens de entrada**. La conversación completa usa **1,200 + 2,600 + 4,100 = 7,900 tokens de entrada** y **3 × 300 = 900 de salida**. Si solo cuentas la última solicitud, omites los 3,800 tokens de entrada de las dos anteriores. Este ejemplo usa una ventana distinta, con espacio suficiente para procesar cada solicitud.

Supón que cada millón de tokens de entrada cuesta $2 y cada millón de salida cuesta $8. Son tarifas ficticias sin cargos adicionales. Para 1,000 conversaciones al mes, la entrada cuesta 7.9 × $2 = **$15.80** y la salida cuesta 0.9 × $8 = **$7.20**. El total es de **$23.00**. Aquí la entrada representa la mayor parte del costo por su volumen. En otra tarea podría costar más la salida.

**Compara un cambio a la vez.** Mantén constantes la longitud de la salida y el volumen. Con estas tarifas, cobrar 1,000 tokens de entrada a precio de caché ahorra $1.50 por cada 1,000 ejecuciones. Eliminarlos ahorra $2.00, pero el modelo pierde ese contexto. Verifica la respuesta con un caso conocido antes de adoptar la versión corta.

### Seis decisiones que dependen del conteo

<!-- chapter 8 tradeoffs -->

1. **Costo.** Multiplica el consumo de cada categoría por su tarifa y el número de ejecuciones. Incluye los reintentos.
2. **Capacidad.** Decide qué evidencia es indispensable antes de reservar espacio para ejemplos opcionales.
3. **Velocidad.** Mide cuánto tarda en llegar el primer token y cuánto tarda la respuesta completa. Generar una respuesta larga puede consumir la mayor parte del tiempo.
4. **Límites de uso.** Prueba el minuto de mayor demanda. Varias solicitudes simultáneas pueden rebasar el límite de tokens o llamadas del servicio aunque cada solicitud quepa.
5. **Calidad.** Comprueba si el modelo aplica una excepción que aparece a mitad de un documento largo. Un fragmento puede caber en la ventana y pasar inadvertido.
6. **Cambio de modelo.** Vuelve a medir y evaluar la misma tarea. Pueden cambiar el tokenizador, las tarifas y los límites.

Abre un chat nuevo al cambiar de tema. Para una pregunta relacionada, conserva los datos y las referencias necesarios para responderla. Compara el efecto en la precisión y en el costo.

## Cómo encuentra la aplicación la evidencia

<!-- chapter 9 retrieval -->

En la **generación aumentada por recuperación (RAG)**, la aplicación localiza material y lo incluye como contexto para la respuesta. El modelo puede proponer una búsqueda. El software que lo rodea, o arnés, controla qué búsquedas se ejecutan y qué evidencia regresa.

La grabación pregunta qué proveedores obtuvieron la calificación más baja en seguridad en sitio el trimestre pasado. Se ejecutan cuatro búsquedas en paralelo.

| Búsqueda | Evidencia recuperada | Qué aporta |
|---|---|---|
| Semántica | Un pasaje sobre fallas de seguridad en la página 4 de un memorando | Observaciones relacionadas, aunque estén redactadas de otra manera. |
| Por palabras clave | El identificador `VND-0412` | Un código exacto que puedes comprobar en el registro de proveedores. |
| Estructurada | Tres filas de una tabla de calificaciones | Valores para comparar tras revisar fechas, unidades, proveedores faltantes y empates. |
| Multimodal | Una gráfica de la página 7 escaneada | Una comprobación visual al identificar los ejes y las etiquetas. |

La respuesta del ejemplo señala al **proveedor C con 2.1 de 5**. Para verificar que su calificación sea la más baja, revisa los puntajes de todos los proveedores que debían evaluarse ese trimestre. El memorando puede explicar un incidente. Una mención de una falla de seguridad por sí sola no establece la posición del proveedor.

### Seis métodos para incorporar material al contexto

<!-- chapter 10 methods -->

Puedes combinar los seis métodos. La elección depende de si necesitas una revisión completa, un registro concreto, un cálculo o una relación visual.

1. **Documento completo.** Incluye todo el documento autorizado cuando sea breve, quepa y cada cláusula importe.
2. **Búsqueda semántica.** Encuentra pasajes por significado, a menudo mediante la comparación de embeddings. Permite localizar paráfrasis.
3. **Búsqueda por palabras clave.** Busca términos distintivos. Para un identificador preciso, filtra por coincidencia exacta en su campo cuando sea posible.
4. **Búsqueda agéntica.** Deja que el modelo elija búsquedas sucesivas en archivos autorizados cuando el siguiente paso dependa de un resultado. Fija límites y revisa los archivos consultados.
5. **Consulta estructurada.** Filtra filas y calcula cantidades o sumas con los campos de una tabla. Revisa fechas, monedas y filas duplicadas.
6. **Recuperación multimodal.** Recupera una página o imagen cuando la disposición de los elementos aporte significado. Comprueba etiquetas y conexiones en el original.

Un **índice** puede guardar pasajes, metadatos y embeddings derivados de documentos protegidos. Aplica los permisos de la persona antes de entregar resultados. Al revocar el acceso a un documento, comprueba que deje de aparecer en fragmentos, citas y respuestas a solicitudes nuevas de esa persona.

### ¿Qué fuente resuelve cada pregunta?

<!-- chapter 11 sources -->

Para encontrar una política vigente, combina el significado con términos exactos. Para consultar el inventario al momento, usa una conexión autorizada a los registros actuales. Una misma pregunta puede requerir ambas cosas.

### ¿Cuántas cámaras puede prestar hoy la biblioteca?

A las 10 de la mañana, una persona le pregunta a la bibliotecaria si puede llevarse dos cámaras de la sucursal Norte. Una búsqueda indica que la sucursal tiene seis. Faltan dos datos para responder.

| Fuente del ejemplo ficticio | Qué consultar | Qué demuestra |
|---|---|---|
| Registro de equipo de las 10 a. m. | Filtra por sucursal Norte y por cámara. Cuenta cada equipo una vez según su estado. | Hay 2 en préstamo, 1 en reparación y 3 disponibles. En total son 6. |
| Política de préstamo vigente | Busca “visitante”, “cámara” y “préstamo de equipo”. Revisa la vigencia y las excepciones. | “Cada visitante puede llevarse una sola cámara a la vez”. |

**Respuesta.** La política permite una cámara por visitante a la vez. A las 10 a. m. había tres disponibles. Confirma de nuevo la disponibilidad antes de prometer la entrega.

**Aplícalo en otros casos.** Responde dos preguntas por separado. ¿Cuántas unidades hay disponibles? ¿Cuántas se permiten por persona? Dale al modelo las cantidades con la hora de consulta y el fragmento pertinente de la política. Puedes omitir los nombres de quienes pidieron préstamos y su historial.

Aplica ese razonamiento a los registros de viajes. Un diccionario de datos define qué mide una columna. Decide si conviene agregar más filas o incluir una definición para interpretar un cero ambiguo.

<!-- figure diagram -->

[Compara dos maneras de interpretar una propina registrada en cero](https://kinvecta.github.io/ai-training/es/sessions/4/#diagram)

## La regla de oro

<!-- chapter 12 rule -->

> **Manda menos. Guarda en caché lo que no cambia. Usa el buscador correcto.**

## Ejercicio de la grabación

<!-- chapter 13 exercise -->

### A · Calcula un mes de solicitudes

En una herramienta autorizada, mide un prompt sin datos sensibles junto con su material de referencia. Anota la entrada, la salida y la frecuencia mensual. Si solo cuentas con un tokenizador, indica que la salida es una estimación. Si no tienes el servicio, usa la conversación de tres turnos.

Supón que 1,200 tokens del turno 2 y 2,600 del turno 3 reciben la tarifa de entrada en caché de **$0.50 por millón**. Los demás conservan su precio original. Omite los cargos de escritura y almacenamiento de caché. ¿Cuánto costarían 1,000 conversaciones? ¿Qué supuesto verificarías primero?

<details><summary>Comprueba la factura</summary>

De los 7,900 tokens de entrada de cada conversación, 3,800 reciben el descuento. Para 1,000 conversaciones, la entrada normal cuesta 4.1 × $2 = $8.20, la entrada en caché cuesta 3.8 × $0.50 = $1.90 y la salida sigue costando $7.20. El nuevo total es de **$17.30**, un ahorro de **$5.70**.

Comprueba cuántos tokens recibieron el descuento. Un cambio en el prefijo, una longitud mínima o el vencimiento de la entrada en caché pueden reducir el ahorro. Incluye los cargos de escritura o almacenamiento en una estimación real. Si decides acortar el prompt, vuelve a verificar la respuesta en la fuente.

</details>

### B · Elige cómo obtener evidencia para seis preguntas

Elige la evidencia para las primeras cinco preguntas. En cada caso, identifica otra parte de la tarea en la que te podría servir la segunda opción.

<!-- figure tasks -->

[Relaciona cinco preguntas con la evidencia necesaria](https://kinvecta.github.io/ai-training/es/sessions/4/#tasks)

**Sexta pregunta.** Necesitas resumir un informe de tres páginas. La recomendación está en la página 1 y su única excepción en la página 3. El documento autorizado cabe completo. ¿Enviarías el párrafo más parecido a la pregunta o las tres páginas?

<details><summary>Compara tu razonamiento</summary>

Incluye el informe completo, pide la recomendación y sus condiciones con referencias de página y comprueba ambas páginas. Si se pierde la excepción, tienes evidencia de que el error ocurrió aun con la fuente disponible.

</details>

## Pon a prueba lo aprendido

<!-- chapter 14 check -->

1. ¿Basta con dividir el número de caracteres entre cuatro para contar tokens?
   <details><summary>Respuesta</summary>Es una aproximación para ciertos textos en inglés. Comprueba el texto real con el tokenizador del modelo elegido.</details>

2. ¿Por qué puede costar más un turno posterior del chat?
   <details><summary>Respuesta</summary>Las preguntas y respuestas previas pueden volver a enviarse como entrada. El costo depende del historial conservado, la extensión de la respuesta y los descuentos aplicados.</details>

3. ¿Qué elementos comparten la ventana de contexto combinada?
   <details><summary>Respuesta</summary>Las instrucciones, las definiciones de herramientas, el historial, los documentos, la pregunta nueva y la salida generada ocupan espacio.</details>

4. ¿Qué cambia al reutilizar una entrada en caché?
   <details><summary>Respuesta</summary>Puede bajar el costo de procesar un prefijo repetido. El prefijo sigue ocupando espacio en el contexto.</details>

5. ¿Qué métodos usarías en una auditoría de facturas?
   <details><summary>Respuesta</summary>Usa identificadores exactos para localizar las facturas, una consulta estructurada para sumar pagos elegibles por moneda y búsqueda semántica para localizar la política de excepciones.</details>

6. ¿Por qué probar un índice después de retirar el acceso de una persona?
   <details><summary>Respuesta</summary>El material indexado puede persistir después del cambio de permisos en la fuente. Verifica que la aplicación lo excluya de los resultados de esa persona.</details>

## ¿Quién controla la solicitud cuando la envía tu código?

<!-- chapter 15 bridge -->

En la biblioteca se necesitaban un conteo y un fragmento de la política. Si escribes un programa para enviar esos datos, ¿a dónde irá la solicitud y cómo comprobarás que se excluyeron los nombres de quienes solicitaron préstamos? La sesión 5 sigue la solicitud hasta el endpoint de una API y examina los controles de red de un contenedor.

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

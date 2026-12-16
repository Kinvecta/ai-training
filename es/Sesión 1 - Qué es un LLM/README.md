# Sesión 1 · ¿Qué es un LLM? Modelos y arneses

[![Ver en YouTube](https://img.shields.io/badge/ver-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/1XE9o6zsyS4) [![Diapositivas](https://img.shields.io/badge/ver-diapositivas%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcripción](https://img.shields.io/badge/leer-transcripci%C3%B3n-lightgrey)](transcripci%C3%B3n/Sesi%C3%B3n%201%20-%20Qu%C3%A9%20es%20un%20LLM%20-%20transcripci%C3%B3n.txt)

<a href="https://youtu.be/1XE9o6zsyS4"><img src="thumbnail.png" width="560" alt="Ver Sesión 1: ¿Qué es un LLM? Modelos, arneses, chatbots, flujos de trabajo y agentes"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/es/sessions/1/">Lección</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/1/playground/">Simulador</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/1/summary.pdf">Resumen (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/1/worksheet.pdf">Ejercicios y respuestas (PDF)</a></sub>

**Duración:** 12:37 · **Para:** Todos · **Versión en aula:** 90 minutos

Un modelo de lenguaje grande (LLM) predice cómo podría continuar un texto. El software que lo rodea, llamado arnés (harness), controla qué información recibe el modelo y qué puede hacer el sistema.

## Vas a aprender

- A interpretar la probabilidad del siguiente token y explicar por qué una frase que suena natural puede ser falsa.
- A seguir el recorrido de una solicitud por varios modelos, una skill (instrucciones reutilizables) y una herramienta.
- A comparar seis tipos de arnés e identificar quién elige cada paso en un chat, un flujo de trabajo o un agente.

“Usamos ChatGPT” identifica un producto. Para entender su funcionamiento, pregunta qué modelo intervino, qué información recibió y quién autorizó cada acción.

## Cómo genera texto un modelo de lenguaje

<!-- chapter 4 generation -->

Un **token** es una unidad de texto del vocabulario del modelo. Según el tokenizador, una palabra puede dividirse en varios tokens y un espacio puede formar parte del token siguiente. La estimación de tres cuartos de palabra por token es un promedio aproximado para el inglés. La división puede variar mucho en otros idiomas, en nombres propios y en código.

A partir del **contexto** disponible, un LLM que genera texto asigna un puntaje a cada token que podría seguir. Al convertir esos puntajes en probabilidades se obtiene una distribución que suma 1. El sistema aplica una regla de decodificación, elige un token, lo agrega al contexto y repite el cálculo. Cada elección modifica el contexto de la siguiente predicción.

### ¿De dónde sale el viernes como fecha de entrega?

El ejemplo del video empieza con “El reporte se entrega el”. La **decodificación voraz** elige en cada paso el token más probable. Primero gana “viernes” (62 %). Una vez que “viernes” forma parte del contexto, “temprano” encabeza la nueva distribución (44 %).

<!-- figure tokens -->

[Paso a paso con las probabilidades](https://kinvecta.github.io/ai-training/es/sessions/1/#worked)

**¿Qué miden esas cifras?** Si elegimos los tokens al azar según las probabilidades de cada paso, la probabilidad de obtener “viernes temprano” en ese orden es 0.62 × 0.44 = 0.2728, es decir, **27.28 %**. Podemos multiplicar porque la segunda probabilidad ya toma en cuenta que elegimos “viernes”. Con las dos distribuciones de la figura, la decodificación voraz siempre elige ese par.

La fecha sigue sin confirmarse. Si el calendario oficial indica “jueves al mediodía”, esa es la fecha de entrega, aunque “viernes” haya obtenido el mayor puntaje. Para verificar una fecha real, comparte el calendario con la aplicación o autorízala a consultarlo.

## Entrenamiento, inferencia y memoria

<!-- chapter 5 training -->

Los **pesos** son los parámetros numéricos que el modelo aprende durante el entrenamiento. Un modelo grande puede tener miles de millones. Estas tres etapas explican cómo un asistente puede seguir una instrucción nueva sin aprenderla de forma permanente.

1. **Preentrenamiento.** El modelo predice tokens en una colección extensa de textos. El entrenamiento ajusta los pesos para reducir el error de predicción.
2. **Posentrenamiento.** Con más ejemplos y retroalimentación, el modelo aprende a seguir instrucciones, solicitar el uso de herramientas y rechazar ciertas peticiones.
3. **Despliegue.** La aplicación ejecuta el modelo entrenado con datos nuevos. Este cálculo se llama **inferencia**. En una conversación habitual, el contexto cambia y los pesos permanecen fijos.

<!-- figure memory -->

[Prueba una preferencia guardada](https://kinvecta.github.io/ai-training/es/sessions/1/#training)

### Seis afirmaciones que puedes comprobar

<!-- chapter 6 beliefs -->

| Afirmación | Qué conviene verificar |
|---|---|
| “Buscó el dato”. | El modelo puede inventar una referencia convincente. Abre la fuente citada y revisa si la aplicación hizo una búsqueda o consultó un documento. |
| “Aprendió mis preferencias”. | La aplicación puede guardar “usa el sistema métrico” e incluir esa instrucción en otro chat. El uso de las conversaciones para entrenar modelos en el futuro depende de las políticas del proveedor. |
| “Conoce las noticias de hoy”. | La **fecha de corte** indica hasta cuándo llegan, aproximadamente, los datos de entrenamiento. Los datos recientes pueden venir de tu mensaje, de un documento o de un servicio conectado. Verifica la fecha y la fuente. |
| “La misma pregunta siempre da la misma respuesta”. | El muestreo puede elegir tokens distintos. Incluso con una regla de selección fija, la aplicación puede enviar otro contexto en la siguiente consulta. |
| “Si lo dice con tanta seguridad, debe ser cierto”. | La fluidez del texto no permite estimar con qué frecuencia se equivoca el modelo. Antes de actuar, coteja los nombres, las fechas y las cifras con el registro original. |
| “Hay que volver a entrenarlo para personalizarlo”. | Un prompt (la instrucción que le das al modelo), un conjunto de instrucciones reutilizables o los documentos recuperados pueden cambiar la información que recibe el modelo sin modificar sus pesos. |

## En una solicitud pueden intervenir varios modelos

<!-- chapter 7 pipeline -->

Una aplicación puede dividir una solicitud en varias tareas. Un **clasificador** asigna categorías, un **modelo de visión** lee imágenes y un **modelo de embeddings** representa cada texto con un vector numérico que ayuda a encontrar fragmentos relacionados. Un **modelo de reordenamiento** evalúa la relevancia de cada fragmento para la pregunta concreta. El LLM redacta la comparación con esa información. Cada modelo puede tener un proveedor distinto y conviene probarlo por separado.

En el video, un equipo compara propuestas escaneadas de varios proveedores con los puntajes del trimestre pasado. Sigue uno de esos puntajes a lo largo del proceso. Las cifras de este ejemplo son ilustrativas.

<!-- figure proposals -->

[Revisa la comparación de propuestas](https://kinvecta.github.io/ai-training/es/sessions/1/#pipeline)

Si detectas algo extraño en la comparación final, primero coteja el valor extraído con el documento escaneado. Un cálculo exacto con una cifra mal leída puede llevar a una recomendación equivocada. Conserva la página original y los valores intermedios para que quien revise el resultado pueda localizar el error.

## La regla de oro

<!-- chapter 8 rule -->

> **El modelo piensa. Las skills le enseñan cómo. Las herramientas le permiten actuar. Y el arnés decide cuáles le da.**

En el video, “piensa” resume los cálculos que hace el modelo. Para evaluar un producto, identifica qué aporta cada parte del sistema.

## Qué controla el arnés

<!-- chapter 9 harness -->

El **arnés** reúne las instrucciones, el historial de la conversación, las preferencias guardadas y la información recuperada para enviarlos al modelo. Verifica los permisos, decide qué llamadas a herramientas ejecutar y puede pedir autorización antes de hacer un cambio. La bitácora puede mostrar qué se solicitó, qué se ejecutó y qué devolvió el servicio.

- Una **skill** reúne instrucciones reutilizables y, en ocasiones, recursos de apoyo. Una skill para evaluar propuestas podría exigir que cada puntaje incluya la página de donde se obtuvo. Al cargarla, el arnés modifica las instrucciones de esa tarea.
- Una **herramienta** es una función que la aplicación puede ejecutar. Una función puede recuperar la página citada y otra puede guardar el puntaje en un registro. Cada operación requiere su propia autorización.
- **MCP** (Model Context Protocol) es un protocolo que permite a la aplicación identificar y usar herramientas. Al conectar un servidor de documentos, el acceso se limita a los permisos que se configuraron para esa conexión.

<!-- figure harness -->

[Sigue el recorrido de una consulta en el arnés](https://kinvecta.github.io/ai-training/es/sessions/1/#harness)

### El mismo modelo en tres aplicaciones

<!-- chapter 10 same-model -->

Prueba la instrucción “Enumera los archivos de la carpeta de mi proyecto y resume el último que se modificó” en las tres aplicaciones.

- **Chat sin conexión a la carpeta.** El asistente necesita que le compartas la lista con las fechas de modificación y el contenido del archivo elegido.
- **Agente de programación.** Si tiene acceso de lectura a la carpeta, puede comparar las fechas y abrir el archivo más reciente. Con los permisos correspondientes también puede editar archivos y ejecutar comandos.
- **Script propio.** Si recibe un solo archivo, puede resumirlo. Para saber si es el más reciente, necesita comparar su fecha de modificación con las demás.

### Seis tipos de arnés

<!-- chapter 11 types -->

| Tipo | Qué revisar antes de usarlo |
|---|---|
| Asistente de chat | ¿Qué opciones de carga de archivos, búsqueda, memoria y conexión a otros servicios tiene habilitadas tu cuenta? |
| Asistente integrado en otra aplicación | ¿Puede leer el mensaje abierto, todo el buzón o las carpetas compartidas? |
| Plataforma interna o puerta de enlace | ¿Quién puede usar cada modelo? ¿Qué solicitudes y respuestas quedan registradas? |
| Agente de programación | ¿A qué archivos y destinos de red tiene acceso? ¿Qué comandos puede ejecutar? ¿Qué cambios requieren revisión? |
| Agente de código abierto en servidores propios | ¿Quién revisa las dependencias, instala las actualizaciones y limita las credenciales que recibe el agente? |
| Software propio | ¿Qué datos envía el código y qué acciones puede desencadenar una respuesta? |

### Cómo distinguir el alcance de la autonomía

<!-- chapter 12 reach -->

El **alcance** indica qué registros puede consultar el sistema y qué operaciones tiene disponibles. La **autonomía** indica cuánto puede hacer sin que una persona vuelva a intervenir. Una herramienta que busca en todos los buzones tiene amplio acceso de lectura aunque alguien deba aprobar cada consulta. Un script puede ejecutarse cada noche sin supervisión y leer un solo archivo público.

A mayor alcance, limita el acceso a los datos necesarios. A mayor autonomía, define cuándo detenerse y qué cambios requieren revisión. En esta simulación, cambia solo el permiso de envío.

<!-- figure diagram -->

[Compara los permisos de envío](https://kinvecta.github.io/ai-training/es/sessions/1/#diagram)

### Tres vías de acceso a la API de un modelo

<!-- chapter 13 api -->

Una **interfaz de programación de aplicaciones (API)** permite que un programa solicite una respuesta al modelo. El **endpoint** es la dirección que recibe esa solicitud. Cuando tu programa llama a la API, asume las responsabilidades del arnés.

1. **API directa del proveedor.** Revisa las condiciones del servicio, el manejo de los datos y las versiones disponibles del modelo.
2. **Servicio en la nube.** Verifica qué cuenta está autorizada, en qué región opera y qué versión del modelo ofrece.
3. **Puerta de enlace de la organización.** Revisa cómo dirige las solicitudes a cada modelo, controla el acceso y registra el uso.

Primero confirma que tienes autorización para enviar esos datos por la vía elegida. Guarda el endpoint en la configuración y prueba la nueva ruta antes del cambio. Aunque dos rutas ofrezcan el mismo modelo, pueden variar la autenticación, el formato de las solicitudes y las herramientas compatibles.

## ¿Quién elige el siguiente paso?

<!-- chapter 14 control -->

Dos interfaces de chat pueden verse iguales y funcionar de maneras muy distintas. Para identificar el diseño, observa quién decide qué hacer cuando llega un dato nuevo.

| Diseño | ¿Quién elige el siguiente paso? | Falla típica |
|---|---|---|
| Chatbot | Una persona lee la respuesta y decide qué preguntar o hacer después. | Alguien actúa con base en un dato falso que parece creíble. |
| Flujo de trabajo | Quien diseña el flujo define de antemano los pasos y las rutas posibles. Uno de los pasos puede llamar a un LLM. | Un cambio en los datos de entrada desvía el flujo a la ruta equivocada sin que nadie lo advierta. |
| Agente | Durante la ejecución, el modelo elige una acción permitida, observa el resultado y puede ajustar su plan. | Una suposición equivocada afecta las acciones posteriores. |

En la segunda simulación se cierra un andén. Ambos sistemas pueden consultar el plano del patio. Compara la respuesta programada con la de un modelo que elige qué revisar. Observa quién conserva la autoridad para reservar otro andén.

<!-- figure decisions -->

[Compara las decisiones de despacho](https://kinvecta.github.io/ai-training/es/sessions/1/#decisions)

### ¿Hasta dónde conviene automatizar?

<!-- chapter 15 stages -->

El curso distingue cinco etapas según lo que permite el entorno autorizado.

1. **Chat.** Una persona aporta el contexto, usa prompts guardados y revisa la respuesta.
2. **API.** Un programa envía los campos seleccionados y recibe una respuesta.
3. **Flujo de trabajo.** Un script o una herramienta de bajo código organiza la secuencia de llamadas y verifica los resultados.
4. **Uso de herramientas.** Un programa puede consultar registros o ejecutar operaciones autorizadas.
5. **Agente.** El modelo elige acciones dentro de un arnés que le proporciona skills, fija límites y exige aprobación en ciertos puntos.

Si ya conoces los pasos, puede bastar la etapa 3. Un flujo de trabajo puede seguir rutas alternativas, reintentar una operación y detenerse para que alguien revise el resultado. Delega la decisión al modelo cuando el siguiente paso dependa de lo que el sistema descubra.

**¿Dónde conviene detenerse?** En el ejemplo del video, el chat permite trabajar en la etapa 1. Con una API y un script se cubren las etapas 1 a 3. Las llamadas a herramientas amplían el alcance hasta la etapa 4 y un arnés de agentes puede admitir las cinco. Cada uso requiere autorización. Para el reporte del viernes bastan un horario, un archivo conocido y una revisión. El script puede quedarse en la etapa 3 aunque la plataforma admita la 5.

## Ejercicio del video

<!-- chapter 16 exercise -->

### A · Clasifica diez tareas

Elige **chatbot**, **flujo de trabajo** o **agente** para cada tarea. Fíjate en quién toma las decisiones en cada caso. ¿Cambiaría tu respuesta si la misma tarea se resolviera de otra manera?

<!-- figure tasks -->

[Clasifica las diez tareas y consulta las respuestas](https://kinvecta.github.io/ai-training/es/sessions/1/#exercise)

### B · Haz un inventario de una herramienta que use tu equipo

Elige una cuenta específica y revisa su configuración. Para respaldar cada respuesta, identifica el ajuste, la política o el registro de actividad que consultarías.

1. ¿Cuál de los seis tipos de arnés describe mejor la herramienta?
2. ¿Qué modelos procesan la solicitud, incluidos los que leen archivos u ordenan resultados?
3. ¿Qué registros puede leer la herramienta y cuáles puede modificar?
4. ¿Qué acciones puede realizar por su cuenta y en qué puntos necesita que intervenga una persona?
5. ¿Quién autorizó esta configuración y para qué tipos de datos?

Marca cada dato que te falte como **desconocido**. Si tienes dudas sobre la autorización, identifica quién puede aclararlas antes de usar esos datos.

## Pon a prueba lo aprendido

<!-- chapter 17 check -->

1. Explica en una oración qué calcula un LLM que genera texto.
   <details><summary>Respuesta</summary>A partir del contexto disponible, estima una distribución de probabilidad para el siguiente token.</details>

2. ¿Por qué el mismo modelo puede presentar riesgos distintos en dos aplicaciones?
   <details><summary>Respuesta</summary>Un arnés puede limitarse a mostrar un borrador. Otro puede enviárselo a un cliente o darle al modelo acceso a registros privados. Revisa los datos, las herramientas y las autorizaciones.</details>

3. ¿Recordar una preferencia significa que el modelo volvió a entrenarse?
   <details><summary>Respuesta</summary>No. La aplicación puede guardar la preferencia e incluirla en el contexto de la siguiente solicitud. El entrenamiento modificaría los pesos.</details>

4. Nombra tres tipos de arnés y un permiso que revisarías en cada uno.
   <details><summary>Respuesta</summary>Revisa si un asistente de chat puede buscar archivos, si uno de correo puede enviar mensajes y si un agente de programación puede ejecutar comandos.</details>

5. ¿Quién elige el siguiente paso en un chatbot, un flujo de trabajo y un agente?
   <details><summary>Respuesta</summary>En el chat decide quien dirige la conversación. En el flujo decide de antemano quien define las reglas. En el agente, el modelo elige entre las acciones permitidas durante la ejecución.</details>

6. ¿Cuándo elegirías un flujo de trabajo en vez de un agente?
   <details><summary>Respuesta</summary>Cuando ya conoces los pasos y las excepciones, un flujo facilita probar cada ruta, manejar los casos en que faltan datos y definir en qué puntos hace falta una revisión.</details>

## ¿Qué cambia si sustituyes el modelo?

<!-- chapter 18 bridge -->

Vuelve a la evaluación de propuestas. Cambias el modelo que redacta la comparación y el puntaje sigue siendo incorrecto. ¿Qué componente probarías ahora? Si conservaste el documento escaneado, el valor extraído y la comparación esperada, puedes probar cada componente por separado.

La sesión 2 retoma esta idea y presenta siete fundamentos para cambiar de sistema. Son las herramientas autorizadas, los contenedores, el escaneo, las skills reutilizables, los paquetes aprobados, un marco de integración de APIs de varios proveedores y las evaluaciones guardadas.

## Términos clave

| Término | Qué significa |
|---|---|
| LLM | Un modelo de lenguaje grande aprende patrones de texto durante el entrenamiento y puede usarlos para procesar o generar lenguaje. |
| Token | Unidad de entrada o salida, como una palabra, parte de ella o un signo de puntuación. |
| Pesos | Valores numéricos que el modelo aprende durante el entrenamiento. |
| Fecha de corte | Fecha aproximada que cubre el entrenamiento. Pueden faltar datos anteriores. Los datos recientes pueden venir de tu mensaje o de fuentes conectadas. |
| Arnés | Software que permite usar el modelo e incorpora instrucciones, permisos y revisiones. |
| Skill | Instrucciones reutilizables y archivos opcionales para una tarea, como redactar respuestas con el formato del equipo. |
| Herramienta | Función que ofrece la aplicación, como consultar un pedido o enviar un correo. |
| API | Interfaz que permite llamar al modelo mediante un proveedor, un servicio en la nube o una plataforma autorizada. |

## Pruébalo

**Una tarea, tres diseños (5 minutos).** Clasifica cada forma de responder un correo ficticio de un cliente. Identifica quién toma la siguiente decisión.

1. Pegas un correo de ejemplo, pides un borrador y luego solicitas una versión más corta.
2. Cada mañana un programa lee los mensajes nuevos, redacta una respuesta para cada uno y deja los borradores pendientes de revisión.
3. Para resolver una duda, el sistema decide si consulta un pedido, revisa una política o pide más información.

<details><summary>Compara tus respuestas</summary>

1. Chat. Tú decides qué pedir en cada turno.
2. Flujo de trabajo. El programa define la secuencia. El horario por sí solo no basta para clasificarlo.
3. Agente. El sistema elige el siguiente paso según lo que encuentra. Aun así necesita permiso para enviar un mensaje.

</details>

**¿Qué aplicación le conviene a la editora? (5 minutos)** Una editorial necesita un borrador de semblanza basado únicamente en el perfil público del autor. La editora debe aprobar cada publicación. Dos aplicaciones ficticias usan el mismo modelo.

| Aplicación | Qué envía al modelo | Qué ocurre después de redactar |
|---|---|---|
| A | El perfil público y las notas privadas | La editora recibe un borrador. Solo ella puede publicar. |
| B | Solo el perfil público | Una regla fija publica todo borrador de menos de 80 palabras. |

¿Cuál expone las notas privadas al modelo? ¿Cuál puede publicar por su cuenta un texto de 72 palabras? ¿Esa decisión la toma un agente? Cambia un ajuste para cumplir ambos requisitos y propón una prueba.

<details><summary>Compara tu diseño y tu prueba</summary>

A envía más de lo necesario. B puede publicar en automático, pero quien diseñó el sistema fijó la regla de 80 palabras. Es un flujo de trabajo. Desactiva la publicación automática de B y manda cada borrador a la editora. Prueba con un texto de 72 palabras y deja la aprobación pendiente. Debe haber un borrador en revisión y cero publicaciones en el registro. Otra solución válida es darle a A solo el perfil público y verificar el contenido de la solicitud saliente.

</details>

**Llévalo a tu equipo.** Elige una aplicación. Anota el modelo si lo conoces, quién la autorizó, qué puede leer y qué puede cambiar. Marca lo que no puedas comprobar.

## Para leer más

- [Introducción a los modelos de lenguaje grandes](https://developers.google.com/machine-learning/crash-course/llm?hl=es-419) de Google explica cómo se predice el texto.
- [El estudio de Brown y su equipo](https://arxiv.org/abs/2005.14165) muestra cómo los ejemplos cambian las respuestas sin ajustar los pesos (en inglés).
- Compara [la memoria de ChatGPT](https://help.openai.com/en/articles/8590148-memory-in-chatgpt) y [el uso de datos en OpenAI](https://help.openai.com/en/articles/5722486-how-your-data-is-used-to-improve-model-performance) para distinguir personalización y entrenamiento (en inglés).
- [La guía de Anthropic](https://www.anthropic.com/research/building-effective-agents) compara flujos de trabajo y agentes (en inglés).
- [OWASP LLM06](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/) explica el riesgo de conceder permisos innecesarios (en inglés).
- [Los permisos de la API de Google Calendar](https://developers.google.com/workspace/calendar/api/auth?hl=es-419) distinguen entre consultar disponibilidad y editar eventos.
- [Arquitectura de MCP](https://modelcontextprotocol.io/docs/learn/architecture) describe cómo se conectan los clientes y servidores y qué herramientas ofrecen.

## Capítulos

- 0:00 Bienvenida: el modelo y el arnés
- 0:27 Lo que vas a poder hacer
- 0:54 Por qué empezar por el vocabulario
- 1:31 Qué es un LLM: predecir el siguiente token
- 2:26 Cómo se hace un modelo
- 3:03 Seis creencias que hay que corregir
- 3:49 Una solicitud pasa por varios modelos
- 4:30 La regla de oro
- 4:48 Las partes de un sistema de IA
- 5:39 El mismo modelo en tres arneses
- 6:24 Los seis tipos de arnés
- 7:18 Cómo comparar arneses: alcance y autonomía
- 7:54 Tres puertas de entrada a la API
- 8:38 Chatbot, flujo de trabajo y agente
- 9:35 Hasta dónde puedes llegar
- 10:17 Ejercicio: clasifica tareas e inventaría un arnés
- 11:10 Pon a prueba lo aprendido
- 11:50 Lo que sigue: Resiliencia en IA (Sesión 2)

## En esta carpeta

| Archivo | Qué es |
|---|---|
| [`slides.pdf`](slides.pdf) | Las diapositivas del video, una página por diapositiva |
| [`transcripción/Sesión 1 - Qué es un LLM - transcripción.txt`](transcripci%C3%B3n/Sesi%C3%B3n%201%20-%20Qu%C3%A9%20es%20un%20LLM%20-%20transcripci%C3%B3n.txt) | La narración en texto, con los tiempos de cada capítulo |

Ve la serie completa en orden en la [lista de YouTube](https://www.youtube.com/playlist?list=PLPYZqM8a_06M). [Volver al curso](../README.md) · [English version](../../Session%201%20-%20What%20an%20LLM%20Is/)

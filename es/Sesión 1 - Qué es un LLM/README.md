# Sesión 1 · ¿Qué es un LLM? Modelos, arneses, chatbots, flujos de trabajo y agentes

[![Ver en YouTube](https://img.shields.io/badge/ver-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/1XE9o6zsyS4) [![Diapositivas](https://img.shields.io/badge/ver-diapositivas%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcripción](https://img.shields.io/badge/leer-transcripci%C3%B3n-lightgrey)](transcripci%C3%B3n/Sesi%C3%B3n%201%20-%20Qu%C3%A9%20es%20un%20LLM%20-%20transcripci%C3%B3n.txt)

<a href="https://youtu.be/1XE9o6zsyS4"><img src="thumbnail.png" width="560" alt="Ver Sesión 1: ¿Qué es un LLM? Modelos, arneses, chatbots, flujos de trabajo y agentes"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/es/sessions/1/">Lección</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/1/playground/">Simulador</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/1/summary.pdf">Resumen (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/1/worksheet.pdf">Ejercicios y respuestas (PDF)</a></sub>

**Duración:** 12:37 · **Para:** Todos · **Versión en aula:** 90 minutos

Una aplicación redacta una respuesta. Otra puede enviársela al cliente. Ambas usan el mismo modelo de lenguaje. ¿De dónde viene la diferencia?

## Vas a aprender

- Explica cómo genera texto un modelo de lenguaje grande (LLM) y por qué puede equivocarse.
- Distingue el entrenamiento del modelo de la memoria y el historial de la aplicación.
- Identifica quién elige cada paso y qué puede leer o modificar el programa.

## La regla de oro

> **El modelo piensa. Las skills le enseñan cómo. Las herramientas le permiten actuar. Y el arnés decide cuáles le da.**

## Ideas clave

- **Generación.** Un LLM que genera texto suele calcular las probabilidades del siguiente token, una unidad de texto. El sistema elige uno, lo agrega al texto y vuelve a calcular qué podría seguir. Por ejemplo, después de “La reunión empieza a las”, una hora encajaría aunque nadie la haya indicado. Una frase que suena natural puede incluir un nombre o una fecha que jamás apareció en la fuente.
- **Entrenamiento y memoria.** Durante el entrenamiento se ajustan valores numéricos llamados pesos. En el uso habitual, el modelo puede seguir un ejemplo en el chat sin cambiar esos pesos. La aplicación puede guardar preferencias y usarlas después. Por separado, algunos proveedores pueden usar conversaciones para entrenar otros modelos. Revisa el producto, la configuración de la cuenta y el contrato antes de compartir datos.
- **El arnés (en inglés, harness).** El software que rodea al modelo reúne instrucciones y controla el acceso a herramientas. Una solicitud puede pasar por varios modelos. Uno podría clasificar un correo y otro redactar la respuesta.
- **Alcance y autonomía.** El alcance indica a qué puede acceder la aplicación y qué puede modificar. La autonomía indica qué pasos puede dar sin consultarte. Una herramienta que lee todas las carpetas tiene mucho alcance aunque necesite permiso para enviar un solo mensaje.
- **¿Quién decide?** En un chat sencillo tú diriges la conversación. Un flujo de trabajo sigue pasos definidos de antemano que pueden incluir rutas alternativas. Un agente elige los pasos sobre la marcha dentro de sus permisos. Una aplicación puede combinar las tres formas de trabajo.

### ¿El asistente reservó la sala?

La coordinadora de un evento le pide a una aplicación que reserve una sala para un taller. La aplicación responde “La sala 3 quedó reservada para el jueves a las 10”. Este es el registro completo del ejemplo ficticio.

| Evidencia | Qué demuestra |
|---|---|
| La aplicación solo tiene permiso para consultar disponibilidad. | Puede buscar horarios libres. No puede crear reservaciones. |
| A las 9:02, la sala 3 aparece libre para la hora solicitada. | La sala estaba disponible cuando la aplicación hizo la consulta. |
| A las 9:03, el asistente dice “quedó reservada”. En el calendario no aparece la reservación. | El asistente afirma haber hecho algo que la aplicación no podía hacer. |

**Qué puede comunicar la coordinadora.** “La sala 3 estaba libre cuando la consulté. Todavía tengo que reservarla”. Antes de invitar al grupo, puede usar el sistema autorizado y confirmar la sala, el horario y el folio de la reservación.

**Aplícalo en otras tareas.** Subraya el verbo de acción en una respuesta de IA. Si dice “envié”, “guardé” o “cancelé”, identifica qué registro independiente demostraría que la acción se realizó.

## ¿Qué pasa entre la pregunta y la respuesta?

**Cómo aprende el modelo.** Durante el preentrenamiento, un modelo de lenguaje aprende patrones al predecir tokens en grandes colecciones de textos. Con el entrenamiento posterior puede aprender a seguir instrucciones, solicitar herramientas o rechazar ciertas peticiones. Una vez en uso, normalmente genera respuestas con los pesos ya aprendidos. Este paso se llama inferencia.

En el video, “El reporte se entrega el” se completa con “viernes” y después con “temprano”. Cada elección influye en la siguiente predicción. La ilustración toma la opción con mayor puntuación. Otros métodos de selección pueden producir respuestas distintas a la misma pregunta. Para confirmar la fecha, proporciona el calendario vigente o permite que una herramienta autorizada lo consulte. Una instrucción guardada puede indicar dónde buscar sin volver a entrenar el modelo.

**Una solicitud, varios modelos.** Para comparar propuestas escaneadas con las calificaciones del trimestre pasado, la aplicación puede filtrar la solicitud con un clasificador y leer las imágenes con un modelo de visión. Un modelo de embeddings ayuda a encontrar fragmentos por su significado. Otro modelo los ordena por relevancia. El LLM redacta la comparación y un segundo clasificador la revisa. Una persona aún debe cotejar cada cifra con el original. Un punto decimal mal leído puede pasar por todas las etapas sin que nadie lo detecte.

| Seis tipos de arnés del video | Qué conviene revisar |
|---|---|
| Asistente de chat | ¿Qué búsquedas y conexiones están activas? |
| Asistente integrado en otra aplicación | ¿Ve un correo o todo el buzón? |
| Plataforma interna o puerta de enlace | ¿Quién puede usar cada modelo y qué se registra? |
| Agente de programación | ¿Qué cambios y comandos requieren autorización? |
| Agente de código abierto en servidores propios | ¿Quién revisa las dependencias e instala las actualizaciones? |
| Software propio | ¿Qué envía tu código y qué acciones puede iniciar? |

Una aplicación propia puede llamar al proveedor directamente, mediante un servicio en la nube o por una puerta de enlace autorizada. Revisa la versión, el manejo de datos y las condiciones de cada vía. Un estándar de conexión como MCP (Model Context Protocol) permite que la aplicación identifique las herramientas disponibles. Revisa los permisos de cada una.

**¿Hasta dónde conviene automatizar?** De las diez tareas del video, una persona dirige cuatro chats (responder, explicar una norma, proponer nombres y reescribir). Tres flujos siguen pasos definidos (resumir reportes semanales, extraer datos de facturas cada noche y traducir cada formulario). Tres agentes eligen qué investigar (contratos por vencer, fallas en un reporte y posibles proveedores). Si puedes definir los pasos, puede bastar un flujo programado. Pruébalo con entradas distintas. Si un agente elige el camino, pide una revisión antes de que un error desencadene otras acciones.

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

## Pon a prueba lo aprendido

1. ¿Cómo genera una oración un LLM típico de texto?
   <details><summary>Respuesta</summary>Predice posibles tokens sucesivos. El sistema elige cada token a partir de esas predicciones.</details>

2. ¿Cómo cambia el riesgo al conectar tu correo?
   <details><summary>Respuesta</summary>La aplicación podría leer mensajes privados o enviar respuestas. Revisa cada permiso por separado.</details>

3. ¿Recordar una preferencia significa que el modelo volvió a entrenarse?
   <details><summary>Respuesta</summary>No. La aplicación puede incluir la preferencia guardada en el contexto. El uso de chats en entrenamientos posteriores es otro tema.</details>

4. ¿Qué aplicaciones de uso diario pueden funcionar como arnés?
   <details><summary>Respuesta</summary>Un asistente de chat que redacta correos, uno integrado en una hoja de cálculo que explica fórmulas y una aplicación propia que llama a un modelo por la API.</details>

5. ¿Puede un flujo tener rutas alternativas?
   <details><summary>Respuesta</summary>Sí. Quien lo diseña puede definir una ruta para solicitudes completas y otra para las que llegan con datos faltantes.</details>

6. ¿Cuándo elegirías un flujo de trabajo en vez de un agente?
   <details><summary>Respuesta</summary>Cuando conoces los pasos y las excepciones de antemano, una ruta predefinida suele ser más fácil de probar y revisar.</details>

## Para leer más

- [Introducción a los modelos de lenguaje grandes](https://developers.google.com/machine-learning/crash-course/llm?hl=es-419) de Google explica cómo se predice el texto.
- [El estudio de Brown y su equipo](https://arxiv.org/abs/2005.14165) muestra cómo los ejemplos cambian las respuestas sin ajustar los pesos (en inglés).
- Compara [la memoria de ChatGPT](https://help.openai.com/en/articles/8590148-memory-in-chatgpt) y [el uso de datos en OpenAI](https://help.openai.com/en/articles/5722486-how-your-data-is-used-to-improve-model-performance) para distinguir personalización y entrenamiento (en inglés).
- [La guía de Anthropic](https://www.anthropic.com/research/building-effective-agents) compara flujos de trabajo y agentes (en inglés).
- [OWASP LLM06](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/) explica el riesgo de conceder permisos innecesarios (en inglés).
- [Los permisos de la API de Google Calendar](https://developers.google.com/workspace/calendar/api/auth?hl=es-419) distinguen entre consultar disponibilidad y editar eventos.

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

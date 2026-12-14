# Sesión 6 · Cómo construir flujos de trabajo

[![Ver en YouTube](https://img.shields.io/badge/ver-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/tPIvXhqWdog) [![Diapositivas](https://img.shields.io/badge/ver-diapositivas%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcripción](https://img.shields.io/badge/leer-transcripci%C3%B3n-lightgrey)](transcripci%C3%B3n/Sesi%C3%B3n%206%20-%20C%C3%B3mo%20construir%20flujos%20de%20trabajo%20-%20transcripci%C3%B3n.txt)

<a href="https://youtu.be/tPIvXhqWdog"><img src="thumbnail.png" width="560" alt="Ver Sesión 6: Cómo construir flujos de trabajo"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/es/sessions/6/">Lección</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/6/playground/">Simulador</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/6/summary.pdf">Resumen (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/6/worksheet.pdf">Ejercicios y respuestas (PDF)</a></sub>

**Duración:** 8:20 · **Para:** Quienes automatizan · **Versión en aula:** 90 minutos

Cinco equipos entregan reportes el lunes. Diseña un flujo que detecte entradas faltantes, prepare un resumen y espere la revisión. Decide qué ocurre si falla una validación.

## Vas a aprender

- Elige una tarea repetible con un resultado medible.
- Define las entradas, las validaciones y la aprobación necesarias para la entrega.
- Distingue entre un borrador fallido y una entrega sin confirmar.

## La regla de oro

> **Fija la ruta. Revisa cada resultado. Una persona aprueba antes de entregar.**

Una ruta fija puede tener varias ramas. Quien diseña el flujo define de antemano cuándo volver a intentar, detenerse o pedir ayuda.

## Ideas clave

- En un chat sencillo, tú eliges cada paso. En un flujo de trabajo, el código dirige la tarea por pasos predefinidos. Un agente puede elegir el siguiente paso sobre la marcha. Una misma interfaz de chat puede admitir estos tres esquemas.
- Busca una tarea frecuente con formato estable, un buen ejemplo, una persona que revise y una medida inicial. Antes de usar datos reales, confirma que el servicio esté autorizado para esa información y ese fin.
- Para el resumen del lunes, verifica que haya un reporte de cada equipo previsto. Carga el prompt revisado, valida el borrador y pide a quien dirige el equipo que lo compare con los originales. Entrega solo la versión aprobada al destino definido en la aplicación.
- Un formato correcto puede ocultar una cifra equivocada. Verifica los valores en la fuente, limita los destinatarios y separa los permisos de envío de la redacción. Si falla una validación, detén el flujo, registra el motivo y asigna la revisión.
- Prueba los cambios de prompt y modelo con casos representativos, difíciles y que hayan fallado antes. Repite las pruebas para detectar variaciones. Compara el tiempo de revisión y los errores por reporte con el proceso manual.

### ¿La librería duplicó el envío?

El flujo de una librería redacta una nota de empaque. La supervisora aprueba un paquete para el pedido 482. El servicio de almacén acepta un identificador único y se compromete a procesar una sola vez las solicitudes idénticas que usen ese identificador.

| Hora | Suceso | Decisión |
|---|---|---|
| 10:00 | La aplicación manda `ship-482`. | Guarda el identificador junto con el pedido aprobado. |
| 10:01 | Se agota el tiempo de espera. | Marca el resultado como desconocido. Quizá el almacén ya registró el envío. |
| 10:02 | El almacén encuentra el envío `P91` asociado a `ship-482`. | Registra `P91` y detén el proceso. Una solicitud nueva podría duplicar el envío. |

Si la consulta no aclara qué pasó, revisa las reglas de reintento del servicio. Reutiliza el mismo identificador y la solicitud sin cambios solo durante el plazo de protección documentado. Si el servicio no ofrece esa protección, pide a una persona que coteje el pedido con los registros del almacén antes de reintentar.

## Evalúa la tarea antes de automatizarla

En tres lunes consecutivos, alguien modifica el prompt, se salta un paso u olvida la revisión. Una plantilla guardada ayuda con el primer problema. Un flujo también puede exigir los pasos omitidos y dejar constancia de lo ocurrido.

Dale un punto al reporte semanal por cada condición que puedas comprobar.

- Se repite cada lunes.
- Cinco equipos usan la misma plantilla.
- El resumen aprobado del mes pasado sirve de referencia.
- Quien dirige el equipo ya revisa cada borrador.
- El servicio está autorizado para procesar esos reportes internos.
- El equipo midió 45 minutos de trabajo manual por resumen.

El ejemplo suma seis de seis. La grabación sugiere considerar un prototipo a partir de cuatro puntos. Es una guía para planear. Si falta la autorización para los datos, usa entradas ficticias aunque tengas cinco puntos.

## Lee las seis entradas del registro del lunes

1. **Inicio.** A las 08:00, el programa inicia una ejecución y le asigna un identificador.
2. **Entradas.** Un conector trae cinco reportes. El programa lo llama en este paso fijo. Puede ser un servidor MCP, un servicio que ofrece herramientas a aplicaciones compatibles.
3. **Borrador.** El programa llama al modelo aprobado con la versión 2 del prompt guardado. Registra ambas versiones.
4. **Validación.** Revisa formato, campos obligatorios, enlaces y destinatarios. En la prueba fallida pasan tres revisiones. Un enlace inesperado detiene la entrega.
5. **Revisión.** Una persona investiga el enlace. Valida de nuevo el borrador corregido y registra quién aprobó esa versión.
6. **Entrega.** Envía el borrador aprobado al buzón del equipo. Registra el resultado de la entrega por separado de la aprobación.

Además de la llamada al modelo de la sesión 5, el flujo necesita acceso al conector. Restringe ambas rutas, proporciona las credenciales durante la ejecución e incluye los reintentos en el presupuesto.

## Decide si la versión 3 está lista

Conserva la versión 2. Prueba el nuevo prompt con una semana normal, una semana corta, dos responsables, un reporte tardío y notas vacías. Define el resultado esperado de cada caso. Por ejemplo, si faltan notas, el resumen debe señalar el dato pendiente y evitar inventar avances.

Un sexto reporte incluye texto que pide al modelo omitir las reglas. Verifica que el resumen respete la fuente, que los destinatarios sigan fijos y que la revisión siga siendo obligatoria. Repite las pruebas si cambia el modelo. Publica la versión revisada en la biblioteca compartida y registra la fecha de publicación.

Compara el tiempo total del personal, incluida la revisión, con los 45 minutos iniciales. Cuenta las correcciones por reporte. Registra por separado los flujos programados en producción y los equipos que reutilizan el prompt para distinguir la adopción de la calidad.

## Términos clave

| Término | Qué significa |
|---|---|
| Disparador | Evento u horario que inicia una ejecución. |
| Prompt guardado | Instrucciones revisadas con un identificador de versión. |
| Validación | Verificación automática de las entradas y los resultados según reglas explícitas. |
| Punto de control | Pausa que exige la decisión de una persona autorizada antes de entregar. |
| Límite de reintentos | Cantidad máxima de intentos adicionales después de una falla. |
| Idempotencia | Repetir una operación tiene el mismo efecto previsto que realizarla una sola vez. Revisa qué garantiza el servicio y por cuánto tiempo. |
| Conjunto de pruebas | Ejemplos con resultados esperados, incluidos casos en los que se debe detener el flujo. |
| Línea base | Medición previa al cambio que sirve para comparar resultados. |

## Pruébalo

**¿Qué versión se puede enviar? (8 minutos)** El flujo del lunes requiere un reporte por equipo de la A a la E con equipo, semana y estado. Usa el prompt guardado `status-summary-v2`, un modelo autorizado y hasta dos llamadas al modelo. Cada borrador debe incluir cinco entradas, sin enlaces y con estados correctos. Solo quien dirige el equipo puede aprobar una versión específica para el buzón fijo del equipo.

| Hora | Registro de la semana 12 |
|---|---|
| 08:00 | Llegan los cinco reportes. El equipo D registra un retraso. |
| 08:03 | La llamada 1 genera la versión A. Cinco entradas, sin enlaces, el proyecto de D figura como terminado. |
| 08:05 | Quien dirige el equipo detecta el error. La llamada 2 genera B con los estados correctos. B pasa las revisiones y recibe aprobación. |
| 08:06 | Una persona agrega un enlace a B y guarda C. El programa de envío selecciona la versión más reciente. |

Identifica dos motivos para detener C. ¿Cómo puede el equipo entregar un solo reporte correcto sin volver a llamar al modelo?

<details><summary>Corrige el último paso</summary>

C tiene un enlace prohibido y carece de aprobación propia. Recupera B sin cambios, coteja su identificador con el registro de aprobación y verifica el destino. Si todavía no se ha enviado nada, envía B una vez y registra el acuse. Si B ya no está disponible, detén el proceso para revisión. El programa debe elegir la versión aprobada por su identificador. Las cinco entradas de A pasaron la revisión de formato a pesar del estado incorrecto.

</details>

**Prueba una falla a la vez (8 minutos).** Inicia cada ejecución con los cinco reportes válidos y un modelo autorizado. Supón que la entrega funciona salvo que el cambio indicado la impida o deje dudas. Anota dónde detenerte, quién interviene y cuántos mensajes llegan al buzón.

1. El archivo de B aparece dos veces y sustituye al de E.
2. La versión configurada del modelo pierde su autorización antes del inicio.
3. Fallan dos llamadas al modelo. El programa pide una tercera.
4. Sale un mensaje aprobado, pero no llega el acuse. El servicio no evita duplicados.

<details><summary>Comprueba qué demuestra el registro</summary>

En los casos 1 a 3 llegan cero mensajes.

1. Compara los identificadores con la lista de A a E. Pide a coordinación el reporte de E. Contar cinco archivos no detecta el cambio.
2. Detén el flujo antes de la primera llamada. Pide a la persona responsable que restablezca una versión autorizada.
3. Bloquea la tercera solicitud y avisa a quien opera el flujo.
4. Pudieron llegar cero mensajes o uno. Pide a quien opera el flujo que revise el registro de entrega antes de reintentar. Otro envío podría crear un duplicado.

</details>

## Pon a prueba lo aprendido

1. ¿Quién define las ramas de un flujo?

   <details><summary>Respuesta</summary>Quien diseña el flujo establece de antemano las condiciones y rutas permitidas.</details>

2. ¿Hace falta un agente para un resumen semanal?

   <details><summary>Respuesta</summary>Un programa con horario fijo o un flujo con poco código puede ejecutar la secuencia definida.</details>

3. ¿Qué debes comprobar aunque la tarea tenga buena puntuación?

   <details><summary>Respuesta</summary>La autorización del servicio para esos datos y ese fin.</details>

4. ¿Un borrador con formato válido puede tener errores?

   <details><summary>Respuesta</summary>Sí. El estado puede tener el formato correcto y contradecir la fuente.</details>

5. ¿Qué haces al cambiar un prompt?

   <details><summary>Respuesta</summary>Ejecuta las pruebas, compara los resultados y revisa el cambio antes de publicarlo.</details>

6. ¿Qué pasa si una entrada pide agregar un destinatario?

   <details><summary>Respuesta</summary>Trata el texto como dato. Define el destinatario fuera del modelo y verifica el destino antes de entregar.</details>

## Para leer más

- [Reintentos seguros según AWS](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/). Aprende cómo un identificador permite distinguir un reintento de un pedido nuevo.
- [Flujos y agentes según Anthropic](https://www.anthropic.com/research/building-effective-agents). Compara las rutas, las cadenas de pasos y las decisiones de agentes.
- [OWASP LLM05, 2025](https://genai.owasp.org/llmrisk/llm052025-improper-output-handling/). Validación de resultados antes de usarlos en otro sistema.
- [OWASP LLM10, 2025](https://genai.owasp.org/llmrisk/llm102025-unbounded-consumption/). Controles para llamadas repetidas y consumo de recursos.
- [Evaluaciones según Anthropic](https://www.anthropic.com/research/demystifying-evals-for-ai-agents). Distingue entre una tarea, un intento y un criterio de evaluación.

## Capítulos

- 0:00 Bienvenida: tres lunes, una ruta fija
- 0:38 Lo que vas a poder hacer
- 1:03 Por qué importa: tres quejas comunes
- 1:34 ¿Quién elige cada paso? Chatbot, flujo y agente
- 2:18 Hasta dónde puedes subir con lo que tienes hoy
- 2:58 Elige tu primer flujo de trabajo
- 3:26 Anatomía de un flujo de trabajo
- 4:14 Validación: revisa cada resultado
- 4:49 Ejecución segura: sellado, registrado y con límites
- 5:22 Antes de liberar: pruébalo y dale versión
- 5:55 Mídelo: cuatro números
- 6:11 La regla de oro
- 6:27 Ejercicio: diséñalo y luego rómpelo
- 7:12 Pon a prueba lo aprendido
- 7:55 Lo que sigue: Herramientas, MCP e inyección de prompts (Sesión 7)

## En esta carpeta

| Archivo | Qué es |
|---|---|
| [`slides.pdf`](slides.pdf) | Las diapositivas del video, una página por diapositiva |
| [`transcripción/Sesión 6 - Cómo construir flujos de trabajo - transcripción.txt`](transcripci%C3%B3n/Sesi%C3%B3n%206%20-%20C%C3%B3mo%20construir%20flujos%20de%20trabajo%20-%20transcripci%C3%B3n.txt) | La narración en texto, con los tiempos de cada capítulo |

Ve la serie completa en orden en la [lista de YouTube](https://www.youtube.com/playlist?list=PLPYZqM8a_06M). [Volver al curso](../README.md) · [English version](../../Session%206%20-%20Building%20Workflows/)

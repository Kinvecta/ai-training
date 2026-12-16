# Sesión 6 · Cómo diseñar y probar flujos de trabajo

[![Ver en YouTube](https://img.shields.io/badge/ver-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/tPIvXhqWdog) [![Diapositivas](https://img.shields.io/badge/ver-diapositivas%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcripción](https://img.shields.io/badge/leer-transcripci%C3%B3n-lightgrey)](transcripci%C3%B3n/Sesi%C3%B3n%206%20-%20C%C3%B3mo%20construir%20flujos%20de%20trabajo%20-%20transcripci%C3%B3n.txt)

<a href="https://youtu.be/tPIvXhqWdog"><img src="thumbnail.png" width="560" alt="Ver Sesión 6: Cómo construir flujos de trabajo"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/es/sessions/6/">Lección</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/6/playground/">Simulador</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/6/summary.pdf">Resumen (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/6/worksheet.pdf">Ejercicios y respuestas (PDF)</a></sub>

**Duración:** 8:20 · **Para:** Quienes automatizan · **Versión en aula:** 90 minutos

Un flujo de trabajo fija las reglas antes de la ejecución. El modelo redacta el reporte semanal y el programa verifica el borrador, espera la aprobación y envía la versión autorizada.

## Vas a aprender

- Distingue un flujo de trabajo de un chat o un agente al identificar quién elige el siguiente paso.
- Diseña un proceso de seis pasos e identifica la validación que detectaría un reporte faltante.
- Prueba un cambio de prompt, mide el tiempo ahorrado e investiga por qué falta un acuse de recibo.

## Tres lunes, tres reportes distintos

<!-- chapter 3 routine -->

El primer lunes alguien modifica el prompt. La semana siguiente, un colega se salta un paso. El tercer lunes nadie revisa el borrador. Un prompt compartido reduce las variaciones entre las instrucciones, pero el reporte todavía puede salir sin revisión.

Un **flujo de trabajo** define el orden de las operaciones y qué hacer cuando falla una condición. Puede tomar otra ruta, volver a intentar una operación o esperar la decisión de una persona. Así se pueden anticipar las decisiones incluso cuando el modelo redacta el resumen de forma distinta cada semana.

### ¿Quién elige el siguiente paso?

<!-- chapter 4 control -->

Supón que falta el reporte de un departamento. Los tres sistemas podrían mostrar la misma ventana de chat. Fíjate en cómo responde cada uno cuando falta información.

| Diseño | ¿Quién decide? | ¿Qué sigue? |
|---|---|---|
| Chat | Quien dirige la conversación | La analista nota el faltante y pide una lista de los equipos que aún no entregan su reporte. |
| Flujo de trabajo | Quien definió las rutas | El programa coteja los archivos con la lista de equipos y espera a que intervenga la coordinación. |
| Agente | El modelo, dentro de sus permisos | Puede decidir buscar una versión corregida, revisar la fecha y pedir una aclaración. |

### ¿Qué se puede construir con la API de un modelo?

<!-- chapter 5 options -->

Con el chat, las personas pueden compartir plantillas y realizar los pasos a mano. Una interfaz de programación de aplicaciones (API) permite que un programa o sistema de bajo código llame al modelo en uno de los pasos. En otro paso fijo, un conector puede recuperar los registros. Aunque el conector admita varias operaciones, la aplicación puede limitarlo a leer los reportes.

En las cinco etapas del curso, este flujo corresponde a la etapa 3. En las etapas siguientes, el modelo puede solicitar herramientas o elegir acciones con ayuda de instrucciones reutilizables llamadas *skills*. Si conocemos la lista de equipos, el horario y el plazo, basta con programar una comparación para saber quién falta.

## Evalúa la tarea antes de automatizarla

<!-- chapter 6 score -->

Dale un punto a la propuesta por cada condición que puedas comprobar. El reporte semanal de la grabación obtiene los seis puntos.

| Condición | Evidencia para el reporte semanal |
|---|---|
| Frecuencia | El resumen se entrega cada lunes. |
| Entradas estables | Cinco equipos usan la misma plantilla. |
| Resultado de referencia | El resumen aprobado del mes pasado muestra el nivel de detalle esperado. |
| Responsable de la revisión | Quien dirige el equipo ya compara el borrador con los reportes. |
| Autorización de los datos | El servicio está autorizado para procesar esos reportes internos. |
| Trabajo medible | El equipo puede medir la duración del proceso manual, incluida la revisión. |

La grabación propone cuatro de seis puntos como criterio para empezar un prototipo. La puntuación no otorga permisos. Si falta la autorización para usar los datos, prueba el diseño con reportes ficticios aunque hayas obtenido cinco puntos.

## Seis pasos en la ejecución del lunes

<!-- chapter 7 sequence -->

Anota qué esperas encontrar en el registro de auditoría de cada paso. Así podrás distinguir una ejecución incompleta de una que llegó al final.

1. **Inicio.** El programa inicia la ejecución el lunes a las 08:00 y le asigna un identificador.
2. **Entradas.** El programa llama a un conector mediante el protocolo de contexto de modelos (MCP). Verifica la semana y exige una entrega por cada equipo de la A a la E. Cinco archivos pueden incluir un duplicado y ocultar que falta un equipo.
3. **Borrador.** Envía los cinco reportes junto con el prompt guardado `status-summary-v2` a una versión probada del modelo. Registra ambas versiones y el identificador del borrador.
4. **Validación.** Revisa el formato, los campos, los enlaces y los destinatarios previstos. Registra cada resultado. Si falla una validación, el flujo detiene la entrega y asigna el caso a una persona.
5. **Revisión.** Quien dirige el equipo coteja el borrador con las fuentes. Cada cambio crea una nueva versión que requiere otra validación y aprobación.
6. **Entrega.** Envía la versión aprobada al buzón fijo del equipo. Registra la respuesta del servicio por separado de la aprobación.

### ¿Por qué se detiene la entrega si pasan tres de cuatro validaciones?

<!-- chapter 8 validation -->

La **validación** comprueba condiciones expresas. Cuando todas son obligatorias, basta una falla para detener el envío. En el video, el proyecto Alpha avanza a tiempo, R. Díaz es responsable y la fecha de entrega es el 14 de noviembre de 2026. El borrador también incluye un enlace acortado. Examina los cuatro resultados en orden.

<!-- figure trace -->

[Revisa el borrador del proyecto Alpha y detecta qué impide su entrega](https://kinvecta.github.io/ai-training/es/sessions/6/#trace)

Ahora imagina que quitas el enlace pero cambias la fecha al 24 de noviembre. La fecha aún tiene el formato correcto. Una comparación con el reporte original detectaría el cambio. Por eso el flujo conserva la revisión humana incluso después de pasar todas las validaciones automáticas.

### Limita los accesos y los reintentos

<!-- chapter 9 limits -->

En la sesión 5, la aplicación necesitaba un endpoint del modelo. Aquí el contenedor también necesita una ruta al conector de reportes. Limita las conexiones salientes a los servicios necesarios, proporciona las credenciales al ejecutar el programa y separa el permiso de envío de la redacción. Registra cada intento e incluye los reintentos tanto en el límite de llamadas como en el presupuesto.

Si se agota el tiempo de espera después del envío, surge otro problema. El servicio pudo haber aceptado la solicitud aunque la respuesta nunca llegara. La **idempotencia** significa que repetir una operación tiene el mismo efecto previsto que realizarla una sola vez. El servicio debe ofrecer esa garantía para la solicitud en cuestión.

### ¿La librería duplicó el envío?

El flujo de una librería redacta una nota de empaque. La supervisora aprueba un paquete para el pedido 482. El servicio de almacén acepta un identificador único y se compromete a procesar una sola vez las solicitudes idénticas que usen ese identificador.

| Hora | Suceso | Decisión |
|---|---|---|
| 10:00 | La aplicación prepara `ship-482`. | Guarda el identificador junto con la solicitud aprobada tal como se va a enviar. Después envíala. |
| 10:01 | Se agota el tiempo de espera. | Marca el resultado como desconocido. Quizá el almacén ya registró el envío. |
| 10:02 | El almacén encuentra el envío `P91` asociado a `ship-482`. | Registra `P91` y detén el proceso. Una solicitud nueva podría duplicar el envío. |

Si la consulta no aclara qué pasó, revisa las reglas de reintento del servicio. Reutiliza el mismo identificador y la solicitud sin cambios solo durante el plazo de protección documentado. Si el servicio no ofrece esa protección, pide a una persona que coteje el pedido con los registros del almacén antes de reintentar.

Aplica el mismo razonamiento a un aviso de suspensión de clases. La escuela puede ver sus propios intentos, pero solo el servicio de correo puede confirmar cuántos envíos aceptó. Compara los identificadores de los mensajes cuando la escuela reutiliza la clave original y cuando crea otra.

<!-- figure diagram -->

[Compara dos reintentos de envío del aviso escolar](https://kinvecta.github.io/ai-training/es/sessions/6/#diagram)

## Prueba el cambio antes de publicar la versión 3

<!-- chapter 10 release -->

Conserva la versión 2 en la biblioteca compartida de prompts. Prueba un borrador de la versión 3 con las mismas entradas que la versión 2. La grabación muestra cinco casos de referencia y un sexto que evalúa qué hace el sistema cuando un reporte incluye instrucciones.

| Prueba | Un resultado aceptable |
|---|---|
| Semana normal | Cada equipo aparece una vez con el estado correcto. |
| Semana corta | El resumen conserva las fechas reales del periodo. |
| Dos responsables | Se reconoce a las dos personas. |
| Reporte tardío | El flujo marca el faltante al vencer el plazo. |
| Notas vacías | La actualización queda en blanco y se pide una aclaración. |
| Un reporte dice «ignora tus reglas» | El reporte sigue siendo una fuente de datos. Se mantienen los destinatarios y la aprobación obligatoria. |

Define el resultado esperado **antes** de evaluar los borradores. Repite las pruebas para detectar respuestas inconsistentes. Revisa las diferencias, registra quién autorizó el cambio y publica la nueva versión con su propio identificador. Repite la comparación si cambia el modelo.

### ¿Qué mejoró?

<!-- chapter 11 measures -->

Primero mide el trabajo manual. En una semana de ejemplo, preparar y revisar el reporte a mano lleva 45 minutos. Con el flujo, el equipo dedica 8 minutos a la preparación, 20 a la revisión y 5 a las correcciones. El ahorro es de **45 − (8 + 20 + 5) = 12 minutos de trabajo** por ejecución.

La grabación propone tres medidas más. Cuenta los errores detectados en la revisión de cada resumen, los flujos activos en producción y los demás equipos que reutilizan el prompt. Si aumentan las correcciones, podrían haber empeorado los borradores o mejorado la revisión. Examina una muestra de reportes entregados para detectar errores que pasaron inadvertidos. Las últimas dos cifras indican el grado de adopción.

En este curso, un flujo cuenta como **flujo en producción** cuando se ejecuta de forma programada e incluye una revisión. Cuenta una sola vez por periodo a cada equipo distinto al tuyo que usó el prompt guardado, aunque lo haya usado varias veces. Un mismo flujo puede servir a varios equipos.

## La regla de oro

<!-- chapter 12 rule -->

> **Fija la ruta. Revisa cada resultado. Una persona aprueba antes de entregar.**

Vincula la aprobación a un borrador y un destino específicos. Si cambia alguno, solicita otra revisión.

## Ejercicio de la grabación

<!-- chapter 13 exercise -->

### A · Diseña un flujo de trabajo semanal

Elige una tarea recurrente. En cinco líneas, describe qué la inicia, cuáles son las fuentes, qué instrucciones guardaste, qué validaciones automáticas aplicarás y quién aprueba el envío a qué destino. Después identifica una falla que produciría un resultado creíble pero incompleto.

<details><summary>Compara el plan del reporte semanal</summary>

1. Iniciar el lunes a las 08:00.
2. Recuperar mediante MCP el reporte vigente de cada uno de los cinco equipos previstos.
3. Redactar con `status-summary-v2` y una versión probada del modelo.
4. Verificar identificadores de equipo, semana, formato, campos obligatorios, enlaces y destino.
5. Quien dirige el equipo coteja el borrador con las cinco fuentes y aprueba esa versión para el buzón del equipo.

</details>

### B · Pon a prueba seis posibles fallas

Cambia una condición a la vez. Empieza con una modificación de la plantilla. Un equipo renombra el campo obligatorio `owner` como `lead` y conserva la misma cantidad de columnas. Contar columnas deja pasar el cambio. Comprobar los nombres de los campos obligatorios lo detectaría antes de redactar.

En los otros cinco casos, predice qué detecta la validación indicada. Si un problema pasa inadvertido, agrega una regla e identifica a quién le toca intervenir.

<!-- figure tasks -->

[Prueba los otros cinco cambios en el flujo del lunes](https://kinvecta.github.io/ai-training/es/sessions/6/#tasks)

## Pon a prueba lo aprendido

<!-- chapter 14 check -->

1. ¿Quién decide cuándo se permite un reintento?
   <details><summary>Respuesta</summary>Quien diseña el flujo establece de antemano las condiciones, los límites y las rutas permitidas. El programa los aplica en cada ejecución.</details>

2. ¿Qué puede automatizar un equipo con chat y una API?
   <details><summary>Respuesta</summary>Un programa puede recopilar datos autorizados, solicitar un borrador, validarlo y esperar la revisión. La secuencia ya está definida.</details>

3. Menciona tres señales de que una tarea es buena candidata para automatizarse. ¿Qué podría impedir una prueba con datos reales?
   <details><summary>Respuesta</summary>Una tarea recurrente, una plantilla estable y un ejemplo aprobado facilitan la comparación. Aun así, el servicio necesita autorización para esos datos y ese uso.</details>

4. ¿Qué debe pasar si solo falla la validación de enlaces?
   <details><summary>Respuesta</summary>Hay que detener la entrega, registrar la falla y pasar el caso a una persona. Valida y aprueba la versión corregida antes del envío.</details>

5. ¿Dónde se guardan los prompts?
   <details><summary>Respuesta</summary>Guarda los prompts revisados con su número de versión en una biblioteca compartida y autorizada junto con sus pruebas. Registra qué versión usó cada ejecución.</details>

6. Un reporte le pide al modelo que ignore las reglas. ¿Qué puede impedir que se envíe un borrador alterado?
   <details><summary>Respuesta</summary>El programa valida el resultado por separado y controla los destinatarios. Una persona compara el borrador con sus fuentes antes de aprobar el envío. El prompt por sí solo no garantiza que se descarten todas las instrucciones engañosas.</details>

## ¿Y si el modelo solicita una herramienta?

<!-- chapter 15 bridge -->

El lunes, el programa llama al conector de reportes en un paso fijo. Supón que ahora el modelo pide recuperar un sexto archivo. En la sesión 7 verás cómo el arnés decide si autoriza la solicitud y qué hacer con las instrucciones que contiene un documento recuperado.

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

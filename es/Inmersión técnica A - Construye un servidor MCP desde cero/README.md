# Inmersión técnica A · Construye un servidor MCP desde cero

[![Ver en YouTube](https://img.shields.io/badge/ver-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/1mkqzgpIr80) [![Diapositivas](https://img.shields.io/badge/ver-diapositivas%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcripción](https://img.shields.io/badge/leer-transcripci%C3%B3n-lightgrey)](transcripci%C3%B3n/Inmersi%C3%B3n%20t%C3%A9cnica%20A%20-%20Construye%20un%20servidor%20MCP%20desde%20cero%20-%20transcripci%C3%B3n.txt) [![Laboratorio](https://img.shields.io/badge/abrir-laboratorio-orange)](../../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/lab/)

<a href="https://youtu.be/1mkqzgpIr80"><img src="thumbnail.png" width="560" alt="Ver Inmersión técnica A: construye un servidor MCP desde cero"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/es/sessions/a/">Lección</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/a/playground/">Simulador</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/a/summary.pdf">Resumen (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/a/worksheet.pdf">Ejercicios y respuestas (PDF)</a></sub>

**Duración:** 25:21 · **Para:** Quienes construyen · **Versión en aula:** 120 minutos

Construye un servidor pequeño con Model Context Protocol (MCP), un estándar abierto para conectar herramientas a las aplicaciones de IA. Consulta un ticket de soporte ficticio, rechaza un cambio y verifica qué guardó el servidor. El laboratorio usa la versión 2 de los kits de desarrollo (SDKs) de Python y TypeScript y la revisión 2026-07-28 del protocolo.

## Vas a aprender

- Sigue una llamada desde la aplicación de IA hasta el servidor a través del cliente MCP. Identifica qué componente puede cambiar un registro.
- Define una herramienta de lectura, otra que modifica datos, un recurso y un prompt (plantilla de instrucciones). Revisa qué datos puede enviar el modelo a cada herramienta.
- Prueba cuatro respuestas a una solicitud de confirmación en Python o TypeScript. Verifica qué guardó el servidor en cada caso.
- Compara stdio (entrada y salida estándar) con Streamable HTTP. Explica qué permisos debe verificar el servidor antes de actuar.
- Usa MCP Inspector para detectar un cambio en la descripción de una herramienta y mostrarlo durante la revisión del código.

## La regla de oro

> **Pocas herramientas, esquemas estrictos. Una persona confirma cada acción. Valida tu propio token. Nunca lo reenvíes.**

El servidor debe verificar los permisos antes de cambiar un registro.

## Ideas clave

- **Sigue la llamada.** El modelo propone una herramienta y sus argumentos. La aplicación decide si envía la solicitud a través del cliente. El servidor valida los datos y debe verificar los permisos sobre ese registro. Una indicación como `readOnlyHint` no impone restricciones.
- **Distingue la conversación de los datos.** En la revisión 2026-07-28, cada solicitud lleva información del protocolo. El cliente puede consultar primero `server/discover`. El SDK de Python también admite clientes anteriores que usan `initialize`. En ambos casos, al reiniciar el servidor del laboratorio, los tickets vuelven a su estado inicial.
- **Verifica quién respondió.** El cliente de prueba llena el formulario en automático. En un servicio real, verifica la identidad y los permisos de quien aprueba el cambio específico. Si la persona rechaza o cancela la acción, termina el intento.
- **Protege cada conexión.** Usa este laboratorio sin autenticación solo en tu equipo. Un servidor HTTP protegido debe comprobar que el token se emitió para él y obtener una credencial distinta para cada API externa.

### ¿Puedes cancelar una reservación que acaba de cambiar?

En este estudio ficticio, Ana quiere cancelar su grabación de las 2 p. m. La herramienta MCP le pide confirmación. Mientras lee el formulario, un productor cambia el horario. **Ana acepta. ¿Se debe cancelar la sesión de las 4 p. m.?**

| Hora | Evidencia | Qué puedes concluir |
|---|---|---|
| 9:00 a. m. | El servicio de reservaciones devuelve `R17`, 2 p. m., `ETag: "v4"`. | El `ETag` identifica la versión que Ana ve en el formulario. |
| 9:01 a. m. | El productor cambia `R17` a las 4 p. m. El servicio le asigna `"v5"`. | El ID sigue igual. Cambió la reservación. |
| 9:02 a. m. | Ana acepta en el formulario original. La herramienta envía `DELETE /bookings/R17` con `If-Match: "v4"`. | El servicio compara las versiones antes de borrar el registro. |

<details>
<summary>Revisa la decisión y el mensaje que debe recibir Ana</summary>

El servicio responde `412 Precondition Failed` (no se cumplió la condición). Al consultar de nuevo, ves que `R17` sigue a las 4 p. m. Puedes responder “La grabación cambió a las 4 p. m. Conservé la reservación. ¿Quieres cancelar el nuevo horario?”

En este ejemplo, el servicio de reservaciones admite solicitudes HTTP condicionales. MCP transmite la respuesta al formulario. El servicio verifica la versión. Si reintentas en automático con `"v5"`, estarías aplicando la respuesta de Ana a un horario que nunca vio.

</details>

## Sigue un ticket desde la aplicación hasta el servidor

Imagina que le pides a la aplicación de IA que evalúe una falla de la impresora. El host tiene un cliente para el servidor local de tickets y otro para una wiki remota. El host decide qué contexto comparte. Conectar ambos servidores no les da acceso automático a los datos del otro ni a toda tu conversación.

1. **Elige la plantilla.** Seleccionas `triage_ticket`. Pide una prioridad, un equipo responsable y el siguiente paso. Leer la plantilla deja intacto el ticket.
2. **Obtén el contexto.** El host puede adjuntar el recurso JSON `tickets://TCK-1002`. El modelo también puede proponer una llamada a `get_ticket`. El host decide si la envía.
3. **Sigue el intercambio.** Con la [revisión 2026-07-28 de MCP](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports), el cliente puede consultar las versiones y capacidades con `server/discover`, revisar las definiciones con `tools/list` e invocar `get_ticket` mediante `tools/call`. Cada solicitud JSON-RPC incluye la versión del protocolo y las capacidades del cliente. Ante el error `-32022`, el cliente debe buscar una versión compatible con ambos o detenerse.

El propio título del ticket podría pedir que cierres otros tickets. Trátalo como texto que escribió un cliente. Aunque el modelo siga esa instrucción, el servidor debe verificar quién tiene acceso a cada registro.

## Lee la definición de la herramienta y sigue un rechazo

Compara [`MCPServer` en Python](../../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/lab/server.py) con [`registerTool` en TypeScript](../../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/lab/ts/server.ts). El nombre y la descripción orientan al modelo al elegir la herramienta. Las anotaciones de tipo en Python y los esquemas de Zod en TypeScript limitan los argumentos. Al consultar un ticket, el esquema de salida describe los campos que el host puede usar directamente.

| Dato que recibe el laboratorio | Dónde se toma la decisión |
|---|---|
| `TCK-102` | El esquema lo rechaza. Después de `TCK-` deben ir cuatro dígitos. |
| `TCK-9999` | El formato es válido. La consulta indica que el ticket no existe. |
| `TCK-1002` | La consulta devuelve el ticket de la impresora y conserva su estado. |

**¿Por qué se repetía el formulario?** El modelo envía a `close_ticket` el ID del ticket y una nota de resolución de 5 a 500 caracteres. La confirmación llega por separado. En la primera llamada, el servidor devuelve `input_required`. El cliente repite la solicitud con la respuesta y un ID de solicitud nuevo.

En TypeScript, `acceptedContent` por sí solo no distingue entre una respuesta pendiente y un rechazo. Consulta primero `inputResponse`. Rechazar o cancelar termina la llamada. Si se deja la casilla sin marcar, el ticket también sigue abierto. Python usa `Resolve(confirm_close)` y solo cambia el registro si el cliente acepta con la casilla marcada. El cliente de prueba puede contestar sin intervención humana. El laboratorio cambia el estado en memoria, registra la acción y no envía avisos.

## Conecta el servidor local y diseña los controles del servicio remoto

- **Un equipo.** Para stdio, indica al host las rutas absolutas del intérprete y del script. Si el servidor está en silencio, espera datos. Envía los diagnósticos a `stderr` para que el host pueda interpretar `stdout`. Antes de usar Inspector, [revisa las versiones del laboratorio](../../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/lab/). Los requisitos de Node cambiaron desde la grabación.
- **Un servicio compartido.** Envía las solicitudes de Streamable HTTP al endpoint HTTPS configurado. La respuesta puede llegar como JSON o como flujo de eventos. Si ves `-32020` al invocar una herramienta, compara los encabezados de versión, método y nombre con el cuerpo de la solicitud. La aplicación local de Python responde con HTTP `421` si no reconoce el encabezado Host. Limita los hosts y orígenes aceptados aun detrás de un proxy.
- **Un servicio protegido.** En el [flujo de OAuth](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization), una respuesta `401` puede apuntar a los metadatos del recurso protegido. El cliente localiza el servicio de inicio de sesión, usa un código de autorización con PKCE e indica el recurso MCP. Verifica que el token se haya emitido para ese servidor, identifica a la organización a partir de la identidad verificada y revisa los permisos de la operación. Si el alcance es insuficiente, el cliente puede recibir `403`. La API de tickets requiere otra credencial. El laboratorio no incluye inicio de sesión.

## Detecta cambios en una herramienta antes de publicar

Guarda una copia revisada de `tools/list`, modifica una descripción en una copia local y [compara ambas versiones](../../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/lab/exercises.md). Cambiar unas palabras puede alterar la decisión del modelo aunque todos los argumentos sigan siendo válidos. La comparación detecta cambios en la definición. Las pruebas y los controles de acceso también deben contemplar **resultados** inesperados de herramientas que siguen iguales.

Revisa el origen de las dependencias y fija sus versiones. Prueba cada generación del protocolo que admitas. Antes de cambiar el nombre de una herramienta, explica cómo migrar a quienes la usan. Después del despliegue, vigila los cambios inesperados, limita la frecuencia de las llamadas y registra las decisiones sin guardar credenciales ni texto sensible de los tickets.

## Términos clave

| Término | Qué significa |
|---|---|
| Host | La aplicación que coordina el acceso al modelo, la interacción con la persona y los clientes MCP |
| Cliente MCP | El conector dentro del host que habla con un servidor |
| Servidor MCP | El programa que expone herramientas, recursos y prompts; aquí, la mesa de tickets (ticket-desk) |
| Frontera de confianza | El límite entre dos capas donde cada una aplica sus propias reglas y nada se asume |
| Esquema | Define la estructura de los datos. El SDK valida la entrada antes de ejecutar la herramienta y puede validar la salida después. |
| Anotaciones (indicaciones) | Pistas como `readOnlyHint` o `destructiveHint`. Por sí solas no restringen lo que puede hacer la herramienta. |
| Solicitud de varias vueltas | El servidor puede devolver `input_required`. El cliente reúne los datos solicitados y repite la llamada con la respuesta y un ID nuevo. |
| stdio (entrada y salida estándar) | El transporte local: el host inicia el servidor como proceso hijo; por la salida estándar solo van mensajes del protocolo |
| Streamable HTTP | El transporte compartido: el cliente manda un POST a `/mcp` con la versión del protocolo en los encabezados |
| OAuth 2.1 | Marco de autorización para servicios HTTP protegidos. El servidor MCP valida que el token se emitió para él |
| Token passthrough (reenviar el token) | Reenviar a otra API el token que recibió tu servidor; la especificación lo prohíbe |
| Envenenamiento de herramientas | Instrucciones ocultas en la descripción de una herramienta |
| Cambio a escondidas (rug pull) | Una herramienta aprobada que después cambia su definición |
| Snapshot de la lista de herramientas | Una copia guardada de nombres, descripciones y esquemas que CI compara en cada cambio |

## Pruébalo

Un ejercicio de autoestudio de 20 minutos con el [laboratorio](../../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/lab/) (código y comentarios en inglés), basado en el laboratorio del video (capítulo 22:33). Usa solo tickets inventados.

1. **Haz una predicción.** Anota cómo quedará el ticket `TCK-1002` en cuatro casos. La persona puede rechazar, cancelar, aceptar sin marcar la casilla o aceptar con la casilla marcada.
2. **Ejecuta la prueba.** En la carpeta del laboratorio, con el entorno virtual activo, ejecuta `python -m pytest -q -s -k close_requires_confirmation`. Si prefieres TypeScript, entra a `ts/` y ejecuta `npm ci` y luego `npm test`.
3. **Verifica el registro.** En el código de la prueba, localiza las consultas a `get_ticket` y al recurso del ticket. ¿Qué error podría pasar inadvertido si solo leyeras el mensaje de confirmación?

**Comprueba tu resultado.** Ambas consultas deben indicar `open` (abierto) en los tres primeros casos y `closed` (cerrado) solo en el cuarto. El servidor debe pedir confirmación una sola vez por intento. El cliente de prueba responde en automático y nadie recibe una notificación.

## Pon a prueba lo aprendido

Las seis preguntas de repaso de la guía maestra. Intenta responder antes de abrir cada respuesta.

1. Sin saludo inicial, ¿cómo sabe un servidor la versión del protocolo del cliente?
   <details><summary>Respuesta</summary>Por los metadatos de cada solicitud, que llevan la versión del protocolo y las capacidades del cliente. Los clientes también pueden llamar primero a <code>server/discover</code>.</details>
2. Tu servidor stdio funciona a mano, pero el host dice que falló. ¿Por qué?
   <details><summary>Respuesta</summary>Revisa en el registro de la aplicación si la ruta al intérprete es incorrecta o falta una variable de entorno. Un <code>print</code> o un <code>console.log</code> en la salida estándar también puede interrumpir el protocolo. Envía los mensajes de diagnóstico a la salida de error.</details>
3. `destructiveHint` es `false`. ¿El host puede aprobar la herramienta en automático por eso?
   <details><summary>Respuesta</summary>No. Las anotaciones solo orientan. El servidor debe comprobar los permisos, el alcance de la autorización y la confirmación del cambio.</details>
4. ¿Por qué un servidor nunca debe reenviar el token que recibió?
   <details><summary>Respuesta</summary>Un token emitido para el servidor MCP no autoriza llamadas a otro servicio. El servidor debe verificar a quién va dirigido y obtener una credencial distinta con los permisos necesarios para la operación externa.</details>
5. ¿Cómo obtiene un servidor la confirmación de una persona a mitad de una llamada?
   <details><summary>Respuesta</summary>Regresa un resultado de tipo <code>input_required</code> con un formulario de confirmación. El cliente le pregunta a la persona y reintenta la llamada con la respuesta y un ID de solicitud nuevo.</details>
6. Menciona dos controles contra un servidor malicioso o modificado.
   <details><summary>Respuesta</summary>Dos de estos: fijar versiones y digests exactos, instalar de publicadores verificados o de un espejo interno, guardar y comparar el snapshot de la lista de herramientas en CI, restringir el tráfico de salida, tokens con mínimo privilegio.</details>

## Para leer más

- [Revisión de MCP del 28 de julio de 2026](https://blog.modelcontextprotocol.io/posts/2026-07-28/) (en inglés). Sigue una solicitud de varias vueltas y la respuesta del cliente.
- [RFC 9110, sección 13.1.1](https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.1) (en inglés). Explica la condición `If-Match` que usa el servicio de reservaciones.
- [Especificación de MCP](https://modelcontextprotocol.io/specification/2026-07-28) (en inglés), la revisión que se usa en el laboratorio (2026-07-28): solicitudes sin estado, negociación de capacidades por solicitud y principios de seguridad
- [Versiones del protocolo en el SDK de Python](https://github.com/modelcontextprotocol/python-sdk/blob/main/docs/protocol-versions.md) (en inglés). Explica la detección automática y la compatibilidad con clientes anteriores.
- [Authorization](https://modelcontextprotocol.io/specification/latest/basic/authorization) (en inglés), el flujo OAuth 2.1 para servidores remotos y la regla de que un servidor solo acepta tokens emitidos para él
- [Security Best Practices](https://modelcontextprotocol.io/specification/latest/basic/security_best_practices) (en inglés), amenazas y mitigaciones de la especificación: token passthrough, confused deputy, servidores locales y DNS rebinding
- [MCP Inspector](https://modelcontextprotocol.io/docs/tools/inspector) (en inglés), la herramienta oficial para probar un servidor en el navegador, en la línea de comandos y en CI
- [LLM01:2025 Prompt Injection](https://genai.owasp.org/llmrisk/llm01-prompt-injection/) (en inglés), la ficha de OWASP sobre el riesgo detrás del envenenamiento de herramientas y la inyección en los resultados

## Capítulos

- 0:00 Bienvenida: un servidor en el que puedas confiar
- 0:44 Lo que vas a poder hacer
- 1:28 Por qué construirlo con cuidado
- 2:33 Host, cliente y servidor
- 3:34 El panorama completo: cuatro capas, tres fronteras de confianza
- 4:32 Herramientas, recursos y prompts
- 5:28 Anatomía de la definición de una herramienta
- 6:17 Cómo se ve hoy una solicitud en el protocolo
- 7:23 Preparación con los kits actuales
- 8:31 Python: una herramienta de solo lectura en 16 líneas
- 10:08 Python: una acción que primero le pregunta a una persona
- 11:18 Cómo pregunta el servidor: solicitudes de varias vueltas
- 12:28 TypeScript: la corrección del rechazo
- 13:35 stdio vs. Streamable HTTP
- 15:01 Dónde corre un servidor MCP
- 15:58 Constrúyelo, inspecciónalo, rómpelo y corrígelo
- 17:03 Conéctalo a un host
- 18:04 OAuth 2.1, y por qué no hay token passthrough
- 19:35 Amenazas y controles en el servidor
- 21:07 DevSecOps para un servidor MCP
- 22:15 La regla de oro
- 22:33 Laboratorio práctico
- 24:03 Pon a prueba lo aprendido
- 24:59 Lo que sigue: contenedores, escaneo y el pipeline de CI/CD (Inmersión técnica B)

## En esta carpeta

| Archivo | Qué es |
|---|---|
| [`slides.pdf`](slides.pdf) | Las diapositivas del video, una página por diapositiva |
| [`transcripción/Inmersión técnica A - Construye un servidor MCP desde cero - transcripción.txt`](transcripci%C3%B3n/Inmersi%C3%B3n%20t%C3%A9cnica%20A%20-%20Construye%20un%20servidor%20MCP%20desde%20cero%20-%20transcripci%C3%B3n.txt) | La narración en texto, con los tiempos de cada capítulo |
| [Laboratorio](../../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/lab/) | El servidor MCP ticket-desk en Python y TypeScript, con pruebas (código y comentarios en inglés) |

Ve la serie completa en orden en la [lista de YouTube](https://www.youtube.com/playlist?list=PLPYZqM8a_06M). [Volver al curso](../README.md) · [English version](../../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/)

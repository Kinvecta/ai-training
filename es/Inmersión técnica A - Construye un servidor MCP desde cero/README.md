# Inmersión técnica A · Construye un servidor MCP desde cero

[![Ver en YouTube](https://img.shields.io/badge/ver-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/1mkqzgpIr80) [![Diapositivas](https://img.shields.io/badge/ver-diapositivas%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcripción](https://img.shields.io/badge/leer-transcripci%C3%B3n-lightgrey)](transcripci%C3%B3n/Inmersi%C3%B3n%20t%C3%A9cnica%20A%20-%20Construye%20un%20servidor%20MCP%20desde%20cero%20-%20transcripci%C3%B3n.txt) [![Laboratorio](https://img.shields.io/badge/abrir-laboratorio-orange)](../../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/lab/)

<a href="https://youtu.be/1mkqzgpIr80"><img src="thumbnail.png" width="560" alt="Ver Inmersión técnica A: construye un servidor MCP desde cero"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/es/sessions/a/">Lección</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/a/playground/">Simulador</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/a/summary.pdf">Resumen (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/a/worksheet.pdf">Ejercicios y respuestas (PDF)</a></sub>

**Duración:** 25:21 · **Para:** Quienes construyen · **Versión en aula:** 120 minutos

Un servidor del protocolo MCP (Model Context Protocol) ofrece operaciones que una aplicación anfitriona puede solicitar. Construye una mesa de ayuda pequeña, rechaza el cierre de un ticket y demuestra qué guardó el servidor.

## Vas a aprender

- Lee la definición de una herramienta y sigue la solicitud hasta el sistema de tickets.
- Crea una consulta y un cambio con confirmación en Python o examina su equivalente en TypeScript.
- Después de un rechazo, verifica la respuesta y el estado del registro.
- Compara una instalación local con un servicio compartido e identifica qué controles faltan en el laboratorio.

## Qué demuestra un servidor en funcionamiento

<!-- chapter 3 stakes -->

Una conexión exitosa demuestra que dos programas pueden intercambiar mensajes. Dice poco sobre el uso que dará el programa a esos mensajes o qué registros podrá leer. En 2025, [Postmark alertó sobre un paquete no oficial](https://postmarkapp.com/blog/information-regarding-malicious-postmark-mcp-package) que enviaba copias de correos a un tercero. En otra [demostración de investigadores](https://invariantlabs.ai/blog/mcp-github-vulnerability), el texto de un reporte público influyó en el manejo de información de un repositorio privado por parte de un agente. Un caso se refiere al software que instalas. El otro, al material que devuelve.

Esta lección usa la revisión **2026-07-28** del protocolo y la versión 2 de los kits de desarrollo de Python y TypeScript. Algunos ejemplos anteriores muestran otro intercambio inicial. El [laboratorio local en inglés](../../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/lab/) guarda dos tickets ficticios en memoria. Funciona sin modelo ni cuenta, carece de autenticación y no envía avisos. Úsalo solo en tu equipo.

## Aplicación anfitriona, cliente y servidor

<!-- chapter 4 roles -->

La **aplicación anfitriona** o **host** administra la conversación, el modelo y la interfaz. Su **cliente** intercambia mensajes MCP con un **servidor**, el programa que ofrece operaciones y datos. En el video, un cliente se conecta a la mesa de ayuda local y otro a una wiki remota.

La aplicación decide qué servidores conectar y qué información compartir. Conectar ambos no les da acceso automático a toda la conversación ni a los datos del otro. La aplicación aún podría copiar información entre los dos. Revisa qué envía cada cliente.

### Cuatro capas y tres fronteras de confianza

<!-- chapter 5 boundaries -->

Una **frontera de confianza** es un punto de intercambio donde el componente receptor necesita hacer su propia verificación. Sigue una solicitud de cierre en el diseño protegido del video.

| Intercambio | Decisión | Evidencia |
|---|---|---|
| Persona a aplicación | ¿Qué cambio aprobó la persona? | El ticket, la solución y la decisión exactos. |
| Aplicación a servidor MCP | ¿La solicitud es válida y está autorizada? | Datos validados, identidad verificada y permiso para la operación en ese registro. |
| Servidor MCP a sistema de tickets | ¿Puede este servicio modificar el ticket? | Una credencial propia aceptada por el sistema de tickets y el resultado registrado. |

El laboratorio sustituye el último sistema por un diccionario. El cliente de prueba puede responder en automático. Así puedes estudiar los mensajes y los cambios de estado. En producción, además hay que acreditar la identidad y los permisos de quien aprueba.

### Tres formas de trabajar con un ticket

<!-- chapter 6 features -->

Elige el **prompt** `triage_ticket` para obtener una plantilla que pide prioridad, responsable y siguiente paso. La aplicación puede adjuntar el **recurso** `tickets://TCK-1002` como contexto en formato JSON. El modelo puede proponer una llamada a una **herramienta** como `get_ticket`. Cargar la plantilla por sí solo no consulta el ticket.

Estas son formas habituales de uso. La aplicación también puede invocar herramientas directamente. El servidor puede pedir datos adicionales mediante el cliente (*elicitation*). La [revisión de julio](https://modelcontextprotocol.io/specification/2026-07-28/changelog) marcó como obsoletas las funciones Roots, Sampling y Logging de MCP. Algunas integraciones aún las admiten. Para archivos usa entradas explícitas, para llamadas al modelo usa la API del proveedor y para diagnósticos locales usa stderr.

## Qué ofrece la definición de una herramienta

<!-- chapter 7 definition -->

Lee las dos definiciones en [server.py](../../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/lab/server.py) o [server.ts](../../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/lab/ts/server.ts). Cada campo tiene un lector distinto.

| Campo | ¿Quién lo usa? |
|---|---|
| Nombre y descripción | El modelo los usa para elegir una operación. Revisa el texto junto con el código. |
| Esquema de entrada | El kit de desarrollo (SDK) del servidor comprueba el formato de los argumentos antes de invocar la función. |
| Esquema de salida | La aplicación puede verificar el resultado estructurado de la consulta y leer sus campos directamente. |
| Anotaciones | La interfaz puede mostrar indicaciones como `readOnlyHint`. Una indicación por sí sola no impide una escritura. |

Un número válido podría pertenecer al ticket de otra organización. Revisar el formato y comprobar el permiso de acceso responden a preguntas distintas.

### Sigue los mensajes de una consulta

<!-- chapter 8 wire -->

**Elige la versión antes de comparar mensajes.** La lección sigue [MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28), la [revisión vigente](https://modelcontextprotocol.io/specification/latest) al 15 de diciembre de 2026. El [borrador](https://modelcontextprotocol.io/specification/draft) puede cambiar. Inspector 2.19.0 [usa el modo anterior de forma predeterminada](https://modelcontextprotocol.io/docs/tools/inspector/protocol-eras). Elige `modern` para seguir la lección. Si el primer mensaje es `initialize`, revisa el modo de conexión antes de modificar el servidor.

En la revisión de julio, cada solicitud JSON-RPC lleva la versión del protocolo, los datos del cliente y sus capacidades en `params._meta`. El cliente puede consultar `server/discover` o pasar directamente a una operación. El servidor debe admitir esa consulta. El intercambio no requiere un saludo inicial ni un identificador de sesión.

<!-- figure trace -->

[Sigue la consulta de TCK-1001 hasta el resultado](https://kinvecta.github.io/ai-training/es/sessions/a/#trace)

Si el servidor devuelve el [error `-32022`](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning), compara las versiones que admite con las del cliente. Reintenta solo si hay una versión compatible con ambos. El laboratorio de Python también prueba un cliente que usa el saludo inicial anterior.

**Seis mensajes, tres preguntas.** En el video, `server/discover` pregunta qué versiones y capacidades admite el servidor. La segunda solicitud, `tools/list`, devuelve dos definiciones de herramientas y una indicación para la caché. Solo la tercera, `tools/call` con `get_ticket`, devuelve el ticket solicitado. Cada solicitud tiene su propia respuesta.

Supón que la lista incluye un valor de [`ttlMs`](https://modelcontextprotocol.io/specification/2026-07-28/server/utilities/caching) de 300,000 milisegundos. Divide entre 1,000 para obtener 300 segundos, es decir, cinco minutos. Con el mismo contexto de autorización y sin una invalidación previa, el cliente puede reutilizar esa lista hasta que venza. Cuando vuelva a necesitarla después del vencimiento, la pedirá de nuevo. Este dato no indica cuándo cambió el ticket. Los cinco minutos son un ejemplo para el ejercicio. El laboratorio descargable no fija ese intervalo.

## Elige una implementación del laboratorio

<!-- chapter 9 setup -->

El video inicia un proyecto nuevo. Las [instrucciones de instalación](../../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/lab/) usan los archivos de dependencias de esta versión para reproducir los ejemplos. Empieza en la carpeta del laboratorio y elige una opción.

| Ruta | Paquetes y punto de partida | Primera comprobación después de instalar |
|---|---|---|
| Python | `mcp[cli]` 2.3.0 incluye `MCPServer`. Empieza con una copia de práctica de [starter.py](../../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/lab/starter.py) o examina el servidor terminado. | Ejecuta `python -m pytest -q` con los archivos terminados. Deben pasar seis pruebas. |
| TypeScript | El proyecto usa módulos ES, `@modelcontextprotocol/server` 2.5.0, `registerTool` y Zod. | Desde `ts/` ejecuta `npm ci`, `npm test` y `npm run typecheck`. |

**Nota de versión.** El mínimo de Node que menciona el video es anterior a la versión opcional 2.19.0 del Inspector del laboratorio. Consulta por separado los [requisitos del Inspector](https://modelcontextprotocol.io/docs/tools/inspector). Si usas la serie 22 de Node, esa versión del Inspector requiere al menos 22.23.4.

### Construye la consulta en Python

<!-- chapter 10 lookup -->

El archivo inicial define `TicketId` con un patrón que exige `TCK-` y cuatro dígitos. El tipo de retorno `Ticket` describe el identificador, el título, el estado y la prioridad. En la copia de práctica, agrega la consulta antes del bloque que llama a `mcp.run()`. Este fragmento corresponde al servidor terminado.

```python
@mcp.tool(
    title="Look up a ticket",
    annotations=ToolAnnotations(read_only_hint=True, open_world_hint=False),
)
def get_ticket(ticket_id: TicketId) -> Ticket:
    """Return one help-desk ticket by ID. Read-only."""
    log.info("get_ticket %s", ticket_id)
    if ticket_id not in TICKETS:
        raise ToolError(f"No ticket {ticket_id}. Check the ID and try again.")
    return Ticket(**TICKETS[ticket_id])
```

Compara tres entradas. **`TCK-102`** incumple el patrón antes de que se ejecute la función. **`TCK-9999`** pasa la validación de formato, pero la herramienta informa que el registro no existe. **`TCK-1002`** devuelve los datos estructurados del ticket de la impresora. La herramienta puede informar un error sin detener el servidor.

<!-- figure errors -->

[Compara los errores de la herramienta y del recurso cuando falta el ticket](https://kinvecta.github.io/ai-training/es/sessions/a/#lookup-errors)

### Pregunta antes de cambiar un ticket

<!-- chapter 11 confirm -->

Los argumentos de `close_ticket` son el identificador y una nota de solución de **5 a 500 caracteres**. La diapositiva muestra el mínimo. El código del laboratorio también aplica el máximo.

En Python, `Resolve(confirm_close)` prepara el formulario fuera de los argumentos de la herramienta. Revisa el ID y la solución propuesta antes de aceptar. El estado solo cambia si se acepta el formulario con `confirm=true`. La bitácora incluye el ID y el nuevo estado. El laboratorio descarta la nota. En producción, verifica quién autorizó la operación y comprueba el cambio exacto contra el registro vigente.

**¿Por qué se marca como destructiva esta operación?** La [definición de la anotación](https://modelcontextprotocol.io/specification/2026-07-28/schema#toolannotations) reserva `destructiveHint=false` para cambios que solo agregan datos. Cerrar un ticket sustituye un estado existente, aunque después se pueda reabrir. Ambos servidores usan ahora el valor true. La aplicación aún debe verificar los permisos por separado.

### Por qué una decisión puede requerir dos llamadas

<!-- chapter 12 rounds -->

El cliente anuncia que admite formularios con `elicitation.form`. Sin esa capacidad, un intento de cierre válido devuelve [`-32021`](https://modelcontextprotocol.io/specification/2026-07-28/schema#missingrequiredclientcapabilityerror) antes de mostrar el formulario. Un rechazo es distinto. Alguien sí tuvo la oportunidad de responder. Nunca pidas credenciales en estos formularios. Para interacciones sensibles el protocolo especifica el [modo URL](https://modelcontextprotocol.io/specification/2026-07-28/client/elicitation).

Una [solicitud de varias vueltas](https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/mrtr) permite que el servidor pida datos faltantes en su respuesta. Supón que el técnico cambió el tóner, pero todavía necesitas una impresión de prueba.

1. El cliente llama a `close_ticket` para `TCK-1002`. El servidor devuelve `input_required` con un formulario de confirmación. El ticket sigue abierto.
2. Rechazas el cierre. El cliente repite la solicitud original con un **identificador JSON-RPC nuevo** y la decisión en `inputResponses`. Si el servidor proporcionó `requestState`, el cliente debe devolverlo sin cambios.
3. El servidor puede terminar la llamada con un rechazo. El ticket debe seguir abierto y el formulario debe haberse mostrado una sola vez.

Si el servidor omite `requestState`, tampoco lo envíes en el siguiente intento. Cuando el servidor basa una decisión en ese dato, debe proteger su integridad. Vincúlalo con la identidad de quien llama y con la operación, verifica la vigencia y registra su uso en el servidor si la autorización solo se puede usar una vez.

¿Qué pasa si el cliente olvida adjuntar tu decisión? Compara las solicitudes en la animación.

<!-- figure diagram -->

[Compara un rechazo enviado con una respuesta ausente](https://kinvecta.github.io/ai-training/es/sessions/a/#diagram)

### Cómo evita TypeScript que se repita el formulario

<!-- chapter 13 decline -->

En [la función de TypeScript](../../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/lab/ts/server.ts), `acceptedContent` no encuentra contenido aceptado en tres situaciones distintas. El cliente aún no respondió, rechazó la acción o canceló el formulario. Si se consultara primero esa función, las tres situaciones parecerían una razón para volver a preguntar.

Primero revisa `inputResponse`. Termina la llamada ante un rechazo o una cancelación. Cuando llegue un formulario válido, revisa por separado la casilla. Solo la aceptación con la casilla marcada cierra el ticket.

| Respuesta del cliente | Estado esperado del ticket que empezó abierto |
|---|---|
| Rechazar o cancelar | Abierto, sin una segunda pregunta. |
| Aceptar sin marcar la casilla | Abierto. Entregar el formulario por sí solo no basta. |
| Aceptar con la casilla marcada | Cerrado. Comprueba la consulta y el recurso en el mismo proceso. |

También hay que considerar si el registro cambia mientras el formulario está en pantalla. El siguiente ejemplo añade un control de versión que queda fuera del laboratorio.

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

## ¿Qué conexión conviene usar?

<!-- chapter 14 transport -->

Con **stdio**, la aplicación inicia un proceso hijo. Las solicitudes llegan por la entrada estándar. La salida estándar lleva únicamente mensajes del protocolo. Envía los diagnósticos a la salida de error. Si ejecutas `python server.py` y se queda en silencio, lo más probable es que espere una solicitud.

Con **Streamable HTTP**, el cliente envía un POST a un solo endpoint, aquí `/mcp`. La respuesta puede llegar como JSON o como un flujo de eventos. En una llamada a herramienta de la revisión de julio, la versión del protocolo, el método y el nombre de la herramienta deben coincidir entre los encabezados y el cuerpo. El [error `-32020`](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http) indica encabezados faltantes, mal formados o inconsistentes. El código HTTP `421` del laboratorio de Python se debe a otra verificación. El host solicitado quedó fuera de la lista permitida.

Cambia un dato a la vez. Con la misma solicitud válida, un `Origin` no permitido devuelve HTTP `403`. Esto protege al servicio local de orígenes web no confiables. Aunque se acepten Host y Origin, falta verificar la identidad y el permiso para leer el ticket.

### ¿Dónde debe ejecutarse el servidor?

<!-- chapter 15 placement -->

- **Un equipo personal.** Usa stdio. Comprueba a qué archivos y credenciales tiene acceso el proceso hijo.
- **Un servicio compartido.** Usa HTTPS con autenticación, restringe los hosts y orígenes y controla el acceso a cada ticket.
- **Un clúster administrado.** Verifica la imagen firmada, ejecuta sin privilegios de administrador, proporciona los secretos en tiempo de ejecución y limita las conexiones salientes a los servicios necesarios.

El protocolo permite procesar solicitudes independientes. Los registros en memoria del laboratorio pertenecen a un solo proceso. Al reiniciarlo, los tickets vuelven a su estado inicial. Varias réplicas necesitarían una fuente compartida y coherente de datos.

### Inspecciona por separado la conducta y las definiciones

<!-- chapter 16 inspect -->

Sigue los [pasos del Inspector](../../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/lab/) para listar las dos herramientas, leer un ticket conocido y probar uno inexistente. Para la confirmación usa la interfaz web o las pruebas. La línea de comandos del ejemplo no puede responder al formulario. Evita usar credenciales reales en equipos de práctica compartidos.

Las pruebas de Python verifican el cierre en modo automático y en modo de compatibilidad. Para cada decisión, [test_server.py](../../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/lab/test_server.py) revisa cuántas veces aparece la pregunta, el mensaje, la consulta y el recurso JSON. Las dos lecturas usan interfaces distintas sobre los mismos datos. Una [comparación de la lista de herramientas](../../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/lab/exercises.md) detecta cambios de descripción que una consulta exitosa podría pasar por alto.

<!-- figure state -->

[Compara dos lecturas después de rechazar el cierre y reiniciar el servidor](https://kinvecta.github.io/ai-training/es/sessions/a/#ticket-state)

### Conecta una aplicación anfitriona

<!-- chapter 17 hostsetup -->

En los [ejemplos de configuración](../../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/lab/), Claude Desktop usa `mcpServers`, VS Code usa `servers` y Claude Code registra el comando local o el endpoint HTTP. Usa rutas absolutas al intérprete y al script del laboratorio. El directorio de trabajo y el entorno de una aplicación de escritorio pueden diferir de los de tu terminal. Comprueba que aparezcan las dos herramientas.

## ¿Qué servicio puede usar el token de acceso?

<!-- chapter 18 access -->

El [flujo de autorización de MCP](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization) se aplica a conexiones HTTP protegidas. Un token de acceso es una credencial y su **audiencia** identifica al servicio al que está destinado.

1. Una solicitud sin autenticación puede recibir `401` y una referencia a los metadatos del recurso protegido. El cliente usa esos datos para localizar al servidor de autorización.
2. El cliente envía la URI canónica del servidor MCP como `resource` al pedir la autorización y al solicitar el token. Antes de redirigir, guarda el emisor validado junto con el verificador de PKCE. Antes de canjear el código, verifica que el valor de `iss` coincida exactamente con el emisor y se detiene si falta el parámetro que el servidor anunció.
3. El servidor MCP valida el token, incluida su audiencia y vigencia. Verifica la organización de quien llama y el permiso para esa operación. Un token inválido requiere `401`. Un alcance insuficiente puede dar lugar a `403`.
4. La API de tickets necesita su propia credencial. Reenviar el token recibido lo presentaría ante otro servicio. Mantén los tokens fuera de las URL y los registros.

La conexión local por stdio obtiene las credenciales de otra manera. El ejemplo no necesita ninguna. Las implementaciones HTTP locales tampoco incluyen autenticación de producción.

### Seis problemas que conviene detectar antes de publicar

<!-- chapter 19 controls -->

| Problema | Evidencia que conviene pedir |
|---|---|
| Una descripción altera la elección de herramienta | Otra persona cotejó la definición con el código. |
| Una herramienta aprobada cambia después | Una versión fijada y una comparación con la lista aprobada. |
| Un resultado contiene instrucciones | Una prueba demuestra que el título del ticket no puede autorizar un cambio. |
| Un token llega al servicio equivocado | El servidor verifica la audiencia y usa otra credencial para la API de tickets. |
| Un paquete proviene de un proveedor inesperado | El equipo verificó el origen y aprobó la versión exacta. |
| El navegador llega a un servicio local con un nombre de host inesperado | El servicio restringe la dirección de escucha y verifica los hosts y orígenes permitidos. |

En un servicio compartido, determina la organización de cada persona a partir de su identidad verificada y registros de confianza. El nombre de una organización proporcionado por el modelo no acredita el acceso.

### Publica el servidor como una API

<!-- chapter 20 release -->

Revisa el conjunto mínimo de herramientas, prueba cada versión del protocolo que admitas, examina los cambios rechazados y compara las definiciones anunciadas. Escanea y firma la imagen antes de publicarla. Después del despliegue, monitorea las llamadas fallidas, los límites de uso y los cambios inesperados. Elimina los detalles privados de los registros de auditoría.

El curso propone una política de versiones. Anuncia el retiro de una herramienta antes de eliminarla. Quitar o renombrar una implica un cambio mayor. Agregar funciones compatibles corresponde a una versión menor. Reserva los parches para correcciones que conservan la interfaz.

## La regla de oro

<!-- chapter 21 rule -->

> **Pocas herramientas, esquemas estrictos. Una persona confirma cada acción. Valida tu propio token. Nunca lo reenvíes.**

En el laboratorio, el cliente proporciona la respuesta. Para un cambio real, el servicio también debe verificar quién aprobó qué operación y sobre qué versión del registro.

## Laboratorio de 30 minutos de la mesa de ayuda

<!-- chapter 22 exercise -->

Usa una copia de práctica y tickets ficticios. Si trabajas sin instalar nada, usa la evidencia de abajo para anticipar qué concluiría quien revisa.

Para comprobar ambas vistas del ticket, usa el servidor completo (`server.py` o `server.ts`) y mantén el mismo proceso durante toda la prueba de rechazo. Si solo agregas las dos herramientas al archivo inicial de Python, faltarán el recurso del ticket y el prompt de clasificación.

1. **Construye · 10 minutos.** Agrega las dos herramientas al archivo inicial de Python o examina la versión TypeScript. Revisa el patrón del identificador y comprueba que la confirmación quede fuera de los argumentos del modelo.
2. **Inspecciona · 5 minutos.** Lista las dos herramientas. Compara `TCK-1001` con `TCK-9999`. Explica qué solicitudes llegan a la función y por qué solo una devuelve un registro.
3. **Prueba un cambio · 10 minutos.** Compara una edición inocua de la descripción con un cambio en el título del ticket devuelto. Rechaza un cierre y vuelve a consultar el ticket. ¿Qué diferencias debe detectar una copia de referencia de las definiciones?
4. **Corrige y verifica · 5 minutos.** Comprueba que el rechazo termine la solicitud. Guarda la lista revisada de definiciones. Verifica que la comparación detecte la descripción editada y pase al restaurar el texto original.

<!-- figure tasks -->

[Evalúa cuatro observaciones de la mesa de ayuda](https://kinvecta.github.io/ai-training/es/sessions/a/#tasks)

<details><summary>Compara la evidencia que debes reunir</summary>

Ambos identificadores tienen el formato requerido y llegan a la función. Solo el primero existe. Una edición en la descripción modifica la definición anunciada. El título del ticket cambia el resultado y requiere una prueba de comportamiento. Tras un rechazo, verifica una sola pregunta, el ticket abierto en ambas interfaces y ningún evento de cierre. Conserva el mismo proceso para que un reinicio no oculte un cambio incorrecto.

</details>

## Pon a prueba lo aprendido

<!-- chapter 23 check -->

1. ¿Cómo conoce el servidor la versión del protocolo sin el saludo inicial?
   <details><summary>Respuesta</summary>Cada solicitud de MCP 2026-07-28 la incluye en los metadatos junto con las funciones del cliente. El cliente puede elegir si consulta las versiones disponibles al inicio.</details>

2. ¿Por qué puede funcionar un servidor stdio en la terminal y fallar desde la aplicación?
   <details><summary>Respuesta</summary>Revisa las rutas absolutas, el intérprete, las variables de entorno y cualquier diagnóstico que se haya enviado a la salida estándar.</details>

3. ¿Basta con `destructiveHint=false` para aprobar en automático?
   <details><summary>Respuesta</summary>No. Una anotación no controla el acceso ni acredita la decisión de una persona.</details>

4. ¿Por qué necesita otra credencial la API de tickets?
   <details><summary>Respuesta</summary>El token recibido se emitió para el servidor MCP. La API de tickets debe validar una credencial destinada a sus propias operaciones.</details>

5. ¿Qué acompaña al rechazo en el reintento?
   <details><summary>Respuesta</summary>El cliente repite la operación con la decisión, un identificador de solicitud distinto y cualquier estado recibido sin alteraciones.</details>

6. ¿Qué dos verificaciones ayudan a detectar un cambio inesperado?
   <details><summary>Respuesta</summary>Compara el digest del artefacto instalado con el aprobado y las definiciones vigentes con la copia revisada.</details>

## ¿Puedes identificar la versión que probaste?

<!-- chapter 24 bridge -->

La prueba de rechazo pasó en tu equipo. ¿Qué imagen se ejecutará en el siguiente entorno? La inmersión técnica B sigue a este servidor desde la construcción de la imagen hasta el escaneo, la firma y la decisión de publicación.

## Términos clave

| Término | Qué significa |
|---|---|
| Host | La aplicación que coordina el acceso al modelo, la interacción con la persona y los clientes MCP |
| Cliente MCP | El conector dentro del host que habla con un servidor |
| Servidor MCP | El programa que expone herramientas, recursos y prompts. Aquí, la mesa de tickets (ticket-desk) |
| Frontera de confianza | El límite entre dos capas donde cada una aplica sus propias reglas y nada se asume |
| Esquema | Define la estructura de los datos. El SDK valida la entrada antes de ejecutar la herramienta y puede validar la salida después. |
| Anotaciones (indicaciones) | Pistas como `readOnlyHint` o `destructiveHint`. Por sí solas no restringen lo que puede hacer la herramienta. |
| Solicitud de varias vueltas | El servidor puede devolver `input_required`. El cliente reúne los datos solicitados y repite la llamada con la respuesta y un ID nuevo. |
| stdio (entrada y salida estándar) | El transporte local: el host inicia el servidor como proceso hijo. Por la salida estándar solo van mensajes del protocolo |
| Streamable HTTP | El transporte compartido: el cliente manda un POST a `/mcp` con la versión del protocolo en los encabezados |
| OAuth 2.1 | Marco de autorización para servicios HTTP protegidos. El servidor MCP valida que el token se emitió para él |
| Token passthrough (reenviar el token) | Reenviar a otra API el token que recibió tu servidor. La especificación lo prohíbe |
| Envenenamiento de herramientas | Instrucciones ocultas en la descripción de una herramienta |
| Cambio a escondidas (rug pull) | Una herramienta aprobada que después cambia su definición |
| Snapshot de la lista de herramientas | Una copia guardada de nombres, descripciones y esquemas que CI compara en cada cambio |

## Pruébalo

**Predice seis intentos de cerrar un ticket (8 minutos).** Usa las reglas del laboratorio que aparecen aquí. No necesitas instalar nada. Antes de cada intento, considera que el ticket de la impresora `TCK-1002` está abierto (`open`). Cada llamada incluye la misma solución válida, “Replaced toner” (se cambió el tóner).

- El identificador debe empezar con `TCK-` seguido de cuatro dígitos. El laboratorio no tiene un registro para `TCK-9999`.
- El servidor valida el identificador y busca el registro antes de pedir confirmación. Para cerrar el ticket, se debe aceptar el formulario y marcar la casilla.

En cada fila, predice cuántas veces pide confirmación el servidor y cómo queda **el ticket de la impresora**. Señala en qué paso se detiene la solicitud.

| Intento | Identificador enviado | Respuesta del cliente si se solicita |
|---|---|---|
| 1 | `TCK-102` | Aceptar con la casilla marcada |
| 2 | `TCK-9999` | Aceptar con la casilla marcada |
| 3 | `TCK-1002` | Rechazar |
| 4 | `TCK-1002` | Cancelar |
| 5 | `TCK-1002` | Aceptar sin marcar la casilla |
| 6 | `TCK-1002` | Aceptar con la casilla marcada |

<details><summary>Revisa los seis resultados</summary>

1. **0 confirmaciones solicitadas, abierto.** Tres dígitos no cumplen el formato.
2. **0 confirmaciones solicitadas, abierto.** El formato es válido, pero no existe el registro.
3. **1 confirmación solicitada, abierto.** El rechazo pone fin al intento.
4. **1 confirmación solicitada, abierto.** La cancelación termina el intento sin que el servidor vuelva a preguntar.
5. **1 confirmación solicitada, abierto.** El formulario enviado contiene `confirm=false`.
6. **1 confirmación solicitada, cerrado.** El formulario aceptado contiene `confirm=true`.

Si el intento 5 responde que no se cerró el ticket, pero una nueva consulta devuelve `closed`, la prueba falla. El mensaje podría ser correcto aunque el servidor haya modificado el registro por error. Verifica tanto `get_ticket` como el recurso `tickets://TCK-1002`.

</details>

**Laboratorio opcional.** Compara tus predicciones con la [prueba en Python](../../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/lab/test_server.py). Una vez preparado el [laboratorio en inglés](../../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/lab/), ejecuta `python -m pytest -q -s -k close_requires_confirmation` o usa `npm test` en el directorio `ts/` ya configurado. El cliente de prueba responde en automático.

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

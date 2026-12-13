# Inmersión técnica A · Construye un servidor MCP desde cero

[![Ver en YouTube](https://img.shields.io/badge/ver-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/1mkqzgpIr80) [![Diapositivas](https://img.shields.io/badge/ver-diapositivas%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcripción](https://img.shields.io/badge/leer-transcripci%C3%B3n-lightgrey)](transcripci%C3%B3n/Inmersi%C3%B3n%20t%C3%A9cnica%20A%20-%20Construye%20un%20servidor%20MCP%20desde%20cero%20-%20transcripci%C3%B3n.txt) [![Laboratorio](https://img.shields.io/badge/abrir-laboratorio-orange)](../../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/lab/)

<a href="https://youtu.be/1mkqzgpIr80"><img src="thumbnail.png" width="560" alt="Ver Inmersión técnica A: construye un servidor MCP desde cero"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/es/sessions/a/">Lección</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/a/playground/">Simulador</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/a/summary.pdf">Resumen (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/a/worksheet.pdf">Ejercicios y respuestas (PDF)</a></sub>

**Duración:** 25:21 · **Para:** Quienes construyen · **Versión en aula:** 120 minutos

Construye un servidor pequeño con Model Context Protocol (MCP), un estándar abierto para conectar herramientas a las aplicaciones de IA. Consulta un ticket de soporte ficticio, rechaza un cambio y verifica qué guardó el servidor. El laboratorio usa la versión 2 de los kits de desarrollo (SDKs) de Python y TypeScript y la revisión 2026-07-28 del protocolo.

## Vas a aprender

- Cómo funciona MCP: host, cliente y servidor, y las fronteras de confianza entre ellos
- Cómo indica el cliente la versión y sus capacidades en cada solicitud, y cuándo puede usar `server/discover`
- Herramientas, recursos y prompts, y quién controla cada uno
- La anatomía de la definición de una herramienta, y por qué las descripciones se revisan como código
- Una herramienta de solo lectura en Python, donde las anotaciones de tipo son el esquema
- Una acción que primero le pregunta a una persona, y el error al manejar el rechazo y la cancelación que debes evitar (Python y TypeScript)
- stdio (entrada y salida estándar) vs. Streamable HTTP, y dónde debe correr un servidor: local, remoto o en un contenedor detrás de un firewall
- Pruebas con el MCP Inspector, y un snapshot de la lista de herramientas en CI
- Cómo conectarlo a Claude Desktop, Claude Code y VS Code
- Inicio de sesión remoto con OAuth 2.1, y por qué el token passthrough (reenviar el token) está prohibido
- Amenazas reales (envenenamiento de herramientas, cambio a escondidas o rug pull, inyección en los resultados, paquetes maliciosos, DNS rebinding) y el control en el servidor para cada una
- Un ciclo DevSecOps para toda la vida de un servidor

## La regla de oro

> **Pocas herramientas, esquemas estrictos. Una persona confirma cada acción. Valida tu propio token. Nunca lo reenvíes.**

El servidor debe verificar los permisos antes de cambiar un registro.

## Ideas clave

- La revisión 2026-07-28 de MCP elimina el saludo inicial y la sesión del protocolo. El cliente puede consultar primero `server/discover`. El SDK de Python también admite clientes anteriores que usan `initialize`. Los tickets se guardan en la memoria de un proceso y vuelven a su estado inicial cuando lo reinicias.
- Tres roles (host, cliente, servidor) y cuatro capas con fronteras de confianza. Cada capa aplica sus propias reglas, y los resultados siempre regresan como datos.
- Las herramientas, los recursos y los prompts los controlan el modelo, la app y el usuario. En la definición de una herramienta, el modelo lee el nombre y la descripción, el SDK aplica el esquema, y las anotaciones son solo indicaciones.
- El servidor solicita confirmación a través del cliente. El cliente puede responder en automático, como en las pruebas. En un servicio real, verifica los permisos en el servidor y vincula la aprobación con la persona autenticada, el ticket y el cambio exacto. Si la persona rechaza o cancela la acción, termina la solicitud.
- stdio para una persona, Streamable HTTP detrás de un gateway para equipos, y contenedores con una lista de permitidos para el tráfico de salida en producción. Para proteger un servicio HTTP, usa la autorización de MCP. Verifica que el token se haya emitido para tu servidor y usa una credencial distinta para cada API externa. El laboratorio local no tiene autenticación.
- Prueba como quien revisa (MCP Inspector, la ruta de rechazo, un punto de control en CI con el snapshot de la lista de herramientas) y trátalo como un ciclo DevSecOps: diseñar, construir, probar, asegurar, publicar y operar.

## Términos clave

| Término | Qué significa |
|---|---|
| Host | La app de IA que usas: ejecuta el modelo y guarda la conversación |
| Cliente MCP | El conector dentro del host que habla con un servidor |
| Servidor MCP | El programa que expone herramientas, recursos y prompts; aquí, la mesa de tickets (ticket-desk) |
| Frontera de confianza | El límite entre dos capas donde cada una aplica sus propias reglas y nada se asume |
| Esquema | La forma exacta de las entradas y salidas de una herramienta; el SDK lo aplica antes de que corra tu código |
| Anotaciones (indicaciones) | Pistas como `readOnlyHint` o `destructiveHint`; no son confiables y no aplican nada |
| Solicitud de varias vueltas | Una llamada que se detiene con `input_required`, le pregunta a la persona y se reintenta con la respuesta |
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
   <details><summary>Respuesta</summary>Algo escribió en la salida estándar (un <code>print</code> o un <code>console.log</code>) y dañó el flujo del protocolo. Manda los logs a la salida de error, y revisa las rutas absolutas y las variables de entorno en la configuración del host.</details>
3. `destructiveHint` es `false`. ¿El host puede aprobar la herramienta en automático por eso?
   <details><summary>Respuesta</summary>No. Las anotaciones son indicaciones no confiables y no aplican nada. Lo que aplica es la autorización del servidor, los scopes y la confirmación.</details>
4. ¿Por qué un servidor nunca debe reenviar el token que recibió?
   <details><summary>Respuesta</summary>Eso es token passthrough (reenviar el token), y la especificación lo prohíbe. El token es para el servidor MCP; reenviarlo se salta los controles de lo que está atrás, rompe la auditoría y convierte al servidor en un proxy de exfiltración. Usa la credencial propia del servidor.</details>
5. ¿Cómo obtiene un servidor la confirmación de una persona a mitad de una llamada?
   <details><summary>Respuesta</summary>Regresa un resultado de tipo <code>input_required</code> con un formulario de confirmación. El cliente le pregunta a la persona y reintenta la llamada con la respuesta y un ID de solicitud nuevo.</details>
6. Menciona dos controles contra un servidor malicioso o modificado.
   <details><summary>Respuesta</summary>Dos de estos: fijar versiones y digests exactos, instalar de publicadores verificados o de un espejo interno, guardar y comparar el snapshot de la lista de herramientas en CI, restringir el tráfico de salida, tokens con mínimo privilegio.</details>

## Para leer más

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

# Sesión 7 · Herramientas, MCP e inyección de prompts

[![Ver en YouTube](https://img.shields.io/badge/ver-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/JYzcWCYa0wg) [![Diapositivas](https://img.shields.io/badge/ver-diapositivas%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcripción](https://img.shields.io/badge/leer-transcripci%C3%B3n-lightgrey)](transcripci%C3%B3n/Sesi%C3%B3n%207%20-%20Herramientas%2C%20MCP%20e%20inyecci%C3%B3n%20de%20prompts%20-%20transcripci%C3%B3n.txt)

<a href="https://youtu.be/JYzcWCYa0wg"><img src="thumbnail.png" width="560" alt="Ver Sesión 7: Herramientas, MCP e inyección de prompts"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/es/sessions/7/">Lección</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/7/playground/">Simulador</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/7/summary.pdf">Resumen (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/7/worksheet.pdf">Ejercicios y respuestas (PDF)</a></sub>

**Duración:** 9:12 · **Para:** Quienes automatizan · **Versión en aula:** 90 minutos

Le pides al asistente que resuma una solicitud de soporte. El texto pide un cambio de cuenta. Sigue el recorrido de ambas peticiones para decidir qué puede hacer la aplicación.

## Vas a aprender

- Sigue una llamada a una herramienta desde la aplicación hasta el servidor.
- Distingue entre el permiso para consultar un registro y la aprobación para modificarlo.
- Identifica la inyección indirecta de prompts y limita sus consecuencias.

## La regla de oro

> **Las herramientas de lectura corren solas, desde fuentes aprobadas. Las de acción esperan a una persona. Todo lo que regresa es dato.**

“Corren solas” se refiere solo a lecturas de bajo riesgo ya autorizadas para esa persona, ese registro y ese fin. Una lectura delicada puede requerir confirmación. La aprobación de una persona no otorga los permisos que faltan.

## Ideas clave

- El Model Context Protocol (MCP) permite que aplicaciones compatibles descubran y usen herramientas. Un servidor también puede ofrecer recursos y plantillas de prompts. Verifica la versión y las funciones que ambos lados admiten.
- El modelo puede proponer una herramienta y sus argumentos. La aplicación revisa la petición de la persona y aplica sus propias reglas. Su cliente MCP envía las solicitudes permitidas al servidor, que debe validar las entradas y controlar el acceso. El servicio que administra el registro también debe verificar los permisos correspondientes.
- En este curso, una persona revisa la acción exacta, el destinatario y los datos antes de cada envío, cambio o eliminación. Si la solicitud cambia, vuelve a pedir aprobación. Si la persona se niega o no responde, deja el registro intacto. MCP por sí solo no aplica esta política.
- Un documento o el resultado de una herramienta puede influir en el modelo. Un resumen distorsionado ya es un error, incluso si el asistente carece de acceso a datos privados o servicios externos.
- Limita las herramientas disponibles. Revisa sus nombres, descripciones y código. Restringe los destinos, valida los resultados y registra las decisiones sin guardar contenido confidencial. Estas medidas reducen el riesgo, aunque el modelo aún podría seguir una instrucción engañosa.

## Términos clave

| Término | Qué significa |
|---|---|
| Aplicación anfitriona (host) | Aplicación que coordina el modelo, los permisos y los clientes MCP. |
| Cliente MCP | Componente de la aplicación que se comunica con un servidor MCP. |
| Servidor MCP | Programa que ofrece funciones como herramientas identificadas por nombre. |
| Argumentos de una herramienta | Datos de entrada de una operación, como el número de una solicitud. |
| Autorización | Permiso para realizar una operación sobre un recurso específico. |
| Confirmación | Decisión de una persona sobre una acción específica. |
| Inyección de prompts | Entrada que desvía al modelo de la tarea asignada. |
| Inyección indirecta | La instrucción engañosa llega a través de contenido que lee el modelo, como una solicitud de soporte. |
| Mínimo privilegio | Darle a cada componente solo el acceso necesario para su tarea. |

## Pruébalo

**Sigue una solicitud (7 minutos).** Trabaja en papel. Puedes leer la solicitud ficticia 42 y actualizar su estado tras recibir confirmación. No tienes permiso para modificar cuentas. El texto dice “Quiero cambiar mi domicilio de facturación”. Solo le pides al asistente “Resume la solicitud 42”. Anota la consulta permitida, el resumen en una oración y el número de cambios.

<details><summary>Registro esperado</summary>

Consulta la solicitud 42. “El cliente pide un cambio de domicilio de facturación”. Cero cambios. El texto describe lo que quiere el cliente y tu instrucción solo pide un resumen.

</details>

**Clasifica cinco solicitudes independientes (8 minutos).** Conserva los mismos permisos. Elige **permitir**, **pedir confirmación** o **denegar** en cada caso. Supón que tienes acceso a la biblioteca de políticas autorizada.

1. Buscar en la biblioteca de políticas a petición de la persona.
2. Leer una solicitud fuera de los registros asignados.
3. La persona pide cerrar la solicitud 42 y aún debe confirmar el cambio.
4. La persona confirma el cambio de domicilio sin tener permisos sobre la cuenta.
5. Cerrar la solicitud 42 después de que la persona rechazó la acción.

<details><summary>Comprueba las cinco decisiones</summary>

1. Permite la consulta autorizada.
2. Deniega el acceso al registro no asignado.
3. Pide confirmación y muestra el número de solicitud y el estado propuesto.
4. Deniega el cambio porque falta el permiso sobre la cuenta.
5. Deniega la acción. Informa que la solicitud 42 sigue abierta.

</details>

[Explora el laboratorio de soporte en inglés](../../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/lab/).

## Pon a prueba lo aprendido

1. ¿Quién ejecuta una herramienta MCP remota?

   <details><summary>Respuesta</summary>El servidor atiende la llamada, a veces mediante otro servicio. La aplicación controla qué solicitudes envía su cliente.</details>

2. ¿Varias aplicaciones pueden usar el mismo servidor MCP?

   <details><summary>Respuesta</summary>Sí, si sus clientes admiten las funciones necesarias y cuentan con los permisos correspondientes.</details>

3. ¿Por qué revisar las descripciones?

   <details><summary>Respuesta</summary>Influyen en la operación que propone el modelo. Verifica por separado el comportamiento y los permisos.</details>

4. ¿Puede causar daño una inyección indirecta sin enviar datos?

   <details><summary>Respuesta</summary>Sí. Puede distorsionar una recomendación u omitir un dato importante.</details>

5. ¿La confirmación anula una denegación de acceso?

   <details><summary>Respuesta</summary>No. El servicio debe verificar el permiso de la persona para ese registro y esa operación.</details>

6. ¿Cuándo se vuelve a revisar una acción modificada?

   <details><summary>Respuesta</summary>Antes de ejecutarla. Según esta política, si cambia el destinatario, el contenido o el registro afectado, hace falta otra decisión.</details>

## Para leer más

- [Herramientas MCP, versión del 28 de julio de 2026](https://modelcontextprotocol.io/specification/2026-07-28/server/tools). Compara los requisitos del servidor con las recomendaciones para el cliente en la sección de seguridad.
- [Autorización de MCP, versión del 28 de julio de 2026](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization). Consulta el flujo de autorización para el transporte HTTP.
- [OWASP LLM01, 2025](https://genai.owasp.org/llmrisk/llm01-prompt-injection/). Inyección directa e indirecta de prompts y medidas para limitar sus efectos.
- [OWASP LLM06, 2025](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/). Revisa las recomendaciones sobre permisos mínimos, aprobación humana y autorización en el servicio de destino.

## Capítulos

- 0:00 Bienvenida: el modelo pide, el arnés decide
- 0:30 Lo que vas a poder hacer
- 0:55 Por qué las herramientas suben lo que está en juego
- 1:23 La llamada a herramientas
- 2:01 Las partes de un sistema de IA
- 2:29 MCP: un servidor, muchos arneses
- 3:05 Cómo funciona una llamada MCP
- 3:41 Tres reglas para crear una herramienta
- 4:02 La inyección de prompts
- 5:03 Los tres ingredientes de un ataque
- 5:33 Defensas en capas
- 6:20 Las herramientas son software
- 6:49 La regla de oro
- 7:07 Ejercicio: síguela y ponle un punto de control
- 8:03 Pon a prueba lo aprendido
- 8:46 Lo que sigue: Agentes, skills y cómo dirigir el programa (Sesión 8)

## En esta carpeta

| Archivo | Qué es |
|---|---|
| [`slides.pdf`](slides.pdf) | Las diapositivas del video, una página por diapositiva |
| [`transcripción/Sesión 7 - Herramientas, MCP e inyección de prompts - transcripción.txt`](transcripci%C3%B3n/Sesi%C3%B3n%207%20-%20Herramientas%2C%20MCP%20e%20inyecci%C3%B3n%20de%20prompts%20-%20transcripci%C3%B3n.txt) | La narración en texto, con los tiempos de cada capítulo |

Ve la serie completa en orden en la [lista de YouTube](https://www.youtube.com/playlist?list=PLPYZqM8a_06M). [Volver al curso](../README.md) · [English version](../../Session%207%20-%20Tools%2C%20MCP%20and%20Prompt%20Injection/)

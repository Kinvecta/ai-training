# Sesión 2 · Resiliencia en IA: cambia de modelo o de proveedor sin reconstruir

[![Ver en YouTube](https://img.shields.io/badge/ver-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/U_vd79sScWU) [![Diapositivas](https://img.shields.io/badge/ver-diapositivas%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcripción](https://img.shields.io/badge/leer-transcripci%C3%B3n-lightgrey)](transcripci%C3%B3n/Sesi%C3%B3n%202%20-%20Resiliencia%20en%20IA%20-%20transcripci%C3%B3n.txt)

<a href="https://youtu.be/U_vd79sScWU"><img src="thumbnail.png" width="560" alt="Ver Sesión 2: Resiliencia en IA: cambia de modelo o de proveedor sin reconstruir"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/es/sessions/2/">Lección</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/2/playground/">Simulador</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/2/summary.pdf">Resumen (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/2/worksheet.pdf">Ejercicios y respuestas (PDF)</a></sub>

**Duración:** 9:48 · **Para:** Todos · **Versión en aula:** 90 minutos

Imagina que tu proveedor te da 30 días para cambiar el modelo que prepara el reporte semanal. ¿Qué debes cambiar, qué puedes reutilizar y cómo sabrás si el reporte sigue siendo confiable?

## Vas a aprender

- Identifica de qué versión, proveedor, dirección de servicio o arnés depende tu equipo.
- Compara dos sistemas con los mismos ejemplos y criterios.
- Define cómo decidir si aceptas el cambio y qué harás si falla.

## La regla de oro

> **Renta el modelo. Quédate con las conexiones. Quédate con el know-how. Y quédate con las pruebas.**

## Ideas clave

- **Distingue los cambios.** Si dos versiones admiten la misma interfaz, cambiar de modelo puede ser tan sencillo como modificar un ajuste. Cambiar de proveedor también puede afectar la autenticación, los formatos de entrada, las herramientas, los costos y el manejo de datos. Revisa las diferencias antes de estimar el trabajo.
- **Lleva un registro.** Guarda el identificador del modelo y el endpoint (la dirección del servicio) en la configuración. Fija una versión cuando sea posible y revisa los avisos de retiro. Incluso una versión específica puede dejar de estar disponible o dar respuestas distintas entre ejecuciones.
- **Comprueba qué puedes trasladar.** Una instrucción guardada puede mencionar una ruta o una herramienta que solo existe en una aplicación. Pruébala en el sistema nuevo con datos de ejemplo y revisa qué lee y qué produce.
- **Prueba dos tipos de cambio.** Repite casos conocidos para detectar cambios de comportamiento. Agrega ejemplos recientes para reflejar necesidades nuevas, como un reporte que ahora incluye varias monedas. Si baja la calificación, revisa las entradas, las herramientas, los criterios y el modelo.

### ¿Por qué rechazó la impresora seis etiquetas?

En un almacén, la supervisora prueba otro modelo con 20 órdenes de envío ficticias. El equipo espera un código de ubicación como `B-07`. La impresora rechaza las palabras adicionales. El equipo cambia de modelo y modifica la instrucción para pedir una descripción. Solo se imprimen 14 etiquetas. ¿Qué cambio afecta el resultado?

La supervisora prueba las cuatro combinaciones con las mismas órdenes. Una etiqueta cuenta como acierto solo si la impresora la acepta y el código coincide con la orden.

| Instrucción | Modelo actual | Candidato |
|---|---|---|
| “Devuelve solo el código de ubicación”. | 20/20 | 20/20 |
| “Describe la ubicación”. | 13/20 | 14/20 |

**Lee una fila** para comparar ambos modelos con la misma instrucción. **Lee una columna** para ver qué cambió con la redacción. En estas órdenes, ambos modelos obtienen menos aciertos con “describe”. Una etiqueta rechazada dice “Ubicación B-07”. El código es correcto, pero el formato impide imprimirla.

**Siguiente prueba.** Conserva la instrucción precisa, repite la comparación con órdenes nuevas y registra por separado los códigos equivocados y las etiquetas rechazadas. Un código equivocado que sí se imprime podría desviar un envío.

## ¿Podrías cambiar de modelo en 30 días?

Imagina que el proveedor retirará tu modelo el próximo mes. Un equipo que usa un solo proveedor puede estar preparado para el cambio. Otro con acceso a diez modelos desde una misma plataforma podría quedar atado a una aplicación si es el único lugar donde guarda sus instrucciones, herramientas y pruebas.

**Identifica qué va a cambiar.** Una **versión** nueva requiere comparar resultados en las mismas tareas. Cambiar de **proveedor** puede exigir adaptar las solicitudes y procesar respuestas distintas. Otro **endpoint** puede cambiar el destino de los datos y las credenciales de acceso. Con otro **arnés** puede variar el manejo de archivos, permisos y herramientas. Un mismo cambio puede afectar los cuatro aspectos.

Para cada uno de los siete fundamentos del video, indica si lo controla tu equipo o un proveedor. Distingue lo que falta de lo que no aplica. Pide ver las pruebas.

| Fundamento | Qué deberías poder mostrar |
|---|---|
| Herramientas autorizadas | Lista de conexiones, incluidas las herramientas MCP, sus permisos y una llamada de prueba. |
| Contenedores | Imagen exacta y configuración de ejecución de las pruebas. Confirma la autorización para el nuevo uso. |
| Análisis de componentes | Resultados de revisar los componentes modificados y quién atendió los hallazgos. |
| Skills | Paquete revisado de instrucciones y archivos de apoyo con número de versión. |
| Paquetes de código | Dependencias autorizadas con sus versiones para que otro equipo pueda reproducir el entorno. |
| Capa de API | Campos de entrada y salida estables, más la configuración del endpoint, el modelo y la versión del prompt. |
| Evaluaciones guardadas | Entradas de prueba, resultados esperados, criterios de calificación y resultados anteriores. |

**Dos cambios del video.** Los modelos A y B aceptan la misma solicitud, devuelven los mismos campos y pasan las mismas pruebas. Esa preparación permite cambiar una sola línea de configuración. Una skill revisada del catálogo interno funciona en las aplicaciones A y B, pero falla en C porque cambia la ruta de un archivo. Corrige la referencia y repite las pruebas en las tres. Compartir el formato por sí solo no garantiza la compatibilidad.

**Prepara la transición.**

1. Confirma la fecha límite, quién decide y el plan de respaldo. Registra la versión actual y fíjala si es posible.
2. Acuerden una calificación mínima y qué errores impedirían el cambio. Prueba los mismos casos en ambos sistemas y revisa cada falla.
3. Si la alternativa falla, conserva la versión actual mientras esté disponible y autorizada. Prepara una opción manual antes del retiro. Si pasa las pruebas, solicita autorización y cambia la configuración.
4. Repite las pruebas periódicamente y después de cada cambio. Si la calificación cae de golpe tras una actualización, revisa la versión. Si baja poco a poco en tareas recientes, examina los datos nuevos y las necesidades de los usuarios. La forma de la gráfica por sí sola no identifica la causa.

## Términos clave

| Término | Qué significa |
|---|---|
| Portabilidad | Facilidad para trasladar el trabajo a otro sistema y conservar los resultados que necesitas. |
| Dependencia del proveedor | Cuando cambiar de proveedor resulta costoso o poco práctico. |
| Versión del modelo | Edición concreta de un modelo. Algunos nombres son alias que pueden apuntar a distintas versiones con el tiempo. |
| Endpoint | Dirección a la que tu programa envía solicitudes. |
| Arnés (en inglés, harness) | Aplicación que gestiona el contexto, las herramientas y los permisos del modelo. |
| MCP | Protocolo para conectar aplicaciones de IA con herramientas y datos. Comprueba la compatibilidad en cada aplicación. |
| Eval | Evaluación repetible con una entrada, el comportamiento esperado y criterios de calificación. |
| Referencia inicial | Resultados registrados del sistema actual para comparar alternativas. |
| Deriva del modelo | Cambio en el comportamiento del modelo en casos comparables. Una sola respuesta distinta aporta poca evidencia. |
| Deriva del caso de uso | Cambian las tareas, los usuarios o las fuentes y las pruebas originales pierden representatividad. |

## Pruébalo

**¿Qué puedes conservar al cambiar de aplicación? (5 minutos)** El reporte semanal debe funcionar en otra aplicación en 30 días. El equipo tiene tres registros. Para cada uno, indica qué puedes reutilizar y qué falta probar.

1. El equipo guarda el prompt en una carpeta compartida. Dice “Usa la hoja activa”.
2. La aplicación nueva acepta un archivo, pero no puede ver qué hoja está activa en la aplicación original.
3. La aplicación anterior muestra una calificación del 97%. Nadie guardó las entradas de prueba ni los criterios de calificación.

<details><summary>Prepara una comparación justa</summary>

Reutiliza el prompt después de sustituir “hoja activa” por el nombre de la hoja. Prueba un archivo con dos pestañas, abril y mayo, con importes distintos. Pide mayo. El total correcto de abril cuenta como error. Verifica que la aplicación pueda leer la pestaña indicada o exporta solo mayo.

Conserva el 97% como referencia histórica. Para comparar versiones, guarda casos nuevos y criterios de aceptación y prueba los dos sistemas mientras tengas acceso.

</details>

**Toma una decisión (10 minutos).** El reporte semanal debe conservar los importes y señalar las monedas faltantes. Asigna un punto por cada fila completamente correcta. Si el modelo inventa una moneda, se descarta el cambio sin importar el total. Compara estos resultados ficticios.

| Entrada | Modelo actual | Candidato |
|---|---|---|
| 150 MXN | 150 MXN | 150 MXN |
| 75 | Falta la moneda | 75 USD |
| 80 EUR | 80 EUR | 80 EUR |

¿Harías el cambio? Califica ambos modelos. Propón una prueba adicional y una alternativa si retiran el modelo actual.

<details><summary>Compara tu decisión</summary>

Pospón el cambio. En la segunda fila, el modelo actual detecta que falta la moneda pero omite el importe. El candidato inventa que son dólares estadounidenses. Ambos aciertan en 2 de 3 casos por motivos distintos. Una respuesta completa sería “75, falta la moneda”. Agrega “20 MXN y 30 USD” como prueba. Exige que los importes se mantengan separados y repite la prueba. Envía las excepciones a revisión o prepara el reporte a mano hasta que pase las pruebas una alternativa autorizada.

</details>

**Amplía el inventario.** Para cada uno de los siete fundamentos de la lección, indica quién lo controla y qué evidencia podrías trasladar a la nueva aplicación.

## Pon a prueba lo aprendido

1. ¿Qué hace portátil a un flujo?
   <details><summary>Respuesta</summary>Puedes trasladar los pasos esenciales a otro sistema y verificar los resultados a un costo aceptable.</details>

2. ¿Qué cuatro dependencias revisarías primero?
   <details><summary>Respuesta</summary>Por ejemplo, la versión del modelo, el endpoint, el proveedor y el arnés. Registra quién controla cada una.</details>

3. ¿Qué puede ocultar un empate en la calificación?
   <details><summary>Respuesta</summary>Dos modelos pueden fallar en casos distintos. Revisa cada error crítico e incluye comentarios de las personas que usan el sistema.</details>

4. ¿Un conjunto fijo de pruebas detecta todos los cambios en el trabajo?
   <details><summary>Respuesta</summary>No. Compara los requisitos recientes con las pruebas y agrega casos representativos cuando cambie el trabajo.</details>

5. ¿Fijar la versión evita que retiren el modelo?
   <details><summary>Respuesta</summary>No. Revisa los avisos del proveedor y prepara una alternativa probada.</details>

6. ¿Por qué volver a probar una skill compartida?
   <details><summary>Respuesta</summary>Otra aplicación puede tener archivos, permisos o herramientas distintos aunque lea el mismo formato.</details>

## Para leer más

- Compara los avisos de retiro de [Anthropic](https://platform.claude.com/docs/en/about-claude/model-deprecations) y [OpenAI](https://developers.openai.com/api/docs/deprecations) para ver fechas límite y sustitutos (en inglés).
- [La guía de evaluación de OpenAI](https://developers.openai.com/api/docs/guides/evaluation-best-practices) explica cómo elegir casos, calificar resultados y actualizar pruebas (en inglés).
- [La especificación de Agent Skills](https://agentskills.io/specification) detalla cómo declarar requisitos del entorno (en inglés).
- [La introducción a MCP](https://modelcontextprotocol.io/docs/getting-started/intro) explica cómo se conectan las aplicaciones a sistemas externos (en inglés).
- [La guía de evaluación de Anthropic](https://www.anthropic.com/research/demystifying-evals-for-ai-agents) distingue entre una tarea y cada intento de resolverla, y explica por qué conviene repetir las pruebas (en inglés).

## Capítulos

- 0:00 Bienvenida: ¿qué es tuyo y sobrevive a un cambio?
- 0:30 Lo que vas a poder hacer
- 0:56 Por qué importa la resiliencia
- 1:25 Rentar o ser dueño
- 2:04 Cuatro niveles de cambio
- 2:44 Cuatro creencias que hay que corregir
- 3:21 Siete fundamentos, un ciclo
- 4:16 Las siete cosas que son tuyas
- 5:02 Cambia de modelo en una sola línea
- 5:44 Una skill, escrita una vez, en cada arnés
- 6:21 Las evals te dicen si un cambio funcionó
- 7:01 La regla de oro
- 7:20 Manual de cambio: prueba antes de cambiar
- 7:54 Ejercicio: auditoría de dependencia
- 8:34 Pon a prueba lo aprendido
- 9:13 Lo que sigue: Prompts seguros y verificación (Sesión 3)

## En esta carpeta

| Archivo | Qué es |
|---|---|
| [`slides.pdf`](slides.pdf) | Las diapositivas del video, una página por diapositiva |
| [`transcripción/Sesión 2 - Resiliencia en IA - transcripción.txt`](transcripci%C3%B3n/Sesi%C3%B3n%202%20-%20Resiliencia%20en%20IA%20-%20transcripci%C3%B3n.txt) | La narración en texto, con los tiempos de cada capítulo |

Ve la serie completa en orden en la [lista de YouTube](https://www.youtube.com/playlist?list=PLPYZqM8a_06M). [Volver al curso](../README.md) · [English version](../../Session%202%20-%20AI%20Resilience/)

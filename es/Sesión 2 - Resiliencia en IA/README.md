# Sesión 2 · Resiliencia ante un cambio de modelo de IA

[![Ver en YouTube](https://img.shields.io/badge/ver-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/U_vd79sScWU) [![Diapositivas](https://img.shields.io/badge/ver-diapositivas%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcripción](https://img.shields.io/badge/leer-transcripci%C3%B3n-lightgrey)](transcripci%C3%B3n/Sesi%C3%B3n%202%20-%20Resiliencia%20en%20IA%20-%20transcripci%C3%B3n.txt)

<a href="https://youtu.be/U_vd79sScWU"><img src="thumbnail.png" width="560" alt="Ver Sesión 2: Resiliencia en IA: cambia de modelo o de proveedor sin reconstruir"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/es/sessions/2/">Lección</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/2/playground/">Simulador</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/2/summary.pdf">Resumen (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/2/worksheet.pdf">Ejercicios y respuestas (PDF)</a></sub>

**Duración:** 9:48 · **Para:** Todos · **Versión en aula:** 90 minutos

Un proveedor puede retirar un modelo cuando tu equipo aún lo necesita. La resiliencia en IA consiste en mantener el trabajo en marcha y demostrar que el reemplazo cumple la misma función.

## Vas a aprender

- Distingue cuatro tipos de cambio y reconoce de qué depende cada uno.
- Sigue un cambio de modelo desde la configuración hasta la evaluación de resultados.
- Revisa siete componentes de un flujo y prepara un plan si retiran el modelo en 30 días.

## ¿Qué puedes conservar al cambiar de modelo?

<!-- chapter 3 resilience -->

En la sesión 1 el modelo generaba una respuesta y el arnés le proporcionaba archivos, llamaba a las herramientas y aplicaba los permisos. Cada componente tiene su propio ciclo de vida. El proveedor puede retirar una versión o subir el precio hasta volver inviable un reporte semanal. Un cambio en el manejo de datos puede dejar al servicio fuera de las políticas de tu organización.

Empieza por definir qué trabajo tiene que continuar. Cada viernes una analista elabora un reporte a partir de una hoja de cálculo. Finanzas necesita el total de cada moneda y una lista de las filas con datos incompletos. Un reemplazo debe entregar ambos resultados. Un párrafo bien redactado por sí solo no resuelve ninguna de las dos necesidades.

### ¿Qué significa ser independiente del proveedor?

<!-- chapter 4 ownership -->

Para una tarea concreta, un equipo es **independiente del proveedor** si puede trasladarla a otro servicio a un costo aceptable. El video distingue lo que rentas, como el acceso a un modelo o una aplicación, de lo que controlas. Tener el control significa poder recuperar, modificar, probar y reutilizar el trabajo.

Ambas partes se comunican mediante una **interfaz**. En el reporte, la aplicación solicita los campos `amount` (importe) y `currency` (moneda) para cada fila. Un adaptador traduce entre esos campos y el formato del proveedor. Si el nuevo servicio representa los valores faltantes de otra forma, quizá tengas que modificar el adaptador y puedas conservar las fórmulas.

### Cuatro cambios que parecen uno solo

<!-- chapter 5 switches -->

| Cambio | ¿Qué podría fallar? | ¿Cómo lo compruebas? |
|---|---|---|
| Versión del modelo | El mismo prompt produce clasificaciones distintas. | Prueba ambas versiones con los casos guardados. |
| Proveedor | El nuevo servicio representa de otra forma las solicitudes a herramientas. | Traduce una solicitud y revisa los campos de la respuesta. |
| Endpoint | Otra ruta al mismo modelo en la nube requiere credenciales distintas. | Confirma el destino, el acceso y las reglas para los datos. |
| Arnés | La aplicación nueva no identifica la hoja activa. | Indica el nombre de la hoja y comprueba qué filas leyó. |

### Cuatro afirmaciones que conviene cuestionar

<!-- chapter 6 beliefs -->

1. **Necesitamos varios proveedores en producción.** Un equipo que usa un solo servicio puede ensayar con una alternativa autorizada.
2. **Una puerta de enlace nos da independencia.** La puerta de enlace dirige la solicitud. ¿Qué pasa con las instrucciones que solo guardaste en la aplicación anterior?
3. **Siempre hay que reconstruir el sistema.** Con interfaces compatibles, la edición puede reducirse a una línea. Reunir las pruebas lleva más tiempo.
4. **Solo podemos usar funciones comunes.** Puedes aprovechar una función especializada mediante una interfaz bien definida. Documenta qué se pierde con la alternativa.

## Siete fundamentos y un ciclo de evaluación

<!-- chapter 7 loop -->

Sigue el recorrido del reporte. Una herramienta lee el archivo autorizado. Un programa empaquetado transforma los datos. El equipo revisa el software y mantiene las instrucciones para resolver excepciones. Una interfaz común envía los datos al modelo. Por último, el equipo compara el resultado con respuestas conocidas.

Esa comparación cierra el ciclo. Si una prueba falla, recupera la entrada y la configuración de esa ejecución para investigar. Una hoja faltante y una suma incorrecta exigen soluciones distintas. Los siete fundamentos del curso sirven para planear el trabajo. En algunos equipos el proveedor se encarga de una parte.

### ¿Qué evidencia puede recuperar el equipo?

<!-- chapter 8 foundations -->

| Fundamento | Qué deberías poder mostrar |
|---|---|
| Herramientas autorizadas | Lista de conexiones, incluidas las herramientas MCP, sus permisos y una llamada de prueba. |
| Contenedores | Imagen exacta y configuración de ejecución de las pruebas. Confirma la autorización para el nuevo uso. |
| Análisis de componentes | Resultados de revisar los componentes modificados y quién atendió los hallazgos. |
| Skills | Paquete revisado de instrucciones y archivos de apoyo con número de versión. |
| Paquetes de código | Dependencias autorizadas con sus versiones para que otro equipo pueda reproducir el entorno. |
| Capa de API | Campos de entrada y salida estables, más la configuración del endpoint, el modelo y la versión del prompt. |
| Evaluaciones guardadas | Entradas de prueba, resultados esperados, criterios de calificación y resultados anteriores. |

### Cuándo basta con cambiar una línea

<!-- chapter 9 configuration -->

En el video se ejecuta dos veces un flujo que genera resúmenes. La configuración indica una puerta de enlace, un modelo, un formato de respuesta llamado **esquema** y una versión del prompt. Los nombres son ilustrativos. Compara las dos ejecuciones e identifica la línea que cambia.

<!-- figure trace -->

[Compara las dos configuraciones](https://kinvecta.github.io/ai-training/es/sessions/2/#trace)

Ambas respuestas contienen los campos `summary` y `fields`. En estas dos pruebas se conservó la estructura. Para verificar el contenido, coteja cada importe con el original y revisa qué ocurre cuando falta la moneda. Un campo válido puede contener un valor inventado.

**¿Qué versión se ejecutó?** Un identificador fijo señala una versión concreta. Un alias como `latest` puede apuntar mañana a otra versión. Registra el nombre solicitado y la versión que reporte el servicio, si está disponible. Si solo devuelve el alias, revisa el registro de enrutamiento antes de atribuir el cambio a un modelo. Fijar una versión ayuda a reproducir una ejecución mientras esa versión siga disponible.

### Una skill en tres aplicaciones

<!-- chapter 10 skills -->

Una **skill** reúne instrucciones y los archivos que necesita para funcionar. El equipo revisa una versión, analiza su contenido y la guarda en un registro interno. En el video, los arneses A y B la ejecutan bien. El arnés C lee las instrucciones pero no encuentra un archivo. Corrige la referencia, publica una versión revisada y repite las pruebas en los tres.

Usa un archivo con dos hojas que tengan totales distintos. Pide mayo por nombre. Aunque la suma sea correcta, si usa las filas de abril la prueba debe fallar.

## ¿Qué nos dice una caída en la calificación?

<!-- chapter 11 drift -->

Una **evaluación** combina una entrada, un resultado esperado y un criterio para calificar la respuesta. Guarda lo necesario para repetirla. La **línea base** es el rendimiento del sistema actual en esas condiciones. Repite los mismos casos para estimar cuánto varían los resultados.

En la gráfica ilustrativa del video, la calificación baja a **0.48** en la semana 7, por debajo del umbral de **0.70**. La caída coincide con un cambio de modelo. Prueba ambas versiones con los mismos datos, instrucciones y herramientas. Si la diferencia persiste, tienes evidencia de un cambio en el comportamiento del modelo.

Más adelante, la calificación baja poco a poco al cambiar el trabajo. Es la **deriva del caso de uso**. Una prueba con puras facturas digitales podría mantener una calificación alta aunque cada vez lleguen más copias escaneadas. Conserva casos fijos para comparar y agrega una muestra reciente para detectar cambios en el trabajo. La forma de la curva por sí sola no identifica la causa.

### ¿Por qué rechazó la impresora seis etiquetas?

En un almacén, la supervisora prueba otro modelo con 20 órdenes de envío ficticias. El equipo espera un código de ubicación como `B-07`. La impresora rechaza las palabras adicionales. El equipo cambia de modelo y modifica la instrucción para pedir una descripción. Solo se imprimen 14 etiquetas. ¿Qué cambio afecta el resultado?

La supervisora prueba las cuatro combinaciones con las mismas órdenes. Una etiqueta cuenta como acierto solo si la impresora la acepta y el código coincide con la orden.

| Instrucción | Modelo actual | Candidato |
|---|---|---|
| “Devuelve solo el código de ubicación”. | 20/20 | 20/20 |
| “Describe la ubicación”. | 13/20 | 14/20 |

**Lee una fila** para comparar ambos modelos con la misma instrucción. **Lee una columna** para ver qué cambió con la redacción. En estas órdenes, ambos modelos obtienen menos aciertos con “describe”. Una etiqueta rechazada dice “Ubicación B-07”. El código es correcto, pero el formato impide imprimirla.

**Siguiente prueba.** Conserva la instrucción precisa, repite la comparación con órdenes nuevas y registra por separado los códigos equivocados y las etiquetas rechazadas. Un código equivocado que sí se imprime podría desviar un envío.

### Cuando cambia la proporción de facturas escaneadas

Un lector funciona mejor con los originales digitales y el otro con las copias escaneadas. Para estimar los aciertos del próximo mes, multiplica cada tasa por la proporción de facturas de ese tipo y suma los resultados. Cambia las proporciones sin modificar los lectores.

<!-- figure diagram -->

[Prueba los lectores de facturas](https://kinvecta.github.io/ai-training/es/sessions/2/#diagram)

## La regla de oro

<!-- chapter 12 rule -->

> **Renta el modelo. Quédate con las conexiones. Quédate con el know-how. Y quédate con las pruebas.**

Las herramientas y la API mantienen las conexiones. Los prompts y las skills conservan el método. Con los datos de entrada, las calificaciones y las decisiones guardadas, otra persona puede reproducir la comparación.

## Cómo autorizar un reemplazo

<!-- chapter 13 playbook -->

1. **Registra el cambio.** Confirma la fecha límite e identifica a la persona que puede autorizar el reemplazo.
2. **Conserva una línea base.** Fija una versión específica cuando sea posible. Registra el endpoint y las versiones del prompt y de las herramientas. Fijar una versión no impide su retiro.
3. **Define los criterios antes de probar.** Acuerden una calificación mínima y qué errores impedirían el cambio, como inventar una moneda.
4. **Prueba ambos sistemas.** Compara los mismos casos, examina cada error y repite las pruebas dudosas.
5. **Decide.** Si la alternativa cumple los criterios, pide autorización y cambia la configuración. Si falla, conserva la versión anterior mientras siga disponible y autorizada. Prepara un proceso manual antes de la fecha límite.
6. **Da seguimiento.** Repite las pruebas periódicamente y después de cada cambio. Documenta cuándo volver a la versión anterior o usar el proceso manual.

## Ejercicio del video

<!-- chapter 14 exercise -->

### A · Revisa un flujo semanal

Para cada fundamento, registra quién lo controla y qué evidencia puedes recuperar. Distingue entre lo que falta y lo que tu flujo no necesita. Practica con estas decisiones sobre el reporte del viernes.

<!-- figure tasks -->

[Revisa la evidencia del equipo](https://kinvecta.github.io/ai-training/es/sessions/2/#tasks)

### B · Prepara un plan si retiran el modelo en 30 días

¿Dónde aparece el nombre del modelo? ¿Qué casos guardados demostrarían que funciona el nuevo? ¿Qué instrucciones dependen de la aplicación anterior? ¿Quién autoriza el cambio? Identifica el mayor riesgo para el reporte del próximo viernes y asigna a alguien para resolverlo.

<details><summary>Compara tu plan</summary>

Si nadie puede reproducir la calificación del mes pasado, pide ahora a alguien de Finanzas que indique los resultados correctos para varios archivos. Incluye uno con varias monedas y otro al que le falte una. Ejecuta el sistema anterior antes de perder acceso. Exige que el reemplazo reproduzca los totales y señale la excepción. La persona responsable del reporte debe aprobar el resultado o asignar una revisión manual.

</details>

## Pon a prueba lo aprendido

<!-- chapter 15 check -->

1. ¿Puede estar listo para el cambio un equipo que usa un solo proveedor?
   <details><summary>Respuesta</summary>Sí. Un ensayo exitoso con otra opción demuestra que se puede trasladar la tarea probada.</details>

2. Nombra cuatro fundamentos y una evidencia de cada uno.
   <details><summary>Respuesta</summary>Por ejemplo, una lista de permisos de herramientas, el identificador por contenido de una imagen de contenedor, una skill con versión y un conjunto de pruebas con respuestas verificadas.</details>

3. ¿Para qué guardar cada resultado si ya tienes la calificación total?
   <details><summary>Respuesta</summary>Puede haber un empate aunque un modelo invente una moneda y el otro omita un importe. El primer error podría impedir el cambio.</details>

4. ¿Cómo distingues un cambio de modelo de un cambio en el trabajo?
   <details><summary>Respuesta</summary>Prueba ambas versiones con las mismas entradas guardadas. Después compara los casos anteriores con los recientes usando una sola versión. Ambos cambios pueden coincidir.</details>

5. ¿Dónde guardas la versión del modelo y el endpoint?
   <details><summary>Respuesta</summary>En una configuración revisada que permita recuperar los ajustes de cada ejecución. Guarda las credenciales por separado.</details>

6. ¿Por qué probar una skill en cada arnés?
   <details><summary>Respuesta</summary>Aunque el formato sea común, las rutas, los permisos y las herramientas disponibles pueden variar.</details>

## ¿Y si todavía no hay una respuesta verificada?

<!-- chapter 16 bridge -->

Una evaluación guardada permite comparar el folio de una factura con un valor conocido. Cuando el modelo redacta un reporte nuevo, ¿quién comprueba una afirmación desconocida? En la sesión 3 seguirás una afirmación desde el documento original hasta la aprobación final.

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

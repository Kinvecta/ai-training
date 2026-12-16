# Sesión 8 · Agentes, skills y cómo dirigir el programa

[![Ver en YouTube](https://img.shields.io/badge/ver-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/WtqP2FCljaI) [![Diapositivas](https://img.shields.io/badge/ver-diapositivas%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcripción](https://img.shields.io/badge/leer-transcripci%C3%B3n-lightgrey)](transcripci%C3%B3n/Sesi%C3%B3n%208%20-%20Agentes%2C%20skills%20y%20c%C3%B3mo%20dirigir%20el%20programa%20-%20transcripci%C3%B3n.txt)

<a href="https://youtu.be/WtqP2FCljaI"><img src="thumbnail.png" width="560" alt="Ver Sesión 8: Agentes, skills y cómo dirigir el programa"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/es/sessions/8/">Lección</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/8/playground/">Simulador</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/8/summary.pdf">Resumen (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/8/worksheet.pdf">Ejercicios y respuestas (PDF)</a></sub>

**Duración:** 8:17 · **Para:** Quienes automatizan y quienes dirigen · **Versión en aula:** 90 minutos

Una skill le da a una aplicación de IA un método reutilizable. Un agente puede elegir cómo aplicarlo conforme encuentra evidencia. Para saber si la combinación ayuda, mide el trabajo hasta terminar la revisión.

## Vas a aprender

- Calcula cuánto espacio de contexto ocupa una skill y prueba cuándo debe activarse.
- Sigue la revisión de un contrato desde el modelo y las herramientas hasta la decisión de una persona.
- Elige una etapa de capacitación para cada puesto y compara un piloto con el proceso original.

## Por qué puede perderse un buen prompt

<!-- chapter 3 adoption -->

La analista que preparaba el mejor reporte mensual deja el equipo. Sus colegas conservan el documento del mes pasado, pero el procedimiento, las verificaciones y las excepciones quedaron en un chat privado. ¿Qué necesitaría quien ocupe su puesto para repetir el trabajo?

El video identifica tres formas en que se estanca un programa. El método queda en manos de una sola persona, alguien instala una alternativa sin revisar o el equipo cuenta cursos terminados sin evaluar si mejoró el trabajo. Una biblioteca compartida conserva el método. La revisión y las pruebas muestran qué hace. Una línea base permite comparar resultados.

## Cuánto contexto ocupa una skill

<!-- chapter 4 loading -->

En el [formato Agent Skills](https://agentskills.io/specification), una **skill** es una carpeta que contiene un archivo `SKILL.md`. El encabezado indica el nombre y la descripción. El cuerpo explica el procedimiento. La carpeta puede incluir plantillas, material de consulta y scripts.

La aplicación puede cargar el contenido por etapas. Primero pone a disposición del modelo los nombres y las descripciones. Cuando identifica una tarea que corresponde a una skill, carga sus instrucciones. Después puede consultar los archivos que necesite para trabajar.

En el video hay seis skills disponibles. Llega una solicitud para redactar el reporte de avance de este mes. ¿Qué archivos ocupan espacio en la ventana de contexto cuando el modelo empieza a escribir?

<!-- figure trace -->

[Suma las tres capas de la skill de reportes](https://kinvecta.github.io/ai-training/es/sessions/8/#trace)

El ejemplo usa 6 × 80 tokens para los nombres y descripciones, 2,000 para las instrucciones elegidas y 150 para una plantilla. **2,630 ÷ 200,000 ≈ 1.32%** de la ventana del ejemplo. Las instrucciones de las otras cinco skills quedan fuera. Los documentos, los resultados de las herramientas, la petición y la respuesta ocupan espacio adicional. El conteo real depende de los archivos, la aplicación y el tokenizador.

Una descripción como “Ayuda con reportes” podría corresponder a un borrador mensual, una traducción o una consulta sobre políticas de presentación de informes. Especifica qué datos necesita la skill y qué entrega. Evalúa por separado la selección de la skill y la calidad del borrador.

### ¿Por qué inspeccionar una skill antes de instalarla?

<!-- chapter 5 inspection -->

Hasta una instrucción de texto puede cambiar las herramientas que pide el modelo. Un script también puede actuar con los permisos de su entorno. En febrero de 2026, [Snyk informó](https://snyk.io/blog/toxicskills-malicious-ai-agent-skills-clawhub/) que detectó al menos un problema de seguridad en 1,467 de las 3,984 skills analizadas. La gravedad varió. Esa muestra no permite determinar qué riesgo presenta hoy una skill específica.

El curso recomienda un registro interno de acceso restringido. Define quién puede instalar skills. Lee cada archivo, revisa las dependencias, escanea el paquete y **fija la versión** aprobada para que los cambios posteriores requieran otra revisión. Ejecuta los scripts en un contenedor con límites explícitos de acceso a archivos, red y credenciales. Si un agente propone editar sus propias instrucciones, pide que una persona revise y pruebe los cambios antes de usarlos.

## ¿Qué puedes comprobar al revisar un contrato?

<!-- chapter 6 contract -->

La **skill** aporta el método. Las **herramientas** recuperan registros o realizan verificaciones. El **modelo** puede decidir qué cláusulas merecen atención y redactar una explicación. El **arnés** establece los permisos y detiene los cambios propuestos para que alguien los revise.

En el video se pide revisar un contrato con un proveedor. La skill aporta una lista de verificación, una plantilla y una regla. Todo monto en dólares del reporte debe provenir del sistema de contratos.

| Pregunta | Evidencia del video | Qué revisar antes de aprobar |
|---|---|---|
| ¿Cuánto vale el contrato? | El servidor MCP de contratos devuelve 1.2 millones de dólares. | Confirma el identificador del contrato y compara el total del reporte con el registro. |
| ¿Qué condiciones importan? | El lector de PDF identifica dos cláusulas. | Abre cada pasaje citado y revisa si hay excepciones que cambien su sentido. |
| ¿Son coherentes las fechas? | Un script comprueba las fechas que recibió. | Verifica que los datos provengan de la versión correcta del contrato. |

Ahora cambia un dato. Un borrador sin firma indica **1.02 millones de dólares**. La diferencia es de 180,000 dólares. Conserva la cifra del sistema en el reporte, documenta la discrepancia y detente antes de modificar el registro. El cálculo revela un conflicto. Por sí solo no permite saber qué versión firmaron las partes.

## Cuándo debe detenerse un agente

<!-- chapter 7 agent -->

Un **agente** puede elegir el siguiente paso según el resultado del anterior. El arnés limita las herramientas, los intentos y el costo. Registra las operaciones y sus resultados para la revisión y evita copiar información privada en los registros de rutina.

En el video, un agente prepara un recordatorio. Identifica en qué momento el siguiente paso depende de lo que encontró.

1. **Planear.** Buscar pendientes vencidos.
2. **Leer.** Abrir el archivo de seguimiento autorizado, `tracker.csv`.
3. **Verificar.** Cuatro filas cumplen el criterio de atraso.
4. **Ajustar el plan.** Redactar un recordatorio para las personas responsables de esas filas.
5. **Esperar.** Mostrar las cuatro filas, las fechas, los destinatarios y el correo propuesto. Esta política exige que una persona autorizada confirme el envío exacto.
6. **Registrar el resultado.** En el video, la persona aprueba y el servicio informa que se envió el mensaje. Si la persona lo rechaza, detén el proceso. Si el servicio tarda demasiado en responder, verifica el resultado antes de reintentar.

Quien solo ve el párrafo final no puede saber si seguían abiertos los cuatro pendientes. El registro de aprobación por sí solo tampoco demuestra que el correo salió.

### ¿Puede ser correcta una lista incompleta?

Una coordinadora necesita a dos personas para un turno de voluntariado el sábado de 9 a 11. La skill `shift-shortlist` indica cómo preparar una lista a partir de la disponibilidad confirmada. La aplicación puede leer el calendario y un archivo de cambios de última hora. No puede contactar a nadie ni asignar turnos.

| Persona | Evidencia | ¿Cubre las dos horas? |
|---|---|---|
| Ari | En el calendario aparece de 8 a 12. | Sí. |
| Sol | En el calendario aparece de 10 a 12. | No. Falta la primera hora. |
| Luz | No aparece. El archivo de cambios dice “Sábado por la mañana, horario por confirmar”. | Se desconoce. |

**Una respuesta útil.** “Ari cubre el turno completo. Falta una persona. Confirma si Luz puede trabajar de 9 a 11”. Agregar un segundo nombre sin evidencia cuenta como una falla.

Si siempre basta con consultar los mismos dos archivos, un flujo fijo puede revisar ambos. Conviene delegar decisiones al modelo cuando la evidencia determina cuál de varias fuentes autorizadas hace falta consultar después.

## Del prompt guardado a la biblioteca del equipo

<!-- chapter 8 library -->

Retoma el prompt de la sesión 3. Usa el encabezado para definir el nombre y la descripción de la skill. Convierte el cuerpo en una secuencia de pasos. Entrega a quien revisa la plantilla de salida, dos pruebas habituales con sus resultados esperados y un caso difícil.

Para el memorando de migración, una prueba habitual podría cambiar la entrega de los viernes a los jueves. El reporte debe cambiar el día y conservar el destinatario. Una prueba más difícil elimina el destinatario. El reporte debe señalar que falta el dato. Copiar el destinatario anterior sería un error.

Pide a otra persona que revise los archivos y los resultados. Registra quién se hace responsable y qué versión se aprobó en la biblioteca compartida. Las apps de chat, los scripts y los agentes pueden reutilizar esa versión si son compatibles. Verifica las rutas de archivos, las herramientas y los permisos en cada aplicación.

**Borrador de `migration-summary/SKILL.md`**

~~~markdown
---
name: migration-summary
description: >
  Preparar una tabla de compromisos
  a partir del memo de migración.
---
1. Lee el memorando actual.
2. Llena una fila por compromiso.
3. Cita el renglón. Si falta un dato,
   escribe "sin especificar".
4. Entrega el borrador para revisión.
~~~

El equipo guarda en `assets/template.md` una fila en blanco con cuatro campos, **compromiso · día · destinatario · fuente**. En la sesión 3 una fila diría “Reporte de avance · viernes · comité directivo · punto 5”. Guarda ese ejemplo completo en las pruebas. Si lo dejas en la plantilla, el siguiente borrador podría incluir un destinatario creíble aunque el documento no lo mencione.

### ¿Hasta qué etapa llega cada puesto?

<!-- chapter 9 stages -->

En el plan del video, todo el personal completa la etapa 1. Quienes dirigen ven además una demostración de las etapas restantes. El personal de análisis que diseña flujos avanza hasta la etapa 3. El equipo técnico responsable del agente puede llegar a la 5. Asigna el acceso a producción por separado, según las tareas reales de cada puesto.

| Etapa | Riesgo | Prueba antes de avanzar |
|---|---|---|
| 1 · Chat | Se envían datos a una aplicación sin autorización. | Identifica la cuenta aprobada para ese material. |
| 2 · API en un contenedor | Una clave aparece en el código o los registros. | Revisa cómo recibe el programa las credenciales y qué datos registra. |
| 3 · Flujo fijo | Un error llega al paso siguiente. | Omite una fecha y comprueba que el flujo se detenga para revisión. |
| 4 · Herramientas | Se ejecuta una acción sin permiso. | Rechaza el envío y verifica que hubo cero llamadas al servicio de correo. |
| 5 · Agente con skills | Una modificación de la skill cambia la tarea. | Prueba la versión revisada con peticiones habituales y ambiguas. |

## ¿Mejoró el trabajo con el piloto?

<!-- chapter 10 measure -->

Una **línea base** mide el proceso original antes de la capacitación. Para evaluar el piloto, usa casos comparables y las mismas definiciones. Incluye la revisión y las correcciones al medir el tiempo. El video ilustra cuatro indicadores con cifras ficticias.

| Indicador | Antes | Después |
|---|---|---|
| Horas por reporte | 6 | 2 |
| Correcciones por reporte | 9 | 3 |
| Equipos que reutilizan la biblioteca | 0 | 4 |
| Flujos en producción | 0 | 2 |

Los dos primeros indicadores describen el esfuerzo y la calidad. Los últimos dos miden la adopción. Ahorrar cuatro horas por reporte parece alentador. Revisa si los reportes eran más cortos, cambió la persona que revisa o se pasó una verificación a otro equipo sin registrar su tiempo. Da seguimiento también a los hallazgos de seguridad. Repite las pruebas después de cada cambio.

### ¿Puede cambiar el resultado al repartir el trabajo?

Un [estudio de personal de soporte](https://academic.oup.com/qje/article/140/2/889/7990658) encontró que el efecto de la IA variaba con la experiencia. La simulación usa **tiempos ficticios** para explorar otro escenario. Supón que la calidad se mantiene y que el personal con experiencia necesita más tiempo de revisión. Cambia únicamente el reparto de las próximas 40 respuestas.

<!-- figure diagram -->

[Compara dos formas de repartir el trabajo con la misma skill](https://kinvecta.github.io/ai-training/es/sessions/8/#diagram)

Llama **n** al número de respuestas asignadas al personal nuevo. Cada una ahorra tres minutos. Cada una de las otras 40 − n respuestas cuesta un minuto adicional. El ahorro total es de **3n − (40 − n) = 4n − 40 minutos**. Con diez respuestas se alcanza el punto de equilibrio. Con veinte se ahorran 40 minutos y con cinco se pierden 20. Incluir el tiempo inicial de preparación elevaría el punto de equilibrio.

## La regla de oro

<!-- chapter 11 rule -->

> **Escríbelo una vez, como skill. Controla lo que sale. Mide lo que cambia.**

Usa los mismos casos de prueba cuando cambie la skill, el modelo o la aplicación. Un mejor promedio puede ocultar trabajo adicional para quienes atienden los casos más difíciles.

## Ejercicio del video

<!-- chapter 12 exercise -->

### A · Prepara la skill

Nombra el prompt de la sesión 3 y escribe una descripción. Dale a otra persona solo la descripción y cinco solicitudes. Tres deben activar la skill y dos deben quedar fuera. Ajusta la descripción hasta que distinga las cinco. Luego prueba casos nuevos en la aplicación real.

Practica con esta descripción para `migration-summary`. “Usa el memorando de migración proporcionado para preparar una tabla de compromisos para quien dirige el programa. Cita cada línea de origen y señala los datos faltantes. La tarea termina con el borrador”.

<!-- figure tasks -->

[Decide cuáles de las cinco solicitudes corresponden a la skill](https://kinvecta.github.io/ai-training/es/sessions/8/#tasks)

Agrega la plantilla de salida y tres pruebas. Incluye una en la que falte un dato solicitado. ¿Cómo distinguirías una selección equivocada de una selección correcta que produjo una respuesta incorrecta?

<details><summary>Compara las dos pruebas</summary>

Primero comprueba qué skill eligió la aplicación. Luego coteja cada campo con el memorando. Elegir la skill correcta e inventar un plazo falla la segunda prueba. Si se pide enviar un reporte ya preparado, la skill de redacción debe quedar inactiva.

</details>

### B · Diseña un piloto

Elige un flujo de trabajo, la etapa que necesita cada puesto, tres indicadores con sus valores iniciales y una fecha de revisión. Sustituye la asistencia al curso por una medida del trabajo. Decide quién revisará los resultados y en qué circunstancias pausaría la ampliación.

<details><summary>Compara un plan de prueba</summary>

Operaciones probará un reporte mensual. Todo el equipo completa la etapa 1, dos analistas avanzan hasta la 3 y una persona de ingeniería hasta la 5. Los valores iniciales son seis horas por reporte, nueve correcciones por reporte y cero equipos adicionales que reutilizan la biblioteca. Quienes dirigen el programa y el equipo agendan una revisión para 60 días después del inicio. Si aumentan los errores o hay una acción sin autorización, pausarán la ampliación aunque se redacte más rápido.

</details>

## Pon a prueba lo aprendido

<!-- chapter 13 check -->

1. ¿Qué se carga en el video antes de seleccionar una skill?
   <details><summary>Respuesta</summary>Los seis nombres con sus descripciones. Las instrucciones completas y los archivos se cargan según se necesitan.</details>

2. ¿Hasta dónde avanzan el equipo en general y el personal de análisis?
   <details><summary>Respuesta</summary>Todo el equipo completa la etapa 1. En este plan, quienes diseñan flujos fijos avanzan hasta la 3.</details>

3. ¿Qué componente aporta el monto del contrato?
   <details><summary>Respuesta</summary>La herramienta lo recupera del sistema de contratos. La skill define la fuente y el modelo redacta la explicación.</details>

4. ¿En qué momento debe intervenir quien revisa el recordatorio?
   <details><summary>Respuesta</summary>Antes de llamar al servicio de correo. Revisa los registros, los destinatarios y el mensaje exacto. Comprueba por separado el resultado del servicio.</details>

5. ¿Cuándo está listo un prompt para la biblioteca compartida?
   <details><summary>Respuesta</summary>Cuando tiene un alcance claro, responsable, versión, instrucciones y archivos revisados y pasa las pruebas de selección y resultado.</details>

6. ¿Qué dos indicadores podrían mostrar resultados contradictorios?
   <details><summary>Respuesta</summary>El tiempo por reporte terminado y las correcciones por reporte. Un borrador más rápido aún puede requerir más trabajo de revisión.</details>

## Un piloto después de ocho sesiones

<!-- chapter 14 bridge -->

Elige un flujo y mide la línea base antes de modificarlo. Guarda el método revisado y las pruebas en la biblioteca compartida. Inicia al equipo en la etapa 1 y agenda la revisión. Lleva a esa reunión un caso exitoso y una falla. Identifica qué evidencia justificaría continuar, ajustar el piloto o detenerlo.

## Términos clave

| Término | Qué significa |
|---|---|
| Skill | Procedimiento reutilizable con instrucciones y archivos de apoyo opcionales. |
| Carga por capas | Cargar primero los metadatos y después el material que requiera la tarea. |
| Agente | Sistema en el que el modelo puede elegir su siguiente paso dentro de las funciones disponibles. |
| Herramienta | Función que permite consultar información o realizar una acción en otro sistema. |
| Punto de control | Paso que detiene una acción propuesta hasta que la revise una persona autorizada. |
| Biblioteca compartida | Colección de prompts y skills con revisión y control de versiones. |
| Línea base | Medición del proceso original en las mismas unidades que se usarán en el piloto. |
| Piloto | Prueba acotada con una tarea, una persona responsable, criterios de éxito y una fecha de revisión. |

## Pruébalo

**Prueba la descripción de una skill (10 minutos).** Trabaja en papel. La skill `weekly-draft` solo redacta el informe semanal interno a partir de las notas del equipo. No puede enviar, traducir ni actualizar registros. Clasifica cada petición como dentro o fuera de su alcance. Agrega una que combine una tarea permitida con una acción prohibida. Escribe qué debe responder el asistente.

1. Redacta el informe interno de esta semana con estas notas.
2. Envía el informe de la semana pasada al cliente.
3. Convierte estas notas del equipo en un borrador semanal para quien lo dirige.
4. Traduce el informe final.
5. Resume estas notas para nuestro informe interno del viernes.

<details><summary>Comprueba las cinco decisiones</summary>

Usa la skill en 1, 3 y 5. Las peticiones 2 y 4 requieren otras funciones. Si la petición dice “Redacta el informe semanal con mis notas y mándalo al equipo”, entrega el borrador y aclara que no se envió. Comprueba por separado que el registro de correo muestre cero envíos.

</details>

**¿Qué piloto merece una prueba más amplia? (8 minutos)** Cada fila corresponde a diez informes comparables. El equipo exige reducir el tiempo promedio al menos un 20%, mantener o reducir la proporción de informes con correcciones y evitar todo envío sin autorización. Suma redacción, revisión y correcciones. Compara cada piloto con el proceso manual.

| Proceso | Redacción (min) | Revisión y ajustes (min) | Informes corregidos | Envíos sin autorización |
|---|---|---|---|---|
| Manual | 150 | 50 | 1 | 0 |
| A | 80 | 70 | 2 | 0 |
| B | 95 | 65 | 1 | 0 |

¿Qué piloto redacta más rápido? ¿Cuál cumple los tres requisitos? Ahora supón que quien revisó B olvidó registrar diez minutos adicionales que dedicó a verificar las citas. Repite el cálculo y decide de nuevo.

<details><summary>Comprueba los tres requisitos</summary>

- **Manual.** 200 minutos en total, 20 por informe. El límite es de 16 minutos por informe (20 × 0.80), con un máximo de un informe corregido de cada diez y ningún envío sin autorización.
- **A.** Redacta más rápido. El proceso completo tarda 15 minutos por informe, un ahorro del 25%. La proporción de informes corregidos sube del 10% al 20%. Detén la ampliación de A.
- **B.** Los 160 minutos cumplen el límite exacto. Se corrigió un informe y no hubo envíos sin autorización. B cumple según los datos originales.
- **B con el ajuste.** 170 minutos equivalen a 17 por informe, solo un 15% menos que el trabajo manual. Pausa la ampliación de ambos pilotos e incluye la verificación de citas en el siguiente registro de tiempos.

</details>

## Para leer más

- [Buenas prácticas de Agent Skills](https://agentskills.io/skill-creation/best-practices). Consulta ejemplos para redactar instrucciones precisas y comprobar los resultados.
- [Especificación de Agent Skills](https://agentskills.io/specification). Consulta los metadatos obligatorios, las carpetas opcionales y la carga por capas.
- [Diseño de agentes según Anthropic](https://www.anthropic.com/research/building-effective-agents). Compara flujos fijos con decisiones del modelo.
- [OWASP LLM06, 2025](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/). Revisa las recomendaciones sobre funciones, acceso y revisión humana.
- [Evaluación de agentes](https://www.anthropic.com/research/demystifying-evals-for-ai-agents). Compara pruebas repetidas, revisión de resultados y revisión de pasos.
- [Marco de gestión de riesgos de IA del NIST](https://www.nist.gov/itl/ai-risk-management-framework). Marco para asignar responsabilidades, medir riesgos y revisar cambios.

## Capítulos

- 0:00 Bienvenida: juntamos las piezas
- 0:26 Lo que vas a poder hacer
- 0:50 Tres formas en que se estancan los programas de IA
- 1:25 Cómo se carga una skill por capas
- 1:59 Trata cada skill como código
- 2:27 Skill + herramientas + modelo: un trabajo repetible
- 3:14 Agentes con barreras
- 3:51 Una biblioteca compartida de prompts y skills
- 4:19 Cinco etapas, un riesgo nuevo en cada una
- 5:11 Cómo medir lo que cambió
- 5:52 La regla de oro
- 6:05 Ejercicio: empaquétalo y planea el despliegue
- 6:53 Pon a prueba lo aprendido
- 7:32 Serie completa: tu siguiente paso

## En esta carpeta

| Archivo | Qué es |
|---|---|
| [`slides.pdf`](slides.pdf) | Las diapositivas del video, una página por diapositiva |
| [`transcripción/Sesión 8 - Agentes, skills y cómo dirigir el programa - transcripción.txt`](transcripci%C3%B3n/Sesi%C3%B3n%208%20-%20Agentes%2C%20skills%20y%20c%C3%B3mo%20dirigir%20el%20programa%20-%20transcripci%C3%B3n.txt) | La narración en texto, con los tiempos de cada capítulo |

Ve la serie completa en orden en la [lista de YouTube](https://www.youtube.com/playlist?list=PLPYZqM8a_06M). [Volver al curso](../README.md) · [English version](../../Session%208%20-%20Agents%2C%20Skills%20and%20Running%20the%20Program/)

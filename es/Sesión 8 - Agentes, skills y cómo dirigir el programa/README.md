# Sesión 8 · Agentes, skills y cómo dirigir el programa

[![Ver en YouTube](https://img.shields.io/badge/ver-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/WtqP2FCljaI) [![Diapositivas](https://img.shields.io/badge/ver-diapositivas%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcripción](https://img.shields.io/badge/leer-transcripci%C3%B3n-lightgrey)](transcripci%C3%B3n/Sesi%C3%B3n%208%20-%20Agentes%2C%20skills%20y%20c%C3%B3mo%20dirigir%20el%20programa%20-%20transcripci%C3%B3n.txt)

<a href="https://youtu.be/WtqP2FCljaI"><img src="thumbnail.png" width="560" alt="Ver Sesión 8: Agentes, skills y cómo dirigir el programa"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/es/sessions/8/">Lección</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/8/playground/">Simulador</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/8/summary.pdf">Resumen (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/8/worksheet.pdf">Ejercicios y respuestas (PDF)</a></sub>

**Duración:** 8:17 · **Para:** Quienes automatizan y quienes dirigen · **Versión en aula:** 90 minutos

Un agente deja un lugar pendiente en un turno. ¿Falló? Usa una skill, un paquete de instrucciones reutilizables, para definir cuándo detenerse. Revisa la evidencia antes de ampliar un piloto.

## Vas a aprender

- Decide cuándo debe activarse una skill y cuándo debe quedar fuera de la tarea.
- Distingue las instrucciones de los permisos para actuar.
- Compara el piloto con el proceso original usando las mismas medidas.

## La regla de oro

> **Escríbelo una vez, como skill. Controla lo que sale. Mide lo que cambia.**

Una skill puede explicar el procedimiento. La aplicación y el servicio deben aplicar los permisos incluso si la skill solicita más acceso.

## Ideas clave

- En el formato Agent Skills, una carpeta contiene un archivo `SKILL.md` con nombre, descripción e instrucciones. Puede incluir programas, referencias y plantillas. La aplicación puede cargar primero los metadatos y consultar los demás archivos cuando los necesite. El consumo de tokens, las unidades de texto que procesa el modelo, varía según el contenido y la aplicación.
- La descripción ayuda a elegir la skill. Indica la tarea, los datos necesarios y los usos excluidos. Comprueba si se activa la skill correcta y, por separado, si el resultado cumple tus criterios.
- Revisa cada archivo y dependencia antes de aceptar la skill en la biblioteca compartida. Registra su origen, versión autorizada, responsable y resultados de prueba. Limita quién puede instalarla o actualizarla. Aísla los programas y otórgales solo los permisos necesarios.
- Un agente elige pasos mientras trabaja. Limita las herramientas, el costo y los intentos. Registra las decisiones sin copiar contenido confidencial. Según la política del curso, una persona autorizada confirma la acción exacta antes de enviar mensajes o modificar registros.
- El curso avanza del chat cotidiano a las llamadas a una API en un contenedor, los flujos fijos, el uso de herramientas y los agentes con skills. Elige hasta dónde llegar según cada puesto. Completar una etapa no otorga acceso a producción.
- Mide tiempo, calidad y acciones no deseadas en casos comparables. Registra por separado la reutilización. Un piloto pequeño permite detectar ventajas y problemas, aunque no demuestra por sí solo que la capacitación causó un cambio.

### ¿Cuándo debe detenerse un agente que organiza turnos?

Una coordinadora necesita a dos personas para un turno de voluntariado el sábado de 9 a 11. La skill `shift-shortlist` explica cómo proponer una lista a partir de datos ficticios de disponibilidad. El agente puede consultar el calendario y un archivo de cambios de última hora. No puede contactar a nadie ni asignar turnos.

1. **Consulta el calendario.** Ari está disponible de 8 a 12 y Sol de 10 a 12. Luz no aparece. Solo Ari cubre las dos horas.
2. **Elige el siguiente paso.** El agente busca a Luz en el archivo de cambios. Encuentra “Sábado por la mañana, horario por confirmar”. La palabra “mañana” no indica a qué hora puede empezar ni terminar.
3. **Detente e informa.** “Ari cubre el turno completo. Falta una persona. Confirma si Luz puede trabajar de 9 a 11”. Completar la lista con dos nombres daría un resultado peor que dejar un lugar pendiente.

**¿Hace falta un agente?** Si siempre basta con revisar los mismos dos archivos, un flujo fijo puede consultar ambos. Un agente puede ser útil cuando los hallazgos determinan cuál de varias fuentes autorizadas conviene revisar después. En ambos diseños, marca como falla cualquier asignación sin respaldo.

## ¿Qué se carga al elegir una skill?

Llega una petición de un reporte mensual de avance. La grabación muestra seis skills instaladas. La aplicación lee sus nombres y descripciones, elige la del reporte, carga sus instrucciones y recupera la plantilla necesaria. El ejemplo usa estas estimaciones.

| Material | Tokens |
|---|---|
| Seis descripciones con sus nombres | 6 × 80 = 480 |
| Instrucciones de `SKILL.md` | 2,000 |
| Una plantilla | 150 |
| **Total** | **2,630** |

Eso equivale a cerca del 1.3% de la ventana de 200,000 tokens del ejemplo. La petición, los documentos de referencia, los resultados de las herramientas y la respuesta ocupan espacio adicional. Para estimar el costo, mide tus archivos con el contador de tokens del modelo que usarás.

## Convierte un prompt guardado en una skill compartida

1. Usa el encabezado del prompt de la sesión 3 para nombrar la skill y describir cuándo usarla. Por ejemplo, `ops-status-report` redacta un reporte mensual a partir de notas de operaciones aprobadas.
2. Convierte el cuerpo del prompt en pasos y verificaciones. Agrega una plantilla, dos pruebas habituales y un caso difícil, como una fecha faltante. Indica qué dejar en blanco o señalar.
3. Dale a otra persona solo la descripción y cinco solicitudes, tres dentro del alcance y dos fuera. Comparen sus decisiones, aclaren las frases ambiguas y repitan la prueba en la aplicación.
4. Pide a otra persona que examine los archivos, las dependencias y los resultados. Publica una versión aprobada en la biblioteca del equipo. Limita la instalación, aísla los programas y somete los cambios propuestos por un agente a la misma revisión.

**Sobre la auditoría de la grabación.** En febrero de 2026, [Snyk informó](https://snyk.io/blog/toxicskills-malicious-ai-agent-skills-clawhub/) que detectó al menos un problema de seguridad en 1,467 de las 3,984 skills analizadas. La gravedad varió. Esa muestra no permite saber qué riesgo presenta hoy una skill específica.

## Revisa los pasos detrás de la respuesta de un agente

**Revisión de un contrato.** La skill aporta la lista de verificación y la plantilla. El monto en dólares debe salir del sistema de contratos. En el ejemplo ficticio, la herramienta MCP devuelve 1.2 millones de dólares, un lector de PDF localiza dos cláusulas y un programa verifica las fechas. Compara el total del borrador con el registro y cita las cláusulas. Si las fuentes discrepan, señala la diferencia para que se revise antes de modificar el registro.

**Pendientes vencidos.** El agente planea la búsqueda, lee `tracker.csv`, encuentra cuatro filas que cumplen el criterio y redacta un recordatorio. Antes de aprobar el envío, revisa las filas, el criterio de atraso y los destinatarios. La aprobación y el envío exitoso son dos eventos distintos en el registro.

## Elige un piloto y una fecha de revisión

El curso sugiere que todo el personal empiece en la etapa 1 y que quienes dirigen vean una demostración de las demás. Quienes diseñan flujos pueden llegar a la etapa 3. El personal técnico responsable de herramientas y agentes puede avanzar hasta la etapa 5. Ajusta la capacitación a las tareas reales.

| Etapa | Riesgo que debes revisar antes de avanzar |
|---|---|
| 1 · Chat | Enviar datos a una aplicación sin autorización |
| 2 · API | Exponer una llave en el código o los registros |
| 3 · Flujo | Pasar un resultado incorrecto al siguiente paso |
| 4 · Herramientas | Ejecutar una acción sin permiso |
| 5 · Agentes y skills | Instalar instrucciones o programas sin probar |

Elige un flujo, una persona responsable y tres indicadores. Mide la situación inicial antes de capacitar al equipo y agenda una revisión. En el **ejemplo ilustrativo** de la grabación, el tiempo por reporte baja de seis horas a dos y las correcciones de nueve a tres. Cuatro equipos reutilizan la biblioteca y hay dos flujos en producción. Ambos indicadores empezaron en cero. Compara cargas de trabajo similares, tiempo de revisión y hallazgos de seguridad antes de ampliar el piloto.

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

## Pon a prueba lo aprendido

1. ¿Qué metadatos ayudan a elegir una skill?

   <details><summary>Respuesta</summary>El nombre y la descripción. La cantidad de tokens depende del texto y de cómo se divide en unidades.</details>

2. ¿Qué etapas corresponden al personal de análisis en el ejemplo del curso?

   <details><summary>Respuesta</summary>Todas las personas empiezan en la etapa 1. Quienes diseñan flujos fijos pueden llegar hasta la etapa 3.</details>

3. ¿Qué aportan la skill, la herramienta y el modelo?

   <details><summary>Respuesta</summary>La skill describe el método, la herramienta ejecuta una operación y el modelo puede proponer pasos o redactar contenido.</details>

4. ¿Una skill de redacción puede autorizar el envío?

   <details><summary>Respuesta</summary>No. El servicio verifica los permisos y esta política exige además confirmar el mensaje y el destinatario exactos.</details>

5. ¿Cómo pruebas el alcance de una skill?

   <details><summary>Respuesta</summary>Incluye ejemplos en los que debe activarse y casos parecidos en los que debe permanecer inactiva.</details>

6. ¿Por qué medir las correcciones además de la rapidez?

   <details><summary>Respuesta</summary>Una redacción más rápida puede generar más trabajo de revisión o reducir la precisión.</details>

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

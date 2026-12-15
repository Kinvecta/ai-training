# Sesión 5 · APIs, endpoints y contenedores

[![Ver en YouTube](https://img.shields.io/badge/ver-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/PfwXrp9Pwrs) [![Diapositivas](https://img.shields.io/badge/ver-diapositivas%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcripción](https://img.shields.io/badge/leer-transcripci%C3%B3n-lightgrey)](transcripci%C3%B3n/Sesi%C3%B3n%205%20-%20APIs%2C%20endpoints%20y%20contenedores%20-%20transcripci%C3%B3n.txt)

<a href="https://youtu.be/PfwXrp9Pwrs"><img src="thumbnail.png" width="560" alt="Ver Sesión 5: APIs, endpoints y contenedores"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/es/sessions/5/">Lección</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/5/playground/">Simulador</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/5/summary.pdf">Resumen (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/5/worksheet.pdf">Ejercicios y respuestas (PDF)</a></sub>

**Duración:** 7:43 · **Para:** Quienes automatizan · **Versión en aula:** 90 minutos

Cuando un programa llama a un modelo, se convierte en su arnés. Decide qué texto recibe el modelo, a qué servicio se envía y quién puede autorizar la entrega del resultado.

## Vas a aprender

- Reconstruye una llamada al modelo a partir de los datos de entrada y el registro de auditoría.
- Compara tres vías de acceso a un modelo e identifica qué requiere un cambio de ruta.
- Explica cómo los permisos de archivos, la política de red y cuatro controles de ejecución limitan al programa.

## ¿Por qué desconfiar de un programa que funciona?

<!-- chapter 3 ownership -->

Un equipo comparte con otro departamento una copia de su programa para resumir documentos. La copia incluye una llave vigente, la dirección del servicio anterior y el nombre de un modelo que pronto dejará de estar disponible. Ningún departamento sabe qué instrucciones produjeron el resumen del viernes.

Cada problema tiene una solución distinta. Hay que restringir el acceso a los **secretos** y sustituir los que queden expuestos. Conviene guardar los **parámetros** en una configuración revisada para que los cambios lleguen a todas las copias. El **registro de ejecución** vincula el resultado con la configuración que se usó ese día.

### Sigue una solicitud desde la biblioteca hasta la revisión

<!-- chapter 4 request -->

Una **interfaz de programación de aplicaciones (API)** define cómo un programa le solicita un servicio a otro. El **endpoint** es la dirección que recibe la solicitud. La autorización para usar una aplicación de chat podría excluir la API del mismo proveedor. Antes de enviar un documento, verifica el servicio, el uso previsto, las condiciones de manejo de datos y el plazo de conservación.

En la grabación, el programa recupera un prompt, agrega un memorando, especifica una versión probada del modelo y envía la solicitud a la dirección configurada. La respuesta llega como borrador. Sigue la ejecución `0412` e identifica dónde termina la labor del modelo.

<!-- figure trace -->

[Reconstruye la solicitud de resumen y su registro de auditoría](https://kinvecta.github.io/ai-training/es/sessions/5/#trace)

### Seis responsabilidades del arnés

<!-- chapter 5 duties -->

Tu equipo puede aprovechar la infraestructura compartida para algunos controles. Identifica quién opera cada uno y qué evidencia puede mostrar.

| Responsabilidad | Cómo revisar la ejecución 0412 |
|---|---|
| Instrucciones | Recupera de la biblioteca la versión 3 del prompt de resumen. |
| Datos | Compara los campos enviados en una prueba con los que se autorizaron para este uso. |
| Registro | Usa el identificador de ejecución para relacionar a quien hizo la solicitud con el modelo, el consumo y la revisión. |
| Credenciales y red | Verifica que el proceso haya recibido la llave al ejecutarse y que solo se haya conectado al servicio autorizado. |
| Revisión | Identifica el borrador preciso que aprobó J. Ortiz. |
| Costo | Calcula el consumo de la llamada y revisa si alcanza el presupuesto para otra. |

## Elige la ruta antes que el modelo

<!-- chapter 6 routes -->

En el video cambia el endpoint y se conserva el mismo modelo. Al cambiar la ruta también puede cambiar quién tiene a su cargo los datos.

1. **Proveedor del modelo.** La aplicación llama directamente a su API. Consulta las condiciones de la cuenta y las versiones disponibles.
2. **Servicio en la nube.** La aplicación usa un modelo disponible en tu cuenta de nube. Verifica la región, los permisos y la oferta de modelos en esa región.
3. **Plataforma interna.** Una puerta de enlace, o *gateway*, dirige las solicitudes. Revisa a qué proveedores puede enviarlas y qué guarda en sus propios registros.

### ¿Cuándo basta con editar una línea?

<!-- chapter 7 settings -->

Guarda el **endpoint** en una configuración revisada. **Fija la versión** del modelo si el servicio lo permite, ya que un nombre como `latest` puede apuntar a otra versión con el tiempo. Mantén **un formato interno de solicitud** y adapta los campos al conectar cada proveedor. Aplica una **lista de destinos permitidos** mediante la política de red.

Cambiar una sola opción funciona cuando ya se autorizó y probó la segunda ruta. Procesa el mismo memorando ficticio por ambas vías. Comprueba la autenticación, los campos que recibió cada servicio, los hechos que presentan ambos borradores y los registros de consumo. Incluso si la solicitud se autentica y se procesa correctamente, aún faltan las otras tres comprobaciones.

## ¿A qué puede acceder un contenedor?

<!-- chapter 8 boundaries -->

Una **imagen de contenedor** reúne el código y las dependencias. Un **contenedor** ejecuta ese código con permisos específicos. En la grabación, la imagen incluye las bibliotecas revisadas, el código y el prompt guardado. Un gestor de secretos proporciona la llave al iniciar el proceso.

Tres decisiones determinan qué información puede salir del equipo.

- **Acceso a archivos.** Un montaje de enlace permite que el contenedor vea un archivo o una carpeta del equipo anfitrión. El modo de solo lectura impide editar el original. El programa aún puede copiar su contenido.
- **Acceso a la red.** Docker permite conexiones salientes de forma predeterminada. La única salida que muestra el video requiere una política de red que haga cumplir ese límite. Comprueba que la llamada autorizada funcione y que se bloquee una llamada a otro destino de prueba.
- **Contenido de la solicitud.** Arma la solicitud con los campos autorizados. El servicio recibe lo que la aplicación incluye, incluso cuando el destino es correcto.

### ¿Qué datos salieron del museo?

Una educadora de un museo pide una cédula de 40 palabras para una obra. El servicio de IA está autorizado para procesar los campos públicos del catálogo. En una prueba ficticia, el borrador incluye el nombre de un donante. ¿De dónde salió?

| Evidencia de la ejecución 18 | Qué indica |
|---|---|
| La carpeta de entrada era de solo lectura. | El programa podía leer todo el archivo del catálogo, incluidas las notas sobre donantes. |
| El registro de red muestra una llamada al servicio aprobado. | El destino era correcto. El registro no indica qué campos se enviaron. |
| La solicitud incluía la fila completa. | La aplicación envió las notas junto con el título, el nombre del artista y el año. |

**Corrige primero la exportación.** Arma un registro solo con los tres campos públicos. Agrega a las notas ficticias la marca `SAMPLE-18`. En el entorno de pruebas, revisa la solicitud antes de enviarla. Debe incluir los tres campos y excluir la marca. Si revisaras únicamente la cédula, podrías pasar por alto el envío de datos privados.

En un centro de atención telefónica surge el mismo problema. Compara las dos rutas. Si ambos registros ocultan el número de teléfono, ¿qué evidencia te permitiría distinguirlas?

<!-- figure diagram -->

[Sigue un número telefónico desde la transcripción hasta la API](https://kinvecta.github.io/ai-training/es/sessions/5/#diagram)

## Cuatro controles para cada ejecución

<!-- chapter 9 controls -->

1. **Entrega la llave al iniciar el proceso.** Restringe el acceso al proceso que la necesita. Exclúyela del código, las imágenes, los prompts y los registros.
2. **Registra la versión probada del modelo.** Antes de cambiarla, prueba el reemplazo con las mismas entradas.
3. **Conserva un registro de auditoría.** Anota el identificador de ejecución, quién inició la solicitud, la hora, las versiones del prompt y del modelo, el consumo, el resultado y la decisión de quien revisa. Usa referencias protegidas a los documentos y borradores cuando el texto completo pudiera exponer datos privados.
4. **Aplica los límites antes de la siguiente llamada.** Un límite de frecuencia restringe las solicitudes por periodo. Una alerta de presupuesto informa sobre el gasto. Para controlar el gasto, la aplicación debe reservar fondos suficientes para la llamada o rechazarla.

La ejecución `0412` muestra unos 2,100 tokens de entrada y 400 de salida. Con tarifas ficticias de 2 y 8 dólares por millón de tokens, respectivamente, el costo estimado es de **(2,100 × 2 + 400 × 8) / 1,000,000 = 0.0074 dólares**. Dos llamadas de 2,500 tokens pueden costar distinto por la diferencia entre las tarifas de entrada y salida.

**Revisa el video.** En la solicitud aparece `model-2026-09`, pero el registro de la ejecución `0412` indica `pinned-2026-09`. ¿Serán dos nombres de una misma versión? Consulta a qué versión correspondía cada nombre en la puerta de enlace al momento de la llamada. Mientras tanto, anota la discrepancia y deja la versión pendiente de verificación.

**Dos límites para un reintento.** El contador considera las solicitudes dentro de una ventana de tiempo. El presupuesto cubre toda la ejecución. Esperar puede liberar un lugar, pero no devuelve dinero. Si se agota el tiempo de espera, conserva la reserva hasta aclarar el cobro con el registro de consumo.

### ¿Hasta dónde puedes llegar con una API?

<!-- chapter 10 stages -->

El curso empieza con el chat manual en la etapa 1. Un programa que hace una llamada autorizada al modelo llega a la etapa 2. Si programas la llamada, validas el borrador y esperas la revisión, ya tienes un flujo de trabajo de la etapa 3. En la etapa 4, el modelo puede solicitar herramientas. En la etapa 5, un agente puede elegir su siguiente acción y utilizar instrucciones reutilizables llamadas *skills*. Para el resumen semanal basta con las primeras tres etapas.

## La regla de oro

<!-- chapter 11 rule -->

> **Llámalo desde tu código. Deja el endpoint en la configuración. Séllalo en un contenedor.**

“Séllalo” describe una meta de diseño. Revisa los permisos efectivos cada vez que reutilices una imagen escaneada en otro entorno.

## Ejercicio de la grabación

<!-- chapter 12 exercise -->

### A · Encuentra cinco problemas en seis líneas

Solo se permite enviar al modelo la cláusula de renovación de un contrato. La variable `doc` contiene el contrato completo. Lee el pseudocódigo de la diapositiva con una llave ficticia. Identifica las cinco líneas que cambiarías antes de hacer una prueba.

```text
1  API_KEY = "example-only"
2  url = "https://api.vendor.example/v1"
3  model = "latest"
4  prompt = "Summarize this: " + doc
5  reply = send(url, API_KEY, model, prompt)
6  print(reply)
```

<!-- figure tasks -->

[Revisa las cinco decisiones de diseño y compara las correcciones](https://kinvecta.github.io/ai-training/es/sessions/5/#tasks)

### B · Diseña el servicio semanal de resumen de contratos

Dibuja un contenedor. Señala qué se ejecuta dentro, el único endpoint del modelo que puede contactar, el origen de la llave, los campos del registro y los límites de frecuencia y gasto. Marca dónde se detendría el proceso si faltara la cláusula de renovación.

<details><summary>Compara tu diseño</summary>

Empaqueta el código, las bibliotecas y el prompt revisados. Entrega solo la cláusula autorizada como entrada de solo lectura. Si falla la extracción, pide una revisión antes de llamar al modelo. Entrega una llave de corta duración al inicio y restringe las conexiones salientes a la puerta de enlace autorizada.

Registra quién hizo la solicitud, el identificador de ejecución, la hora, las versiones, el consumo, el resultado y quién revisó. Una política de ejemplo permite dos solicitudes por minuto y un dólar por ejecución. Cuenta los reintentos y reserva el costo máximo estimado de cada solicitud antes de enviarla. Si se agota el tiempo de espera, el cargo final queda por confirmar.

</details>

## Pon a prueba lo aprendido

<!-- chapter 13 check -->

1. ¿Qué seis responsabilidades asume el equipo al sustituir el chat por un programa propio?
   <details><summary>Respuesta</summary>Gestiona las instrucciones, el manejo de datos, el registro, las credenciales y la red, la revisión y el costo.</details>

2. ¿Qué tres vías pueden llegar al mismo modelo?
   <details><summary>Respuesta</summary>La API del proveedor, un servicio en la nube y una plataforma interna.</details>

3. ¿Por qué elegir primero la ruta?
   <details><summary>Respuesta</summary>Determina qué servicio recibe los datos y qué condiciones aplican. Elige un modelo disponible en una ruta autorizada para ese uso.</details>

4. ¿Qué ganas al configurar el endpoint por separado?
   <details><summary>Respuesta</summary>Un solo cambio revisado puede redirigir a los clientes compatibles. Prueba las credenciales, la correspondencia entre los campos, el manejo de respuestas y la política de red de la nueva ruta.</details>

5. ¿Cómo puede un contenedor con un solo destino y una entrada de solo lectura divulgar el nombre de un donante?
   <details><summary>Respuesta</summary>El programa puede leer un campo privado y enviarlo a la dirección permitida. Limita la entrada e inspecciona una solicitud de prueba.</details>

6. ¿Qué cuatro controles revisarías para explicar por qué se detuvo el programa después de dos llamadas?
   <details><summary>Respuesta</summary>Verifica la credencial de ejecución, la versión fijada del modelo, el registro de auditoría y los límites aplicados. El registro debe distinguir entre una credencial rechazada, un límite de gasto y una versión que ya no está disponible.</details>

## ¿Qué cambia cuando se repite la llamada?

<!-- chapter 14 bridge -->

Una solicitud autorizada puede producir un borrador útil. El próximo lunes podría faltar un contrato o aparecer dos veces. La sesión 6 añade un horario, validaciones de entrada, revisión y entrega para poder poner a prueba ese proceso recurrente.

## Entorno de práctica de la etapa 2 para facilitadores

<!-- chapter 15 sandbox -->

Prepara para cada grupo una imagen escaneada, documentos ficticios y una biblioteca de prompts con resultados esperados. Entrega por separado las llaves de capacitación con límites bajos. Prueba las restricciones de archivos y red antes de la clase. Revoca las credenciales y restablece el entorno entre grupos.

## Términos clave

| Término | Qué significa |
|---|---|
| API | Interfaz que permite que un programa le pida un servicio a otro y reciba una respuesta. |
| Endpoint | Dirección que recibe una solicitud. |
| Plataforma de acceso (gateway) | Servicio entre una aplicación y uno o varios proveedores que puede aplicar reglas comunes. |
| Versión fijada | Identificador de una versión específica cuando el proveedor lo ofrece. Revisa las fechas de retiro y prueba los reemplazos. |
| Contenedor | Proceso aislado con su propia vista de los archivos y la red. Sus permisos dependen de la configuración. |
| Montaje de enlace (bind mount) | Archivo o carpeta del equipo que se comparte con el contenedor. Docker permite escribir en estos montajes de forma predeterminada. |
| Lista de permitidos | Conjunto de destinos autorizados. Hace falta un control de red que aplique la restricción. |
| Gestor de secretos | Servicio que controla el acceso a credenciales como las llaves de API. |
| Registro de auditoría | Registro de quién hizo qué, cuándo y con qué resultado. |
| Alerta de presupuesto | Aviso al alcanzar un nivel de gasto. Para imponer un tope hay que detener las solicitudes nuevas. |

## Pruébalo

**Revisa el diseño (5 minutos).** Analiza este pseudocódigo ficticio en papel. Solo se autorizó resumir la cláusula de renovación. La variable `doc` contiene el contrato completo. Propón una corrección para cada una de las líneas 1, 2, 3, 4 y 6.

```text
1  API_KEY = "example-only"
2  url = "https://api.vendor.example/v1"
3  model = "latest"
4  prompt = "Summarize: " + doc
5  reply = send(url, API_KEY, model, prompt)
6  print(reply)
```

<details><summary>Compara tus cinco correcciones</summary>

- **Línea 1.** Obtén la llave de un gestor de secretos al ejecutar el programa.
- **Línea 2.** Lee el endpoint aprobado desde la configuración.
- **Línea 3.** Especifica una versión probada si está disponible.
- **Línea 4.** Extrae solo la cláusula autorizada antes de llamar al modelo. Si no puedes identificarla, solicita una revisión antes de continuar. Sepárala de las instrucciones aprobadas.
- **Línea 6.** Envía el borrador a una persona autorizada para revisarlo. Imprimir toda la respuesta puede exponer texto confidencial en los registros.

</details>

**Reconstruye la ejecución 27 (6 minutos).** La carpeta de contratos es de solo lectura. La política de red permite únicamente la puerta de enlace autorizada. La aplicación admite dos solicitudes al modelo por ejecución. Cada solicitud enviada cuenta, aunque no llegue la respuesta. Los bloqueos locales no cuentan.

Lee los eventos en orden. Para cada uno, anota la decisión, el control que interviene y cuántas solicitudes quedan.

1. El programa intenta guardar un borrador en la carpeta de entrada.
2. Envía la cláusula de renovación a la puerta de enlace. Se agota el tiempo de espera.
3. Intenta usar una dirección de respaldo fuera de la ruta permitida.
4. Reintenta por la puerta de enlace y recibe un borrador.
5. La persona que revisa pide al mismo servicio una versión más corta.

<details><summary>Revisa el contador de solicitudes</summary>

1. **Quedan 2.** El acceso de solo lectura impide guardar el archivo.
2. **Queda 1.** La solicitud salió. Se desconoce si el servicio la procesó.
3. **Queda 1.** La política de red bloquea la ruta de respaldo antes del envío.
4. **Quedan 0.** El reintento consume la última solicitud. Pasa el borrador a revisión.
5. **Quedan 0.** El contador impide otra llamada. La persona puede editar a mano. El registro debe mostrar dos solicitudes enviadas y una respuesta recibida. Eso no basta para calcular el cobro final.

</details>

## Para leer más

- [Guía de registros de OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html). Consulta qué datos debes excluir de los registros y cómo detectar una divulgación accidental.
- [Redes en Docker](https://docs.docker.com/engine/network/). Consulta cómo funciona la conexión de salida predeterminada.
- [Montajes de enlace en Docker](https://docs.docker.com/engine/storage/bind-mounts/). Revisa los permisos de escritura y la opción de solo lectura.
- [Gestión de secretos de OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html). Consulta cómo guardar, entregar y renovar las credenciales.
- [Compatibilidad de bibliotecas de Anthropic](https://platform.claude.com/docs/en/cli-sdks-libraries/libraries/openai-sdk). Un ejemplo de funciones que cambian entre proveedores.
- [Presupuestos de Google Cloud](https://docs.cloud.google.com/billing/docs/how-to/budgets). Compara las alertas con los topes de gasto.

## Capítulos

- 0:00 Bienvenida: ¿de quién son los controles?
- 0:32 Lo que vas a poder hacer
- 0:54 Tres problemas que empiezan cuando el código llama al modelo
- 1:27 Con la API, tu código se vuelve el arnés
- 1:59 Seis trabajos que ahora son de tu código
- 2:30 Tres puertas de entrada al mismo modelo
- 3:07 Cuatro hábitos: el endpoint en la configuración
- 3:30 Sellado en un contenedor, con una sola salida
- 4:15 Los cuatro controles de ejecución
- 4:50 Lo que puedes hacer hoy
- 5:16 La regla de oro
- 5:34 Ejercicio: léelo y enciérralo
- 6:15 Pon a prueba lo aprendido
- 6:56 Lo que sigue: cómo construir flujos de trabajo (Sesión 6)
- 7:15 Para quien facilita: el sandbox de la Etapa 2

## En esta carpeta

| Archivo | Qué es |
|---|---|
| [`slides.pdf`](slides.pdf) | Las diapositivas del video, una página por diapositiva |
| [`transcripción/Sesión 5 - APIs, endpoints y contenedores - transcripción.txt`](transcripci%C3%B3n/Sesi%C3%B3n%205%20-%20APIs%2C%20endpoints%20y%20contenedores%20-%20transcripci%C3%B3n.txt) | La narración en texto, con los tiempos de cada capítulo |

Ve la serie completa en orden en la [lista de YouTube](https://www.youtube.com/playlist?list=PLPYZqM8a_06M). [Volver al curso](../README.md) · [English version](../../Session%205%20-%20APIs%2C%20Endpoints%20and%20Containers/)

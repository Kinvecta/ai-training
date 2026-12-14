# Sesión 5 · APIs, endpoints y contenedores

[![Ver en YouTube](https://img.shields.io/badge/ver-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/PfwXrp9Pwrs) [![Diapositivas](https://img.shields.io/badge/ver-diapositivas%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcripción](https://img.shields.io/badge/leer-transcripci%C3%B3n-lightgrey)](transcripci%C3%B3n/Sesi%C3%B3n%205%20-%20APIs%2C%20endpoints%20y%20contenedores%20-%20transcripci%C3%B3n.txt)

<a href="https://youtu.be/PfwXrp9Pwrs"><img src="thumbnail.png" width="560" alt="Ver Sesión 5: APIs, endpoints y contenedores"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/es/sessions/5/">Lección</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/5/playground/">Simulador</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/5/summary.pdf">Resumen (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/5/worksheet.pdf">Ejercicios y respuestas (PDF)</a></sub>

**Duración:** 7:43 · **Para:** Quienes automatizan · **Versión en aula:** 90 minutos

Un servicio autorizado recibe una nota privada. ¿Cómo pudo pasar si la aplicación solo se conectó a la dirección correcta? Revisa los archivos, los campos y la solicitud de red.

## Vas a aprender

- Compara tres formas de acceder a un modelo mediante una API, la interfaz que conecta dos programas.
- Identifica los controles que necesita tu aplicación cuando llama a un modelo.
- Verifica tanto el destino como los datos que viajan por la red.

## La regla de oro

> **Llámalo desde tu código. Deja el endpoint en la configuración. Séllalo en un contenedor.**

“Séllalo” describe una meta de diseño. Docker permite conexiones de salida de forma predeterminada. Tu equipo debe limitar el acceso a la red y decidir qué archivos compartir.

## Ideas clave

- Tu software se convierte en el arnés (en inglés, harness) que rodea al modelo. Asigna responsables de las instrucciones, el manejo de datos, los registros, las credenciales y la red, la revisión humana y los límites de gasto.
- Compara la API del proveedor del modelo, el servicio de nube y la plataforma interna. Revisa qué datos admite cada servicio, cuánto tiempo los conserva y qué versiones ofrece. La autorización de la app de chat podría excluir la API.
- Guarda el endpoint, la dirección del servicio, en una configuración revisada. Al cambiar de proveedor, verifica las credenciales, los campos de la solicitud, los límites y el formato de respuesta. Prueba ambos servicios con los mismos casos.
- Dale al contenedor solo los archivos necesarios. Si puedes, compártelos en modo de solo lectura. Aplica controles al tráfico de salida y comprueba que se bloquee un destino no autorizado.
- Entrega las llaves al ejecutar el programa. Registra el identificador de la ejecución, las versiones del prompt y del modelo, el consumo y la decisión de quien revisa. Excluye las llaves y el texto confidencial. Comprueba qué límites de uso y gasto detienen el proceso.

### ¿Qué datos salieron del museo?

Una educadora de un museo pide una cédula de 40 palabras para una obra. El servicio de IA está autorizado para procesar los campos públicos del catálogo. En una prueba ficticia, el borrador incluye el nombre de un donante. ¿De dónde salió?

| Evidencia de la ejecución 18 | Qué indica |
|---|---|
| La carpeta de entrada era de solo lectura. | El programa podía leer todo el archivo del catálogo, incluidas las notas sobre donantes. |
| El registro de red muestra una llamada al servicio aprobado. | El destino era correcto. El registro no indica qué campos se enviaron. |
| La solicitud incluía la fila completa. | La aplicación envió las notas junto con el título, el nombre del artista y el año. |

**Corrige primero la exportación.** Arma un registro solo con los tres campos públicos. Agrega a las notas ficticias la marca `SAMPLE-18`. En el entorno de pruebas, revisa la solicitud antes de enviarla. Debe incluir los tres campos y excluir la marca. Si revisaras únicamente la cédula, podrías pasar por alto el envío de datos privados.

## Sigue una solicitud desde el código hasta la revisión

Una persona pega una llave en un programa y otra copia el programa para un segundo departamento. Ahora circula una credencial, hay dos versiones del prompt y nadie sabe cuál produjo el resumen del viernes. Las seis responsabilidades de la grabación te ayudan a reconstruir esa ejecución.

| Responsabilidad | Evidencia que debes buscar |
|---|---|
| Instrucciones | El programa cargó la versión 3 del prompt de resumen revisado desde la biblioteca del equipo. |
| Datos | La solicitud incluyó solo la parte autorizada del memorando. |
| Registro | La ejecución `0412` vincula a quien hizo la solicitud con el prompt, el modelo y el consumo. |
| Credenciales y red | El proceso obtuvo una llave durante la ejecución y usó la ruta autorizada. |
| Revisión | Una persona identificada comparó el borrador con el memorando y registró su decisión. |
| Costo | La aplicación comprobó el saldo disponible antes de permitir otra llamada. |

El registro de ejemplo muestra unos 2,100 tokens de entrada y 400 de salida. Suman 2,500 tokens. Para estimar el costo, aplica la tarifa del servicio a cada cantidad por separado. Un límite de frecuencia restringe las llamadas por periodo. Un límite de gasto también debe considerar el tamaño y el precio de cada llamada.

## ¿Cuándo basta con cambiar una línea?

En la demostración de 2026 se cambia una opción para dirigir la solicitud al proveedor del modelo, a un servicio de nube o a la plataforma interna. Los identificadores de los modelos son ilustrativos. Compara las condiciones de uso de datos, las versiones disponibles, los precios y las autorizaciones de cada ruta.

Conserva un solo formato interno de solicitud. Si un proveedor espera otros campos, adapta los datos al conectarte. Un solo cambio funciona cuando ya probaste la conexión nueva, las credenciales, las reglas de red y el manejo de la respuesta. Procesa el mismo memorando ficticio por ambas rutas y compara los hechos y los registros de consumo.

## Prepara el entorno de práctica de la etapa 2

Cada grupo empieza con una imagen de contenedor escaneada, dependencias revisadas, una biblioteca pequeña de prompts con pruebas y documentos ficticios. Restringe la red de capacitación y entrega por separado llaves con límites bajos. Verifica el acceso al servicio del modelo y el bloqueo de otros destinos y archivos ajenos a la práctica. Revoca las llaves de capacitación y restablece el entorno entre grupos.

Una llamada autorizada corresponde a la etapa 2. Un programa que la repite en un horario fijo con validación y revisión te lleva a la etapa 3 sin delegar al modelo la decisión del siguiente paso.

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

## Pon a prueba lo aprendido

1. ¿Cómo puede una carpeta de solo lectura exponer datos privados?

   <details><summary>Respuesta</summary>El programa puede incluir en la solicitud cualquier campo al que tenga acceso de lectura. Limita los archivos a los que tiene acceso y los campos que envía.</details>

2. ¿Cuáles son tres vías de acceso a un modelo?

   <details><summary>Respuesta</summary>La API del proveedor, un servicio de nube y una plataforma interna.</details>

3. ¿La aprobación del chat incluye la API?

   <details><summary>Respuesta</summary>Verifica que cubra esa API, el tipo de datos y el uso. Los términos y la retención pueden variar.</details>

4. ¿Por qué guardar el endpoint en la configuración?

   <details><summary>Respuesta</summary>Puedes cambiar la dirección sin editar el programa. Otro proveedor podría exigir cambios de código y pruebas.</details>

5. ¿Qué impide que un contenedor llegue a otros servicios?

   <details><summary>Respuesta</summary>Una política de red aplicada. Docker permite conexiones de salida de forma predeterminada.</details>

6. ¿Una alerta detiene la cuarta llamada?

   <details><summary>Respuesta</summary>La alerta avisa. La aplicación o el servicio debe aplicar el límite.</details>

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

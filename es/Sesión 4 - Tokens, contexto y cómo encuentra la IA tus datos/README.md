# Sesión 4 · Tokens, contexto y cómo encuentra la IA tus datos

[![Ver en YouTube](https://img.shields.io/badge/ver-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/_XREIO0OWW0) [![Diapositivas](https://img.shields.io/badge/ver-diapositivas%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcripción](https://img.shields.io/badge/leer-transcripci%C3%B3n-lightgrey)](transcripci%C3%B3n/Sesi%C3%B3n%204%20-%20Tokens%2C%20contexto%20y%20c%C3%B3mo%20encuentra%20la%20IA%20tus%20datos%20-%20transcripci%C3%B3n.txt)

<a href="https://youtu.be/_XREIO0OWW0"><img src="thumbnail.png" width="560" alt="Ver Sesión 4: Tokens, contexto y cómo encuentra la IA tus datos"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/es/sessions/4/">Lección</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/4/playground/">Simulador</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/4/summary.pdf">Resumen (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/4/worksheet.pdf">Ejercicios y respuestas (PDF)</a></sub>

**Duración:** 8:17 · **Para:** Todos · **Versión en aula:** 90 minutos

Tu equipo necesita el total exacto de 300 facturas y un resumen de la política de reembolsos. ¿Qué tarea requiere consultar una base de datos y cuál requiere localizar el texto adecuado?

## Vas a aprender

- Estima por separado el costo de entrada y de salida con un ejemplo resuelto.
- Explica cómo influyen el límite de contexto, el historial y el caché en los resultados y el costo.
- Elige cómo obtener la información y verifica si la persona tiene permiso para verla.

## La regla de oro

> **Manda menos. Guarda en caché lo que no cambia. Usa el buscador correcto.**

## Ideas clave

- **Cuenta según el modelo.** Un token es una unidad de texto. Cuatro caracteres por token es una aproximación para algunos textos en inglés. El idioma, la puntuación, las cifras y la forma en que el modelo divide el texto cambian el conteo. Usa el contador del modelo para planear y los registros del servicio para comprobar el consumo real.
- **Reserva espacio para la respuesta.** Las instrucciones, las definiciones de herramientas, el historial, los documentos y la pregunta pueden ocupar contexto. Consulta los límites de entrada, de salida y del conjunto cuando corresponda. El sistema podría rechazar, recortar o resumir una solicitud larga. Incluso un fragmento que cabe puede pasar inadvertido.
- **Revisa el desglose del consumo.** Incluir más historial puede aumentar la entrada que se cobra en cada turno. Las aplicaciones también pueden resumir el historial o elegir mensajes relevantes. Si se repite el inicio de la solicitud, leerlo del caché puede costar menos. Antes de calcular el ahorro revisa la longitud mínima, la vigencia y los cargos por escritura y almacenamiento.
- **Elige la fuente según la pregunta.** Para calcular totales, usa una consulta estructurada y revisa filtros, fechas y unidades. Combina palabras clave y búsqueda semántica cuando varíe la redacción. Verifica el documento de origen, la fecha y el fragmento pertinente antes de usar la respuesta.
- **Respeta los permisos.** Un índice puede contener texto, metadatos o representaciones numéricas de documentos. Aplica los permisos de la persona antes de devolver resultados. Comprueba que al quitarle acceso a una fuente también deje de aparecer su contenido en las búsquedas.

## Términos clave

| Término | Qué significa |
|---|---|
| Tokenizador | Reglas y software que dividen el texto en tokens. |
| Entrada y salida | Lo que recibe y genera el modelo. Las tarifas varían según el modelo y el servicio. |
| Ventana de contexto | Cantidad de información que el modelo puede procesar en una solicitud. |
| Caché | Trabajo de procesamiento guardado para reutilizarlo, por ejemplo al repetir el inicio de una solicitud. |
| Tokens de razonamiento | Tokens que algunos modelos usan para pasos intermedios. Revisa cómo los cuenta y cobra el servicio. |
| Embedding | Representación numérica que permite comparar elementos por similitud. |
| Búsqueda semántica | Encuentra fragmentos por su significado aunque las palabras sean distintas. |
| Búsqueda por palabras clave | Localiza términos en texto indexado. Para un identificador, conviene filtrar por coincidencia exacta en su campo. |
| Consulta estructurada | Petición sobre campos concretos, como sumar importes de facturas por moneda. |
| RAG | Generación aumentada por recuperación. El sistema agrega al contexto material recuperado para generar una respuesta. |

## Pruébalo

**Calcula un estimado mensual (7 minutos).** Usa estas tarifas ficticias en dólares estadounidenses, sin caché ni cargos adicionales. Cada solicitud usa 1,200 tokens de entrada y 300 de salida. El millón de tokens de entrada cuesta $2 y el de salida $8. Tu equipo hace 1,000 solicitudes. ¿Cuánto paga? ¿Qué cambia si quitas 300 tokens de entrada innecesarios por solicitud?

<details><summary>Ver el cálculo</summary>

- La entrada cuesta 1,200 × 1,000 ÷ 1,000,000 × $2 = $2.40.
- La salida cuesta 300 × 1,000 ÷ 1,000,000 × $8 = $2.40.
- El total es de $4.80. Con 900 tokens de entrada y la misma salida, baja a $4.20. Ahorras $0.60. Verifica que la versión corta conserve la precisión.

</details>

**Elige un método (8 minutos).** Decide cómo buscar una política vigente, localizar la solicitud INC-20418, sumar facturas por proveedor, interpretar un organigrama, rastrear reintentos en código y resumir un informe breve. Para cada caso, anota qué verificarías antes de usar el resultado.

<details><summary>Métodos sugeridos</summary>

1. Combina palabras clave y búsqueda semántica para la política. Verifica la fecha de entrada en vigor.
2. Filtra por el identificador exacto de la solicitud. Confirma que pertenezca a la cuenta correcta.
3. Agrupa y suma las facturas aprobadas con una consulta estructurada. Revisa monedas y duplicados.
4. Usa recuperación multimodal para localizar el organigrama. Revisa en la imagen original quién le reporta a quién.
5. Busca el nombre de la función o permite que un agente autorizado rastree archivos relacionados. Confirma la versión activa y las pruebas.
6. Incluye el informe completo si tienes autorización y cabe en la ventana de contexto. Compara el resumen con el original.

</details>

## Pon a prueba lo aprendido

1. ¿Basta dividir los caracteres entre cuatro para contar tokens?
   <details><summary>Respuesta</summary>Solo sirve como aproximación para algunos textos en inglés. Usa el tokenizador del modelo.</details>

2. ¿Cada turno cuesta más que el anterior?
   <details><summary>Respuesta</summary>No. Depende del historial incluido, la longitud de la respuesta, el uso del caché y el plan de precios.</details>

3. ¿Una ventana amplia garantiza que el modelo use cada detalle?
   <details><summary>Respuesta</summary>No. Comprueba los datos importantes en el original aunque quepa todo el documento.</details>

4. ¿Cuándo puede ayudar el caché?
   <details><summary>Respuesta</summary>Cuando las solicitudes repiten un prefijo que cumple los requisitos, el caché sigue vigente y el ahorro supera los cargos adicionales.</details>

5. ¿Cómo verificarías el total de las facturas?
   <details><summary>Respuesta</summary>Revisa filtros, fechas y monedas de la consulta. Luego compara el total con los registros originales.</details>

6. ¿Por qué probar el acceso después de cambiar permisos?
   <details><summary>Respuesta</summary>Un índice puede tardar en actualizarse. Confirma que los registros restringidos queden fuera de los resultados.</details>

## Para leer más

- [La guía de tokens de OpenAI](https://help.openai.com/en/articles/4936856-understanding-and-counting-tokens) explica las diferencias entre idiomas y modelos (en inglés).
- Anthropic explica [las ventanas de contexto](https://platform.claude.com/docs/en/build-with-claude/context-windows) y [el uso del caché](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) en sus modelos (en inglés).
- [El estudio de Liu y su equipo](https://arxiv.org/abs/2307.03172) examinó cómo influye la posición de la información relevante (en inglés).
- Microsoft explica [la búsqueda híbrida](https://learn.microsoft.com/es-es/azure/search/hybrid-search-overview) y [los permisos por documento](https://learn.microsoft.com/es-es/azure/search/search-document-level-access-overview) en Azure AI Search.

## Capítulos

- 0:00 Bienvenida: ¿qué puede ver el modelo?
- 0:34 Lo que vas a poder hacer
- 0:57 Tres quejas, una sola causa
- 1:24 Qué es un token
- 2:01 Tipos de tokens
- 2:37 La ventana de contexto: un solo presupuesto
- 3:20 Por qué los chats largos cuestan más
- 3:52 Seis razones por las que importan los tokens
- 4:26 Cómo encuentra la IA tus datos
- 5:18 Seis formas en que la IA obtiene datos
- 5:59 Elige el buscador según los datos
- 6:27 La regla de oro
- 6:40 Ejercicio: cuéntalo y encuéntralo
- 7:20 Pon a prueba lo aprendido
- 7:53 Lo que sigue: APIs, endpoints y contenedores (Sesión 5)

## En esta carpeta

| Archivo | Qué es |
|---|---|
| [`slides.pdf`](slides.pdf) | Las diapositivas del video, una página por diapositiva |
| [`transcripción/Sesión 4 - Tokens, contexto y cómo encuentra la IA tus datos - transcripción.txt`](transcripci%C3%B3n/Sesi%C3%B3n%204%20-%20Tokens%2C%20contexto%20y%20c%C3%B3mo%20encuentra%20la%20IA%20tus%20datos%20-%20transcripci%C3%B3n.txt) | La narración en texto, con los tiempos de cada capítulo |

Ve la serie completa en orden en la [lista de YouTube](https://www.youtube.com/playlist?list=PLPYZqM8a_06M). [Volver al curso](../README.md) · [English version](../../Session%204%20-%20Tokens%2C%20Context%20and%20How%20AI%20Finds%20Your%20Data/)

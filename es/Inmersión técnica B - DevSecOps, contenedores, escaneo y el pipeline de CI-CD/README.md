# Inmersión técnica B · DevSecOps, contenedores, escaneo y el pipeline de CI/CD

[![Ver en YouTube](https://img.shields.io/badge/ver-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/aNNY7x1pb8c) [![Diapositivas](https://img.shields.io/badge/ver-diapositivas%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcripción](https://img.shields.io/badge/leer-transcripci%C3%B3n-lightgrey)](transcripci%C3%B3n/Inmersi%C3%B3n%20t%C3%A9cnica%20B%20-%20DevSecOps%2C%20contenedores%2C%20escaneo%20y%20el%20pipeline%20de%20CI-CD%20-%20transcripci%C3%B3n.txt) [![Investigación](https://img.shields.io/badge/leer-investigaci%C3%B3n%20%28ingl%C3%A9s%29-blue)](../../Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD/research-brief.md)

<a href="https://youtu.be/aNNY7x1pb8c"><img src="thumbnail.png" width="560" alt="Ver Inmersión técnica B: DevSecOps, contenedores, escaneo y el pipeline de CI/CD"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/es/sessions/b/">Lección</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/b/playground/">Simulador</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/b/summary.pdf">Resumen (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/b/worksheet.pdf">Ejercicios y respuestas (PDF)</a></sub>

**Duración:** 23:39 · **Para:** Quienes construyen y revisan · **Versión en aula:** 120 minutos

Sigue el recorrido del servidor ticket-desk desde el código hasta su publicación en un contenedor. Aprende a mantener las credenciales fuera de la imagen, decidir qué hallazgos deben detener la entrega y verificar que despliegues la misma imagen que aprobaste.

## Vas a aprender

- Lee un Dockerfile e identifica los archivos, las credenciales y los permisos que tendrá el contenedor al ejecutarse.
- Distingue una etiqueta que puede cambiar de un digest, la huella digital del contenido. Localiza la imagen de cada plataforma en el índice.
- Decide qué hallazgos deben detener una entrega y qué evidencia respalda una excepción.
- Sigue una compilación desde el escaneo y la firma hasta el despliegue. Identifica qué demuestra cada paso y qué falta por revisar.
- Define qué conexiones de red necesita la aplicación y quién aplicará los parches a la imagen y al servidor después del lanzamiento.

## La regla de oro

> **Fija todas las versiones. Escanea antes de publicar. Firma y publica el mismo digest.**

Comprueba qué digest cubre cada evidencia, desde el informe del escaneo hasta la firma del índice.

## Ideas clave

- **Compila una sola vez.** Usa una base mínima fijada por digest. Copia solo los archivos necesarios para la ejecución, usa una cuenta sin privilegios de administrador y entrega las credenciales al iniciar el servicio. Borrar una llave en otra capa deja intacta la copia anterior.
- **Revisa la evidencia.** El inventario enumera los componentes que detectó la herramienta. El informe de vulnerabilidades agrega los problemas conocidos. Antes de aplicar la política de publicación, considera la exposición, la evidencia de explotación, la gravedad y las correcciones disponibles.
- **Verifica la entrega.** Comprueba quién firmó la imagen y cómo se construyó. Despliega el mismo digest que se aprobó. Revisa también las herramientas que hacen las comprobaciones. Fija cada acción de GitHub al SHA completo de su commit.
- **Mantén la vigilancia.** Permite solo el tráfico necesario. Revisa qué puertos quedan expuestos en el servidor, sobre todo si combinas Docker con ufw en Linux. Asigna a alguien la revisión de las imágenes en uso cuando surjan nuevos hallazgos.

### Los subtítulos funcionaron en el ensayo. ¿Se verán en los kioscos?

Un museo ficticio prepara un generador de subtítulos. Un mismo índice firmado incluye dos imágenes para procesadores distintos. El museo exige que **cada plataforma de destino** pase un escaneo y una prueba de subtítulos. Aquí usaremos letras en lugar de los digests completos.

| Registro | Evidencia | Qué demuestra |
|---|---|---|
| Índice de la entrega `M` | Firma verificada. Incluye `X` y `Y`. | Quien publicó las imágenes firmó esta lista. |
| Laptop del ensayo | `linux/amd64` → `X`. Pasó el escaneo. El video de prueba mostró los subtítulos. | Ambas pruebas cubren `X`. |
| Kioscos de la sala | `linux/arm64` → `Y`. Pasó el escaneo. Falta el informe de reproducción. | Falta evidencia de que los subtítulos funcionen con `Y`. |

<details>
<summary>Decide si conviene abrir la sala con esta versión</summary>

Pausa el despliegue en los kioscos. Reproduce el mismo video con la imagen `Y` en un kiosco arm64 como los de la sala. Revisa que el primer subtítulo aparezca a tiempo y que la última línea quepa en la pantalla. Registra el resultado junto con el digest de `Y` y la plataforma. Si pasa ambas pruebas, el equipo puede aprobar esa imagen según la política del museo.

La firma de `M` cubre la lista de imágenes. Por sí sola no demuestra que los subtítulos funcionen en otro procesador. Repetir la prueba en la laptop dejaría la misma duda.

</details>

## Lee el Dockerfile desde la compilación hasta la ejecución

Abre el [Dockerfile de ticket-desk](../../Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD/lab/Dockerfile). Imagina que te entregan la imagen terminada y te preguntan si contiene una llave, con qué usuario arranca el servidor y qué demuestra la prueba de estado.

1. **Identifica la base.** El laboratorio parte de `python:3.13-slim`. Obtén su digest y fíjalo antes de construir la imagen. El digest abreviado de la diapositiva es ilustrativo. Al fijarlo, conservas el mismo contenido hasta que apruebes una actualización. Programa esas revisiones.
2. **Sigue las copias.** La primera etapa instala las dependencias en `/opt/venv`. La etapa de ejecución parte de una base limpia y copia ese entorno, `server.py` y `app.py`. La base aún incluye una shell y un gestor de paquetes. El video también propone reducir la imagen de ejecución y verificar los hashes de las dependencias.
3. **Revisa el arranque.** `USER 65532:65532` selecciona un usuario y un grupo sin privilegios de administrador. La prueba TCP confirma que hay un proceso escuchando en el puerto 8000. Para comprobar que la aplicación funciona, usa un cliente MCP para listar las herramientas y consultar un ticket.

**Cambia una llave sin reconstruir la imagen.** Mantenla fuera del código, los argumentos de compilación, las capas de la imagen y los registros de CI. Usa credenciales de corta duración para que la aplicación se identifique ante un gestor de secretos. Entrega la llave durante la ejecución, recarga o reinicia el servicio según se requiera, comprueba que funciona la llave nueva y revoca la anterior. Asigna a cada servicio sus propias llaves, límites de gasto y registros de acceso.

## Convierte el informe del escaneo en una decisión de publicación

| Etapa | Qué debes buscar | Qué evidencia conservar |
|---|---|---|
| Commit y revisión | Credenciales expuestas, código inseguro, bibliotecas vulnerables y configuraciones riesgosas | Informes de secretos, código, dependencias y configuración vinculados al commit |
| Construcción de la imagen | Componentes que sí se incluyen y vulnerabilidades conocidas | Inventario de Syft o una herramienta similar y el informe fechado de Grype o Trivy para esa imagen |
| Pruebas previas a producción | Comportamiento del servicio en ejecución, incluido el acceso de alguien sin autorización | Resultados de las pruebas del digest desplegado y su configuración |

**Reconstruye los 40 hallazgos del video.** El ejemplo parte de un inventario de 214 componentes. Una vulnerabilidad con evidencia de explotación y otras tres con alta probabilidad de explotación detienen la entrega. El equipo programa para el sprint seis hallazgos de gravedad alta o crítica que ya tienen solución. En nueve casos documenta por qué no afectan al producto y deja 21 en la lista de pendientes. Así se completan los 40. Un hallazgo puede cumplir varios criterios. Registra una sola decisión por hallazgo.

**Ahora cambia la política.** En el [laboratorio de seis casos](../../Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD/lab/), basta con que una vulnerabilidad esté en KEV, tenga un EPSS de al menos 0.10 o sea crítica y tenga solución para detener la entrega. Un CVSS de 7.5 con EPSS de 0.61 la detiene. EPSS estima la probabilidad de explotación en el mundo real durante los próximos 30 días. No predice la exposición particular de tu servicio. Sustenta cada declaración VEX con evidencia de esa compilación. Si queda un riesgo pendiente, documenta la mitigación, quién se hace responsable, la aprobación y la fecha de vencimiento.

## Del primer fallo a la publicación de la imagen corregida

El [flujo de trabajo de ejemplo](../../Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD/lab/ci-pipeline.yml.example) aplica otra regla. El escaneo incluye vulnerabilidades altas y críticas **aunque todavía no tengan solución**. El código de salida 1 detiene la publicación. Agregar `|| true` ocultaría el fallo. Si una base actualizada resuelve el problema, genera una imagen nueva y repite las verificaciones.

- **Protege el proceso.** Empieza con permisos de lectura. Reserva los permisos de publicación y firma para la tarea de entrega. El [aviso de Trivy de marzo de 2026](https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23) explica cómo se cambiaron las etiquetas de las acciones. Sustituye los marcadores del ejemplo por los SHA completos de los commits revisados. Verifica también qué descarga cada acción.
- **Comprueba qué se publicó.** Publica la imagen escaneada, anota el digest del registro y descarga la imagen por ese digest. El ejemplo compara los ID locales de las imágenes para esa plataforma. Cosign firma el digest del registro. [Verifica la identidad y el emisor esperados](https://docs.sigstore.dev/cosign/verifying/verify/). Revisa el inventario y comprueba que la procedencia de la compilación coincida con el commit y el flujo previstos.
- **Pasa a producción el mismo digest que probaste.** Exige evidencia al desplegar y prueba la imagen antes de pasarla a producción sin cambios. Junto al digest, registra la versión del modelo, la revisión del prompt y las definiciones de las herramientas. Repite casos representativos a intervalos regulares y cuando cambie cualquiera de esos elementos. Una respuesta con formato válido todavía puede incluir una acción sin autorización.

## Asigna responsabilidades después del lanzamiento

Si administras el servidor, asigna las actualizaciones del sistema operativo, el motor de contenedores y el firewall. Si usas infraestructura administrada, confirma qué actualiza el proveedor. Tu equipo sigue a cargo de la aplicación, sus permisos, las llaves y las imágenes. Vuelve a escanear los digests desplegados cuando surjan vulnerabilidades. Para ejecutar código generado que aún no sea de confianza, considera un aislamiento mayor al de un contenedor que comparte el núcleo del sistema.

**Entrada.** Permite el acceso por el punto previsto y limita la frecuencia de las llamadas costosas. En el laboratorio local, publica el puerto en la interfaz local. Docker puede redirigir el tráfico antes de que ufw lo revise. Comprueba desde un cliente de prueba autorizado qué servicios son accesibles.

**Salida.** Permite las consultas DNS necesarias, las API aprobadas y los servicios internos autorizados. [NetworkPolicy de Kubernetes](https://kubernetes.io/docs/concepts/services-networking/network-policies/) requiere un complemento de red compatible. Para filtrar por nombre de host, usa un proxy o una solución de red que admita esas reglas. Investiga los bloqueos inesperados. Un error de configuración y una aplicación comprometida pueden generar la misma alerta.

## Términos clave

| Término | Qué significa |
|---|---|
| DevSecOps | Seguridad integrada en cada etapa del desarrollo y la operación, no una revisión al final |
| Imagen y contenedor | La imagen contiene los archivos y la configuración. El contenedor es una instancia en ejecución. |
| Registry (registro de contenedores) | El almacén desde donde se publican y descargan las imágenes |
| Digest | La huella digital que identifica un manifiesto o un índice de varias plataformas en el registro. Puede diferir del ID local de la imagen |
| Índice de imágenes | Lista de manifiestos. Puede incluir uno por cada combinación de sistema operativo y procesador. |
| Build multietapa | Un Dockerfile que compila en una etapa y copia solo lo necesario a una imagen final mínima |
| Gestor de secretos | El servicio que guarda llaves y contraseñas y las inyecta en tiempo de ejecución, para que nunca vivan en la imagen ni en el repositorio |
| SBOM | El inventario de componentes identificados en una imagen |
| CVE | El identificador de una falla conocida |
| KEV | El catálogo de CISA con vulnerabilidades que tienen evidencia de explotación en sistemas reales |
| EPSS | La estimación diaria de FIRST de la probabilidad de observar la explotación de una vulnerabilidad en los próximos 30 días a escala mundial |
| VEX | Evaluación de una vulnerabilidad para un producto específico. Indica si el producto está afectado, libre del problema, corregido o bajo investigación |
| Atestación y procedencia | Declaraciones firmadas sobre cómo y de dónde se construyó una imagen |
| Control de admisión | Revisión de políticas al desplegar. Si se configura para exigir firmas, puede rechazar imágenes que no pasen la verificación. |
| Punto de control (gate) | Una estación del pipeline que detiene la línea si encuentra un problema por encima del límite |
| Tráfico de salida (egress) | Las conexiones que salen de tu contenedor; se limitan con una lista de permitidos |

## Pruébalo

**Decide qué impide publicar la imagen (10 minutos).** Usa los seis hallazgos ficticios del [laboratorio de contenedores en inglés](../../Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD/lab/). Aplica la política manual de ese ejercicio. Bloquea la publicación si se cumple **cualquiera** de estos criterios.

- El hallazgo aparece en el catálogo de vulnerabilidades con explotación conocida (KEV).
- La puntuación EPSS es de 0.10 o más.
- La puntuación CVSS es de 9.0 o más **y** hay una corrección disponible.

| Hallazgo | CVSS | EPSS | KEV | Hay corrección |
|---|---|---|---|---|
| A | 9.8 | 0.92 | Sí | Sí |
| B | 9.1 | 0.01 | No | Sí |
| C | 7.8 | 0.03 | No | No |
| D | 8.1 | 0.02 | No | Sí |
| E | 5.3 | 0.01 | No | Sí |
| F | 7.5 | 0.61 | No | Sí |

Cuenta una sola vez cada hallazgo que bloquee la publicación. Justifica cada fila. Para D, alguien del equipo dice que el código afectado nunca se ejecuta. ¿Qué evidencia pedirías? Si se corrigen todos los bloqueos y el nuevo escaneo corresponde al digest X, ¿pueden desplegar el digest Y generado a partir del mismo cambio de código?

<details><summary>Revisa las decisiones y la evidencia de publicación</summary>

**Tres hallazgos bloquean la publicación.** A cumple los tres criterios y se cuenta una sola vez. B es crítico y tiene corrección aunque su EPSS sea bajo. F supera el límite de EPSS aunque su CVSS sea menor de 9.0.

- **C.** No hay corrección. Solicita una excepción temporal con una medida de mitigación, una persona responsable y otra que la autorice. La aprobación sigue pendiente.
- **D.** Examina la compilación exacta y su configuración antes de documentar que el código afectado no puede ejecutarse. Si falta evidencia, sigue investigando.
- **E.** No cumple ningún criterio de bloqueo. Programa la corrección disponible para el ciclo normal de actualizaciones.

Detén el despliegue de Y. El escaneo corresponde a X. Despliega X si pasa las demás revisiones o repite las pruebas con Y. Compartir el mismo cambio de código no garantiza un contenido idéntico.

</details>

**Revisión opcional.** Lee [Dockerfile.naive](../../Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD/lab/Dockerfile.naive) y los comentarios sobre el pipeline sin construir la imagen. Identifica ocho problemas, propón una corrección para cada uno y compara tu lista con la parte 3 del laboratorio.

## Pon a prueba lo aprendido

Las seis preguntas de repaso de la guía maestra. Intenta responder antes de abrir cada respuesta.

1. ¿Por qué firmar y desplegar por digest y no por etiqueta?
   <details><summary>Respuesta</summary>La etiqueta puede cambiar de destino. Verifica que la firma provenga de quien esperas y que tanto la firma como el informe de escaneo indiquen el digest que vas a desplegar.</details>
2. Se agregó una llave en un paso y se borró en el siguiente. ¿Es seguro publicar la imagen?
   <details><summary>Respuesta</summary>No. Si se copió una llave a una capa, ahí queda aunque la borres en otra. Rótala ya, reconstruye con inyección en tiempo de ejecución o montajes de secretos de build, y agrega escaneo de secretos.</details>
3. Un escaneo muestra 40 hallazgos HIGH. ¿Qué corriges primero?
   <details><summary>Respuesta</summary>Empieza por los despliegues afectados. ¿Qué paquetes se usan ahí? ¿Es posible ejecutar las funciones vulnerables? Da prioridad a la evidencia de explotación. Luego considera el EPSS, el impacto y las correcciones disponibles. Si aplazas un hallazgo, registra quién le dará seguimiento y en qué fecha.</details>
4. Escaneo contra firma: ¿por qué necesitas ambos?
   <details><summary>Respuesta</summary>El escaneo busca problemas conocidos. Al verificar la firma compruebas quién firmó ese digest. Verifica por separado la procedencia y el informe del escaneo. Una firma válida por sí sola no demuestra que la imagen haya pasado las pruebas.</details>
5. ufw niega lo entrante, pero un puerto publicado con `docker run -p` sigue accesible. ¿Por qué? Da dos correcciones.
   <details><summary>Respuesta</summary>En Linux, Docker puede reenviar el tráfico antes de que ufw procese la entrada local. Publica el puerto solo en localhost cuando sea posible. Si necesitas acceso externo, restringe el reenvío en el firewall del servidor. Docker ofrece la cadena DOCKER-USER con iptables y usa tablas separadas con nftables.</details>
6. Secuestraron la GitHub Action de un escáner. ¿Qué dos controles limitan el daño?
   <details><summary>Respuesta</summary>Fijar las actions a SHAs de commit completos (y las imágenes de los escáneres por digest), y mantener CI con mínimo privilegio: credenciales OIDC de vida corta, permisos mínimos y rotación rápida de secretos.</details>

## Para leer más

- [Especificación del índice de imágenes de OCI](https://github.com/opencontainers/image-spec/blob/main/image-index.md) (en inglés). Compara la plataforma y el manifiesto del ejemplo con los [resultados de la inspección en Docker](https://docs.docker.com/reference/cli/docker/buildx/imagetools/inspect/).
- [Digests de imágenes](https://docs.docker.com/dhi/explore/security-concepts/digests/), [Docker con nftables](https://docs.docker.com/engine/network/firewall-nftables/) y [especificación de OpenVEX](https://github.com/openvex/spec/blob/main/OPENVEX-SPEC.md) (en inglés)
- [Referencia de uso seguro de GitHub Actions](https://docs.github.com/es/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions), la guía oficial de GitHub en español: fijar las actions a un SHA de commit completo, permisos mínimos y OIDC
- [Políticas de red (NetworkPolicy)](https://kubernetes.io/es/docs/concepts/services-networking/network-policies/), la documentación oficial de Kubernetes en español para denegar por defecto en ambas direcciones
- [Building best practices](https://docs.docker.com/build/building/best-practices/) (en inglés), la guía oficial de Docker: imagen base fijada, build multietapa y nada de secretos en la imagen; y [Docker and ufw](https://docs.docker.com/engine/network/packet-filtering-firewalls/) (en inglés) sobre por qué un puerto publicado se salta el firewall del host
- [Cosign](https://docs.sigstore.dev/cosign/) (en inglés), la documentación de Sigstore para firmar, atestar y verificar imágenes por digest
- [Known Exploited Vulnerabilities Catalog (KEV)](https://www.cisa.gov/known-exploited-vulnerabilities-catalog) (en inglés) y [EPSS](https://www.first.org/epss/) (en inglés), las dos fuentes del triaje: lo que ya se explota y lo que probablemente se explotará

## Capítulos

- 0:00 Bienvenida: una caja, confiable en todos lados
- 0:37 Lo que vas a poder hacer
- 1:05 Tres problemas que resuelve un buen pipeline
- 1:47 DevSecOps: seguridad en cada etapa
- 2:42 Imagen, contenedor, registry y digest
- 3:34 Dónde corren los contenedores
- 4:50 Endurecer la imagen
- 5:50 Lee un Dockerfile endurecido
- 7:08 Dónde viven los secretos
- 8:18 Un escáner en cada estación
- 9:20 Herramientas de escaneo por categoría
- 10:45 Triaje: corrige primero lo que ya se explota
- 11:59 Firmar, atestar y verificar
- 12:59 Herramientas de firma, registry, admisión y runtime
- 14:12 La línea de CI/CD y sus puntos de control
- 15:15 Un pipeline de GitHub Actions, anotado
- 16:24 Cuando el escáner es el ataque
- 17:20 Firewalls: denegar por defecto, en ambas direcciones
- 18:34 Capas de red y sus herramientas
- 20:04 Puntos de control específicos de IA
- 20:56 La regla de oro
- 21:13 Ejercicio: encuentra los problemas y haz el triaje
- 22:19 Pon a prueba lo aprendido
- 23:18 Cierre: constrúyelo, empácalo, publícalo

## En esta carpeta

| Archivo | Qué es |
|---|---|
| [`slides.pdf`](slides.pdf) | Las diapositivas del video, una página por diapositiva |
| [`transcripción/Inmersión técnica B - DevSecOps, contenedores, escaneo y el pipeline de CI-CD - transcripción.txt`](transcripci%C3%B3n/Inmersi%C3%B3n%20t%C3%A9cnica%20B%20-%20DevSecOps%2C%20contenedores%2C%20escaneo%20y%20el%20pipeline%20de%20CI-CD%20-%20transcripci%C3%B3n.txt) | La narración en texto, con los tiempos de cada capítulo |
| [Investigación](../../Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD/research-brief.md) | La investigación detrás de la sesión, con fuentes (en inglés) |

Ve la serie completa en orden en la [lista de YouTube](https://www.youtube.com/playlist?list=PLPYZqM8a_06M). [Volver al curso](../README.md) · [English version](../../Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD/)

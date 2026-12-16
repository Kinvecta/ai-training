# Inmersión técnica B · DevSecOps para contenedores y CI/CD

[![Ver en YouTube](https://img.shields.io/badge/ver-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/aNNY7x1pb8c) [![Diapositivas](https://img.shields.io/badge/ver-diapositivas%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcripción](https://img.shields.io/badge/leer-transcripci%C3%B3n-lightgrey)](transcripci%C3%B3n/Inmersi%C3%B3n%20t%C3%A9cnica%20B%20-%20DevSecOps%2C%20contenedores%2C%20escaneo%20y%20el%20pipeline%20de%20CI-CD%20-%20transcripci%C3%B3n.txt) [![Investigación](https://img.shields.io/badge/leer-investigaci%C3%B3n%20%28ingl%C3%A9s%29-blue)](../../Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD/research-brief.md)

<a href="https://youtu.be/aNNY7x1pb8c"><img src="thumbnail.png" width="560" alt="Ver Inmersión técnica B: DevSecOps, contenedores, escaneo y el pipeline de CI/CD"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/es/sessions/b/">Lección</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/b/playground/">Simulador</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/b/summary.pdf">Resumen (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/b/worksheet.pdf">Ejercicios y respuestas (PDF)</a></sub>

**Duración:** 23:39 · **Para:** Quienes construyen y revisan · **Versión en aula:** 120 minutos

Cada entrega requiere evidencia sobre una imagen específica. Sigue al servidor de soporte hasta producción y decide qué pruebas repetir si cambia la plataforma o el modelo.

## Vas a aprender

- Relaciona un contenedor con su imagen, su plataforma y el proceso que lo generó.
- Lee un Dockerfile, identifica qué se incluye y decide qué hallazgos impiden la publicación.
- Verifica una entrega firmada y define qué accesos de red y pruebas de comportamiento requiere después del despliegue.

## Tres preguntas para el equipo que publica el servicio

<!-- chapter 3 problems -->

«En mi laptop funcionaba». ¿Se ejecutaron los mismos archivos en el mismo tipo de procesador en preproducción? «El escáner reportó 40 hallazgos». ¿Cuáles afectan a este servicio? «Nuestro escáner cambió anoche». ¿Quién autorizó el código que se ejecutó con los permisos de compilación?

La grabación relaciona tres tipos de evidencia. La **identidad** indica qué se ejecutó. La **evaluación de riesgos** describe lo que sabemos sobre su contenido y exposición. La **procedencia** indica quién lo construyó, a partir de qué código y mediante qué proceso. Una entrega requiere los tres.

### Seguridad durante toda la vida del servicio

<!-- chapter 4 lifecycle -->

**DevSecOps** integra la seguridad en el desarrollo y la operación. Un **punto de control** detiene el avance de un cambio si falla una condición obligatoria.

| Etapa | Decisión para la mesa de ayuda |
|---|---|
| Planear y programar | ¿Quién puede cerrar un ticket? Revisa la regla de autorización y busca credenciales en el código. |
| Construir y probar | Registra los componentes exactos. Comprueba que un ticket siga abierto si se rechaza el cierre. |
| Publicar y desplegar | Firma la imagen y verifica su identidad y la evidencia que la respalda antes de permitir su ejecución. |
| Operar y monitorear | Limita el acceso, investiga eventos inusuales y vuelve a evaluar la imagen cuando se conozcan nuevas vulnerabilidades. |

## ¿Qué construimos exactamente?

<!-- chapter 5 identity -->

Una **imagen** reúne un sistema de archivos y su configuración. Un **contenedor** ejecuta una instancia de esa imagen. Un **registro de contenedores** almacena imágenes. Una **etiqueta** como `latest` identifica una imagen y puede reasignarse si el registro lo permite.

El **digest** identifica contenido específico. En el registro puede corresponder a un **manifiesto** que hace referencia a la configuración y las capas del sistema de archivos, o a un **índice** que enumera manifiestos para varias plataformas. El identificador local de la imagen puede referirse a otro objeto. Anota qué representa cada identificador antes de compararlos.

La grabación sigue dos compilaciones. La primera falla. La segunda usa una base corregida. Aquí `R` representa el digest completo de la imagen de reemplazo en el registro para una plataforma. Identifica el último momento en que hace falta reconstruir la imagen.

<!-- figure trace -->

[Sigue las dos imágenes candidatas hasta preproducción y producción](https://kinvecta.github.io/ai-training/es/sessions/b/#trace)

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

### ¿Quién aplica los parches?

<!-- chapter 6 hosting -->

En una laptop de desarrollo, mantén fuera las credenciales de producción. En un servidor propio, asigna responsables para actualizar el sistema operativo, el motor de contenedores y el firewall. En un servicio administrado, comprueba qué infraestructura mantiene el proveedor. Tu equipo sigue eligiendo la imagen, los roles, los secretos y las rutas de red permitidas.

En Kubernetes, verifica quién aplica las políticas de admisión y de red. En un entorno desconectado, planea cómo actualizar la réplica del registro y los datos de vulnerabilidades. Los contenedores Linux típicos comparten el núcleo del sistema anfitrión. Si vas a ejecutar código generado de origen incierto, evalúa si requiere mayor aislamiento, por ejemplo en una máquina virtual dedicada.

## ¿Qué debe incluir la imagen de ejecución?

<!-- chapter 7 hardening -->

Elige una base pequeña y revisada, fíjala por digest y programa actualizaciones para evitar conservar una versión vulnerable. Usa una **construcción en varias etapas** para dejar fuera los compiladores y las cachés. Copia solo los archivos necesarios, proporciona los secretos por separado y elige una cuenta sin privilegios de administrador.

Una instrucción del Dockerfile como `COPY` puede agregar una capa con cambios en los archivos. Borrar un secreto en una capa posterior deja recuperable la copia anterior. Una instrucción como `USER` cambia la configuración sin agregar archivos de la aplicación. Revisa las capas y la configuración.

### Lee el Dockerfile de la mesa de ayuda

<!-- chapter 8 dockerfile -->

El [Dockerfile del laboratorio](../../Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD/lab/Dockerfile) y el video ilustran distintas etapas del mismo diseño. Sigue estas líneas en el laboratorio.

| Instrucción o parámetro | Qué determina |
|---|---|
| `ARG BASE_IMAGE=python:3.13-slim` | El archivo inicial usa una etiqueta. Obtén su digest, revísalo y fíjalo antes de construir la imagen. Los valores abreviados de la diapositiva son marcadores de posición. |
| `FROM … AS build` | En la primera etapa se instala el entorno Python en `/opt/venv`. El laboratorio fija la dependencia directa. La diapositiva añade la [verificación de hashes](https://pip.pypa.io/en/stable/topics/secure-installs/) para todas las dependencias. |
| `COPY --from=build` | Una etapa nueva recibe el entorno, `server.py` y `app.py`. La base slim aún incluye un intérprete de comandos y un gestor de paquetes. La grabación muestra una alternativa más pequeña. |
| `USER 65532:65532` | El proceso inicia con un usuario y un grupo sin privilegios de administrador. Confirma que el despliegue conserve esa decisión. |
| `HEALTHCHECK` | La comprobación TCP confirma que un proceso escucha en el puerto 8000. Para probar la aplicación, usa un cliente MCP que enumere las herramientas y consulte un ticket ficticio. |

<!-- figure layers -->

[Sigue los archivos desde la compilación hasta la ejecución](https://kinvecta.github.io/ai-training/es/sessions/b/#build-boundary)

### Cómo sustituir una llave sin reconstruir la imagen

<!-- chapter 9 secrets -->

Supón que un asistente externo llama a la API de un modelo. Excluye su llave de la imagen del servidor, el historial de Git, los argumentos de compilación y los registros. Dale al asistente su propia identidad y un límite de gasto. Si existe una relación de confianza, el proceso puede intercambiar un [token de identidad de OpenID Connect](https://docs.github.com/en/actions/concepts/security/openid-connect) por acceso temporal al proveedor configurado.

Entrega la llave desde un gestor de secretos al iniciar el proceso. En una rotación programada, carga la nueva versión, reinicia o recarga el servicio si hace falta, confirma que funcione y revoca la credencial anterior. Audita el acceso a los secretos. Si se filtra una credencial, revócala cuanto antes e investiga dónde se usó.

## ¿Qué puede demostrar un escaneo?

<!-- chapter 10 evidence -->

Un inventario responde a la pregunta «¿qué hay aquí?». Una **lista de materiales de software (SBOM)** registra los componentes que identifica una herramienta. Un escáner de vulnerabilidades coteja los componentes y sus versiones con los problemas conocidos. El informe fechado documenta el alcance y la base de datos empleados en ese momento. Si falla la descarga de esa base, la revisión queda incompleta.

### Elige la comprobación que responde a la pregunta

<!-- chapter 11 scanners -->

| Pregunta | Evidencia que conviene solicitar |
|---|---|
| ¿Llegó una llave al repositorio? | Un escaneo del historial con Gitleaks y registros de intentos de publicación bloqueados. |
| ¿Qué cambió en el código o las dependencias? | Análisis estático con CodeQL o Semgrep y un informe de dependencias de una herramienta como OSV-Scanner. |
| ¿La configuración concede permisos excesivos? | Revisión del Dockerfile y los parámetros de despliegue con apoyo de Checkov o las validaciones de configuración de Trivy. |
| ¿Qué paquetes se publicaron? | Un inventario de Syft y un informe de Grype para esa imagen. Compara su cobertura con la de un escaneo independiente. |
| ¿El servicio en ejecución respeta las reglas? | Pruebas en preproducción con el digest desplegado, incluida una prueba autorizada que rechace el cierre de un ticket y verifique el estado resultante. |

### Por qué cuatro de cuarenta hallazgos detienen la publicación

<!-- chapter 12 triage -->

Un **CVE** identifica una vulnerabilidad. **CVSS** describe su gravedad. [EPSS](https://www.first.org/epss/) estima la probabilidad de que se observe su explotación en sistemas reales en los próximos 30 días. No calcula el riesgo específico de tu servicio. El catálogo **KEV** de CISA registra evidencia de explotación. Que una falla aparezca ahí tampoco demuestra que hayan atacado tu sistema.

El ejemplo de la grabación parte de 214 componentes y 40 hallazgos. Al asignar cada hallazgo a un solo grupo se obtiene **1 con explotación conocida + 3 más con probabilidad alta + 6 graves con solución + 9 con evidencia de que el producto no está afectado + 21 pendientes = 40**. Según esta política de ejemplo, los cuatro primeros detienen la publicación.

Una declaración **VEX** describe el impacto de una vulnerabilidad concreta en un producto. Para afirmar que no lo afecta, hace falta evidencia sobre esa compilación y configuración. Si persiste un riesgo, una excepción requiere una medida de mitigación, una persona responsable, autorización y fecha de vencimiento.

Ahora aplica la **política manual del laboratorio**, que usa otros criterios, a seis hallazgos ficticios. Bloquea la entrega si un hallazgo aparece en KEV, si su EPSS es de al menos 0.10 o si tiene solución y su CVSS es de al menos 9.0. ¿Qué pasa con un CVSS de 7.5 y un EPSS de 0.61?

<!-- figure diagram -->

[Compara los umbrales y cuenta una sola vez cada hallazgo que impide publicar](https://kinvecta.github.io/ai-training/es/sessions/b/#diagram)

## Verifica la entrega antes de desplegar

<!-- chapter 13 signature -->

Una firma vincula a quien firma con un artefacto. En el proceso público de Sigstore, la tarea de compilación obtiene un certificado de corta duración para su identidad. Cosign firma el digest y deja constancia en un registro de transparencia. [Verifica la identidad y el emisor esperados](https://docs.sigstore.dev/cosign/verifying/verify/) y coteja el digest firmado con el de la entrega prevista.

Una **atestación** es una declaración sobre un artefacto. Verifica a qué digest corresponde cada una. La procedencia de la compilación debe identificar el commit de origen y el flujo previsto. El inventario describe el contenido. Revisa por separado el informe fechado del escaneo. Una imagen con una vulnerabilidad conocida puede tener una firma válida.

### ¿Quién autoriza la ejecución?

<!-- chapter 14 admission -->

Un registro como Harbor almacena imágenes. Una política de admisión configurada para ello puede rechazar una imagen si falta la firma o la evidencia esperada. Por ejemplo, en Kubernetes se puede usar Kyverno para exigir la verificación de imágenes. Una herramienta de monitoreo como Falco puede alertar sobre actividad inesperada durante la ejecución. Vuelve a revisar las imágenes almacenadas cuando surjan nuevos hallazgos.

### Dos intentos de entregar un cambio

<!-- chapter 15 pipeline -->

La **integración continua (CI)** construye y prueba los cambios. La **entrega continua (CD)** prepara una versión candidata verificada para su publicación. En la primera ejecución de la grabación se aprueban el código y las pruebas, pero el escaneo de la imagen detecta una falla crítica con solución. El proceso se detiene. La base corregida cambia la imagen, así que el equipo repite la construcción y las verificaciones.

El equipo despliega la nueva imagen en preproducción, verifica su comportamiento y pasa el digest probado a producción sin cambios. Reconstruir a partir del mismo commit podría seleccionar otras dependencias. Registra también los parámetros de cada entorno. Los permisos y la red pueden cambiar el comportamiento aunque se conserve la imagen.

### Lee el ejemplo de GitHub Actions

<!-- chapter 16 workflow -->

El [flujo comentado](../../Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD/lab/ci-pipeline.yml.example) es material didáctico. Sustituye los marcadores de posición por los SHA completos de los commits revisados. Sigue sus tres tareas.

1. **Revisión del código fuente.** El permiso predeterminado es de lectura del contenido del repositorio. La tarea busca credenciales en el historial y examina la configuración.
2. **Pruebas.** Además de las pruebas unitarias, se compara la lista de herramientas MCP con una copia de referencia revisada. Un cambio en la descripción o el esquema de entrada requiere revisión.
3. **Construcción, escaneo y firma.** Esta tarea solo puede ejecutarse tras enviar cambios a la rama principal y superar las dos revisiones anteriores. Escanea la imagen local antes de publicarla. Luego la publica, la descarga por el digest del registro y compara los identificadores locales para `linux/amd64`. Firma el digest, adjunta la SBOM y registra la procedencia.

**¿Qué política se aplicó?** La diapositiva y el primer escaneo local de la parte 2 del laboratorio filtran las vulnerabilidades de gravedad alta o crítica que tienen solución. El flujo de GitHub Actions usa `ignore-unfixed: false`, así que incluye también las que carecen de solución. Ninguna de estas dos configuraciones aplica la política manual de EPSS y KEV de los seis hallazgos. El archivo termina con una verificación. Aún hacen falta los controles de admisión y las pruebas en preproducción.

<!-- figure evidence -->

[Compara las pruebas de dos digests antes de publicar](https://kinvecta.github.io/ai-training/es/sessions/b/#release-evidence)

### El escáner también es una dependencia

<!-- chapter 17 tooling -->

El [aviso de Trivy de marzo de 2026](https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23) documenta cambios a las etiquetas de versiones de GitHub Actions. Una tarea que usara una de esas etiquetas podía ejecutar otro código aunque su propio repositorio siguiera igual.

Fija las acciones mediante los [SHA completos de los commits](https://docs.github.com/en/actions/reference/security/secure-use) revisados y verifica los programas adicionales que descarguen. Concede permisos de publicación solo donde se necesiten, usa credenciales de corta duración y sustituye cualquier secreto expuesto. Fijar la referencia protege la selección. La calidad del código seleccionado requiere una revisión propia.

## ¿Qué conexiones debe permitir el servicio?

<!-- chapter 18 network -->

Empieza por denegar las conexiones entrantes y salientes de forma predeterminada. Especifica cada excepción necesaria. En el laboratorio local, publica el servicio en la dirección de bucle local para que lo use el cliente del mismo equipo. En Linux, Docker puede dirigir el tráfico de puertos publicados antes de que lo procese ufw. Si necesitas acceso remoto, restringe el tráfico reenviado con el firewall del servidor. Docker ofrece la cadena `DOCKER-USER` con iptables. Con nftables utiliza otro mecanismo.

### Verifica cada capa de la red

<!-- chapter 19 layers -->

| Capa | Qué revisar |
|---|---|
| Acceso web y red en la nube | Acepta tráfico desde el punto de entrada previsto y limita la frecuencia de las llamadas costosas. Restringe las direcciones de origen, los puertos y los protocolos. |
| Servidor y clúster | Revisa los puertos publicados y el tráfico entre servicios. [NetworkPolicy de Kubernetes](https://kubernetes.io/docs/concepts/services-networking/network-policies/) requiere un complemento de red compatible. |
| Proxy de salida | Permite la resolución de nombres necesaria y los servicios autorizados. NetworkPolicy estándar carece de un selector de nombres de host. Un proxy o una extensión compatible puede aplicar estas reglas. |

Comprueba una conexión permitida y otra denegada en un entorno de pruebas autorizado. Investiga los bloqueos inesperados. Un error de configuración puede generar la misma alerta que una dependencia comprometida.

## Cuando cambia la IA pero se conserva la imagen

<!-- chapter 20 behavior -->

El servidor de soporte del laboratorio ofrece herramientas MCP y funciona sin llamar a ningún modelo. Un asistente que use esas herramientas añade dependencias externas al contenedor. Registra la versión del modelo, la revisión del prompt y las definiciones de herramientas. Revisa cualquier cambio en las *skills* y las descripciones. Repite evaluaciones representativas después de cada cambio y de forma periódica.

Si una persona rechaza el cierre de un ticket, comprueba que la respuesta tenga el formato previsto, que la herramienta indique que no se confirmó el cierre y que el ticket siga abierto. Si el texto dice «rechazado» pero el ticket se cierra, la prueba falla aunque la respuesta esté bien escrita.

**Cómo leer el registro de la figura 12.** El video fija el identificador del modelo (`claude-sonnet-4-6`), la revisión del prompt (`v2026.10.1`) y la huella de las definiciones de herramientas (`a41f…`). Esa huella sirve para detectar cambios. Por sí sola no indica si una descripción es adecuada.

Con un conjunto de casos de referencia y resultados esperados, el asistente obtiene **0.93** frente al mínimo de **0.90**. No hay fallas de seguridad y todas las salidas tienen la estructura requerida. Aun así, la siguiente revisión detiene la publicación. La descripción de una herramienta intenta anular las instrucciones de la persona. Revisa el cambio, corrige la descripción, registra la nueva huella y vuelve a evaluar la combinación. Los resultados anteriores corresponden a la definición anterior.

El ejemplo también limita las conexiones del asistente al servicio de modelos autorizado y repite las evaluaciones de forma periódica. Son controles del asistente del video. El flujo de integración continua del servidor de tickets de ejemplo no evalúa ningún modelo.

## La regla de oro

<!-- chapter 21 rule -->

> **Fija todas las versiones. Escanea antes de publicar. Firma y publica el mismo digest.**

Conserva la identidad de la entrega y sigue evaluándola. Los nuevos datos sobre vulnerabilidades pueden cambiar la decisión aunque el digest siga igual.

## Ejercicio de la grabación

<!-- chapter 22 exercise -->

### A · Encuentra ocho problemas en la propuesta

Revisa en papel el [ejemplo con errores deliberados](../../Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD/lab/Dockerfile.naive). Supón que no hay un archivo de exclusiones. El ejemplo parte de `python:latest`, copia todo el directorio, instala dependencias en la etapa de ejecución, incorpora una llave ficticia, borra `.env` y conserva el usuario predeterminado. El flujo usa una rama cambiante del escáner, publica la etiqueta `latest` antes del escaneo e ignora el código de salida cuando falla. Explica por qué el `|| true` al final impide que funcione el control previsto.

Propón al menos ocho correcciones. Después evalúa la evidencia que respalda cinco cambios propuestos.

<!-- figure tasks -->

[Evalúa cinco correcciones propuestas para la entrega](https://kinvecta.github.io/ai-training/es/sessions/b/#tasks)

<details><summary>Compara tu lista con diez correcciones</summary>

1. Elige una base revisada por digest.
2. Limita el contexto de construcción y copia archivos específicos.
3. Separa las etapas de construcción y ejecución.
4. Fija las dependencias y comprueba sus hashes.
5. Entrega los secretos al iniciar el servicio y revoca las credenciales expuestas.
6. Excluye `.env` antes de la primera copia.
7. Ejecuta el proceso con una cuenta sin privilegios de administrador.
8. Fija la acción del escáner a un commit revisado y comprueba sus descargas.
9. Escanea antes de publicar. Por defecto, [Trivy devuelve cero](https://trivy.dev/docs/latest/configuration/others/#exit-code) incluso si detecta problemas. Usa `--exit-code 1` para los hallazgos que impiden publicar y quita `|| true` para que el proceso se detenga si falla la revisión.
10. Firma y despliega el digest verificado.

</details>

### B · Decide qué hallazgos impiden publicar

Usa la política manual del laboratorio. Bloquea cualquier entrada en KEV, un EPSS ≥ 0.10 o un hallazgo con solución y CVSS ≥ 9.0. Toma una sola decisión por hallazgo. Para D, alguien afirma que el código afectado nunca se ejecuta. ¿Qué evidencia le pedirías?

| Hallazgo | CVSS | EPSS | KEV | Hay corrección |
|---|---|---|---|---|
| A | 9.8 | 0.92 | Sí | Sí |
| B | 9.1 | 0.01 | No | Sí |
| C | 7.8 | 0.03 | No | No |
| D | 8.1 | 0.02 | No | Sí |
| E | 5.3 | 0.01 | No | Sí |
| F | 7.5 | 0.61 | No | Sí |

<details><summary>Comprueba los tres bloqueos y el trabajo pendiente</summary>

A cumple las tres reglas, pero cuenta una sola vez. B tiene solución y gravedad crítica. F supera el umbral de EPSS. En total hay tres bloqueos. Para C, evalúa una excepción temporal con una medida de mitigación y una persona responsable. Para D, verifica que no sea posible ejecutar el código afectado en esta compilación y configuración antes de emitir una declaración VEX. Programa la corrección de E en el ciclo habitual.

</details>

## Pon a prueba lo aprendido

<!-- chapter 23 check -->

1. ¿Por qué firmar y desplegar por digest?
   <details><summary>Respuesta</summary>El digest identifica contenido específico. Una etiqueta puede cambiar entre el escaneo y el despliegue. Si se trata de un índice, verifica también la plataforma de destino.</details>

2. Una llave entró en una capa y se borró en la siguiente. ¿Se puede publicar?
   <details><summary>Respuesta</summary>Detén la publicación, revoca la llave y reconstruye la imagen sin ella. La capa anterior aún puede contener el secreto.</details>

3. ¿Qué revisarías primero entre cuarenta hallazgos graves?
   <details><summary>Respuesta</summary>Identifica los despliegues afectados, la evidencia de explotación y si el código vulnerable puede ejecutarse. Aplica la política de entrega según la probabilidad, el impacto y las correcciones disponibles.</details>

4. ¿Por qué importan tanto el escaneo como la verificación de la firma?
   <details><summary>Respuesta</summary>El escaneo informa sobre los problemas que puede detectar. La firma permite comprobar quién firmó y qué artefacto firmó. Coteja ambas evidencias con la misma entrega.</details>

5. ¿Por qué podría seguir accesible un puerto publicado con Docker pese a ufw? Propón dos soluciones.
   <details><summary>Respuesta</summary>Docker puede dirigir el tráfico antes de que ufw aplique sus reglas. Para uso en el mismo equipo, publica el puerto solo en la dirección de bucle local (127.0.0.1) o limita el reenvío con el firewall correspondiente.</details>

6. ¿Qué limita el daño si cambia inesperadamente la acción de un escáner?
   <details><summary>Respuesta</summary>Fija la acción a un commit revisado y otorga los permisos mínimos durante un plazo breve. Revisa sus dependencias y sustituye las credenciales expuestas.</details>

## Entrega el servidor de soporte

<!-- chapter 24 bridge -->

En la inmersión A probaste las decisiones del servidor. La inmersión B vincula esas pruebas con una entrega. En el [laboratorio de contenedores en inglés](../../Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD/lab/), registra el commit de origen, la plataforma, el digest de la base, la identidad de la imagen, los resultados de las pruebas, el alcance del escaneo y su fecha. Designa a quien revisará los nuevos hallazgos después del despliegue.

## Términos clave

| Término | Qué significa |
|---|---|
| DevSecOps | Seguridad integrada en cada etapa del desarrollo y la operación. |
| Imagen y contenedor | La imagen contiene los archivos y la configuración. El contenedor es una instancia en ejecución. |
| Registry (registro de contenedores) | El almacén desde donde se publican y descargan las imágenes |
| Digest | La huella digital que identifica un manifiesto o un índice de varias plataformas en el registro. Puede diferir del ID local de la imagen |
| Índice de imágenes | Lista de manifiestos. Puede incluir uno por cada combinación de sistema operativo y procesador. |
| Build multietapa | Un Dockerfile que compila en una etapa y copia solo lo necesario a una imagen final mínima |
| Gestor de secretos | El servicio que guarda llaves y contraseñas y las inyecta en tiempo de ejecución, para que nunca vivan en la imagen ni en el repositorio |
| SBOM | El inventario de componentes identificados en una imagen |
| CVE | El identificador de una falla conocida |
| CVSS | Puntuación de gravedad de una vulnerabilidad en una escala de 0 a 10. |
| KEV | El catálogo de CISA con vulnerabilidades que tienen evidencia de explotación en sistemas reales |
| EPSS | La estimación diaria de FIRST de la probabilidad de observar la explotación de una vulnerabilidad en los próximos 30 días a escala mundial |
| VEX | Evaluación de una vulnerabilidad para un producto específico. Indica si el producto está afectado, libre del problema, corregido o bajo investigación |
| Atestación y procedencia | Declaraciones firmadas sobre cómo y de dónde se construyó una imagen |
| Control de admisión | Revisión de políticas al desplegar. Si se configura para exigir firmas, puede rechazar imágenes que no pasen la verificación. |
| Punto de control (gate) | Una estación del pipeline que detiene la línea si encuentra un problema por encima del límite |
| Tráfico de salida (egress) | Conexiones salientes del contenedor que se restringen mediante una lista de destinos permitidos. |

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

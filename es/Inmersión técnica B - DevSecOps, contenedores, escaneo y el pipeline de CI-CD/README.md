# Inmersión técnica B · DevSecOps, contenedores, escaneo y el pipeline de CI/CD

[![Ver en YouTube](https://img.shields.io/badge/ver-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/aNNY7x1pb8c) [![Diapositivas](https://img.shields.io/badge/ver-diapositivas%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcripción](https://img.shields.io/badge/leer-transcripci%C3%B3n-lightgrey)](transcripci%C3%B3n/Inmersi%C3%B3n%20t%C3%A9cnica%20B%20-%20DevSecOps%2C%20contenedores%2C%20escaneo%20y%20el%20pipeline%20de%20CI-CD%20-%20transcripci%C3%B3n.txt) [![Investigación](https://img.shields.io/badge/leer-investigaci%C3%B3n%20%28ingl%C3%A9s%29-blue)](../../Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD/research-brief.md)

<a href="https://youtu.be/aNNY7x1pb8c"><img src="thumbnail.png" width="560" alt="Ver Inmersión técnica B: DevSecOps, contenedores, escaneo y el pipeline de CI/CD"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/es/sessions/b/">Lección</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/b/playground/">Simulador</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/b/summary.pdf">Resumen (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/es/sessions/b/worksheet.pdf">Ejercicios y respuestas (PDF)</a></sub>

**Duración:** 23:39 · **Para:** Quienes construyen y revisan · **Versión en aula:** 120 minutos

Sigue el recorrido del servidor ticket-desk desde el código hasta su publicación en un contenedor. Aprende a mantener las credenciales fuera de la imagen, decidir qué hallazgos deben detener la entrega y verificar que despliegues la misma imagen que aprobaste.

## Vas a aprender

- DevSecOps: seguridad en cada etapa, no un solo punto de control (gate) al final; llevar la seguridad al inicio (shift left) y seguir vigilando hasta producción
- Imágenes, contenedores y registries (registros de contenedores), y por qué el digest, no la etiqueta, es la identidad real
- Dónde corren los contenedores: laptop, un solo servidor, contenedores serverless, Kubernetes, el edge (borde de la red) y redes aisladas de internet (air-gapped), y quién parcha qué
- Cómo endurecer un Dockerfile: base mínima fijada, build multietapa, sin secretos y sin root
- Dónde viven los secretos: nunca en la imagen ni en el repositorio; gestores de secretos, identidad de la carga de trabajo con OIDC e inyección en tiempo de ejecución
- Los tipos de escaneo (secretos, SAST, SCA, IaC, imagen, SBOM, DAST) y las herramientas de código abierto y comerciales para cada uno
- Un triaje que funciona: primero KEV, luego EPSS, luego los críticos con corrección, y VEX para lo que no aplica
- Firma, atestaciones y control de admisión (Cosign, SBOM, procedencia, Kyverno)
- Un ejemplo comentado de un pipeline de GitHub Actions, y por qué se fijan las actions por SHA de commit completo
- Firewalls y controles de red: WAF, firewalls de nube y de host, la trampa de Docker y ufw, NetworkPolicy y listas de permitidos para el tráfico de salida (egress)
- Puntos de control específicos de IA: modelos y prompts fijados, evals, escaneo de MCP y skills, y control de salida

## La regla de oro

> **Fija todas las versiones. Escanea antes de publicar. Firma y publica el mismo digest.**

El digest es la huella digital del contenido. Verifica que la firma, el informe del escaneo y el despliegue correspondan al mismo digest.

## Ideas clave

- DevSecOps significa seguridad en cada etapa, no un solo punto de control al final: lleva la seguridad al inicio y sigue vigilando hasta producción.
- Una etiqueta puede apuntar a otra compilación. Guarda el digest del manifiesto aprobado. Si usas un índice para varias plataformas, revisa la imagen de cada arquitectura que vayas a desplegar.
- Endurece la imagen (base mínima fijada por digest, build multietapa, sin root) y mantén los secretos fuera de las imágenes y los repositorios: inyéctalos en tiempo de ejecución desde un gestor de secretos. Si copias una llave a una capa de la imagen, borrarla en otra capa no elimina la copia original.
- Usa varios escáneres y luego haz el triaje por riesgo real: considera la evidencia de explotación (KEV), la probabilidad estimada (EPSS), la gravedad, la exposición y las correcciones disponibles. El laboratorio propone una política de ejemplo.
- Firma y atestigua el digest, verifícalo en la admisión y promueve el mismo digest de staging a producción, nunca reconstruido. Fija las actions de CI a SHAs de commit completos, porque tu escáner también es una dependencia.
- Firewalls: denegar por defecto en ambas direcciones, capa por capa. En Linux, el tráfico que reenvía Docker puede pasar por alto las reglas de ufw, y las cargas de IA solo deben llegar a la API del LLM y a los backends aprobados, con una lista de permitidos para el tráfico de salida.

## Términos clave

| Término | Qué significa |
|---|---|
| DevSecOps | Seguridad integrada en cada etapa del desarrollo y la operación, no una revisión al final |
| Imagen y contenedor | La imagen es la caja sellada con tu código y sus dependencias; el contenedor es esa imagen corriendo |
| Registry (registro de contenedores) | El almacén desde donde se publican y descargan las imágenes |
| Digest | La huella digital que identifica un manifiesto o un índice de varias plataformas en el registro. Puede diferir del ID local de la imagen |
| Build multietapa | Un Dockerfile que compila en una etapa y copia solo lo necesario a una imagen final mínima |
| Gestor de secretos | El servicio que guarda llaves y contraseñas y las inyecta en tiempo de ejecución, para que nunca vivan en la imagen ni en el repositorio |
| SBOM | El inventario de componentes identificados en una imagen |
| CVE | El identificador de una falla conocida |
| KEV | El catálogo de CISA con vulnerabilidades que tienen evidencia de explotación en sistemas reales |
| EPSS | La estimación diaria de FIRST de la probabilidad de observar la explotación de una vulnerabilidad en los próximos 30 días a escala mundial |
| VEX | Evaluación de una vulnerabilidad para un producto específico. Indica si el producto está afectado, libre del problema, corregido o bajo investigación |
| Atestación y procedencia | Declaraciones firmadas sobre cómo y de dónde se construyó una imagen |
| Control de admisión | La revisión en el clúster que solo deja correr imágenes firmadas y verificadas |
| Punto de control (gate) | Una estación del pipeline que detiene la línea si encuentra un problema por encima del límite |
| Tráfico de salida (egress) | Las conexiones que salen de tu contenedor; se limitan con una lista de permitidos |

## Pruébalo

Un ejercicio de autoestudio de 20 minutos, basado en el ejercicio del video (capítulo 21:13). Consulta las partes 3 y 4 del [laboratorio en inglés](../../Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD/lab/). Solo necesitas un editor de texto. No construyas la imagen del ejemplo con errores.

1. **Encuentra los problemas (12 minutos).** Lee el Dockerfile y el pipeline del ejercicio y encuentra al menos ocho problemas. Revisa la etiqueta de la imagen base, lo que se copia adentro, dónde vive la llave y con qué usuario corre la app. Luego revisa cómo está fijada la action, el orden del push y del escaneo, y qué pasa cuando el escaneo falla. Una pista: fíjate bien en `|| true`. Nombra una corrección para cada problema.
2. **Haz el triaje (8 minutos).** Aplica la política de la diapositiva a los seis hallazgos: bloquea todo lo que esté en KEV, todo lo que tenga un EPSS de 0.1 o más, y cualquier crítico con corrección. Si todavía no hay corrección, escribe una excepción con fecha límite y un responsable. Si verificaste que el código vulnerable es inaccesible, documenta la evidencia con VEX.
3. **Decide si autorizas el despliegue.** El informe corresponde al digest A, pero el despliegue usa el digest B. Ambos provienen del mismo cambio de código. ¿Puedes aprobar B?

**Comprueba tu resultado.** La política del ejercicio bloquea los hallazgos A, B y F. Si los digests difieren, detén el despliegue. Usa la imagen verificada con el digest A o repite las pruebas para B y guarda los resultados. Compartir el mismo código fuente no garantiza que las imágenes sean idénticas.

## Pon a prueba lo aprendido

Las seis preguntas de repaso de la guía maestra. Intenta responder antes de abrir cada respuesta.

1. ¿Por qué firmar y desplegar por digest y no por etiqueta?
   <details><summary>Respuesta</summary>La etiqueta puede cambiar de destino. Verifica que la firma provenga de quien esperas y que tanto la firma como el informe de escaneo indiquen el digest que vas a desplegar.</details>
2. Se agregó una llave en un paso y se borró en el siguiente. ¿Es seguro publicar la imagen?
   <details><summary>Respuesta</summary>No. Si se copió una llave a una capa, ahí queda aunque la borres en otra. Rótala ya, reconstruye con inyección en tiempo de ejecución o montajes de secretos de build, y agrega escaneo de secretos.</details>
3. Un escaneo muestra 40 hallazgos HIGH. ¿Qué corriges primero?
   <details><summary>Respuesta</summary>Primero KEV, luego EPSS alto, luego críticos y altos con corrección, enfocándote en lo que de verdad corre. Documenta con VEX lo que puedas demostrar e investiga los casos pendientes. Muchas veces una imagen base mínima más nueva es la corrección más rápida.</details>
4. Escaneo contra firma: ¿por qué necesitas ambos?
   <details><summary>Respuesta</summary>El escaneo busca problemas conocidos. Al verificar la firma compruebas quién firmó ese digest. Verifica por separado la procedencia y el informe del escaneo. Una firma válida por sí sola no demuestra que la imagen haya pasado las pruebas.</details>
5. ufw niega lo entrante, pero un puerto publicado con `docker run -p` sigue accesible. ¿Por qué? Da dos correcciones.
   <details><summary>Respuesta</summary>En Linux, Docker puede reenviar el tráfico antes de que ufw procese la entrada local. Publica el puerto solo en localhost cuando sea posible. Si necesitas acceso externo, restringe el reenvío en el firewall del servidor. Docker ofrece la cadena DOCKER-USER con iptables y usa tablas separadas con nftables.</details>
6. Secuestraron la GitHub Action de un escáner. ¿Qué dos controles limitan el daño?
   <details><summary>Respuesta</summary>Fijar las actions a SHAs de commit completos (y las imágenes de los escáneres por digest), y mantener CI con mínimo privilegio: credenciales OIDC de vida corta, permisos mínimos y rotación rápida de secretos.</details>

## Para leer más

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

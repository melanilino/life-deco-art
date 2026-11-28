# Imagen de respaldo, destino y permisos

## Actualización vigente — activación autorizada completada

El destino privado y las dos identidades ya existen; los roles mínimos se asignaron y verificaron con la identidad real del job. Imagen publicada únicamente en Registry privado por digest `sha256:e02c066ef7ee39a5cef215de961dda45e1c6eb5d2ce95dff8587fd9e8ded0a31`, 62.546.065 bytes. El OCI local se transfirió con huella verificada y se adaptó al formato de archivo aceptado por Docker, conservando/verificando las capas y fuentes. Docker real comprobó usuario, código y modo deshabilitado; Cloud Run comprobó ejecución, copia y recuperación de seis archivos/209.381 bytes. Calendario diario 05:00 dominicana activo y probado dos veces sin sobrescribir. PITR y calendarios Firestore activos, primera copia nativa READY. [Informe operativo completo y pendientes](estado-cierre-hub-20261128.md).

Costo actualizado **USD 0,15–0,18/mes** bajo los supuestos documentados. El Hub no se publicó, sin commit ni push a GitHub. La siguiente sección conserva el antecedente previo a esa autorización; sus afirmaciones de recursos no creados y costo anterior ya no describen el estado actual.

## Antecedente — preparación local antes de activar

28 de noviembre de 2026, America/Santo_Domingo. Solo construcción y ensayo locales y lectura de consola. Ningún recurso o permiso cloud creado/modificado; sin activar respaldos, publicar imagen, commit, push o despliegue. Diseño y datos reales intactos.

## Imagen construida y comprobada

Artefacto local: `.tools/backup-oci-f52f3756512e4a698a4c8b88e49bd362/hub-backup.oci.tar`. Es una imagen OCI `linux/amd64`, ensamblada con Python y tar existentes en Ubuntu/WSL, capas oficiales de Node y los tres módulos del proceso. No se instaló software ni se empleó Cloud Build. Se verificaron hashes y tamaños de todas las capas y coincidencia de los módulos con el repositorio. El Dockerfile queda fijado a la misma base; no se modificaron módulos de aplicación.

| Identificador | Valor |
|---|---|
| Base Node 24 Alpine | `sha256:d8d97e479cdc64f052f81f129362168717c59783ade8dcc1abd22e1cca8dbd7c` |
| Manifiesto de imagen OCI | `sha256:e91be3b068de260dabd2d076df7a1c4cb7863e9c97a3edf1e591d462e17613a0` |
| SHA-256 del archivo tar | `9bccdede8a59b2c4b12511d23d07beb2d82b59ce13bbf51c2f84e91a0bd071a4` |
| Capas comprimidas y metadatos referenciados | 62.547.097 bytes |
| Capas sin comprimir | 174.567.424 bytes, 0,162579 GiB |
| Archivo OCI tar | 62.566.400 bytes |

Se ejecutó el entrypoint/comando de la imagen, usando su sistema de archivos Linux, Node v24.22.3 y UID 1000. **Siete comprobaciones superadas:** integridad OCI/fuentes; comando deshabilitado por defecto; recuperación diaria/semanal con igualdad de bytes; repetición sin sobrescribir; interrupción/reanudación; originales intactos; comando exacto contra API local sintética. Seis archivos ficticios, 209.409 bytes. El ensayo de domingo registró 3 listados, 24 metadatos, 12 rewrite, 6 lecturas JSON y 3 creaciones JSON; duración local 1.656 ms, que no representa tiempo facturable cloud.

Evidencia local: `.tools/backup-image-latest.json`, `.tools/backup-image-verification.json`, `.tools/backup-image-verify.log`. El verificador se conserva en `.tools/verify-backup-oci.py`. La ejecución empleó chroot y una API en loopback, sin credenciales reales. Los enlaces simbólicos absolutos de la extracción local se normalizaron dentro del sistema de archivos; las capas OCI originales conservan sus hashes. No se afirma aislamiento de red/cgroups de Docker ni compatibilidad operativa ya probada en Cloud Run. No se ejecutó una restauración real.

La verificación local complementa las 329 pruebas generales y cuatro de Storage emulado previamente superadas; no sustituye IAM, ciclo de vida, facturación ni precondiciones efectivas del proveedor.

## Destino: comprobado lo existente y definido lo propuesto

En la consola del proyecto `lifedecoart-hub`, la lista de Storage mostró un único bucket, `lifedecoart-hub.firebasestorage.app`, en `us-east1`, Regional, no público y acceso uniforme. No se observó bucket de respaldo. Las cuentas de servicio mostraron la cuenta administrativa de Firebase, sin claves, y ninguna cuenta dedicada al respaldo. No se alteraron roles ni se abrieron claves.

**Destino propuesto concreto: `gs://lifedecoart-hub-backup-private`. No existe en el proyecto consultado, no se ha reservado y su disponibilidad global deberá confirmarse al crearlo con autorización.** Región `us-east1`, clase Standard, acceso uniforme, prevención de acceso público enforced, versionado desactivado, borrado recuperable siete días y sin otra política de retención. Ciclo de vida exclusivamente para copias: `daily/` a 30 días y `weekly/` a 84 días. Sin CORS público, enlaces públicos ni tokens de descarga heredados. Las reglas de limpieza todavía no están activas.

## Permisos mínimos que se prepararían

| Identidad propuesta, todavía no creada | Recurso | Permisos |
|---|---|---|
| `hub-backup-worker@lifedecoart-hub.iam.gserviceaccount.com` | Bucket original | `storage.buckets.get`, `storage.objects.list`, `storage.objects.get` |
| Misma identidad | Solo bucket de respaldo | `storage.buckets.get`, `storage.objects.get`, `storage.objects.create` |
| `hub-backup-scheduler@lifedecoart-hub.iam.gserviceaccount.com` | Solo el futuro job `hub-backup-files` en `us-east1` | `run.jobs.run` |

Usar asignaciones específicas por recurso, mediante roles personalizados mínimos donde corresponda; no conceder Storage Admin o Editor al worker. No añadir delete, update, IAM, acceso a CMS, Firestore, Auth, secretos, correo o Tasks. La cuenta administrativa existente tiene permisos amplios y **no se reutilizaría**. La identidad del publicador, el agente de Scheduler y la lectura de Artifact Registry requieren revisión al preparar la activación; no conceder Service Account User/Token Creator globales por comodidad. No se activaron APIs para probarlos.

Se confirma el diseño de permisos y la ausencia observada del destino/identidades dedicadas, **no permisos efectivos ya otorgados**. Las identidades y recursos aún inexistentes impiden probar hoy su autorización real. Debe verificarse posteriormente que la copia funciona y que borrar o escribir el origen resulta denegado, usando un entorno de ensayo autorizado.

## Coste actualizado

Volumen real previamente observado: Firestore con índices 550,711 KiB y seis archivos activos, unos 210.000 bytes. Sin deducir cuotas gratuitas ni asumir descuentos. Retención: 30 diarias y 12 semanales; PITR; margen de manifiestos/borrado recuperable. Una imagen retenida, calendario diario y job 1 CPU/0,5 GiB.

| Concepto | USD/mes modelados |
|---|---:|
| Firestore + archivos, manifiestos y operaciones | 0,002906 |
| Scheduler | 0,100000 |
| Cloud Run, un minuto diario mínimo facturable | 0,034699 |
| Margen de Artifact Registry: 0,162579 GiB medidos sin comprimir × USD 0,10 | 0,016258 |
| **Escenario de un minuto** | **0,153863; redondeo conservador USD 0,16** |
| **Escenario de dos minutos** | **0,188562; redondeo USD 0,19** |

Se sustituye la suposición anterior de imagen de 0,25 GiB por el tamaño local medido. Para presupuestar se utiliza el tamaño sin comprimir como margen; no se afirma haber medido bytes facturados por Registry, ya que no se subió la imagen. No hubo cargo de Cloud Build en esta construcción local. Las duraciones cloud siguen siendo supuestas: reintentos, logs, más imágenes/versiones, crecimiento, impuestos, transferencia externa y cobertura separada de accesos pueden incrementar la factura. **USD 0,16–0,19/mes es un escenario, no un tope garantizado ni una factura real.**

Fuentes oficiales: [Firestore](https://cloud.google.com/firestore/pricing), [Storage](https://cloud.google.com/storage/pricing), [Cloud Run](https://cloud.google.com/run/pricing), [Scheduler](https://cloud.google.com/scheduler/pricing), [Artifact Registry](https://cloud.google.com/artifact-registry/pricing). Formato: [especificación OCI](https://specs.opencontainers.org/image-spec/manifest/).

## Pendientes y avance

La preparación de la imagen queda resuelta en local. A04 requiere autorización posterior para crear destino e identidades, configurar copias nativas/PITR, publicar la imagen y validar primera copia y recuperación aislada con el proveedor, permisos y duración reales. También mantiene recuperación privada de accesos/configuración y copia fuera del proyecto; este worker solo automatiza archivos activos. No activar Marketing para comprobarlo.

A02 conserva los enlaces por decisión de la propietaria. A08/A15/A16 mantienen candidato limpio, permisos/configuración efectivos y publicación/protección remota pendientes. A01 conserva cierre local. **Avance global orientativo: 97 %, mantenido hasta verificar lo operativo; no es un conteo de pruebas ni garantía de producción.** No falta autorización para más cambios locales identificados en esta imagen; lo pendiente es operativo y no se ejecuta por la instrucción vigente.

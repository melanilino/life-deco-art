# Respaldo de archivos del Hub — deshabilitado por defecto

Proceso separado de la web/CMS, sin dependencias nuevas. No tiene endpoint HTTP, correo, Tasks, restauración, borrado ni actualización del origen. Por defecto termina con `BACKUP_DISABLED` antes de conectar.

**Estado operativo al 28 de noviembre de 2026:** por autorización expresa se activó el job privado `hub-backup-files` y calendario `hub-backup-files-daily` a las 05:00 `America/Santo_Domingo`, en `us-east1`. Destino `lifedecoart-hub-backup-private`. Imagen fijada por digest `sha256:e02c066ef7ee39a5cef215de961dda45e1c6eb5d2ce95dff8587fd9e8ded0a31`. Fuente, privacidad/retención, primera copia, recuperación en memoria e IAM real verificados; dos repeticiones del calendario sin sobrescribir. [Estado completo y límites de cobertura](../../docs/estado-cierre-hub-20261128.md). El modo cloud está en el entorno del job, no como valor predeterminado de este código. No se publicó la web.

## Ensayo local

Desde la raíz: `node --test tests/hub-backup.test.mjs` y `node tests/firebase/backup-run.mjs`. El segundo arranca/detiene Storage en `127.0.0.1:9199`, proyecto `demo-lda-backup`, sin credenciales reales. No ejecutar en paralelo con otros emuladores. Se verifican huellas antes/después del ensayo. Los bytes sintéticos recuperados se comparan por SHA-256.

## Contrato operativo

- El inventario lista todas las páginas de objetos activos, aunque no tengan referencia del Hub; incluye archivados del Hub. No exporta generaciones antiguas u objetos ya borrados del proveedor.
- Congela generaciones, metageneraciones, checksums y metadatos originales. Copia con `rewrite` y precondición de destino nuevo; comprueba tamaño, CRC32C y MD5 cuando existe. No sustituye una generación desaparecida por la nueva silenciosamente.
- El plan es privado. Los payloads no heredan `firebaseStorageDownloadTokens`; los metadatos originales completos, incluidos esos tokens si existen, se conservan únicamente en plan/manifiesto privados. No publicarlos ni imprimirlos.
- Relee el origen antes de declarar completa cada capa. No garantiza una transacción global entre Storage y Firestore: identifica versiones concretas verificadas en un intervalo.
- Publica `complete.json` al terminar la diaria y, el domingo dominicano, la semanal. La semanal es autónoma después de vencer el plan diario. Si falla una capa, no se declara completa; una diaria ya confirmada conserva su validez aunque falle la semanal.
- Las invocaciones cloud del mismo día comparten `scheduled` por defecto. Los reintentos verifican lo confirmado y reanudan lo faltante, sin sobrescribir. Un override del identificador debe ser una decisión explícita del operador, no una cadena aleatoria por reintento.
- Solo imprime cantidades, bytes, tipos de petición, duración y códigos de error controlados. No imprime nombres, tokens, claves o cuerpos del proveedor.

## Contrato de configuración operativa

Cloud Run Job configurado en `us-east1`: una tarea, paralelismo uno, 1 CPU, 512 MiB, timeout 120 segundos y un reintento. Un Scheduler diario a las 05:00 `America/Santo_Domingo`, con OAuth a la API de ejecución de Jobs, identidad con permiso de invocar solo ese job. Sin endpoint público ni secreto de Marketing reutilizado.

Variables del job: `BACKUP_MODE=cloud`, `GOOGLE_CLOUD_PROJECT=lifedecoart-hub`, `BACKUP_SOURCE_BUCKET=lifedecoart-hub.firebasestorage.app` y `BACKUP_DESTINATION_BUCKET=lifedecoart-hub-backup-private`. `CLOUD_RUN_JOB`/`CLOUD_RUN_EXECUTION` vienen del runtime. Se usa identidad del metadata server, sin claves JSON, Firebase CLI o credenciales locales como fallback.

Permisos mínimos: origen `storage.buckets.get` y `storage.objects.list/get`; destino `storage.buckets.get` y `storage.objects.get/create`. Sin borrar, actualizar, cambiar IAM ni acceder a Firestore, CMS, Auth, Gmail, Tasks o secretos. El transporte también bloquea escrituras al origen.

Antes de escribir en cloud exige ambos buckets en `us-east1`, destino Standard/Regional, acceso uniforme y prevención de acceso público `enforced`, versionado desactivado, sin otra política de retención y borrado recuperable de siete días. Exige exactamente dos reglas de ciclo de vida: Delete con `age=30,matchesPrefix=["daily/"]` y Delete con `age=84,matchesPrefix=["weekly/"]`. **Estas reglas se activaron con autorización y afectan únicamente al destino de copias.** El worker no borra objetos. El borrado recuperable agrega hasta siete días antes de purga efectiva.

Límites iniciales revisables: 10.000 objetos activos y 1 GiB por inventario. Superarlos produce error, no truncamiento. No garantizan que cualquier inventario quepa en memoria/timeout.

El Dockerfile fija Node 24 Alpine por digest y usuario sin privilegios, con modo deshabilitado. Su contexto de construcción debe ser **solo este directorio**; copia únicamente `*.mjs`, no el repositorio ni credenciales. Se ensambló una imagen OCI local con capas oficiales verificadas y se ejecutó en Linux con UID 1000. Después se verificó el mismo código en Docker real sin red y se publicó la imagen privada para el job autorizado. Cloud Run confirmó copia, permisos y recuperación en memoria. [Artefacto, destino y permisos](../../docs/respaldo-imagen-permisos.md).

## Recuperación y límites

Elegir un `complete.json`, comprobar esquema, hashes, cantidad y generación/checksum de cada payload; recuperar primero en un destino aislado autorizado. La presencia de `plan.json` o payloads no demuestra copia completa. No restaurar por defecto tokens revocados después de la copia. Restauración real y tratamiento de datos requieren revisión separada.

Este proceso cubre archivos activos. Firestore/PITR usa el calendario nativo separado; Auth, secretos, permisos/configuración y una copia fuera del proyecto mantienen su procedimiento privado. No se presenta como recuperación integral de la cuenta.

El emulador no reproduce IAM/facturación ni todas las precondiciones JSON API. Las peticiones se verificaron unitariamente y el flujo de bytes/HTTP en Storage emulado; la primera ejecución cloud, sus permisos y bytes recuperados también se comprobaron con autorización. La restauración Firestore y la cobertura privada/externa restante conservan sus etapas separadas. Véase `docs/estado-cierre-hub-20261128.md`.

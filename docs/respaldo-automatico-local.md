# Respaldo automático — preparación y pruebas

## Actualización vigente: respaldo activo y verificado con el proveedor

La propietaria autorizó activar los respaldos: bucket privado, identidades mínimas, imagen, job y calendario ya activos. Seis archivos reales/209.381 bytes recuperados en memoria y comparados por SHA-256; permisos reales comprobados y dos invocaciones del calendario sin sobrescritura. PITR, calendarios nativos y primera copia Firestore READY confirmados. Falta ensayo de restauración de esa copia en otra base y cobertura privada/externa restante. [Estado completo, costo actualizado y límites](estado-cierre-hub-20261128.md).

Candidato limpio: **386 pruebas, cero fallos**; costo de referencia actualizado **USD 0,15–0,18/mes**, preparación global estimada **98 %**. Sin publicación del Hub, cambios de diseño, registros/archivos originales alterados, correos, commit ni push a GitHub. Los apartados siguientes documentan la etapa local anterior.

## Antecedente: imagen verificada localmente

La imagen OCI ya está construida con capas oficiales verificadas y Dockerfile fijado por digest. Siete comprobaciones superadas con su sistema de archivos Linux, entrypoint/comando y UID 1000; no es validación de Docker/cgroups, Cloud Run o permisos reales. [Artefacto y evidencia, destino, permisos y coste actualizado](respaldo-imagen-permisos.md).

Coste revisado con tamaño medido: **USD 0,16–0,19/mes**, condicionado a uno/dos minutos diarios, volumen actual y sin deducir gratuidades. No se subió la imagen ni creó destino/identidades. Esas comprobaciones operativas requieren autorización posterior. **Avance global orientativo mantenido en 97 %.** Las afirmaciones siguientes de imagen pendiente y tamaño supuesto de 0,25 GiB se conservan como antecedentes, sustituidas por esta actualización.

28 de noviembre de 2026. Autorizado preparar/probar antes de activar nada. Rama `codex/auditoria-tanda-1`. Sin diseño alterado, datos reales, servicios activados, dependencias nuevas, commit, push o despliegue.

## Implementación

| Archivo | Cambio | Riesgo/límite |
|---|---|---|
| `scripts/hub-backup/backup.mjs` | Inventario congelado, generaciones, checksums, copia diaria/semanal, manifiestos, reintentos y concurrencia | No es transacción global con Firestore; cambios durante la copia impiden declarar esa capa completa |
| `scripts/hub-backup/storage.mjs` | JSON API sin SDK nuevo, precondiciones, verificación previa de privacidad/retención y destino separado | IAM y todas las precondiciones reales no se acreditan con emulador |
| `scripts/hub-backup/run.mjs` | Comando deshabilitado por defecto, solo demo local o runtime cloud explícito, salida sin secretos | Modo cloud sin activar; sin credenciales locales como alternativa |
| Dockerfile y README del proceso | Contexto mínimo, usuario sin privilegios y propuesta operativa | Imagen no construida: no hay Docker disponible. Tamaño real/digest y arranque pendientes; no se usó un build remoto pagado |
| `tests/hub-backup.test.mjs` | 19 pruebas de protocolo, configuración, fallos y concurrencia | Mocks no equivalen a IAM del proveedor |
| `tests/firebase/backup.test.mjs`, `backup-run.mjs`, `firebase.backup.json` | Cuatro ensayos reales de HTTP/bytes en Storage demo, guardas de proyecto y huellas | No prueban retención o facturación cloud |
| Workflow/hook preparados y prueba del gate | Incluyen el nuevo ejecutor | No se publicaron ni ejecutaron en GitHub |
| `.vercelignore` | Excluye proceso/configuración local del sitio | No se incorpora al runtime de la web |

El origen solo se lee; no se borran, sobrescriben o revocan sus objetos/tokens. Los payloads de copia no heredan tokens de descarga; sus metadatos originales quedan en manifiestos privados, nunca logs o informes. La limpieza futura exige política autorizada únicamente en el bucket de copias. [Operación y permisos exactos](../scripts/hub-backup/README.md).

## Pruebas válidas

**329 pruebas generales superadas**, incluidas 19 nuevas del respaldo, y **cuatro de Storage emulado**, cero fallos. Evidencia: `.tools/backup-all-unit.log`, `.tools/backup-emulator.log`, `.tools/backup-measurements.json`.

- Seis archivos sintéticos de 209.409 bytes: SHA-256 de cada archivo recuperado coincide y el origen conserva sus metadatos. Incluye nombres/carpetas y caracteres especiales.
- Copias diaria/semanal según fecha dominicana; antes de medianoche local no confunde el domingo UTC con el día semanal.
- Interrupción sin manifiesto completo, reanudación, repetición sin sobrescrituras y dos invocaciones concurrentes sobre el mismo plan.
- Rechazo de checksum incorrecto, token heredado en payload, cambio del origen, copia sustituida, plan/manifiesto alterados y límites excedidos.
- Paginación, cursor repetido, precondiciones de generación/creación, errores sin cuerpo sensible y bloqueo de escrituras al origen.
- Modo cloud simulado: rechazo de destino público, retención/región/versionado incompatibles; no se afirma por ello que estén configurados realmente.
- Comando Node separado contra Storage demo, sin nombres ni tokens en su salida. Sin Gmail, Tasks, motor de Marketing o restauración de producción.

La última ejecución del motor de domingo tardó unos **144 ms localmente**, sin arranque de contenedor ni IAM real. No es tiempo cloud ni permite facturar milisegundos: el presupuesto mantiene el mínimo de un minuto por ejecución de Jobs. Se corrigió la búsqueda del Java ya existente y una expectativa del orden del fixture antes de contar resultados válidos.

## Coste revisado

Se conserva la medida real anterior: Firestore con índices 550,711 KiB y archivos activos aproximadamente 210.000 bytes. Tarifas `nam5` verificadas: respaldo USD 0,03/GiB-mes y PITR USD 0,18/GiB-mes. [Firestore](https://cloud.google.com/firestore/pricing).

Peticiones medidas del domingo: **3 listados, 24 lecturas de metadatos de objetos, 12 rewrite, 6 lecturas JSON y 3 creaciones JSON**. El preflight cloud añadiría dos lecturas de buckets. Día ordinario: 2 listados, 12 lecturas de metadatos, 6 rewrite, 4 lecturas JSON y 2 creaciones JSON. Se incluyen verificaciones y manifiestos, no solo seis subidas.

A 30,4375 días y 4,3482 domingos por mes, 42 copias retenidas, margen de 16 KiB de plan/manifiesto por copia y ocho copias equivalentes recuperables:

| Componente | USD/mes aproximados, sin deducir gratuidades |
|---|---:|
| Firestore: 30 diarias + 12 semanales + PITR | 0,000756 |
| Payloads y margen de manifiestos | 0,000177 |
| Borrado recuperable estimado del destino | 0,000034 |
| Operaciones de Storage, incluido preflight | 0,001939 |
| Un calendario Scheduler | 0,100000 |
| Cloud Run: un minuto diario facturable, 1 CPU/0,5 GiB | 0,034699 |
| Imagen: **supuesto no medido de 0,25 GiB** | 0,025000 |
| **Escenario de un minuto** | **0,162605 ≈ USD 0,17/mes** |
| **Escenario de dos minutos** | **0,197304 ≈ USD 0,20/mes** |

Se confirma la **estimación revisada de USD 0,17–0,20/mes bajo esos supuestos**, no una factura o máximo garantizado. Datos y operaciones tienen evidencia; tiempo/tamaño del contenedor siguen siendo supuestos. Los manifiestos sintéticos midieron unos 2,6 KiB para el plan y 3,6 KiB por finalización; el margen de 16 KiB es para el inventario actual.

Fuentes: [Storage](https://cloud.google.com/storage/pricing-examples), [Cloud Run](https://cloud.google.com/run/pricing), [Scheduler](https://cloud.google.com/scheduler/pricing), [Artifact Registry](https://cloud.google.com/artifact-registry/pricing). Una construcción hipotética de cinco minutos a USD 0,006/min añadiría USD 0,03 por construcción, sin asumir gratuidad. [Cloud Build](https://cloud.google.com/build/pricing). No se generó ese cargo.

No incluye impuestos, transferencia/copia externa, uso ordinario del Hub, generaciones ya borradas o procesos de Auth/secretos. Reintentos, arranques largos, mayor imagen, logs y crecimiento pueden elevarlo; no se ha supuesto cuota gratuita disponible. Una imagen de 1 GiB añadiría unos USD 0,075/mes al escenario. Una alerta de USD 1 notifica, no corta el gasto.

## Pendiente antes de activar

1. Aprobar presupuesto orientativo y destino privado, con sus retenciones. No se ha creado bucket, rol, calendario, build o job ni activado PITR.
2. Construir/verificar la imagen en un entorno autorizado, fijar su digest y medir tamaño. El comando Node pasó; el contenedor no se presenta como probado.
3. Verificar IAM, privacidad, retención y primera copia/recuperación del proveedor tras autorización expresa. El emulador no reproduce plenamente IAM o precondiciones de `rewrite`; sus parámetros se verificaron unitariamente.
4. Configurar aparte copias nativas/PITR de Firestore. El worker no configura la base ni respalda automáticamente Auth/secretos.
5. Mantener recuperación privada de accesos/configuración y copia fuera del proyecto; sin reactivar Marketing o sobrescribir bajas/entregas.

**A04: proceso implementado/probado localmente; cierre operativo pendiente.** A02 mantiene conservación temporal de enlaces; A08/A15/A16, verificaciones reales/publicación pendientes. **Avance global orientativo: 97 %**, mantenido hasta comprobar lo operativo, sin garantía de producción.

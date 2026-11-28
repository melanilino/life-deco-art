# Estado de cierre del Hub — 28 de noviembre de 2026

## Cierre completado — 28 de noviembre de 2026

**100 % del alcance de cierre acordado para el Hub.** Publicación y limpieza ejecutadas, guardado real de configuración comprobado, archivos conservados/descargados y respaldo recuperable verificado. Diseño y funciones conservados; sin correos ni automatizaciones activados para probar.

La propietaria delegó el criterio tras conocer las cuatro protecciones concretas de main. Se activaron y releyeron: `hub-tests` obligatorio, rama actualizada antes de integrar, exigencia también a administradores, borrado y push forzado deshabilitados. A16 queda cerrado para este alcance. El rechazo inicial de revisión automática quedó resuelto con esa decisión posterior; no se eludió.

Las menciones inferiores a autorización pendiente son antecedentes anteriores a esta confirmación. A02 conserva la excepción explícita de seis enlaces; CMS y mejoras opcionales fuera del alcance no se presentan como trabajo pendiente del cierre del Hub. «Listo para usar» no constituye una garantía de cero errores futuros.


## Publicado y verificado — 28 de noviembre de 2026

La propietaria autorizó publicación y limpieza. **El Hub está publicado y el inicio limpio comprobado en producción.** Commit `c0cd7563f845cd3ba1f276237dc8b90856b6b035`, Vercel `dpl_5JLtJWpjtJr664PvzBbDxh2dskCR` READY, dominio oficial confirmado. Suite completa GitHub en success antes de integrar; 394 pruebas locales superadas.

Se eliminaron atómicamente 84 documentos de trabajo, se conservaron acceso/configuración y seis archivos originales, y se inicializaron contrato financiero 2 y consultas esquema 2. Guardado real de configuración confirmado desde la interfaz sin inventar ventas: versión 45, una entrada legítima de historial administrativo, cero registros de negocio y cuatro contadores en cero. Imágenes/PDF descargados correctamente; acceso sin autenticación ni token rechazado. Sin correos enviados ni automatizaciones activadas para probar. Reglas CMS, cambios previos ajenos y prototipos no publicados.

[Informe de publicación y estado por hallazgo](publicacion-hub-20261128.md). A16 conserva únicamente la autorización pendiente para proteger permanentemente main: la revisión automática rechazó añadir esas restricciones sin confirmación exacta. El workflow ya está publicado y funciona. No se afirma protección de rama ni cierre de esa decisión todavía. Esta actualización sustituye los estados inferiores de «sin publicar», «limpieza pendiente» y «98 %», que se conservan como antecedentes.


## Cierre vigente — inicio limpio autorizado, 28 de noviembre de 2026

La propietaria autoriza vaciar todos los registros de trabajo actuales. **La preparación local está terminada; falta la ventana de publicación autorizada y su verificación final.** No se ejecutó la limpieza en la base original. Se conservarán diseño, secciones, funciones, acceso, configuración y recursos de marca. No se añaden tareas opcionales como requisito para terminar.

**394 pruebas superadas, cero fallos**, en candidato limpio sin cambios ajenos de CMS/login ni prototipos: 336 generales, 26 Hub, 18 contrato financiero, 5 CMS, 5 recuperación y 4 respaldo. Restauración real a base aislada completada: 86 documentos iguales. Limpieza ensayada allí: 84 documentos eliminados, contadores en cero, contrato 2, marca y acceso conservados; originales sin cambios. La inicialización final del marcador de consultas se verificó después en emulador.

[Plan único de cierre y evidencias](cierre-publicacion-hub.md). Esta decisión sustituye los pendientes anteriores de migración de registros de prueba y copia externa como requisitos de publicación. A01: listo localmente, inicio limpio ensayado; A04: respaldo automático y restauración aislada verificados; A02: excepción de seis enlaces conservada por decisión de la propietaria. A08/A15/A16 y demás cambios preparados requieren los controles reales de la ventana de publicación; no se declaran desplegados. A13 usa inicialización vacía, solo después de backend compatible y solicitudes antiguas terminadas.

Sin commit, push, integración, despliegue web ni publicación de reglas. No se enviaron correos ni se dispararon tareas de Marketing para probar. La cifra anterior «98 %» queda sustituida por este estado verificable: **preparación terminada; publicación y comprobación en producción pendientes**. Las secciones inferiores son antecedentes, no tareas adicionales que reabran el alcance aprobado.


La propietaria autoriza activar los respaldos y sus identidades mínimas. **La publicación del Hub sigue detenida**: sin commit, push, integración, reglas de aplicación nuevas ni despliegue del Hub hasta autorización posterior. Se autorizó expresamente Cloud Shell para los respaldos y la asignación de los permisos mínimos documentados.

## Verificación del candidato

Se creó una copia nueva de HEAD y se superpusieron los archivos de auditoría, excluyendo los cambios previos de `cms.js`, `panel.html`, `panel/login.css` y los prototipos ajenos. No es un commit: el manifiesto local de selección y SHA-256 está en `.tools/candidate-final-manifest.json`. Se reutilizaron exclusivamente Java, emuladores y dependencias ya instalados, sin instalar paquetes ni copiar credenciales.

**386 pruebas superadas, cero fallos:** 329 generales, 26 de Hub, 17 de contrato financiero, 5 de CMS, 5 de recuperación y 4 de respaldo de archivos. Evidencia: `.tools/candidate-unit.log` y `.tools/candidate-emulator-0.log` a `candidate-emulator-4.log` dentro de la carpeta indicada por ese manifiesto. El arranque inicial en sandbox no pudo abrir el puerto del emulador; la ejecución autorizada con loopback completó todas las suites. Las denegaciones de escrituras maliciosas en los logs son resultados esperados de reglas, no fallos de suite.

No se ejecutaron datos ficticios contra producción, correos, automatizaciones de Marketing ni Cloud Tasks. Las pruebas de aplicación utilizaron proyectos demo locales.

## Respaldos activados y verificados

- Firestore `(default)` del proyecto `lifedecoart-hub`: PITR activado, retención siete días; la consola mostró versión más antigua disponible del 28 de noviembre a las 09:44 UTC−4. No proporciona siete días anteriores a la activación.
- Copias nativas: calendario diario con retención 30 días y semanal el domingo con retención 84 días, comprobados también mediante CLI: `2592000s` y `7257600s`, domingo. **Primera copia disponible en estado READY**, snapshot 28 de noviembre a las 12:29:27 UTC−4, vencimiento 28 de diciembre a esa misma hora. Abarca la base `(default)`, incluidas sus colecciones de Marketing. Identificador: `434c1ac1-388f-461d-9524-0e01be35f1a9`. Todavía no se restauró esa copia en otra base.
- Bucket `lifedecoart-hub-backup-private` creado en `us-east1`, Standard, no público, acceso uniforme, recuperación de borrado siete días, sin versionado ni retención bloqueada. Dos reglas de ciclo de vida guardadas: `daily/` 30 días y `weekly/` 84 días. Del origen solo se cambió IAM para agregar lectura a la identidad de respaldo; no se alteraron objetos, tokens, CORS ni clases del origen.
- Cloud Shell autorizado. Subidos Dockerfile y los tres módulos; SHA-256 de los módulos coincide con el repositorio/ensayo local. La descarga de Node se estancó y se canceló el build incompleto; se transfirió el OCI ya verificado y se comprobó su SHA-256 completo. El motor Docker no registraba correctamente la importación OCI: se adaptó únicamente el formato del archivo al de Docker, comprobando hashes de configuración y cada capa descomprimida antes de cargar. Docker real comprobó modo deshabilitado sin red, UID 1000, Node v24.22.3 y las tres huellas de fuentes. No se instalaron dependencias.
- Imagen publicada únicamente en Artifact Registry privado: `us-east1-docker.pkg.dev/lifedecoart-hub/hub-backups/files@sha256:e02c066ef7ee39a5cef215de961dda45e1c6eb5d2ce95dff8587fd9e8ded0a31`. Este es el digest efectivo usado por Cloud Run; no se confunde con el manifiesto del archivo OCI local anterior. Registry informa **62.546.065 bytes**. No es una publicación del Hub en Vercel/GitHub.
- APIs de Cloud Run, Artifact Registry y Cloud Scheduler habilitadas; repositorio privado `hub-backups` en `us-east1`. Se releyó la lista de APIs: Cloud Build y Container Scanning no aparecen habilitados. No hubo build cloud de pago.
- Cuentas `hub-backup-worker` y `hub-backup-scheduler` creadas sin claves. Roles personalizados `HubBackupSourceReader` (buckets.get, objects.get/list), `HubBackupDestinationWriter` (buckets.get, objects.get/create) y `HubBackupJobInvoker` (run.jobs.run). El worker tiene solo el lector en origen y lectura/creación en destino; ambos vínculos se releyeron. El scheduler tiene únicamente el invocador en el job. El agente administrado de Cloud Scheduler conserva su rol estándar necesario; no se reutilizó la cuenta administrativa de Firebase.
- Job privado `hub-backup-files` en `us-east1`, imagen fijada por digest, identidad worker, 1 CPU/512 MiB, una tarea, paralelismo uno, timeout 120 segundos y un reintento. El modo cloud se habilitó en ese job; el código conserva modo deshabilitado por defecto. No tiene endpoint público ni acceso a correo, CMS o Tasks.
- Calendario `hub-backup-files-daily` **ENABLED**, cron `0 5 * * *`, `America/Santo_Domingo`: 05:00 diaria, semanal autónoma el domingo dentro del mismo proceso. OAuth con cuenta scheduler hacia la API de ejecución del job. Dos invocaciones reales del calendario completaron el job correctamente; el estado posterior mostró intento satisfactorio y próximo calendario, no solo una orden aceptada.

## Evidencia operativa y límites

Cuatro ejecuciones Cloud Run completadas: primera copia `hub-backup-files-qq7bn`, comprobación con identidad real `hub-backup-files-5l475` e invocaciones del calendario `hub-backup-files-96d59` y `hub-backup-files-rd28m`. No son cuatro copias distintas: los reintentos del mismo día reutilizan la copia confirmada.

- Primera copia: seis archivos reales, **209.381 bytes**, seis rewrite, dos listados, doce lecturas de metadatos, cuatro lecturas JSON y dos creaciones JSON. Tiempo del proceso informado por la aplicación: **1.923 ms**, sin equipararlo a todo el tiempo facturable.
- Comprobación de recuperación: el propio job leyó los seis originales y sus copias en memoria y comparó bytes/SHA-256; resultado `audit: passed`, seis objetos y 209.381 bytes. No escribió una restauración sobre el origen ni imprimió contenido, nombres o tokens. Esto verifica recuperación de archivos en memoria, no restauración de una base Firestore.
- `testIamPermissions` con la identidad real del job devolvió exactamente los tres permisos esperados en cada bucket. Confirmó ausencia de creación/borrado/actualización en origen y de borrado/actualización/IAM en destino, sin intentar borrar datos.
- Repeticiones reales: `replayed: true`, cero rewrite, cero creaciones JSON, dos lecturas JSON y seis metadatos. Una informó 372 ms de proceso. No hay nuevas copias ni sobreescrituras por invocar otra vez ese día.
- El ensayo con argumentos de auditoría fue una modificación solo de esa ejecución, no del comando persistente del job. El calendario ejecutó después el comando normal de respaldo.

Las evidencias operativas se conservan en Cloud Logging, historiales de Cloud Run/Scheduler, el manifiesto privado de la copia y los informes seguros de `/home/hola/hub-backup-*.json`/logs en Cloud Shell. No se trasladaron archivos de clientes al repositorio. La sesión interactiva se cerró tras comprobar los resultados; los jobs/calendarios siguen activos sin depender de la computadora.

La recuperación de Firestore todavía requiere ensayo en una base aislada: **READY no demuestra una restauración probada**. La capa semanal tendrá su primera ejecución real cuando corresponda el domingo; su lógica y recuperación se ensayaron localmente. Auth, secretos, configuración administrativa y una copia fuera del proyecto no quedan cubiertos automáticamente por este worker. Se mantiene su procedimiento privado pendiente; no se presenta este conjunto como recuperación integral de la cuenta de Google.

## Costo actualizado con imagen almacenada

Se sustituye el margen previo de imagen descomprimida por el dato de Registry: 62.546.065 bytes = **0,05825056 GiB**, aproximadamente **USD 0,005825/mes** a USD 0,10/GiB-mes. Una única imagen retenida. El modelo de datos/operaciones continúa siendo conservador con los 210.000 bytes anteriores y Firestore con índices 550,711 KiB observados; no se deducen cuotas gratuitas.

| Componente | USD/mes modelados |
|---|---:|
| Firestore, archivos, manifiestos y operaciones | 0,002906 |
| Un Scheduler | 0,100000 |
| Cloud Run: un minuto diario mínimo, 1 CPU/0,5 GiB | 0,034699 |
| Imagen con tamaño informado por Registry | 0,005825 |
| **Escenario de un minuto** | **0,143430; presupuesto redondeado USD 0,15** |
| **Escenario de dos minutos** | **0,178129; presupuesto redondeado USD 0,18** |

**USD 0,15–0,18/mes es una estimación al volumen actual, no una factura ni un tope.** El mínimo de cuatro ejecuciones de comprobación representa unos USD 0,00456 de CPU/memoria en total; no se suma como cargo fijo mensual. Retención real, reintentos, imágenes adicionales, crecimiento, logs, impuestos y cualquier recuperación/copia externa pueden cambiar el importe. No se configuró una alerta ni se enviaron notificaciones.

Tarifas verificadas previamente: [Firestore](https://cloud.google.com/firestore/pricing), [Storage](https://cloud.google.com/storage/pricing), [Cloud Run](https://cloud.google.com/run/pricing), [Scheduler](https://cloud.google.com/scheduler/pricing), [Artifact Registry](https://cloud.google.com/artifact-registry/pricing).

## Estado de los hallazgos

| Hallazgo | Qué se resolvió y dónde estamos | Qué falta |
|---|---|---|
| A01 — integridad financiera | Contrato y reglas implementados y probados en candidato limpio/emuladores | Corte y migración reales coordinados con respaldo previo, solo al autorizar publicación; el simulador administrativo local no se puede apuntar a producción |
| A02 — enlaces antiguos | Seis archivos revisados; conservación temporal decidida por la propietaria | La excepción de enlaces sigue vigente; no revocar por sorpresa ni considerarla eliminada por nuevas reglas |
| A03/A05 — reglas y proveedores | Preparación y compatibilidad local Hub/CMS verificadas; permisos separados | Publicación de reglas y comprobación de acceso según plataforma autorizada; CMS no se publica por activar respaldo del Hub |
| A04 — recuperación | Exportación/Marketing y recuperación local probadas; PITR, calendarios y primera copia nativa READY; job/calendario de archivos activos y primera copia/recuperación en memoria verificadas con IAM real | Ensayo de restauración Firestore en base aislada, primera semanal cuando corresponda y cobertura privada de accesos/configuración/copia fuera del proyecto |
| A06/A07 — acceso Marketing y sesión | Cuenta propietaria, sesión al salir y aviso/cierre tras 30 minutos preparados y probados | Publicación posterior |
| A08 — seguridad de navegador | Cabeceras y recorridos locales preparados, candidato limpio supera suites | Verificación de cabeceras y recorridos tras publicación autorizada |
| A09/A10/A11/A12 — importes, recuperación y clientes | Límites monetarios, formatos de tipografía, reconversión de pedido cancelado y fecha de nacimiento completa corregidos localmente | Publicación posterior |
| A13/A14 — escala y trazabilidad Marketing | Paginación, preparación de consultas, colas y auditoría implementadas/probadas | Preparación operativa de esquema y lectores compatibles dentro de la ventana de publicación, sin activar correos para probar |
| A15 — configuración y permisos | Revisiones reales previas y aislamiento local; roles del respaldo específicos comprobados | Validación final de permisos/configuración de aplicación y corte; el respaldo no sustituye las reglas nuevas del Hub |
| A16 — publicación protegida | Suite y control de publicación preparados; reparaciones antiguas pasan a ejecución manual | GitHub Actions/protección de rama y publicación autorizadas; no se ha probado un push real |
| A17/A18/A19/A20/A21 — rutas, vacíos, factura y límites | Correcciones preparadas; conversión sin stage solo para factura; límites y recibos de recuperación probados | Publicación posterior |

El sitio oficial sigue con la versión publicada anteriormente: estas correcciones locales no aparecen en producción hasta el corte autorizado. No se han mezclado los cambios visuales previos ni prototipos con el candidato de auditoría.

## Orden pendiente antes de declarar el 100 %

1. Preparar el ensayo de restauración de la copia Firestore READY en una base aislada y su costo/limpieza; no restaurar sobre `(default)` ni borrar historia. No se ha creado una base adicional por deducción.
2. Resolver/documentar la cobertura privada de accesos, configuración y copia fuera del proyecto. Conservar los seis enlaces según la excepción aprobada; no revocarlos para obtener un porcentaje.
3. Preparar y ensayar el transporte administrativo real del corte financiero/consultas de Marketing descrito en `a01-publicacion-y-reversion.md` y `preparacion-marketing-fase-2.md`. El simulador local no es un migrador de producción. Publicar no es simplemente subir el árbol completo.
4. Presentar a la propietaria el alcance exacto y la ventana de corte; esperar autorización de publicación del Hub. CMS mantiene su alcance separado. Siguen prohibidos commit y push a GitHub, integración y publicación del Hub.
5. Solo con esa autorización, activar la protección remota/pruebas y coordinar código, reglas y preparación de datos; después verificar acceso, adjuntos, cifras, cabeceras y primer guardado auténtico. No crear facturas ficticias para probar ni enviar correos.

**Preparación global estimada: 98 %.** Es una estimación de preparación, no una garantía ni porcentaje de funciones ya publicadas. El 100 % exige estas verificaciones reales y la publicación autorizada; no se declara alcanzado. HEAD `548c8ee0aae23784b218e9fa8ea229d27552cca1` y `main` local `d6ddb3a9ad48d1c7f5a2c09755164c5076f495d4` siguen intactos.

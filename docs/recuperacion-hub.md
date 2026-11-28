# Cobertura de recuperación del Hub

**Actualización de A01, 28 de noviembre:** la copia manual exporta los valores lógicos confirmados del contrato financiero 2. No presenta una preparación pendiente como una venta guardada. Al recuperar se reconstruyen y certifican agregados de deuda, controles de reembolso e índices; no se importan como pagos adicionales. La recuperación mixta de 400 registros con adjunto conserva cifras y numeración mediante el almacén/reglas nuevos. El inventario inicial necesita autorización administrativa verificada; después de una pérdida total, reconstruir también el acceso y ese permiso inicial en el entorno de destino. No conceder al cliente permiso para crearlo. La copia JSON mantiene su formato y la recuperación continúa siendo aditiva. La política/activación y cobertura real del proveedor siguen pendientes en A04; no se activó ningún servicio de respaldo por este cambio.

**Actualización del 27 de noviembre:** [ensayos ampliados](a04-ensayos-recuperacion.md) con exportación y reimportación reales de los emuladores Auth/Firestore/Storage, archivos sin referencia y frontera de 200/201 cambios del importador. No se amplió automáticamente la cobertura del JSON del Hub ni se certificó la configuración de producción.

Tanda 1 de auditoría, 26 de noviembre de 2026. Preparado y probado con datos ficticios; **sin publicación ni servicios de respaldo activados**.

## Qué descarga la copia manual

Se mantiene el archivo JSON `life-deco-art-panel`, esquema 1. Las nuevas copias añaden `marketing`, esquema 1, sin invalidar la lectura de las copias anteriores.

| Datos | Cobertura de exportación | Recuperación actual |
|---|---|---|
| Clientes, documentos, pedidos, pagos, inventario, catálogo, gastos, agenda, contenido, recursos y suscripciones administrativas | `state.records` | El panel añade registros faltantes; no sobrescribe los existentes |
| Configuración y numeración | `state.settings`, `state.counters`, versión | La recuperación conserva la configuración actual y eleva contadores para evitar duplicar numeración; no revierte toda la configuración |
| Historial privado del Hub | `history` | Se conserva en la copia como evidencia; no se reimporta el historial original como si fueran operaciones nuevas |
| Adjuntos privados referenciados por registros con `path` | `files`, solo en copia con archivos | Se suben a rutas nuevas al recuperar registros faltantes; no se sobrescriben objetos actuales |
| Suscriptores, datos de contacto, orígenes, consentimientos y bajas | `marketing.collections.marketingSubscribers` | Revisión y restauración administrativa manual |
| Configuración y bienvenida heredada | `marketing.collections.marketingSettings` | Manual, revisando que ningún flujo quede activado |
| Plantillas guardadas | `marketing.collections.marketingTemplates` | Manual |
| Automatizaciones, borradores y versiones publicadas | `marketing.collections.marketingAutomations` | Manual, manteniendo pausados los flujos |
| Entradas, esperas, resultados y entregas | `marketing.collections.marketingSequences` | Manual; no reencolar ni repetir trabajos entregados o inciertos |
| Límites de frecuencia de registro | `marketing.collections.marketingRate` | Manual; son estado operativo con vencimientos, no consentimientos |
| Recibos de cambios de Marketing, desde el código nuevo | `marketing.collections.marketingHistory` | Conservación administrativa; no sobrescribir recibos existentes con contenido diferente |

La copia sin archivos también incluye las seis colecciones de Marketing. Cada colección se consulta por páginas de un documento hasta agotar el cursor, evitando agrupar múltiples plantillas grandes en una sola respuesta del alojamiento. Se conservan los IDs y los datos completos, no solo los campos mostrados en la interfaz. Las copias grandes pueden tardar más y generan las lecturas normales de los proveedores; no se activa un servicio nuevo.

**Actualización de tercera ronda:** el código nuevo exporta siete colecciones al añadir `marketingHistory`. Las menciones anteriores a seis describen el formato ampliado de la Tanda 1. No se inventa historial de Marketing anterior a este código y el plan acepta copias antiguas sin esa séptima colección.

La exportación utiliza la sesión y autorización existentes de Marketing. No concede permisos nuevos. No lee variables de entorno, secretos de Gmail, claves de firma, credenciales federadas ni contraseñas. Si falta el backend, falla una página, se repite un cursor o cambia la sesión, **la operación falla y no devuelve un archivo presentado como completo**. La comprobación final de versión rechaza cambios concurrentes del conjunto privado del Hub.

## Límites que la copia no resuelve

- Marketing se lee secuencialmente. `startedAt`, `finishedAt` y `consistency: sequential-read-not-transactional` dejan constancia del intervalo. Un cambio concurrente en un documento puede producir una mezcla de versiones sin que cambie su ID. Esto no es recuperación a un instante exacto ni una copia transaccional de todas las colecciones.
- No se exportan cuentas de Authentication, hashes, permisos IAM, reglas publicadas, `panelAccess`/`cmsAccess`, variables de entorno, certificados, DNS ni configuración de Vercel o Google Cloud. Se recuperan por procedimientos administrativos separados, sin incluir secretos en informes.
- Los objetos de Storage sin referencia `path` en los registros, los archivos externos enlazados y los recursos incrustados únicamente como URLs no se convierten en archivos embebidos. La versión de copia sin archivos no incluye ningún binario.
- Cloud Tasks y el buzón Gmail son sistemas externos. Copiar trabajos de Firestore no copia ni restaura las tareas HTTP de Google, ni permite concluir que un mensaje haya sido recibido.
- Se mantiene la recuperación aditiva de hasta 400 registros. No es una reversión de datos corruptos ya existentes ni un reemplazo completo de la base.
- A10 se corrigió localmente en Fase 2: se admiten WOFF, WOFF2, OTF y TTF. Las cuatro extensiones tienen prueba de admisión y WOFF2 tiene una prueba del adaptador de recuperación con ruta nueva, MIME y recibo. No equivale a un ensayo integral de todos los archivos del proveedor.
- A21 se comprobó antes de cualquier subida: el recibo proyectado no debe superar el margen de 850.000 bytes usado por las operaciones ordinarias. Una copia grande puede necesitar recuperación administrativa aunque tenga menos de 400 registros; se conserva el archivo original, sin dividir ni aplicar parcialmente el lote. Los adjuntos deben pesar menos de 15 MiB, incluido su tamaño decodificado en la copia (A20). Un fallo de red posterior a una subida sigue siendo posible; esta comprobación no incorpora limpieza automática de objetos huérfanos.
- No se han verificado ni activado copias automáticas/PITR, retención del proveedor o políticas separadas de Storage. No se activa ningún producto con coste sin autorización.

## Ensayo y recuperación administrativa pendientes

1. Guardar el JSON en un lugar privado con acceso restringido. Contiene datos personales, consentimientos y estado operativo; no subirlo al repositorio, adjuntarlo a incidencias públicas ni compartirlo como un documento de diseño.
2. Conservar el archivo original y una huella SHA-256. Comprobar formato, propietario, versión, presencia de las seis colecciones y número de registros/archivos antes de restaurar.
3. Hacer el ensayo en un proyecto aislado autorizado o en emuladores, sin credenciales de envío ni acceso a Cloud Tasks de producción. No conectar automáticamente una copia al entorno real.
4. Para registros privados faltantes, usar la recuperación aditiva y comprobar relaciones, contadores, pagos e inventario. Conservar los registros existentes y el recibo de la recuperación.
5. Para Marketing, revisar primero consentimientos, bajas y estados de entrega. Conservar las bajas más recientes y no sustituirlas por una suscripción antigua. Preparar una importación administrativa revisada, con automatizaciones pausadas y sin ejecutar trabajos.
6. No reimportar indiscriminadamente trabajos `sent`, en revisión o con resultado incierto. Contrastar sus IDs y resultados para impedir duplicados. Las esperas activas y los vencimientos requieren un plan separado antes de volver a programarse.
7. La recuperación de claves de firma debe gestionarse de forma privada: cambiarlas puede invalidar enlaces de baja existentes. No imprimirlas ni agregarlas al JSON. No se cambió ninguna en esta tanda.
8. Confirmar autorización antes de restaurar producción, reprogramar esperas, activar flujos o enviar cualquier correo. Ninguno de estos pasos se ejecutó durante las pruebas.

## Pruebas incluidas

`tests/marketing-backup.test.mjs`: páginas de todas las colecciones, lista cerrada de rutas, fallos de lectura, rechazo sin sesión y ruta autorizada sin escrituras ni llamadas a Gmail/Tasks.

`tests/panel-store.test.mjs`: descarga con todas las páginas de Marketing, conservación de datos, fallo de página, cursor repetido y cambio de sesión. El ensayo de recuperación privada con reglas reales está en `tests/firebase/rules.test.mjs`.

Estas pruebas no equivalen a un ensayo administrativo de recuperación integral del proveedor. **A04 mantiene pendiente esa parte manual.**

## Ensayo adicional local de Fase 2

`tests/firebase/rules.test.mjs` añade un recorrido completo con documentos ficticios: cotización aprobada, factura emitida, pago parcial y adjunto en Storage. El adaptador real exporta los registros, historial y archivo, junto con seis colecciones de Marketing leídas del emulador. Tras simular una pérdida únicamente en `demo-lda-hub`, reconstruir el permiso por separado y recuperar, se comprueban saldo, contadores, referencias, nuevo recibo de recuperación y bytes del adjunto en una ruta nueva.

La importación administrativa de Marketing se ensaya aparte en el mismo emulador, comparando todas las filas, incluido consentimiento, baja y entrega. La copia ficticia ya tiene la automatización pausada y bienvenida deshabilitada, y solo incluye un trabajo completado. No se ejecuta ningún motor de cola ni se infiere que el panel restaure Marketing automáticamente. El historial original permanece en el archivo; no se presenta como operaciones nuevas en el Hub.

Pendiente: ensayar la retención de bajas más recientes y la cuarentena de trabajos activos/inciertos de una copia real, y verificar Auth/IAM, reglas, variables, objetos no referenciados y recuperación del proveedor. No sobrescribir datos reales ni activar servicios para dar por cerrado el ensayo.

## Plan seguro ensayado para una copia activa

`marketing/recovery.cjs` prepara un plan sin adaptadores de base, correo o tareas. Preserva los registros actuales, mantiene una baja presente en cualquiera de las dos instantáneas, conserva consentimientos actuales y entregas, pausa automatizaciones, deshabilita bienvenida y retiene trabajos `queued`, `retry` y `sending` como `review`, con su estado/vencimiento anterior conservado. Reinicia el marcador derivado de consultas para exigir su reconstrucción.

El plan incluye huellas de origen, estado actual y versión esperada de cada registro que propone cambiar. El plan por sí solo no es una orden de importación: el importador descrito en la sección siguiente vuelve a comprobar esas precondiciones y exige conservar la copia original. Las pruebas del emulador aplican únicamente planes ficticios; no envían ni programan tareas reales. Un historial en conflicto provoca rechazo en lugar de sobrescritura.

A04 conserva pendiente el ensayo integral del proveedor. No se atribuye al botón actual del Hub una recuperación automática de Marketing. La aplicación administrativa acotada preparada después se describe a continuación.

## Importador administrativo preparado — 27 de noviembre de 2026

`marketing/recovery-import.cjs` y el método `importRecovery(backup, approvedPlan)` del adaptador están preparados para un operador autorizado. **No tienen ruta HTTP, botón ni ejecución automática**, y no se han usado con datos reales. Las pruebas invocan ese mismo adaptador contra Firestore emulado. La cuenta debe coincidir con la propietaria de la copia y del plan; la API pública no permite elegir ese actor.

1. Conservar la copia original de forma privada. Preparar el plan con el estado actual y revisar qué cambia. Las huellas del plan normalizan el orden de colecciones/filas; no sustituyen una huella SHA-256 del archivo original conservado.
2. Para una futura restauración autorizada, mantener una ventana sin operaciones: flujos pausados, bienvenida deshabilitada y pruebas detenidas. Comprobar que han terminado o se han retenido los envíos en curso. El importador rechaza estados activos, `sending`, `scan-working` y pruebas pendientes en el estado actual; no puede retirar un mensaje que Gmail ya haya aceptado ni detener por sí solo un proceso externo que ya esté en marcha.
3. Volver a leer las siete colecciones dentro de una transacción. El estado y el plan deben coincidir con la revisión; si cambian, detenerse y preparar otro plan. No reintentar automáticamente una recuperación sobre un estado distinto.
4. Aplicar todos los cambios y recibos en un solo commit, con precondiciones de versión/existencia. Los recibos anteriores solo se pueden añadir si faltan; no se sobrescriben. Se añade un manifiesto con huellas y cantidad, sin cuerpo de correos, claves ni datos personales.
5. Mantener flujos pausados y trabajos recuperados en `review`. La preparación de consultas queda en esquema 2 no listo. Revisar bajas, entregas, enlaces y relaciones antes de considerar cualquier reanudación. No se envía ni se programa una tarea para validar la importación.
6. Si la respuesta final se pierde, buscar `marketingSettings/{manifestId}` usando el identificador del error antes de repetir nada. Una respuesta de error no prueba por sí sola que el commit no llegó; el manifiesto permite resolver esa incertidumbre. El plan antiguo se rechaza después de una aplicación confirmada porque el estado ya cambió.

**Límites deliberados:** máximo 200 cambios de datos más recibos y manifiesto; lectura por páginas de 25 más una continuación, máximo 1.000 filas por colección y 2.000 totales; 4 MB de registros actuales, 850.000 bytes por registro escrito y 8 MB por solicitud final. Superar un límite rechaza toda la aplicación, sin dividir el plan ni aplicar una fracción. Copias mayores o datos históricos incompatibles requieren un procedimiento administrativo específico; no se cambia ese criterio sin revisarlo.

Validación: cuenta incorrecta, plan alterado/desactualizado, Marketing activo, conflicto/fallo sin aplicación parcial, datos corruptos, límites y pérdida de respuesta. El ensayo REST real en el emulador recuperó flujo pausado y trabajo en revisión, conservó una baja y rechazó repetir el plan antiguo. El importador no importa ni invoca el buzón ni el programador de tareas.

**A04 sigue abierto por su cobertura integral del proveedor:** usuarios y métodos de acceso de Auth, IAM/federación, reglas/configuración, claves gestionadas de forma privada, objetos Storage no referenciados, retención y restauraciones que superen los límites anteriores. No se activó PITR, backup pagado ni ningún otro servicio. El importador de Marketing tampoco reemplaza la recuperación aditiva existente de los registros/adjuntos del Hub.

Contrato contrastado: [consulta dentro de transacción](https://firebase.google.com/docs/firestore/reference/rest/v1/projects.databases.documents/runQuery), [commit atómico y transacción](https://firebase.google.com/docs/firestore/reference/rest/v1/projects.databases.documents/commit).

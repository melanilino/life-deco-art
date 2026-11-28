# Marketing — preparación pendiente antes de publicar Fase 2

26 de noviembre de 2026. **Este procedimiento no se ha ejecutado en producción. No autoriza publicar, preparar datos reales, activar flujos ni enviar correos.**

## Qué cambia

- Cada mutación de un registro de Marketing se guarda con un recibo en `marketingHistory` mediante el mismo `documents:commit`. La precondición del registro evita sobrescribir una modificación concurrente y la del recibo impide reemplazar un recibo existente.
- El recibo contiene actor, acción, identificador de solicitud, ruta, versión de negocio cuando existe, versión previa de Firestore y huellas del antes/después. No contiene el cuerpo del correo, dirección del destinatario, token OAuth ni secreto de baja.
- Las huellas permiten relacionar y detectar cambios, pero no reconstruyen el texto anterior de una plantilla. Para recuperar contenido se conservan copias/versiones; este historial no sustituye la cobertura pendiente de A04.
- La aplicación no permite actualizar `marketingHistory` con el adaptador de mutaciones; los clientes web siguen sin acceso directo por las reglas. **Una identidad administrativa con permisos amplios en Google aún puede alterar datos. No se presenta como almacenamiento WORM ni se da por verificada su retención/IAM.**
- Las copias nuevas exportan siete colecciones: las seis anteriores y `marketingHistory`. Las copias antiguas sin historial de Marketing siguen siendo válidas para el plan de recuperación. No se inventan recibos ni actores de operaciones anteriores a este cambio.
- Las consultas de trabajos usan campos derivados junto al JSON original. Prepararlos no cambia estados, entregas, plantillas, fechas de vencimiento ni versiones de negocio. Sí actualiza la versión técnica de Firestore y crea el recibo de mantenimiento correspondiente.

## Orden para la futura ventana autorizada

1. Regenerar el candidato limpio y pasar las suites completas. El manifiesto de la Tanda 1 anterior ya no identifica estos archivos. Conservar código, reglas y copia privada anteriores.
2. Confirmar acceso administrativo independiente del Hub. Revisar IAM de la identidad federada y confirmar que admite `documents:commit`, lectura/creación/actualización de registros y creación de recibos. No ampliar permisos automáticamente ni imprimir credenciales.
3. Acordar una ventana sin ediciones. Mantener automatizaciones y bienvenida heredada pausadas y comprobarlo por datos reales con autorización, sin ejecutar envío de prueba. Cerrar pestañas antiguas; no mezclar ejecutores viejos y nuevos durante la preparación. Detener o esperar las solicitudes antiguas antes de declarar preparados los campos.
4. Publicar conjuntamente el backend y el cliente que entiende las métricas por páginas, solo tras autorización separada. La pestaña antigua recibe HTTP 426 al consultar métricas, en lugar de mostrar una fracción como total. El cliente nuevo puede leer también la respuesta completa del backend anterior durante una transición.
5. Con sesión de la propietaria, ejecutar **POST `/api/marketing?action=prepare-queries`**. La API exige la identidad verificada y habilitada de la propietaria. No se pasa UID desde el cuerpo para otorgar permisos.
6. La primera llamada puede usar cuerpo `{"restart":true}` para reconstruir desde el principio; las siguientes deben usar `{}`. Repetir secuencialmente hasta `done:true`, conservando el avance `count`. No ejecutar dos preparaciones a la vez. Cada llamada trata como máximo 50 registros; un fallo permite reanudar sin cambiar su JSON de negocio. Los recibos de mantenimiento de páginas repetidas se conservan.
7. La preparación recorre `marketingSequences` y `marketingSubscribers`; el marcador `marketingSettings/query-index` se declara listo solo al terminar ambos. Mientras falte, métricas/activación/recorrido de secuencias rechazan la consulta en vez de omitir silenciosamente documentos antiguos. Las bajas siguen conservando el estado cancelado aunque falte esta preparación. Este marcador **no es un interruptor global de envíos**: una tarea ya programada puede consultar su trabajo por ID; por eso se mantienen los flujos pausados durante la ventana.
8. Verificar métricas completas, paginación, bajas, esperas y estado pausado. No ejecutar `queue`, `flow-process`, activación ni pruebas de correo para comprobar una publicación. Los ensayos de envío y recuperación se hacen solo con emuladores y sustitutos.
9. El alcance local de A13 ya tiene recorridos acotados y pruebas de volumen para listado, distribución, esperas y cancelaciones. Antes de certificar producción siguen pendientes los permisos, índices efectivos, cuota, latencia y capacidad real de la cola. No ejecutar envíos para comprobar una publicación.

### Contrato actualizado de A13 — esquema 2

La preparación actual debe terminar con `marketingSettings/query-index.schema: 2`. El valor antiguo `schema: 1, ready: true` no certifica `testPending` ni los nuevos trabajos internos. Reconstruir ambas colecciones con `restart:true` y después páginas sucesivas `{}` hasta `done:true`. No hacerlo ahora ni activar flujos como parte del ensayo.

Publicar conjuntamente el backend y el cliente actualizado: listado, métricas y resúmenes exigen `paged=1`. Las pestañas antiguas deben recargarse; reciben 426 si intentan usar el contrato anterior. El cliente reúne todas las páginas antes de mostrar un total o listado completo. La apariencia se conserva.

`flow-work` distribuye las automatizaciones por cinco documentos y guarda trabajo independiente para cada flujo. Las altas se distribuyen también por cinco; cada flujo recorre suscripciones, reparaciones y trabajos vencidos por cinco. Cancelar y reprogramar son trabajos reanudables separados. El cron solo recupera dos internos pendientes y dos con arrendamiento vencido por llamada, además de cinco envíos inciertos; no hay una pasada ilimitada por todos los flujos. Cada tarea ejecuta un bloque y programa la continuación mediante la cola existente. No se afirma una instantánea transaccional de métricas o barridos mientras cambian los datos.

Las bajas se guardan antes de la limpieza. Si la cola falla siguen bloqueando el envío; los trabajos anteriores conservan su generación y no reviven al volver a suscribirse. La exportación incluye los trabajos internos y la recuperación los deja en revisión. No reencolarlos automáticamente.

### Continuación del barrido comercial — 27 de noviembre

El código nuevo usa la **cola de Cloud Tasks existente** para continuar cada barrido. No se creó, activó ni modificó una cola. Antes de cualquier futura publicación, verificar su configuración, permisos y capacidad mientras los flujos siguen pausados. Sin cola configurada solo avanza un bloque por llamada a procesamiento; con el cron diario eso no ofrece una latencia aceptable para un historial grande. No dar por aprobado ese modo como sustituto de la cola ni activar flujos comerciales sin resolverlo.

Los trabajos internos guardan `kind: domain-scan`, fecha, época de activación y cursores; no contienen copias del historial del cliente. Usan estados separados `scan-queued`, `scan-working`, `scan-done` y `scan-cancelled`. El campo derivado `scanDue` permite recuperar hasta dos pendientes y dos arrendamientos vencidos en cada llamada del coordinador actual, compartidos con `flow-work`. Las tareas normales de correo y sus métricas no seleccionan esos trabajos. El arrendamiento dura cinco minutos; no se reutiliza para reintentar un correo de resultado incierto.

Cada continuación lee como máximo un cliente y veinte documentos relacionados, más el documento de continuación de cada consulta. Los cumpleaños conservan el día del inicio aunque una tarea llegue después de medianoche. La inactividad se evalúa solo tras terminar el historial del cliente. Pausa, eliminación y una nueva activación invalidan trabajos antiguos. El barrido no es una instantánea transaccional de todos los documentos: cambios concurrentes pueden aparecer en una pasada posterior. La prueba local de 6.001 facturas de un cliente requiere 301 bloques de historial; ese número no incluye todas las lecturas, escrituras ni tareas de los correos que puedan resultar.

Una restauración pone barridos pendientes/en ejecución en `review` y borra su `scheduleKey`. No pulsar procesamiento ni reactivar para validar una restauración. Antes de revertir el backend, pausar flujos y conservar estos trabajos; el código anterior no sabe continuarlos. Al volver al backend nuevo, repetir la preparación de campos y revisar los trabajos retenidos sin borrar entregas.

Si Firestore indica que falta un índice o un permiso, detener la verificación y revisar el caso. El emulador comprobó las consultas, pero eso no demuestra los índices o IAM publicados. No se creó ni desplegó un archivo de índices, servicio, proyecto o cola nueva.

## Revertir esta parte

Antes de volver a un backend antiguo, mantener los flujos y bienvenida pausados, conservar copia y reiniciar el marcador mediante la ruta de preparación autorizada. El backend antiguo no mantiene todos los campos derivados, por lo que **al volver otra vez al nuevo hay que repetir la preparación con `restart:true`**. No borrar los recibos ni las entregas para revertir código. No cambiar la clave de baja: su rotación invalidaría enlaces existentes.

La API antigua no exporta `marketingHistory`; conservar por separado la copia completa descargada con el código nuevo. No interpretar una copia antigua como evidencia de que no hubo operaciones posteriores.

## Impacto de uso que debe revisarse antes de autorizar producción

- Cada modificación que antes escribía un documento escribe ahora dos: registro y recibo. Aproximadamente 1.000 mutaciones añaden 1.000 escrituras de recibos, además de almacenamiento e índices. No se hace una lectura previa del recibo: se utiliza `exists:false`.
- Para preparar N documentos repartidos en P páginas, el algoritmo realiza aproximadamente **2N + 2P lecturas y 2N + 2P escrituras**, sin contar reintentos ni lecturas mínimas del proveedor. Se leen páginas y registros actuales; cada actualización, incluido el marcador, lleva recibo. No son nuevas operaciones financieras del Hub.
- Cada exportación ampliada lee también los recibos. Cada página de métricas lee hasta 100 documentos más un documento para saber si continúa, y consulta el marcador al iniciar la solicitud. Las consultas vacías tienen el mínimo de lectura del proveedor.
- Cada bloque de barrido añade una tarea de continuación si falta trabajo y la cola está configurada. Reclamar, guardar el avance y registrar la programación son mutaciones con recibo: hasta seis escrituras por bloque solo por esas tres operaciones, además de lecturas, creación inicial, consultas, reintentos y secuencias de correo resultantes. Existe al menos un bloque por cliente y flujo por pasada; no se promete un coste constante por automatización. Revisar este uso antes de autorizar producción; no se habilitaron servicios pagados ni se enviaron tareas reales en los ensayos.
- Los lotes `flow-work` usan el mismo mecanismo de arrendamiento, avance, recibos y programación. La distribución crea un trabajo por flujo; listar muchos flujos y procesar muchos pendientes ya no implica una sola solicitud grande, pero sí más continuaciones y operaciones facturables al publicarlo. Las pruebas simulan 6.001 flujos/esperas/cancelaciones sin crear tareas reales. Revisar volumen, cuota y facturación existentes antes de autorizar el despliegue.
- Las consultas por rangos y `__name__` pueden generar lecturas de entradas de índice además de documentos. El importe en dinero depende de región, edición, cuotas y volumen reales, que no se han verificado. No se promete coste cero. [Facturación oficial de Firestore](https://firebase.google.com/docs/firestore/pricing).
- No se activó facturación, PITR, backups pagados, Cloud Tasks, Gmail ni otro servicio. Estos cambios aún no están publicados. La propietaria debe revisar este impacto al decidir el despliegue; no se contrata nada con este documento.

## Evidencia local

Pruebas del adaptador REST contra Firestore emulado: recibo/registro atómicos, fallo sin persistencia parcial, acceso directo al historial denegado al cliente, preparación reanudable y 6.001 entregas contadas por cursor. Pruebas adicionales: conflicto reintentado sin recibo duplicado, actor verificado en API, errores correlacionados sin datos privados, baja sin recorrer entregas históricas, reparación de programación futura y prueba pausada sin reactivar el envío real.

Fuentes: [commit atómico](https://firebase.google.com/docs/firestore/reference/rest/v1/projects.databases.documents/commit), [consultas y cursores](https://firebase.google.com/docs/firestore/reference/rest/v1/StructuredQuery). Son referencias del contrato del proveedor, no pruebas de la configuración de producción.

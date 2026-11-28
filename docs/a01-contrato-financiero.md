# A01 — contrato financiero del Hub

28 de noviembre de 2026. Preparación exclusivamente local, rama `codex/auditoria-tanda-1`. Sin cambios de diseño, datos reales, infraestructura, dependencias, commit, push ni despliegue. La validación final y su estado se registran en `auditoria-hub.md`.

**Cerrado en local y emuladores:** 358 pruebas distintas superadas (310 generales, 26 Hub, 17 del contrato financiero y 5 CMS), cero fallos. La migración y publicación reales siguen sin ejecutar. Este cierre no acredita los permisos administrativos, la política de recuperación del proveedor ni la validación integral del candidato, que conservan sus hallazgos propios.

## Qué protege

El cliente ordinario ya no puede guardar registros y declarar un historial independiente. Cada operación tiene una intención estable, una versión de origen, un manifiesto inmutable con los valores anteriores/posteriores, certificados y un paso final de confirmación. Las reglas de `panel/firestore.rules` comprueban esas relaciones. Las reglas del CMS permanecen en sus archivos separados.

La protección contempla:

- Cálculo por cada línea, subtotal, descuento, envío, impuesto y anticipo previsto, con los redondeos actuales. No se acepta un total inicial libre del navegador ni se impone un número nuevo de conceptos.
- Pagos en centavos enteros positivos seguros, dirección y documento de destino coherentes, fecha válida, estado del documento y saldo disponible.
- Reembolso ligado a su pago original, misma deuda, fecha/motivo y límite acumulado del original. No puede gastar el margen reembolsable de otro cobro.
- Anticipos del pedido referenciados una vez; asociación única a la factura activa. La sustituta no hereda los pagos propios de la factura anulada.
- Versiones que avanzan exactamente uno, contadores sin retroceso e índice de números que impide asignar un mismo consecutivo a documentos distintos. Las revisiones de cotización conservan su raíz y número.
- Pagos y movimientos históricos inmutables. Una factura emitida no puede volver a borrador para modificar sus importes. Los costes financieros de una compra recibida no se reabren cambiando su confirmación.
- Cargos administrativos vinculados a su gasto y período. Se conservan moneda, tasa e importe histórico; un cargo nuevo necesita el gasto pagado correspondiente y no puede duplicar período/gasto.
- Historial comprobado completo: no basta declarar 400 entradas y escribir una. El progreso avanza por cada ID del manifiesto, sin saltos ni repeticiones, y confirma únicamente después de todos los registros y resúmenes necesarios.

El alcance es el cliente del Hub y sus reglas. Las credenciales administrativas y las identidades IAM del proveedor pueden eludir Security Rules por diseño; su configuración y control siguen en A15. Esta implementación no pretende validar desde reglas todas las decisiones comerciales o sustituir los demás hallazgos de la auditoría.

## Cómo conserva la atomicidad de las vistas

`panel/financial-contract.mjs` prepara los cambios mediante transacciones pequeñas. Los registros preparados contienen el valor nuevo y el valor confirmado anterior. `panel/store.mjs` y el lector REST de Marketing resuelven cuál corresponde a la versión global confirmada.

Mientras se prepara una operación, las vistas continúan utilizando los datos anteriores. El paso final cambia la versión y guarda el recibo definitivo en una sola transacción. Si falta un registro, certificado, saldo o control de reembolso, no se puede confirmar. La recuperación grande conserva así visibilidad completa o anterior, aunque su preparación física ya no sea un único lote de 400 escrituras.

No se llama a Gmail, Cloud Tasks ni a proveedores de envío desde este protocolo. Marketing consulta también la versión antes y después de leer y conserva el índice de cliente anterior durante una preparación. No debe tratar un valor preparado como un evento comercial confirmado.

Los controles se separaron en certificados de estructura/historial, finanzas y numeración para respetar los límites reales de evaluación y consultas de Firestore. No se solucionó el límite suprimiendo validaciones o reduciendo los 400 registros admitidos por la recuperación actual.

## Reintentos e interrupciones

La pestaña conserva únicamente UID, huella e ID de la intención pendiente en `sessionStorage`. El manifiesto preparado queda en Firestore; el reintento consulta su recibo y continúa la misma operación en vez de crear otro pago. Los datos del formulario no se guardan en el almacenamiento de sesión.

Una respuesta perdida después de confirmar devuelve el recibo existente. Dos operaciones deliberadas con iguales datos mantienen IDs diferentes. Si se encuentra otro guardado pendiente, el cliente resuelve su preparación y pide revisar los datos antes de aceptar un nuevo guardado sobre una vista antigua.

`financialWriter.cancel()` revierte únicamente una preparación sin confirmar. Restaura los valores anteriores o retira filas nuevas que nunca llegaron a ser visibles; no borra registros confirmados ni historial comercial. Las reservas de números/períodos de una preparación cancelada se pueden reutilizar únicamente si no pertenecen a datos confirmados. Una operación ya confirmada rechaza esa cancelación: exige conservarla y registrar el ajuste que corresponda.

## Migración inicial

No se migra producción automáticamente ni se aceptan saldos iniciales enviados libremente por una cuenta ordinaria.

Para el corte inicial se necesita un inventario administrativo verificado y una ventana sin escrituras. El cliente puede ensayar un inventario pequeño autorizado mediante `migration/checkpoint`; no puede crear ni alterar ese permiso. La migración comprueba los originales, conserva sus IDs, cifras, numeración y documentos, y añade evidencia del corte.

`scripts/financial-migration-local.mjs` permite ensayar además inventarios grandes sin meter todos los registros históricos en un recibo de tamaño limitado: calcula la proyección desde los originales, prepara metadatos fuera de la versión activa, vuelve a contrastar la huella del inventario y cambia la referencia al terminar. Los registros originales no se reescriben. Una interrupción o un cambio del origen no activa una proyección parcial. El ensayo de 600 registros comprueba ese caso y un cobro posterior mediante las reglas ordinarias.

**Ese script está bloqueado a proyectos `demo-lda-*` y emuladores en localhost.** No es un comando autorizado de producción ni un servicio nuevo. Adaptar y revisar el acceso administrativo para un corte real requiere la autorización de publicación/migración correspondiente. No se añadirá una ruta administrativa a la aplicación para eludir las reglas.

Los gastos heredados no generan pagos sintéticos. Los saldos provisionales de borradores y la atribución de crédito a facturas anuladas se comparan con los lectores actuales; no se compensan ni se trasladan pagos para hacer cuadrar una migración. Un inventario incoherente se detiene para revisión, sin corregir datos comerciales por iniciativa propia.

## Archivos y riesgos principales

| Archivo | Función | Riesgo operativo que debe conocerse |
|---|---|---|
| `panel/financial-contract.mjs` | Prepara, certifica, confirma, reintenta y cancela operaciones | Más transacciones y metadatos; cliente y reglas deben publicarse coordinados |
| `panel/firestore.rules` | Exige el contrato y rechaza escrituras antiguas/incompletas | Las pestañas antiguas dejan de poder escribir; cerrar/recargar durante el corte |
| `panel/financial-ledger.mjs` | Compara cifras y prepara la proyección sin crear dinero | Detiene inventarios incoherentes; no decide una reparación comercial |
| `panel/store.mjs` | Lee valores confirmados y utiliza el escritor nuevo | Una preparación pendiente requiere completarse o cancelarse; no ignorarla |
| `panel/recovery.mjs` | Revisa el resultado combinado antes de recuperar | La recuperación sigue siendo aditiva; no sobrescribe registros actuales |
| `marketing/firestore.cjs` | Lee valores confirmados y ambos índices de cliente | Aumentan las lecturas de versión; las páginas pueden filtrar filas preparadas y conservar su cursor |
| `scripts/financial-migration-local.mjs` | Ensayo administrativo aislado del inventario inicial | Solo emulador; no utilizar como herramienta de producción |
| `tests/firebase/financial-contract.test.mjs` y suites existentes | Ataques directos, recuperación, interrupción, migración y regresión | Usan exclusivamente fixtures y proyectos demo |

Los saldos derivados de facturas no se copian a todas sus antecesoras: se conserva la referencia al pedido. Un ensayo con mil facturas históricas comprueba que un reembolso del anticipo no exige reescribirlas todas ni cambia sus pagos originales.

## Operaciones y coste

Se mantiene Firestore y el navegador; no se trasladaron cobros a un servidor ni se activaron servicios de pago. El contrato **sí incrementa lecturas, escrituras y almacenamiento del Firestore existente**. Ese impacto debe revisarse antes de autorizar producción.

Un conteo sintético del escritor, sin reintentos, arroja:

| Operación | Lecturas SDK | Escrituras |
|---|---:|---:|
| Cliente nuevo | 22 | 14 |
| Factura borrador con una línea | 35 | 23 |
| Emitir esa factura | 35 | 22 |
| Cobro de factura sin anticipo vinculado | 39 | 25 |

Evidencia local: `.tools/a01-cost-counts.jsonl`. Son operaciones del protocolo medido, **no una factura estimada**: faltan las lecturas dependientes de reglas, las lecturas normales de vistas y posibles reintentos. El cálculo añade un paso por línea. También se conservan manifiestos, certificados y valores anteriores; no se prometió una limpieza automática ni se borrará evidencia sin una política aprobada.

## Recuperación y publicación

La copia JSON mantiene registros lógicos confirmados, pagos, contadores, historial y archivos según su modalidad. Los resúmenes de control se reconstruyen y certifican al recuperar; no se cuentan como ingresos adicionales. Una preparación sin confirmar no se exporta como una venta confirmada. La cobertura y política del respaldo del proveedor siguen en A04.

Antes de publicar hay que actualizar el candidato limpio, contrastar los proyectos/reglas reales, preparar el inventario administrativo y coordinar nuevas reglas, migración y cliente. El orden antiguo «publicar código y luego reglas» no es válido para este contrato.

Antes de la confirmación de una preparación se puede cancelarla sin cambiar las cifras confirmadas. Después de aceptar movimientos nuevos no se deben instalar las reglas antiguas, reiniciar agregados ni restaurar una copia anterior ignorando esos movimientos. La reversión debe conservar el cliente capaz de leer el contrato y reparar hacia delante o utilizar una migración inversa expresamente preparada y ensayada.

No se ha autorizado ni ejecutado esa publicación o migración real. A02, A04, A08, A15 y A16 conservan sus pendientes propios; superar las pruebas locales de A01 no los cierra.

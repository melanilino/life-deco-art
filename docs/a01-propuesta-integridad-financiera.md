# A01 — propuesta concreta de integridad financiera

**Actualización del 28 de noviembre:** la implementación local se describe ahora en `a01-contrato-financiero.md`, con pruebas contra las reglas reales del Hub, preparación de operaciones con publicación final atómica, control de numeración y migración inicial ensayada. No se mantienen saldos derivados duplicados en todas las facturas históricas; se conserva la referencia al pedido. Este documento es la propuesta histórica, no el contrato vigente ni una autorización para publicar. Estado y evidencia final: `auditoria-hub.md`.

**Actualización del 27 de noviembre:** la propietaria ya autorizó la implementación local y los emuladores. Hay [implementación parcial y evidencia nueva](a01-implementacion-local.md); no volver a pedir esa autorización general. Las restricciones de publicación siguen vigentes. La proyección conserva un grupo por documento y referencia al anticipo del pedido para no transferir pagos propios de una factura anulada a su sustituta. Las menciones históricas siguientes a «no autorizada/no implementada» describen la fecha de la propuesta, no el estado actualizado. A01 continúa abierto hasta el contrato completo.

27 de noviembre de 2026. **Propuesta para revisión, no implementada ni autorizada para publicar.** Se mantiene el refuerzo limitado actual. Este documento no cambia datos, reglas, cálculos, diseño, numeración ni infraestructura.

**Prueba aislada posterior:** [resultados y límites](a01-prueba-aislada.md). El prototipo prueba mecanismos de cobro/reembolso, cálculo y publicación de una generación de 400 clientes; no integra el modelo del Hub ni completa la migración financiera mixta. Las menciones siguientes a pruebas pendientes describen lo necesario para esa integración, no un permiso para ejecutarla.

## Qué conseguiríamos

Que Firebase rechace un cobro sin documento válido, un cobro superior al saldo, un reembolso superior al pago original y un cambio financiero sin su evidencia correspondiente, aunque una pestaña tenga datos antiguos o el navegador intente saltarse la interfaz. Mantener las operaciones ordinarias entre el Hub y el Firestore actual: no trasladarlas a un servidor.

No cambia cómo se ve el Hub. Se conservarían los documentos, pagos e historial originales. El cambio principal estaría en cómo se guarda y valida cada operación. Hay dos condiciones obligatorias de viabilidad antes de considerarlo implementable: validar los totales documentales y conservar la recuperación/operaciones grandes sin abrir una excepción insegura. Se detallan abajo; no están demostradas por las pruebas actuales.

## Punto de partida comprobado

| Código actual | Qué hace y qué deja sin comprobar en las reglas |
|---|---|
| `panel/domain.mjs`, `paid`, `balance` y acción `payment` | Calcula saldo y reembolsos recorriendo pagos en el navegador. Incluye anticipos del pedido mediante `advanceOrderId`. La interfaz rechaza sobrepagos y reembolsos excesivos, pero las reglas no reconstruyen esos agregados. |
| `panel/store.mjs`, `commit` | Guarda registros, metadatos y recibo juntos. Comprueba la versión global para rechazar una pestaña obsoleta. Usa un UUID nuevo por llamada; una respuesta perdida necesita comprobación antes de repetir la intención. |
| `panel/firestore.rules`, `validPayment` | Verifica esquema, tipos e importe entero positivo; no exige que `target` sea un documento de cobro válido ni calcula su saldo. El emulador conserva una prueba explícita de ese límite. |
| `panel/firestore.rules`, `loggedRecord` y `validHistory` | Cada registro escrito debe coincidir con el recibo. Una lista arbitraria de hasta 450 entradas no prueba por sí sola que todas las entradas declaradas hayan sido escritas. |
| `panel/recovery.mjs` y pruebas de reglas | Recuperación aditiva de hasta 400 registros en una operación. No se puede sustituir por transacciones pequeñas y declarar que se conserva la misma atomicidad. |
| Acciones `convert`, `issue`, `replace`, `finance-entry`, `purchase` y `admin-charge` de `panel/admin-model.mjs` | Afectan numeración, anticipos, gastos o varios registros. Deben incluirse en la migración del contrato; proteger solo el botón de cobro dejaría vías alternativas. |

Las rutas de escritura y el tratamiento de pagos/movimientos inmutables actuales se conservan hasta que una implementación nueva se ensaye y apruebe. Las reglas publicadas no se han inspeccionado ni modificado durante esta propuesta.

## Modelo recomendado

Añadir documentos pequeños verificables al mismo proyecto y base de Firestore. Nombres propuestos, sujetos a la prueba de reglas; no son colecciones creadas.

| Documento propuesto bajo `panelData/{uid}` | Contenido y función |
|---|---|
| `financeGroups/{groupId}` | `schema`, `currentTargetId`, `direction`, `totalCents`, `paidCents`, `refundedCents`, `version`, `lastOperationId`. Es el estado financiero verificable de una deuda/documento y sus sustituciones autorizadas. |
| `financeLinks/{recordId}` | Asociación única del pedido/factura/compra/gasto con su grupo. Evita atribuir el mismo anticipo a dos facturas activas. No mueve ni copia los pagos históricos. |
| `paymentBalances/{paymentId}` | Importe original y reembolsado de un cobro, grupo, versión y última operación. Permite validar un reembolso sin listar todos los anteriores. El pago original continúa inmutable. |
| `records/{paymentId}` | El pago/reembolso existente, con referencias verificables a grupo y operación para los registros nuevos. Importe en centavos enteros; origen y dirección ligados al documento. No reescribir pagos anteriores para añadir campos. |
| `history/{operationId}` | Recibo de formato nuevo, con tipo de operación y referencias exactas a los pocos documentos afectados. No una lista arbitraria presentada como prueba de escritura. Se conserva el historial anterior como evidencia histórica identificada por su formato. |
| `meta/state` | Mantiene los contadores y versión global. Una futura marca de contrato separaría clientes compatibles y evitaría escrituras financieras de pestañas antiguas. No reinicia contadores. |

Los resúmenes no se aceptarían como valores libres enviados por el navegador. Sus reglas verificarían que el incremento/descuento coincide con el pago o reembolso nuevo y su recibo en la misma transacción. Crear un resumen inicial requeriría una operación de emisión/migración específica; un usuario no podría reconstruirlo arbitrariamente durante un cobro.

No duplicar dinero en los informes: los resúmenes son control y proyección, **no pagos adicionales**. Finanzas y Estadísticas seguirían contando cada movimiento real una vez. Los importes actuales de compras/gastos expresados en moneda se normalizarían a centavos en la proyección sin reescribir su valor histórico.

En `admin-charge`, conservar importe original, moneda, tasa, fecha y `dopAmount` ya registrados; no reconvertir un cobro histórico con una tasa actual. El gasto vinculado y el período deben seguir identificando el mismo cobro, sin generar otro al construir la proyección.

## Contratos de las operaciones

### Cobro

1. Leer el documento/grupo, su estado y versión. Rechazar borrador, documento inexistente, factura anulada o pedido cancelado según la operación que hoy permite el Hub.
2. Crear un pago con un ID estable para esa intención. Crear su `paymentBalances` con reembolso cero. Incrementar `paidCents` del grupo por exactamente ese importe.
3. Guardar recibo y versión global en la misma transacción. El recibo exige las referencias exactas y la ausencia previa del pago/recibo; cada documento exige la misma operación.
4. Comprobar `amountCents > 0`, enteros seguros y `amountCents <= totalCents - paidCents + refundedCents`. La dirección corresponde al grupo; no se puede convertir una compra en ingreso manipulando el comando.

Ejemplo ficticio: documento de RD$100, cobrado RD$25. El saldo es RD$75. Un pago de RD$80 se rechaza completo. Dos pestañas que intenten cobrar RD$50 sobre ese saldo no pueden dejar RD$125 cobrados: se reevalúa la versión y se rechaza la operación incompatible, sin actualizar primero la vista.

### Reembolso

1. Exigir el pago original existente, de tipo cobro y del mismo grupo; no aceptar un reembolso como origen de otro reembolso.
2. Validar fecha y motivo con el comportamiento actual. Mantener las rutas de reembolso que hoy se permiten sobre pedidos cancelados/facturas anuladas; anular no inventa un reembolso.
3. Crear el registro inmutable de reembolso, incrementar `paymentBalances.refundedCents` y `financeGroups.refundedCents` por el mismo importe, con recibo y versión.
4. Rechazar un importe superior a lo todavía reembolsable del pago concreto, incluso si el grupo tiene otros cobros.

Ejemplo ficticio: pago original RD$25 con RD$10 ya reembolsados. Quedan RD$15 reembolsables de ese pago. No se acepta otro reembolso de RD$20 aunque exista otro pago de RD$100.

### Anticipos, emisión y sustitución

- Un pedido con anticipo y su factura comparten grupo financiero cuando la asociación está validada. El pago conserva su destino original. La factura utiliza ese anticipo una vez; no se crea un segundo pago ni una segunda entrada de caja.
- Un anticipo previsto en los datos comerciales no se convierte en dinero cobrado. La migración solo reconoce los pagos reales que hoy utiliza `paid`; no genera un pago a partir del campo comercial `advance`.
- Tras emitir la factura, `currentTargetId` pasa a ella y se bloquean nuevos cobros ordinarios desde el pedido, igual que hace hoy `payment`. Un reembolso del anticipo puede referirse al pago original del pedido, verificando que pertenece al mismo grupo.
- Sustituir una factura anulada transfiere la asociación de forma explícita y verificable. No reutilizar un anticipo en dos facturas activas ni trasladarlo silenciosamente a un cliente distinto.
- Las facturas antiguas conservan su número e historial. Crear un borrador sigue consumiendo la numeración que actualmente consume; no usar documentos ficticios en producción para validar este cambio.
- Cancelar o anular conserva los cobros y sus consecuencias actuales. No crea devoluciones, descuentos, créditos ni cambios comerciales automáticos.
- Para compras/gastos cuyo total se pueda editar actualmente, una revisión financiera debe conservar evidencia del importe anterior. Un cambio que deje un saldo incoherente se detiene para revisión; no se compensa inventando un pago. Los gastos heredados que hoy figuran pagados sin registro `payments` necesitan una proyección identificada como heredada, sin generar un cobro y volver a contarlos en caja.

### Idempotencia y pestañas antiguas

El Hub conservaría el ID de la intención mientras una respuesta esté pendiente. Si la transacción ya existe con los mismos datos, devolvería ese resultado sin aplicar otra vez el importe. Si el mismo ID llega con otra intención, lo rechazaría. Dos pagos legítimos iguales seguirían siendo dos intenciones distintas.

Después de activar el contrato nuevo, una pestaña antigua podría consultar datos compatibles, pero no escribir un cobro con el formato anterior. Debe mostrar que necesita recargar. No mantener una vía financiera antigua permisiva junto a la nueva: permitiría eludir la protección.

## Dos pruebas de viabilidad obligatorias

### 1. Total del documento y precisión

Una protección de saldo no demuestra que `totalCents` coincida con las líneas, impuestos, descuentos y envío. No se dará A01 por cerrado aceptando otro total libre del navegador.

La opción recomendada para ensayar es una proyección de cálculo mantenida por cambios de líneas/componentes verificables, con versión y cierre de emisión, dentro del mismo Firestore. Al emitir se fija el cálculo validado y se vincula al documento. Hay que demostrar que no puede faltar una línea, duplicarse un componente ni cambiar el total sin el cambio correspondiente.

La prueba debe conservar la precisión, unidades y redondeo actuales. No decidir un máximo de líneas, decimales o artículos que quite funcionalidad. Si la proyección no puede representarlo de forma compatible y segura con las reglas, detener esa parte y presentar alternativas concretas antes de implementar. Un hash calculado exclusivamente en el navegador tampoco demuestra que la suma sea correcta.

### 2. Operaciones grandes e historial

Las reglas de Firestore tienen hasta 10 consultas auxiliares por operación y 20 por transacción/lote. El presupuesto incluye autorización, referencias e historial, no solo el pago. Algunas lecturas se almacenan en caché, pero la propuesta no depende de suponer que siempre sucederá. [Condiciones y límites oficiales](https://firebase.google.com/docs/firestore/security/rules-conditions).

El cobro normal tendría aproximadamente cinco documentos escritos; el reembolso, otros cinco, con esquemas diferentes. Ese número **no acredita** que quepan las comprobaciones: hay que medir y probar el presupuesto de reglas completo, incluido el control de acceso, con un caso que falle al superar el límite. No se han escrito todavía esas reglas de propuesta.

El historial financiero usará operaciones tipadas y acotadas, sin campos libres de «antes/después» de cientos de registros. Las operaciones no financieras y las compras con muchos materiales también necesitan evidencias verificables; conservar el recibo anterior como ruta alternativa no cerraría la integridad del historial.

Para recuperación grande, la opción a ensayar es preparar una generación aislada y validada, sin hacerla visible, y cambiar la referencia activa únicamente cuando esté completa. Un fallo antes del cambio mantiene visible la generación anterior. Esto exige adaptar lectura, recuperación y controles de cierre; **no se sustituye ahora la recuperación atómica de 400 registros por lotes parcialmente visibles**. Si no se demuestra esa equivalencia, no se considera aprobable este diseño completo.

## Migración propuesta, sin tocar producción ahora

1. **Inventario de solo lectura.** Exportar una copia privada y registrar versión/cantidades/huella. Comparar `payments`, documentos, `advanceOrderId`, sustituciones y cobros de suscripciones administrativas. No consultar ni cambiar datos reales durante la preparación actual.
2. **Comparador local.** Recalcular la proyección con los registros existentes y compararla con `paid`, `balance`, Finanzas y Estadísticas actuales. Producir diferencias por ID, sin imprimir nombres, correos o contenido de adjuntos. No crear pagos para resolver diferencias.
3. **Detener incoherencias.** Señalar pagos sin destino, destinos cruzados, reembolsos sin original, importes inválidos, anticipos duplicados o saldos incompatibles. Mantener los originales y presentar cada caso; la herramienta no elige una corrección comercial.
4. **Construir en sombra.** Crear la proyección en el emulador/generación de ensayo. Conservar IDs de pagos, documentos, importes, números, fechas, historial y adjuntos. El estado de migración no es una nueva venta, cobro ni movimiento de inventario.
5. **Ensayo de corte.** Verificar cliente y reglas nuevos juntos, pestañas antiguas, caída de red y reintento. Una ventana sin escrituras y una versión de origen fija son condiciones del futuro corte real. Recalcular o rechazar si el origen cambió.
6. **Decisión posterior.** Solo tras las pruebas de viabilidad se presenta la implementación exacta, archivos y coste de operaciones adicionales. Aprobar esta propuesta para implementarla no autoriza una migración o despliegue de producción.
7. **Publicación/migración futura.** Requiere autorización separada y candidato limpio verificado. Activar el contrato únicamente después de validar la generación completa y de que el cliente compatible esté disponible. Mantener una copia y lectura de la generación anterior.

## Reversión y recuperación

| Momento del fallo | Actuación propuesta |
|---|---|
| Antes de la referencia activa nueva | Mantener el modelo actual visible; conservar el ensayo y descartar únicamente el intento de migración mediante un procedimiento revisado. No borrar datos originales. |
| Después del corte, sin operaciones financieras nuevas | Con escrituras detenidas y versiones comprobadas, ensayar volver a la referencia anterior. No hacerlo si el origen cambió. Conservar reglas/código compatibles durante la comprobación. |
| Después de aceptar cobros/reembolsos nuevos | No publicar simplemente el cliente/reglas antiguos ni restaurar una copia anterior: se perderían operaciones o se reabrirían las vías de escritura inseguras. Detener escrituras financieras, conservar los movimientos nuevos y reparar hacia delante, o preparar una migración inversa que los incluya y se ensaye antes. |
| Respuesta de escritura perdida | Consultar el recibo del mismo ID de intención. No generar otro pago automáticamente. |

No se promete un tiempo de reversión en producción hasta ensayar el volumen y los pasos reales. Esta propuesta no cambia ni reduce ahora la recuperación existente.

## Criterios para poder aprobar una implementación

- Propietaria, cuenta ajena y sin sesión; acceso revocado entre lectura y escritura.
- Pago sin destino, destino de otro tipo, borrador/anulado/cancelado, dirección cambiada e importe inválido: rechazo sin efectos parciales.
- Pagos y reembolsos parciales, dos pestañas, dos reembolsos sobre el mismo original y reintento del mismo ID tras pérdida de respuesta.
- Pedido con anticipo → factura → anulación/sustitución: atribución única y caja sin duplicados.
- Gastos/ingresos independientes, gastos heredados, compras, cobros de suscripciones administrativas e inventario relacionado. No cambiar sus cifras actuales al migrar.
- Recibo sin pago, pago sin resumen, resumen sin pago, referencias falsas y entradas de historial no escritas: rechazo.
- Totales de muchas líneas, descuentos, impuestos, envío y redondeo: compatibilidad exacta con casos reales y reglas; no basta con probar el cálculo del navegador.
- Recuperación de 400 registros y operación grande interrumpida: publicación completa o generación anterior, nunca una fracción visible.
- Comparador de migración con cero diferencias sin explicar, numeración preservada y reversión ensayada según el punto alcanzado.
- Todos los casos con reglas de propuesta aisladas y emuladores. Sin correos, tareas de Marketing, escrituras reales ni publicación.

## Archivos que afectaría una implementación posterior

`panel/domain.mjs`, `panel/store.mjs`, `panel/firestore.rules`, `panel/recovery.mjs`, los lectores de saldos/Finanzas/Estadísticas, exportación y pruebas. Es un cambio de contrato de datos, no un cambio de diseño. La lista exacta depende de superar las dos pruebas de viabilidad; no se ha editado ninguno de esos archivos para implementar esta propuesta.

**Decisión que se solicitará después de revisar la propuesta:** ampliar el refuerzo limitado para implementar y ensayar este contrato, con sus pruebas de viabilidad obligatorias. Por ahora solo se entrega el diseño y se amplían los ensayos de A04 ya autorizados. A01 permanece abierto.

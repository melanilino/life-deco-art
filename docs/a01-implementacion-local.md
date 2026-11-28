# A01 — implementación local y límites de cierre

## Actualización del 28 de noviembre de 2026

**A01 cerrado en local y emuladores: 100 % del alcance autorizado; 358 pruebas superadas, cero fallos. Sin publicación ni migración real.**

El contrato financiero completo ya está integrado en el almacén local, las reglas del Hub y el lector de Marketing. [Especificación actual, archivos, coste y límites](a01-contrato-financiero.md). La evidencia final y el estado de cierre están en `auditoria-hub.md`; el [plan de publicación/reversión](a01-publicacion-y-reversion.md) sigue sin ejecutar.

Los apartados siguientes conservan la entrega parcial del 27 de noviembre y sus pendientes de entonces; **no describen la implementación actual**.

<details>
<summary>Entrega parcial del 27 de noviembre — histórico</summary>

27 de noviembre de 2026. Autorización: trabajar únicamente en la rama local y los emuladores, sin datos reales, cambios de diseño, commit, push ni despliegue. Rama `codex/auditoria-tanda-1`.

**Estado: implementación parcial; A01 permanece abierto.** La comprobación del navegador y de una copia no sustituye las reglas que deben impedir falsificaciones directas contra Firestore. No se activó el contrato financiero nuevo ni se creó una migración de producción.

## Lo implementado

| Archivo | Cambio y motivo | Límite o riesgo |
|---|---|---|
| `panel/financial-ledger.mjs` | Proyección por documento de totales, pagos, reembolsos y saldo, comparada con `paid`/`balance` actuales. Detecta relaciones incoherentes, fechas imposibles, devolución excesiva y anticipos atribuidos a dos facturas activas. El plan de transición rechaza modificar pagos históricos o retroceder contadores. | Es código de comprobación local, no autorización de Firestore. No publica resúmenes ni genera pagos. Una copia incoherente se detiene para revisión por IDs. |
| `panel/store.mjs` | Conserva una intención estable durante un resultado incierto, consulta el recibo antes de repetir y recupera el resultado tras recargar la pestaña. Huella de comando y resultado en el recibo. Una recuperación sin registros ni contadores nuevos no escribe historial vacío. | `sessionStorage` contiene solo UID, huella e ID; no nombres, importes ni comandos. Sobrevive a recargar, no garantiza persistencia tras cerrar el navegador. Si no puede leer/conservar ese identificador, no comienza la escritura. La huella no demuestra corrección de saldos ni autoriza dinero. |
| `panel/firestore.rules` | Admite los campos opcionales `intent` (64 caracteres hexadecimales) y `result` (nulo o ID declarado entre los cambios); siguen protegidos el actor, versión e inmutabilidad del recibo. | No añade todavía agregados certificados, cálculo completo ni prueba de que todas las entradas declaradas fueron escritas. Mantiene explícitos los límites del refuerzo anterior. Solo archivo local; no desplegado. |
| `panel/recovery.mjs` | Valida la proyección del resultado combinado antes de subir archivos o escribir. Conserva la recuperación aditiva y atómica de hasta 400 registros. Acepta puntualmente `invoices.quoteId: null`, valor producido por `replace()`; otros campos de texto no reciben una excepción general. | Puede detener una copia financiera incoherente que antes no se comprobaba. No la corrige, borra ni cambia sus cifras. No restaura sobre registros existentes ni cambia reglas publicadas. |
| `tests/financial-ledger.test.mjs`, `tests/panel-store.test.mjs`, `tests/panel-recovery.test.mjs`, `tests/fixtures/financial-state.mjs`, `tests/firebase/rules.test.mjs` | Pruebas del comparador, reintentos, recuperación tras recarga y datos mixtos, incluyendo una factura anulada/sustituta, anticipo/reembolso, compra/inventario, gasto heredado y cargo administrativo USD con tasa histórica. | Solo fixtures; no importan una exportación real ni llaman a un buzón o a Cloud Tasks. El ensayo de recuperación mixta usa el contrato actual, no una generación nueva certificada. |

## Corrección importante respecto de la propuesta

No conviene fusionar ciegamente el pedido, la factura anulada y su sustituta en un único saldo. El comportamiento actual atribuye a la sustituta el anticipo neto del pedido, **sin trasladarle los pagos propios de la factura anulada**. La proyección mantiene un grupo por documento y una referencia al pedido. Los pagos conservan sus IDs y destinos originales. No se decidió una compensación comercial nueva.

Ejemplo ficticio verificado en el comparador: anticipo 25, pago propio de la factura anterior 50 y reembolso del anticipo 10. La factura anterior conserva 65 netos atribuidos y la sustituta 15; no se inventa un segundo cobro ni se pierde el pago anterior. Esto describe el comportamiento existente, no una política contable nueva.

Los gastos heredados no generan pagos sintéticos. Los cargos administrativos conservan `amount`, `currency`, `rate`, `rateDate` y `dopAmount` registrados; no se reconvierten con una tasa nueva.

Se conserva también el borrador de una factura sustituta mientras se edita: su total provisional puede ser inferior al anticipo vinculado. La proyección reproduce ese saldo provisional negativo y el dominio sigue rechazando **emitirla** hasta corregir el importe. No se convierte la comprobación de una copia en una prohibición nueva de guardar borradores válidos.

## Verificación

- **307 pruebas generales superadas**, cero fallos, ejecutadas con bloqueo de conexiones de red. Evidencia `.tools/a01-unit-all-final.log`.
- El caso de respuesta perdida aplica primero la transacción y luego simula que no llegó la confirmación. Después de recargar, recupera el mismo recibo sin duplicar registro, pago, versión ni historial. Una operación deliberada posterior con los mismos datos conserva un ID nuevo.
- La recuperación mixta detectó y permitió corregir el rechazo de `quoteId: null` de las facturas sustitutas. No se cambió el fixture para ocultarlo.
- **CMS: 5 pruebas de reglas superadas**, cero fallos, proyecto separado `demo-lda-cms`. Evidencia `.tools/a01-emulator-cms.log`. No se cambiaron sus reglas.
- **Hub: 25 pruebas superadas**, cero fallos, proyecto `demo-lda-hub`. Evidencia `.tools/a01-emulator-hub-final.log`. El almacén real recupera 400 registros mixtos, mantiene cifras/números/inventario y conserva los bytes del PDF subido a una ruta privada nueva. Un registro inválido al final del lote rechaza todos los registros, cabecera y recibo. Repetir la recuperación sin cambios no modifica la versión.
- **Total nuevo verificado: 337 pruebas distintas**, todas superadas. Las ejecuciones anteriores fallidas no se cuentan como evidencia de éxito; se corrigieron antes de esta ejecución final. `git diff --check` sin errores.

## Qué falta para cerrar A01

1. Vincular el cálculo certificado por líneas con la emisión y los documentos financieros reales; impedir un total inicial inventado en reglas.
2. Integrar y exigir agregados y recibos tipados para cobro, reembolso, anticipo, sustitución, compras, gastos e importes administrativos, cerrando las escrituras anteriores incompatibles. Comprobar omisiones, referencias falsas, concurrencia y presupuesto de consultas.
3. Implementar la generación aislada para operaciones grandes y demostrar con el contrato nuevo la publicación completa, la invisibilidad de una preparación parcial y la recuperación mixta. La recuperación actual de 400 registros y el prototipo de 400 clientes no prueban ese punto.
4. Conectar todos los lectores, exportación y recorridos internos de Marketing al contrato definitivo y ensayar migración/reversión sin perder movimientos posteriores ni modificar numeración.

Son tareas técnicas dentro del alcance local autorizado; no requieren volver a solicitar la misma aprobación general. No afirmar que son imposibles sin servidor: el núcleo del prototipo es viable, pero falta su integración completa. No activar un contrato incompleto ni reducir funcionalidades para darlo por cerrado.

## Publicación

**No publicar este árbol como A01 completo.** El plan antiguo de Tanda 1 no es suficiente para este candidato. Una versión intermedia de reglas con lista cerrada sin `intent`/`result` rechazaría los recibos del cliente nuevo; debe revisarse y probarse la compatibilidad y el orden de reglas/código antes de una futura ventana autorizada. No se ejecutó esa ventana ni se cambiaron datos reales.

</details>

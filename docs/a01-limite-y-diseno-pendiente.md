# A01 — límite del refuerzo aprobado

**Actualización del 27 de noviembre de 2026:** se preparó la propuesta concreta en [a01-propuesta-integridad-financiera.md](a01-propuesta-integridad-financiera.md), con contratos de cobro/reembolso, anticipos, migración, reversión y condiciones de viabilidad. Es documentación; no se cambió el modelo financiero ni se autoriza su implementación por este enlace.

**Prueba aislada autorizada después:** [30 pruebas del prototipo](a01-prueba-aislada.md) superadas con reglas y proyecto emulado separados. El núcleo resulta viable en los casos ensayados, pero la emisión, migración y recuperación financiera mixta del Hub aún requieren integración y autorización posteriores. Se conserva el refuerzo limitado del modelo actual.

26 de noviembre de 2026. Se conserva la decisión de la propietaria: **refuerzo limitado; A01 sigue pendiente**. No se añade un servidor ni infraestructura y no se cambian saldos reales ni el modelo de documentos de negocio.

## Qué sigue sin garantizar el contrato actual

`panel/firestore.rules` comprueba autorización, tipos y cantidades de pagos, avance de versión, actor, recibo y correspondencia del antes/después de cada registro escrito. No calcula un saldo recorriendo todos los pagos de una factura ni verifica cada entrada adicional que un recibo grande declare. La prueba existente acepta un pago ficticio con `target` no resuelto: no es evidencia de integridad referencial completa.

Agregar `getAfter` para cada referencia o para hasta 450 elementos del recibo no resuelve de forma general el problema. Las reglas no ofrecen un recorrido ilimitado y tienen límites por documento/operación y por transacción. Un refuerzo que pase para un pago pero rompa la recuperación atómica de 400 registros tampoco puede presentarse como cierre. [Límites de reglas](https://firebase.google.com/docs/firestore/security/rules-conditions).

## Diseño viable a estudiar sin servidor nuevo

1. Mantener un resumen financiero autoritativo por documento, con total, cobrado, reembolsado y saldo en centavos enteros, junto con su versión. Cada pago modifica ese resumen y añade el asiento inmutable en la misma transacción.
2. Las reglas comprueban las diferencias del resumen y el asiento concreto mediante referencias acotadas: destino existente, mismo cliente/tipo, pago/reembolso permitido, saldo suficiente y versión siguiente. No aceptan un total recalculado arbitrariamente por el navegador.
3. Sustituir el recibo global con listas arbitrarias por recibos verificables de tamaño acotado o recibos por registro enlazados a una operación. Comprobar por tipo de operación qué documentos exactos deben cambiar. No asumir que todos los tipos pueden mezclar 450 registros bajo el mismo contrato.
4. Diseñar la recuperación por separado: conservar numeración y evidencias, reconstruir resúmenes a partir de asientos y comprobar relaciones antes de admitir el lote. La recuperación no puede eludir controles financieros para mantener un límite anterior de registros.
5. Preparar un comparador de datos antiguos/nuevos y un ensayo en emulador con pagos parciales, anticipos, reembolsos, anulaciones, dos pestañas, errores intermedios y documentos heredados. No modificar producción ni reconstruir saldos históricos sin un plan de migración revisable.

Este diseño afecta al modelo de datos y a la compatibilidad de documentos existentes. **No se ha implementado ni se solicita de nuevo aprobar el refuerzo limitado ya decidido.** La Fase 2 no debe declarar A01 cerrado ni el Hub listo para producción financiera mientras se mantenga ese límite. La decisión anterior no autoriza una migración financiera silenciosa.

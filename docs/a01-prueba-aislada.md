# A01 — resultado de la prueba aislada

**Actualización posterior del 27 de noviembre:** ya se autorizó implementar localmente y hay [avances y pruebas del almacén real](a01-implementacion-local.md). Este documento conserva la evidencia del prototipo anterior; sus menciones a una autorización pendiente son históricas. Aún no se considera cerrado el contrato financiero completo.

27 de noviembre de 2026. **Prototipo de viabilidad, no modelo nuevo del Hub.** No se cambió ningún dato real ni se publicaron reglas. No hubo commit, push, integración, despliegue, correos ni tareas de Marketing.

## Aislamiento

- Proyecto fijo `demo-lda-a01-proof`, Firestore local en `127.0.0.1:8083` y hub de emuladores en `127.0.0.1:4403`.
- Configuración separada `firebase.a01-proof.json`; reglas exclusivamente en `tests/firebase/a01-proof.rules`. Rutas de datos `proof`, `totals`, `stage` y sondas de presupuesto; no son las rutas productivas del Hub.
- El ejecutor rechaza otro entorno, no pasa tokens/credenciales administrativos y no invoca buzón o Cloud Tasks. No se instalaron dependencias.
- Las huellas antes/después de nueve archivos protegidos —dominio, almacén, reglas, recuperación y lectores financieros— coinciden. Evidencia en `.tools/a01-proof-source-guard.json`.
- Configuración y tests excluidos del sitio publicado. No usar este archivo de reglas con `firebase deploy`: contiene fixtures y sondas que no son un contrato completo de producción.

Para repetir: `node tests/firebase/a01-run.mjs`. Evidencia de la ejecución final: `.tools/fase2-round7-a01-proof.txt`.

## Resultado: 30 pruebas superadas

| Área | Qué se comprobó |
|---|---|
| Cobro/reembolso | Cinco documentos vinculados en una operación: pago, agregado de deuda, control del pago original, recibo y versión global. Un cobro de 2.500 centavos y reembolso de 1.000 dejan 1.500 netos sin reescribir el pago. |
| Importes/destinos | Rechazo de cero, negativos, fracción de centavo, entero fuera de rango, sobrepago, destino ausente, dirección alterada y fecha imposible. No se guarda un recibo parcial. |
| Atomicidad | Omitir pago, resumen, control de reembolso, recibo o cabecera hace fallar toda la operación. Se rechazan total manipulado, destino cruzado y campos de historial que inventen registros no escritos. |
| Autorización | Cuenta ajena, sin sesión y permiso retirado después de leer los datos no escriben. Las comprobaciones incluyen el permiso de acceso al evaluar las reglas. |
| Concurrencia | Dos lotes preparados desde la misma versión no consiguen cobrar ambos sobre el mismo saldo. Solo uno se confirma. |
| Pago original | Un reembolso no puede agotar el dinero de otro cobro para superar lo disponible de su pago original. Se verifica fecha respecto al original. |
| Reintento | Tras un commit confirmado se puede comprobar el mismo recibo. Repetir el lote no repite el dinero ni modifica el pago. Esto no implementa todavía el guardado de la intención en el navegador del Hub. |
| Compra/anulación | Se conserva la dirección de gasto en una compra y su devolución. Anular conserva cobros, rechaza cobros nuevos y permite reembolsar el original. El estado de anulación se prepara como fixture; no se ensayó aquí su transición completa desde la interfaz. |
| Cálculo | Proyección por líneas y cierre comparados con `totals` actual: precios y cantidades decimales, cambios de línea, descuento fijo/porcentaje, envío, impuesto y anticipo previsto. Se rechazan subtotal inventado, línea sin agregado, agregado sin línea, cierre alterado y edición posterior al cierre. |
| Precisión | Diez conjuntos adicionales cubren, entre otros, 0,005; 0,015; 1,005; 2,675; cantidades fraccionarias, cero, límites actuales de `finite` y subtotal cercano al entero seguro máximo. Se mantienen los límites existentes de entradas de 10^12; no se cambia `finite` ni el redondeo del Hub. Son casos representativos, no todas las combinaciones posibles de números. |
| Límite de reglas | Una sonda separada con 16 lecturas distintas pasa; con 24 falla. Los cobros/reembolsos válidos pasan con sus comprobaciones de permiso y referencias. No se afirma que el número de documentos escritos equivalga al número de consultas de reglas, ni un presupuesto exacto sin caché para todas las futuras operaciones. |
| Recuperación grande | Se preparan 400 filas y 400 recibos con progreso verificable. Tras 200 filas, el lector normal sigue viendo la generación anterior y no lee las filas nuevas. Publicar antes de completar falla. Tras preparar 400 sigue viendo la anterior hasta cambiar el puntero; después ve las 400 completas. No se admite editar una fila sellada. |

## Ajustes surgidos en el ensayo

Se corrigieron errores de sintaxis y del fixture del prototipo antes de contar la ejecución final. La comparación de totales detectó una diferencia real entre división entera en reglas y división decimal del navegador: el prototipo usa `100.0` para porcentajes antes de redondear. No se cambió el cálculo del Hub para hacerlo coincidir.

También se evitó depender de una función matemática que el emulador instalado no implementa. Se conservaron las comprobaciones de rango ya presentes en `finite`, sin instalar otra versión del emulador ni alterar sus resultados esperados para aceptar un fallo.

## Conclusión y límite de la prueba

**El mecanismo básico es viable en el Firestore actual sin trasladar los cobros a un servidor:** el prototipo valida agregados, pago original y recibos atómicos; reproduce los cálculos ensayados y demuestra visibilidad atómica mediante generaciones.

Esto **no cierra A01 ni autoriza integrar el prototipo**. Los grupos, documentos de destino y saldos iniciales de las pruebas de cobro se preparan como fixtures administrativos. La prueba de cálculo es otro recorrido; aún no se ha enlazado a la emisión y creación de grupos del Hub real. La generación de 400 registros usa clientes ficticios, no una recuperación mixta completa de facturas, pagos, materiales, archivos y referencias financieras.

Antes de cambiar el modelo hay que completar y revisar:

1. Emisión que vincule el cálculo cerrado, el documento comercial y el grupo sin aceptar un saldo inicial libre.
2. Asociación de anticipos, sustitución de factura, gastos heredados y `admin-charge`, con numeración, moneda/tasa histórica y proyecciones de Finanzas/Estadísticas sin duplicados.
3. Recuperación de una generación mixta con referencias, archivos, origen congelado y comparación de huellas. Todos los lectores, incluidos Finanzas, Estadísticas y los eventos de Marketing, deben usar la generación activa. La prueba de 400 clientes acredita la visibilidad en su lector de prueba, no todos esos vínculos o lectores reales.
4. Compatibilidad de pestañas, guardado persistente del ID de intención y comparación de datos anteriores/nuevos, antes de una migración.
5. Reversión sin perder movimientos posteriores al corte y revisión de coste operativo de escrituras/lecturas adicionales.

Se mantiene la [propuesta](a01-propuesta-integridad-financiera.md) como base revisable. Cambiar el modelo del Hub sigue requiriendo una autorización posterior; esta fase solo ejecutó la prueba aislada solicitada.

Referencias del contrato contrastado: [reglas y consultas auxiliares](https://firebase.google.com/docs/firestore/security/rules-conditions), [operaciones atómicas](https://firebase.google.com/docs/firestore/manage-data/transactions), [funciones matemáticas](https://firebase.google.com/docs/reference/rules/rules.math). El emulador, no esas páginas por sí solas, proporciona la evidencia de las pruebas anteriores.

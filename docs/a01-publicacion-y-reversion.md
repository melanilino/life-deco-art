# A01 — coordinación futura de publicación y reversión

**Secuencia vigente:** la propietaria autorizó descartar los datos de prueba. Para ese inicio limpio seguir [cierre-publicacion-hub.md](cierre-publicacion-hub.md), que sustituye la migración histórica descrita debajo. La publicación sigue pendiente de autorización.


28 de noviembre de 2026. **Plan escrito, no ejecutado ni autorizado para publicar.** Complementa el plan de Tanda 1 y sustituye su secuencia del Hub cuando se incluya el contrato financiero 2. CMS mantiene su secuencia y reglas propias.

## Condiciones previas

1. Preparar y probar un candidato limpio con los cambios aprobados. Excluir los cambios previos ajenos de `cms.js`, `panel.html`, `panel/login.css` y prototipos. El árbol de trabajo completo no es ese candidato.
2. Confirmar versiones realmente publicadas de reglas, código y dominios; conservar sus copias y el despliegue anterior. No asumir que coinciden con el `main` local.
3. Revisar con la propietaria el aumento de operaciones de Firestore documentado en `a01-contrato-financiero.md`, el inventario inicial y la cobertura de recuperación A04. No activar servicios o tareas de pago por deducción.
4. Conservar una copia privada verificada de datos, adjuntos e historial; confirmar que se puede leer sin depender de la nueva aplicación. La copia JSON no sustituye un respaldo íntegro del proveedor.
5. Preparar una ventana sin escrituras, con las pestañas de administración cerradas. Verificar también el estado real de trabajos de Marketing y solicitudes en curso; esta preparación local no certifica que estén pausados ni autoriza pausarlos, reanudarlos o enviarlos.
6. Preparar el acceso administrativo de migración separado del cliente. El ensayo `financial-migration-local.mjs` está bloqueado a localhost/demo y **no puede ejecutarse contra producción**. El transporte administrativo real debe prepararse, revisarse y autorizarse expresamente para el corte; no agregar un endpoint que acepte saldos arbitrarios.

## Orden de la ventana del Hub

1. Verificar que no hay guardados/recuperaciones en curso y congelar escrituras por el procedimiento autorizado. Exportar el inventario final y registrar su versión/huella/cantidades sin imprimir datos personales.
2. Publicar el conjunto compatible de cliente y backend, incluido el lector de Marketing que entiende registros planos y valores preparados. Mantener cerradas las pestañas y **no intentar escrituras con ese cliente bajo las reglas anteriores**. Confirmar que el despliegue correcto está `Ready`; no confiar en un archivo local ni en una pestaña antigua.
3. Con autorización, publicar exclusivamente las reglas de Firestore del Hub usando su configuración y proyecto explícitos:

   ```powershell
   $taskFirebaseCli = Join-Path (Get-Location) 'tests/firebase/node_modules/firebase-tools/lib/bin/firebase.js'
   node $taskFirebaseCli deploy --config firebase.hub.json --project lifedecoart-hub --only firestore:rules
   ```

   Este documento no ejecuta el comando. No usar la configuración CMS ni las reglas aisladas de pruebas.
4. Confirmar la versión en Firebase Console. Las escrituras de pestañas antiguas quedan rechazadas. Verificar el UID y `panelAccess.enabled`, sin alterar permisos por ensayo.
5. Ejecutar el corte administrativo autorizado: contrastar el inventario congelado, preparar los resúmenes fuera de la versión activa, comprobar de nuevo la huella y activar la versión solo al terminar. No crear ventas, pagos, números o archivos ficticios en producción. Si cambia el inventario o hay incoherencias, no activar ni compensar datos automáticamente.
6. Verificar cifras, contadores, referencias y archivos existentes mediante lectura. El corte no genera pagos ni movimientos de inventario y no debe activar automatizaciones o tareas de prueba.
7. Solo después, abrir una pestaña nueva, Ctrl+F5 e iniciar sesión. Repetir las verificaciones de acceso, proveedor y adjunto previstas en el plan. Cotización → factura y operaciones financieras ficticias se verifican en emuladores; una escritura real debe corresponder a trabajo auténtico necesario y autorizado.
8. Mantener el control hasta comprobar el primer guardado real permitido por la ventana y su recibo/versionado. El resto de dispositivos debe recargar antes de volver a trabajar. La reanudación de procesamiento de Marketing requiere su autorización y comprobación propias.

Las reglas de Storage y su permiso de consulta de Firestore conservan su etapa separada del plan A02. No se cambian por publicar el contrato financiero. La migración tampoco concede acceso al CMS ni autoriza modificar tokens, IAM o DNS.

## Qué significa revertir

| Punto alcanzado | Actuación segura |
|---|---|
| Código nuevo preparado/publicado, sin contrato ni datos nuevos | Mantener la ventana cerrada. Revertir el despliegue de código al registrado si es necesario y verificar la correspondencia con las reglas efectivas antes de reabrir. No deshacer datos como parte de un rollback de código. |
| Operación nueva preparada, sin confirmación | Usar el protocolo de cancelación del cliente compatible. Las reglas restauran valores anteriores y retiran únicamente filas nuevas que nunca se confirmaron. El mismo ID no puede cancelarse después de confirmar. Verificar la versión y que no se creó el recibo definitivo. |
| Migración inicial preparada en sombra, sin referencia activa nueva | Mantener el origen visible y las escrituras congeladas. Detener el corte y revisar el inventario. No borrar originales ni apuntar a una preparación incompleta. |
| Contrato activado, o pagos/reembolsos nuevos ya confirmados | Mantener cliente/lector compatibles y detener escrituras mientras se diagnostica. Conservar los movimientos nuevos. Reparar hacia delante o preparar una migración inversa que los incluya, con ensayo y autorización propios. No instalar simplemente reglas antiguas, reiniciar saldos ni restaurar una copia anterior que los pierda. |

No se promete aquí un tiempo de reversión de producción: depende del punto alcanzado y del volumen real, aún no ensayados contra ese entorno. La cancelación del guardado incompleto y los cortes interrumpidos sí se ensayan localmente. El plan antiguo de reversión de reglas/código, concebido para el refuerzo limitado, no debe aplicarse como si el contrato financiero nuevo no existiera.

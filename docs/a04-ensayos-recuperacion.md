# A04 — ensayos ampliados de recuperación

## Actualización del 28 de noviembre de 2026

Se repitió y amplió el ensayo con el contrato financiero actual: cinco pruebas superadas, incluida una escritura certificada después de importar y su reintento sin duplicación. [Resultado, evidencia y límites actuales](pendientes-locales-20261128.md). La descripción del 27 de noviembre que sigue conserva el alcance histórico; no certifica por sí sola el contrato nuevo. La cobertura operativa del proveedor sigue pendiente y no se activaron servicios.

27 de noviembre de 2026. Datos sintéticos únicamente, sin producción, correos, Tasks, servicios pagados, commit, push o despliegue. No se cambió el modelo financiero ni la interfaz.

## Resultados

| Ensayo | Resultado observado |
|---|---|
| Exportar Authentication, Firestore y Storage con Firebase CLI, detener emuladores e importar en otra ejecución | La exportación contiene los tres componentes y la segunda ejecución recupera los datos. Se usa siempre `demo-lda-recovery`; una carpeta nueva por ensayo evita reemplazar otra copia. |
| Cuenta propietaria ficticia y contraseña sintética | Después de importar se puede iniciar sesión con el mismo UID. Se conserva el vínculo con `panelAccess`. El UID coincide con el exigido por las reglas, pero la cuenta existe solo en el proyecto demo. No se usó la cuenta real. |
| Cuenta ajena, sin sesión y cuenta deshabilitada | La cuenta ajena y la anónima no leen el documento privado ni el archivo. La cuenta deshabilitada no inicia sesión tras importar. |
| Documento financiero, pago parcial e historial | Factura de RD$100 ficticios, cobro de RD$25 y saldo de RD$75 se conservan. Contadores de factura/cotización e identidad del actor del historial permanecen. Los datos se generan con `applyCommand` actual, sin modificarlo. |
| Las siete colecciones de Marketing | Se conservan sus registros: baja del contacto, flujo pausado, bienvenida deshabilitada y entrega completada. No se ejecuta el motor de Marketing. |
| Archivo privado referenciado | Se conserva su ruta, bytes, tipo MIME, nombre original y metadato de propósito; la propietaria ficticia puede descargarlo. |
| Archivo sin referencia en los registros | También se conservan bytes y metadatos en la exportación/importación de Storage del emulador. Esto **no amplía** la copia JSON del Hub: esa copia continúa incluyendo solo archivos referenciados. |
| Importador administrativo con 200 cambios de datos | Se importan los 200 contactos ficticios de una vez; quedan 200 recibos individuales y el recibo del manifiesto. Un solo commit, sin importación parcial. |
| Plan de 201 cambios | Rechazado; ningún documento de ese plan aparece. Se conserva el resultado anterior. El ensayo no eleva el límite ni divide automáticamente la recuperación. |
| Precondición errónea en un commit real del emulador | Firestore rechaza la transacción: no aparecen flujo, recibos ni manifiesto parciales. La precondición se altera solo en el transporte de la prueba, no en el importador de aplicación. |

El primer armado del ensayo detectó dos errores del fixture: la API de Auth devuelve una lista vacía de errores y Storage exige el UID propietario literal de las reglas. Se corrigió el fixture, sin relajar las reglas, y se repitió la exportación/importación completa. Solo la ejecución final válida se cuenta como evidencia.

## Cómo repetirlo localmente

Desde la raíz del repositorio, con las herramientas locales ya preparadas:

```powershell
node tests/firebase/recovery-run.mjs
node tests/firebase/run.mjs hub
node tests/firebase/run.mjs cms
```

No ejecutar los emuladores en paralelo porque comparten puertos. El ejecutor específico hace dos ciclos consecutivos y bloquea destinos distintos de localhost/proyecto demo. No solicita ni transmite credenciales reales. Conserva la exportación ficticia bajo `.tools/recovery-provider-<UUID>` para revisión; no la publica ni imprime contraseñas, hashes o tokens. `.tools`, los tests y la configuración local se excluyen del sitio publicado.

La preparación y la verificación son **cuatro pruebas** del ensayo de proveedor local: una de preparación/exportación y tres después de importar. Las dos nuevas pruebas del importador forman parte de la suite Hub; no se cuentan otra vez como pruebas de proveedor.

Evidencia de la ejecución válida: `.tools/fase2-round6-provider-recovery.txt`. Los ensayos de frontera y fallo real están en `.tools/fase2-round6-hub.txt`.

## Qué demuestra y qué no

Se ha comprobado el recorrido completo de exportar/importar **los tres emuladores**, incluyendo cuentas y objetos huérfanos que el JSON del Hub no cubre. El emulador Auth utiliza credenciales/hashes sintéticos: no acredita la exportación o importación de hashes, MFA o proveedores OAuth de una cuenta real.

En cada ciclo se cargan las reglas del repositorio desde `firebase.recovery.json`. El exportado de datos no restaura por sí solo las reglas publicadas, IAM, dominios autorizados, federación, configuración Vercel, secretos, DNS ni retención del proveedor. No se afirma haber restaurado esos componentes. La revisión del entorno real sigue pendiente.

El estado de Marketing del ensayo estaba pausado antes de exportar. Una exportación completa del proveedor no convierte por sí sola un flujo activo en pausado: el importador administrativo y la ventana de recuperación siguen siendo necesarios para evitar reanudaciones no revisadas. La copia de Firestore no recupera ni cancela tareas ya existentes en Cloud Tasks ni retira correos aceptados por Gmail.

La conservación de bytes/metadatos no certifica enlaces públicos antiguos en producción. A02 sigue necesitando inventario real y clasificación antes de revocar cualquier enlace.

**A04 permanece abierto por la cobertura operativa del proveedor y las recuperaciones que exceden los límites preparados.** Estos ensayos reducen la parte no probada localmente; no habilitan PITR, backups pagados ni una restauración real.

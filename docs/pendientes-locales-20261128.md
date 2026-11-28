# Pendientes del Hub — comprobaciones locales del 28 de noviembre de 2026

Alcance: datos sintéticos y emuladores; sin cambios de diseño, datos reales, commit, push, integración o despliegue. No se instalaron dependencias ni se llamaron servicios de correo o Cloud Tasks.

## A04 — recuperación con el contrato financiero actual

Se amplió `tests/firebase/provider-recovery.test.mjs`. El escenario anterior sembraba documentos planos con acceso administrativo del emulador. El escenario actual crea cotización, emisión, aprobación, factura, cobro y recurso usando `financialWriter` y las reglas actuales, con cuenta de Authentication ficticia.

Después de exportar, detener e importar Authentication, Firestore y Storage en una nueva ejecución demo, se comprueban:

- Mismo UID, autorización, versión 8 y contrato financiero 2, sin preparación pendiente; contadores de cotización/factura conservados.
- Factura ficticia de 10.000 centavos, pago de 2.500 y saldo de 7.500; grupo certificado, dos reservas de numeración, progreso y actor del historial conservados.
- Las siete colecciones de Marketing, baja de contacto, automatización pausada, bienvenida deshabilitada y entrega histórica conservadas. No se ejecuta el motor de Marketing.
- Bytes y metadatos de dos archivos privados, uno referenciado y otro huérfano. Acceso ajeno y anónimo denegado, cuenta deshabilitada sin inicio de sesión.
- Un nuevo cobro de 1.000 centavos después de importar: versión 9, pago neto 3.500 y saldo 6.500. Repetir la misma intención no duplica cobro ni historial. El dominio rechaza reembolsar 2.600 de un pago original de 2.500; los ataques directos contra ese límite conservan su cobertura en la suite específica de A01.

**Resultado:** cinco pruebas superadas (una de preparación y cuatro tras importar), cero fallos. Evidencia: `.tools/pendientes-a04-contract-recovery.log`. El ensayo sigue usando únicamente `demo-lda-recovery` y localhost; no acredita restauración de cuentas, hashes o configuración reales. Se mantienen los límites actuales de recuperación JSON/Marketing y sus coberturas documentadas. A04 continúa pendiente de política operativa, retención/coste y cobertura real del proveedor.

## A08 — navegador local con las cabeceras propuestas

Chrome sin interfaz se ejecutó con un perfil nuevo y datos de `tests/panel-fixture-store.mjs`. Un servidor temporal de loopback sirvió las cabeceras de `vercel.json` y sustituyó exclusivamente el almacén por el fixture. Las rutas API devuelven error local, no se reenvían; la interceptación bloquea destinos externos. En la ejecución válida no hubo solicitudes externas ni API. No se usó la sesión de la propietaria.

Se utilizaron las versiones de HEAD de `panel.html`, `panel/login.css` y `cms.js` al servir esos archivos, para excluir los cambios previos ajenos a esta auditoría. Los demás módulos ensayados son los del árbol de trabajo. Esto es una comprobación del candidato mediante superposición controlada, **no una certificación de un commit o paquete de publicación limpio**. No se publicaron prototipos.

**Resultados:**

- Inicio, Clientes, Cotizaciones, Facturas, Pedidos, Finanzas, Estadísticas y Recursos en 1440 × 1000, 768 × 1024 y 390 × 844: 24 combinaciones con título esperado, sin desbordamiento horizontal del documento ni excepciones JavaScript. Los fixtures incluyen listados y documentos; no se acredita por ello cualquier volumen o longitud posibles.
- Formulario de proveedor: guardado desde el formulario real y registro encontrado en el almacén ficticio.
- Cotización: emisión, confirmación y aprobación mediante los controles reales, creación de pedido y factura con los vínculos correctos. El primer intento fue rechazado correctamente por fecha vencida del fixture; se corrigió solo la fecha de ese dato sintético en memoria, sin alterar el dominio.
- Vista previa del editor abierta y cerrada correctamente. Generación y descarga mediante el botón real de un PDF ficticio de 2.783 bytes con firma `%PDF-1.4`. No se afirma revisión visual completa de todas sus páginas ni de documentos extensos.
- CSP de enmarcado leída en respuesta y carga del Hub en iframe bloqueada. La política de recursos continúa en Report-Only; no se convirtió en política obligatoria.

Evidencia: `.tools/a08-browser.cjs`, `.tools/a08-browser-results.json`, `.tools/a08-browser.log` y captura/descarga sintéticas bajo `.tools/`. Son artefactos locales excluidos de publicación. El recurso «Imagen con error simulado» siguió mostrando su error previsto: no se ocultó ni se sustituyó. Los bytes/descargas privados se verificaron en emuladores, no mediante ese recurso fallido.

**A08 no se cierra en producción:** falta el candidato final limpio, inicio de sesión y adjunto privado con la integración real compatible, comprobación de cabeceras publicadas y revisión del PDF extenso. El fixture sustituye autenticación y almacenamiento; no demuestra por sí solo el recorrido navegador → Authentication/Firestore/Storage. No se necesita alterar el diseño para completar esas comprobaciones.

## A16 — controles preparados, sin activar en GitHub

- `tests/firebase/financial-contract-run.mjs`: reconoce Java de Windows/Linux, `JAVA_HOME` o PATH. Antes buscaba incondicionalmente una carpeta local y `java.exe`, incompatible con el runner Linux preparado. Mantiene proyecto demo, limpieza de credenciales del entorno y comprobación de huellas.
- `.github/workflows/hub-tests.yml` y `.github/hooks/pre-push`: incluyen ahora contrato financiero y exportación/importación, además de pruebas generales, Hub y CMS. Orden secuencial para evitar conflictos de emuladores.
- `tests/panel-publication-gate.test.mjs`: exige que ambos controles incluyan estos dos ensayos; también conserva las comprobaciones de workflows antiguos solo manuales y ausencia de bypass.

Verificado localmente: 310 pruebas generales sin fallos, 17 del ejecutor financiero actualizado sin fallos y las cinco de recuperación citadas. Tras añadir la recuperación al workflow/hook se repitió la prueba específica de la puerta de publicación, superada. La ejecución Linux/GitHub, sus nombres efectivos de checks y la protección remota de main **no se han probado ni activado**. Las 26 Hub y 5 CMS de la entrega anterior conservan su evidencia; no se presentan como una nueva ejecución de esta continuación, pues no cambiaron módulos del producto ni reglas.

Evidencia: `.tools/pendientes-unit.log`, `.tools/pendientes-a16-contract.log`, `.tools/pendientes-a04-contract-recovery.log`. No se ejecutó el hook mediante un push, ni se creó un commit para probarlo.

## Estado y próximos límites

| Hallazgo | Preparado o probado localmente | Pendiente real |
|---|---|---|
| A01 | Cerrado en local y emuladores | Migración/corte futuro autorizado, con inventario y candidato final |
| A02 | Inventario y tratamiento seguro de nuevas descargas | Decisión sobre enlaces históricos y verificación posterior; no revocar sin evaluar correos ya enviados |
| A04 | Recuperación demo de acceso, nuevo contrato, Marketing y archivos comprobada | Elegir política/retención/coste y verificar cobertura real, sin habilitar servicios por esta autorización |
| A08 | 24 vistas y recorridos locales indicados | Integración completa y candidato limpio, validación publicada cuando se autorice |
| A15 | Evidencia previa de entorno/IAM, sin cambios externos en esta continuación | Permisos/configuración restantes y permiso Storage Rules → Firestore antes de publicar |
| A16 | Controles locales actualizados y comprobados | Primera ejecución autorizada en GitHub y protección efectiva de main |

**Preparación global estimada: 96 %.** No es un porcentaje de hallazgos cerrados ni una garantía de producción. Los cinco hallazgos conservan pendientes externos u operativos; las verificaciones nuevas reducen lo pendiente localmente. Ningún resultado autoriza una publicación automática.

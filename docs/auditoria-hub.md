# Auditoría del HUB — diagnóstico y seguimiento de correcciones

## A02 cerrado — seis enlaces antiguos revocados, 28 de noviembre de 2026

La propietaria autorizó expresamente revocar los seis enlaces para comenzar de cero. Esta decisión sustituye la conservación temporal anterior; esa excepción ya no sigue vigente.

Se retiró únicamente el metadato del token de descarga de los seis objetos inventariados en el bucket original del Hub, usando precondiciones de generación y metageneración. Se guardó la metadata previa solo en un directorio privado de Cloud Shell. No se copiaron tokens al repositorio ni al informe.

**Resultado verificado:** seis objetos actualizados y seis enlaces anteriores rechazados con 401/403. Los seis archivos conservan la misma generación, tamaño, tipo y SHA-256 de contenido; los demás metadatos permanecen iguales. La lectura administrativa de los bytes sigue funcionando. No se borraron archivos, no se crearon enlaces de reemplazo ni se cambiaron reglas, IAM, diseño, configuración del Hub, registros de negocio o servicios de respaldo. No hubo correos ni automatizaciones ejecutados.

Archivos: Prueba Hub - logo principal.png; Life Deco Art.png; Prueba Hub - documento.pdf; Camelia Beauty.ttf; Montserrat-Light.otf; Prueba Hub - logo adicional.png. Las fichas antiguas ya fueron vaciadas durante el inicio limpio autorizado; se puede cargar el contenido nuevo desde el Hub.

Evidencia privada: `hub-token-revocation-result.log` y directorio privado `hub-token-revocation-*` de la cuenta propietaria en Cloud Shell. Una recuperación futura no debe reintroducir tokens antiguos; no se ha restaurado ninguno. Las secciones inferiores quedan como historial del estado anterior.


## Cierre completado — 28 de noviembre de 2026

**100 % del alcance de cierre acordado para el Hub.** Publicación y limpieza ejecutadas, guardado real de configuración comprobado, archivos conservados/descargados y respaldo recuperable verificado. Diseño y funciones conservados; sin correos ni automatizaciones activados para probar.

La propietaria delegó el criterio tras conocer las cuatro protecciones concretas de main. Se activaron y releyeron: `hub-tests` obligatorio, rama actualizada antes de integrar, exigencia también a administradores, borrado y push forzado deshabilitados. A16 queda cerrado para este alcance. El rechazo inicial de revisión automática quedó resuelto con esa decisión posterior; no se eludió.

Las menciones inferiores a autorización pendiente son antecedentes anteriores a esta confirmación. A02 conserva la excepción explícita de seis enlaces; CMS y mejoras opcionales fuera del alcance no se presentan como trabajo pendiente del cierre del Hub. «Listo para usar» no constituye una garantía de cero errores futuros.


## Publicado y verificado — 28 de noviembre de 2026

La propietaria autorizó publicación y limpieza. **El Hub está publicado y el inicio limpio comprobado en producción.** Commit `c0cd7563f845cd3ba1f276237dc8b90856b6b035`, Vercel `dpl_5JLtJWpjtJr664PvzBbDxh2dskCR` READY, dominio oficial confirmado. Suite completa GitHub en success antes de integrar; 394 pruebas locales superadas.

Se eliminaron atómicamente 84 documentos de trabajo, se conservaron acceso/configuración y seis archivos originales, y se inicializaron contrato financiero 2 y consultas esquema 2. Guardado real de configuración confirmado desde la interfaz sin inventar ventas: versión 45, una entrada legítima de historial administrativo, cero registros de negocio y cuatro contadores en cero. Imágenes/PDF descargados correctamente; acceso sin autenticación ni token rechazado. Sin correos enviados ni automatizaciones activadas para probar. Reglas CMS, cambios previos ajenos y prototipos no publicados.

[Informe de publicación y estado por hallazgo](publicacion-hub-20261128.md). A16 conserva únicamente la autorización pendiente para proteger permanentemente main: la revisión automática rechazó añadir esas restricciones sin confirmación exacta. El workflow ya está publicado y funciona. No se afirma protección de rama ni cierre de esa decisión todavía. Esta actualización sustituye los estados inferiores de «sin publicar», «limpieza pendiente» y «98 %», que se conservan como antecedentes.


## Cierre vigente — inicio limpio autorizado, 28 de noviembre de 2026

La propietaria autoriza vaciar todos los registros de trabajo actuales. **La preparación local está terminada; falta la ventana de publicación autorizada y su verificación final.** No se ejecutó la limpieza en la base original. Se conservarán diseño, secciones, funciones, acceso, configuración y recursos de marca. No se añaden tareas opcionales como requisito para terminar.

**394 pruebas superadas, cero fallos**, en candidato limpio sin cambios ajenos de CMS/login ni prototipos: 336 generales, 26 Hub, 18 contrato financiero, 5 CMS, 5 recuperación y 4 respaldo. Restauración real a base aislada completada: 86 documentos iguales. Limpieza ensayada allí: 84 documentos eliminados, contadores en cero, contrato 2, marca y acceso conservados; originales sin cambios. La inicialización final del marcador de consultas se verificó después en emulador.

[Plan único de cierre y evidencias](cierre-publicacion-hub.md). Esta decisión sustituye los pendientes anteriores de migración de registros de prueba y copia externa como requisitos de publicación. A01: listo localmente, inicio limpio ensayado; A04: respaldo automático y restauración aislada verificados; A02: excepción de seis enlaces conservada por decisión de la propietaria. A08/A15/A16 y demás cambios preparados requieren los controles reales de la ventana de publicación; no se declaran desplegados. A13 usa inicialización vacía, solo después de backend compatible y solicitudes antiguas terminadas.

Sin commit, push, integración, despliegue web ni publicación de reglas. No se enviaron correos ni se dispararon tareas de Marketing para probar. La cifra anterior «98 %» queda sustituida por este estado verificable: **preparación terminada; publicación y comprobación en producción pendientes**. Las secciones inferiores son antecedentes, no tareas adicionales que reabran el alcance aprobado.


## Fase 2 — respaldos activos y candidato limpio verificado, 28 de noviembre de 2026

La propietaria autorizó **activar los respaldos**, usar Cloud Shell y conceder los permisos mínimos revisados. **La publicación del Hub sigue sin autorizar**: no hubo commit, push a GitHub, integración, publicación de reglas del Hub/CMS ni despliegue web. [Estado completo por hallazgo, evidencia, costo y pendientes](estado-cierre-hub-20261128.md).

- Candidato limpio, sin los tres cambios previos ajenos ni prototipos: **386 pruebas superadas, cero fallos** (329 generales, 26 Hub, 17 contrato, 5 CMS, 5 recuperación y 4 respaldo). Las 136 fuentes/documentos seleccionados conservaron sus huellas durante las pruebas.
- **A04:** PITR siete días y calendarios Firestore de 30 días/84 días activos. Primera copia nativa **READY**, snapshot 28 de noviembre a las 12:29:27 UTC−4. Restauración de esa copia a otra base todavía no ensayada.
- Bucket privado, identidades mínimas, imagen fijada por digest, job y calendario de archivos activos en `us-east1`. Primera copia real y recuperación en memoria de seis archivos, **209.381 bytes**, verificadas por igualdad de bytes/SHA-256. IAM real confirma ausencia de escritura/borrado en origen y de borrado/actualización en destino. Dos ejecuciones del calendario terminaron correctamente y reutilizaron la copia sin sobrescribir.
- Imagen en Registry: 62.546.065 bytes; Docker real comprobó fuentes, usuario sin privilegios y arranque deshabilitado por defecto. **Presupuesto actualizado USD 0,15–0,18/mes** al volumen actual y uno/dos minutos diarios, sin cuotas gratuitas supuestas ni garantía de tope. No se habilitaron Cloud Build ni Container Scanning.

A01 conserva cierre local; A02 mantiene la excepción de enlaces aprobada. A04 permanece abierto para restauración Firestore, cobertura privada de accesos/configuración y copia fuera del proyecto. A08/A15/A16 conservan las validaciones de corte, permisos/configuración y publicación/protección remota pendientes. Marketing requiere su preparación operativa compatible dentro de esa ventana. **Preparación global estimada: 98 %; no se declara 100 % ni producción corregida.** Registros y archivos originales conservados; diseño intacto, sin correos, automatizaciones de Marketing o Cloud Tasks ejecutados por estas comprobaciones. Las secciones siguientes quedan como antecedentes, con su alcance anterior.

## Fase 2 — imagen OCI verificada y destino revisado, 28 de noviembre de 2026

Imagen construida localmente con capas oficiales verificadas; Dockerfile fijado por digest. Siete comprobaciones superadas en Linux con UID 1000, incluidos entrypoint/comando, recuperación diaria/semanal, reintento e interrupción. No equivale a prueba de Docker/cgroups, Cloud Run o IAM real. [Artefacto, permisos, costes y límites](respaldo-imagen-permisos.md).

La consola mostró únicamente el bucket original y la cuenta administrativa de Firebase; no hay destino ni identidad dedicada de respaldo observados. Destino propuesto `gs://lifedecoart-hub-backup-private`, aún sin crear ni disponibilidad global confirmada; permisos mínimos por recurso documentados, sin reutilizar la identidad administrativa. Presupuesto con imagen medida: **USD 0,16–0,19/mes**, sujeto al volumen y uno/dos minutos diarios; no es precio fijo. Construcción local sin Cloud Build.

**A04 continúa pendiente de activación y verificación operativa autorizadas. Avance global orientativo mantenido: 97 %.** A01 conserva cierre local; A02/A08/A15/A16 conservan los pendientes documentados. Sin cambios de datos reales, diseño, IAM o servicios; sin correos, commit, push o despliegue. Las secciones inferiores son antecedentes; esta actualización sustituye las afirmaciones anteriores de imagen no construida y el supuesto de tamaño de 0,25 GiB.

## Fase 2 — respaldo automático preparado/probado localmente, 28 de noviembre de 2026

Se implementó el proceso de archivos en `scripts/hub-backup/`, deshabilitado y excluido del sitio. Tiene destino separado, generaciones/checksums, manifiestos privados, reintentos/concurrencia y rechazo de configuración cloud incompatible. Sin borrar/actualizar origen, restaurar producción, correo o Tasks. [Informe y límites](respaldo-automatico-local.md).

**329 pruebas generales (19 nuevas) y cuatro de Storage emulado superadas, cero fallos.** Se recuperaron bytes sintéticos y se comparó SHA-256, conservando el origen y ensayando interrupción/reanudación. Se añadió el ejecutor al workflow/hook preparados, sin publicarlos. La imagen no se construyó por no disponer de Docker; IAM, retención y precondiciones completas del proveedor siguen pendientes de validación autorizada.

Coste revisado con operaciones medidas: **USD 0,17–0,20/mes** condicionado a imagen de 0,25 GiB, uno/dos minutos y volumen actual; no es factura ni tope. No se activaron backups, PITR, buckets, builds, jobs, roles, calendarios o alertas. **A04 sigue pendiente de aprobación y verificación operativa; avance global orientativo mantenido en 97 %.** A01 conserva cierre local; los demás hallazgos, estado previo. Sin diseño alterado, datos reales, dependencias nuevas, commit, push o despliegue.

## Fase 2 — revisión autenticada de seis archivos y presupuesto regional, 28 de noviembre de 2026

La propietaria completó la verificación de identidad. Se releyeron los seis archivos por separado: nombre original, tipo, tamaño, última modificación y presencia/no vaciedad del token. Se salió siempre de los metadatos con Cancelar; sin cambios ni revocaciones. [Detalle de A02](a02-inventario-archivos-hub.md). Se conserva la excepción temporal de enlaces antiguos y no se declara probada una descarga anónima de cada URL.

**A04:** la métrica oficial de Firestore con datos/índices muestra 550,711 KiB recientes; base Estándar `nam5`. Se confirmó en la tabla regional mensual respaldo USD 0,03/GiB-mes y PITR USD 0,18/GiB-mes. Las capas propuestas de Firestore cuestan aproximadamente **USD 0,00076/mes al tamaño actual**. Los seis archivos activos suman alrededor de 209,4 KB. [Presupuesto con datos reales y límites](coste-respaldos-hub-20261128.md): el escenario de Firestore más copias de archivos llega a unos USD 0,00225/mes en almacenamiento/operaciones modeladas; aún no es un precio completo de automatización, destino externo o impuestos.

Falta definir/presupuestar el mecanismo y destino de archivos/accesos, autorizar cualquier activación y verificar recuperación real; A04 sigue abierto. PITR/copias programadas siguen deshabilitados. A08/A15/A16 conservan su cierre operativo pendiente. **Avance global orientativo: 97 %.** Sin datos reales modificados, diseño alterado, correos, servicios activados, commit, push o despliegue. El bloqueo de identidad de la sección siguiente queda resuelto y se conserva como historial.

El presupuesto incluye ahora una propuesta concreta, todavía no implementada, de job privado y calendario para los archivos: alrededor de **USD 0,17/mes** con duración de un minuto e imagen de 0,25 GiB supuestas, sin aplicar gratuidades. No es precio fijo ni automatización de Auth/secretos. La decisión siguiente es sobre mecanismo/destino y posterior autorización expresa; no se han creado servicios para medirlos.

## Fase 2 — conservación de enlaces y plan de respaldos, 28 de noviembre de 2026

La propietaria autorizó revisar individualmente los enlaces y conservarlos por ahora, además de preparar el plan y calcular coste antes de activar nada. Se registró el tratamiento de cada uno de los seis archivos en [A02](a02-inventario-archivos-hub.md) y se preparó el [plan de respaldos y cálculo](plan-respaldos-hub.md).

La revisión actual de consola se detuvo en la verificación de identidad de la cuenta propietaria; se entregó el navegador a la propietaria. Los tamaños y accesos actuales no se declaran verificados. Las cifras del plan son escenarios de referencia, no una cotización del Hub: faltan volumen y tarifas regionales/destino confirmados. No hubo revocaciones, activaciones, correos, cambios de diseño, datos reales, commit, push o despliegue. **Avance orientativo: 96 %, sin aumento por estos documentos; A02 y A04 siguen abiertos.**

## Fase 2 — avances de A04, A08 y A16, 28 de noviembre de 2026

Se continuó por prioridad sin datos reales, cambios de diseño, dependencias nuevas, commit, push o despliegue. **Preparación global estimada: 96 %**; A01 conserva su cierre local del 100 %. [Detalle de cambios, evidencia y límites actuales](pendientes-locales-20261128.md).

- **A04:** cinco pruebas de exportar/importar los tres emuladores con el contrato financiero actual, acceso, Marketing y archivos privados, incluido un cobro posterior y reintento sin duplicación. Cero fallos. Sigue pendiente la política/cobertura real del proveedor y los límites operativos descritos.
- **A08:** 24 combinaciones de vistas y tamaños de pantalla en Chrome local con datos sintéticos y peticiones externas bloqueadas, sin desbordamiento horizontal ni excepciones JavaScript. Proveedor guardado, cotización convertida a pedido/factura, vista previa, descarga de PDF y bloqueo de enmarcado comprobados. No sustituye la validación del candidato limpio y de la integración/publicación reales.
- **A16:** ejecutor financiero compatible con búsqueda de Java en Windows/Linux; workflow y hook preparados incluyen las pruebas del contrato y recuperación. 310 pruebas generales y 17 del ejecutor financiero superadas, más la prueba específica del gate tras su último ajuste. GitHub Actions y protección remota siguen sin activar/probar.
- **A02 y A15:** conservan los pendientes anteriores; no se revocaron enlaces ni se modificaron permisos/configuración. Continúan abiertos por completo o con cierre operativo pendiente A02, A04, A08, A15 y A16.

No se ejecutaron correos, automatizaciones ni Cloud Tasks. `main` y HEAD continúan sin cambios. Los resultados anteriores se conservan debajo como historial, con su fecha y alcance; no se suman ejecuciones repetidas como pruebas nuevas.

## Fase 2 — A01 cerrado en local y emuladores, 28 de noviembre de 2026

**Estado actual: A01 completado dentro del alcance local autorizado (100 %). No está publicado ni migrado en producción.** Esta actualización sustituye el estado parcial del 27 de noviembre que se conserva debajo como historial.

El almacén real del Hub utiliza el contrato financiero certificado y las reglas canónicas de `panel/firestore.rules`. Se verifican cálculos, importes, saldos, reembolsos ligados al pago original, versiones, numeración e historial. Las operaciones grandes se preparan por etapas y solo se hacen visibles completas al confirmar. Los lectores del Hub y Marketing distinguen datos preparados de datos confirmados. Los reintentos conservan su intención; cancelar una preparación no confirmada no consume numeración. Se preservaron la edición de notas/fechas, los adjuntos de facturas existentes con pedido cancelado y los campos opcionales heredados.

**Verificación final: 358 pruebas distintas superadas, cero fallos:** 310 generales, 26 del emulador Hub, 17 específicas del contrato financiero y 5 del emulador CMS. Incluyen cuenta propia, cuenta ajena, sin sesión, datos inválidos, escrituras directas maliciosas, concurrencia, interrupción/reanudación/cancelación, recuperación mixta de 400 registros con adjunto y ensayo administrativo de base histórica de 600 registros. Los ejecutores de emuladores comprobaron que sus fuentes no cambiaron durante cada suite. La suite general utilizó el bloqueo de red local. No se cuentan pruebas históricas del proveedor ni del prototipo como evidencia nueva.

Evidencia local: `.tools/a01-unit-final.log`, `.tools/a01-hub-final.log`, `.tools/a01-contract-final.log` y `.tools/a01-cms-final.log`. [Contrato, archivos, coste y límites](a01-contrato-financiero.md). [Coordinación de publicación y reversión futura](a01-publicacion-y-reversion.md). El ensayo administrativo solo admite proyectos demo y emuladores; no constituye un comando de migración de producción.

No falta ninguna corrección identificada para cerrar **este alcance local de A01**. Antes de utilizarlo en producción quedan el candidato limpio y su validación integral, el inventario/migración reales y el corte coordinado de código y reglas, con autorización expresa. Los permisos administrativos que eluden Security Rules siguen siendo parte de A15. El protocolo añade lecturas/escrituras y almacenamiento de evidencia; las mediciones y límites están documentados, sin habilitar servicios ni asumir un coste real.

**Otros cinco hallazgos pendientes:** A02 (enlaces históricos), A04 (política y cobertura real de recuperación), A08 (validación integral del candidato), A15 (permisos/configuración restantes) y A16 (protección y publicación futura autorizada). **Preparación global estimada: 94 %**; es una estimación de trabajo, no un conteo de hallazgos ni una garantía de producción.

Se mantuvo el diseño. No se tocaron datos reales, no se enviaron correos ni se ejecutaron automatizaciones o Cloud Tasks. Sin commit, push, integración o despliegue. Rama `codex/auditoria-tanda-1`, HEAD `548c8ee0aae23784b218e9fa8ea229d27552cca1`; `main` conserva `d6ddb3a9ad48d1c7f5a2c09755164c5076f495d4`. Se conservaron los cambios previos ajenos a A01 y los prototipos.

## Fase 2 — implementación local parcial de A01, 27 de noviembre de 2026

La propietaria autorizó implementar A01 **solo en la rama local y los emuladores**, sin datos reales ni cambios de diseño, commit, push o despliegue. Esa autorización está vigente; las solicitudes históricas de permiso que aparecen más abajo no deben repetirse para este mismo alcance.

Se prepararon la proyección/comparación financiera y los planes de transición en `panel/financial-ledger.mjs`, los reintentos con identificador estable y recibo en `panel/store.mjs`, su esquema opcional en las reglas locales y la comprobación financiera previa de recuperación. La intención pendiente se conserva en la sesión de la pestaña sin comandos ni datos comerciales; tras recargar se consulta el recibo antes de volver a aplicar la operación. Una operación posterior deliberada sigue teniendo su ID propio.

Se preserva el comportamiento de anticipos y sustituciones: la factura nueva no hereda los pagos propios de la factura anulada. Los cargos administrativos mantienen la moneda/tasa histórica y no se fabrican pagos para gastos heredados. El ensayo mixto permitió corregir puntualmente la recuperación de `invoices.quoteId: null`, producido por el dominio. Una recuperación repetida sin registros ni contadores nuevos deja de escribir un recibo vacío; si los contadores necesitan aumentar, se conserva su evidencia.

**Verificación final: 337 pruebas distintas superadas, cero fallos:** 307 generales con bloqueo de red, 25 del emulador Hub y 5 del emulador CMS. La ejecución Node final dejó 48 registros de proceso con cero intentos de conexión. El almacén real recuperó 400 registros mixtos en una transacción, con anticipo/reembolso, factura anulada/sustituta, compra/inventario, gasto heredado, cargo administrativo USD y PDF ficticio en Storage local. Se compararon todos los saldos proyectados, cifras de caja, contadores/números, cargos históricos y bytes del adjunto. Un registro final inválido rechazó la escritura completa, sin metadatos ni recibo parcial. Repetir la recuperación devolvió cero cambios sin nueva versión. Se conserva el borrador provisional cuyo anticipo supera su total; la emisión sigue bloqueándose como antes.

Evidencia: `.tools/a01-unit-all-final.log`, `.tools/a01-emulator-hub-final.log` y `.tools/a01-emulator-cms.log`; `git diff --check` sin errores. Las ejecuciones previas que detectaron `quoteId: null`, el orden de entradas con la misma fecha y el historial vacío fueron corregidas antes de contar estos resultados. El orden de empate de caja se normalizó solo en la comparación de pruebas; no se cambió el orden de las vistas. No se repitió el ensayo de exportación nativa del proveedor ni el prototipo de generaciones anterior, que no cambió; sus resultados conservan su alcance histórico.

**A01 permanece abierto:** estas comprobaciones del cliente no impiden aún que una escritura directa falsifique un agregado. Faltan enlazar cálculo certificado y emisión, exigir agregados/recibos tipados en las reglas del Hub, incorporar generaciones para las operaciones grandes y ensayar el contrato nuevo completo, sus lectores y reversión. El ensayo mixto del contrato actual no acredita la generación nueva. No se activó un modelo financiero parcialmente protegido ni se migraron datos reales. [Archivos, riesgos y límites concretos](a01-implementacion-local.md).

No se ejecutaron correos, automatizaciones ni Cloud Tasks. `main` conserva `d6ddb3a9ad48d1c7f5a2c09755164c5076f495d4`; HEAD de trabajo sigue en `548c8ee0aae23784b218e9fa8ea229d27552cca1`, rama `codex/auditoria-tanda-1`. No se tocaron en esta continuación `cms.js`, `panel.html`, `panel/login.css`, prototipos ni configuración externa.

**Pendientes globales:** A01 (contrato financiero completo), A04 (política/cobertura real de recuperación), A02 (decisión sobre enlaces históricos), A08 (validación completa del candidato), A15 (permisos/configuración restante) y A16 (protección/publicación futura autorizada). **Avance orientativo: 90 %** de preparación total; no es porcentaje de hallazgos cerrados ni garantía de producción. No se solicita una nueva aprobación para continuar las tareas técnicas locales ya autorizadas.

## Fase 2 — referencias de archivos y lectura móvil/tableta, 27 de noviembre de 2026

**A02:** se contrastaron los nueve registros actuales de la propietaria, incluidos los archivados, con los seis objetos activos inventariados. Todos tienen un registro de recurso con `path`: tres activos y tres archivados. Los nombres «Prueba Hub» no se usaron para declarar archivos prescindibles. Los 19 registros visibles de `marketingAutomations`, leídos completos desde el campo presentado por la consola, no contienen los seis IDs ni URLs del dominio de descargas Firebase. No se certifica ausencia de enlaces en correos históricos. [Inventario y propuesta individual](a02-inventario-archivos-hub.md). No se revocó ni borró nada; A02 sigue abierto por esa decisión y verificación posterior.

**A08:** con la sesión existente del Hub publicado se abrieron Inicio, Cotizaciones, Facturas, Pedidos, Finanzas, Estadísticas y Recursos a 390 × 844 y 768 × 1024: catorce combinaciones, sin pantalla de error ni desbordamiento horizontal del documento. Se comprobó apertura/cierre del menú móvil y se inspeccionaron visualmente Recursos en ambos tamaños, con imagen de marca cargada. Se restableció el viewport al terminar. Estos datos actuales tienen listados vacíos en ventas/pedidos: no se certifica por ello el comportamiento con tablas llenas o documentos extensos.

El servidor local existente `scripts/panel-dev-server.mjs --fixtures` arrancó en loopback, pero el navegador integrado no alcanzó `127.0.0.1:4178` y devolvió timeout. El proceso de ensayo se detuvo. No se creó infraestructura, túnel o publicación para sortearlo, ni se usaron datos reales para una conversión ficticia. Las pruebas de escrituras/PDF y del código local con las cabeceras propuestas siguen requiriendo su entorno de validación; no se presentan las catorce lecturas publicadas como validación de código nuevo.

Solo se añadieron/actualizaron documentos de evidencia. No cambiaron código, modelo financiero, diseño, configuración externa, archivos o tokens reales. No hubo commit, push, integración, despliegue ni envíos. Las suites anteriores no se repitieron por cambios exclusivamente documentales.

**Próximo paso que requiere decisión:** implementar A01 únicamente en rama local y emuladores, conforme a la propuesta concreta ya preparada, sin migrar producción. Siguen pendientes además la política de recuperación con costo, enlaces históricos, validación completa del candidato y protección/publicación autorizadas. **Avance global orientativo: 89 %**; no representa un conteo de hallazgos cerrados ni una garantía de producción.

## Fase 2 — CORS autorizado y descarga comprobada, 27 de noviembre de 2026

La propietaria autorizó **solo el ajuste de CORS para `lifedecoart.com` y la comprobación de la imagen/descarga**, sin commit, push, despliegue de código o correos. Se guardó y releyó una única entrada del bucket Hub: origen `https://lifedecoart.com`, métodos GET/HEAD, cabeceras de respuesta Content-Type/Content-Length, caché 3.600 segundos. Antes figuraba sin CORS. No se modificaron reglas, IAM, tokens de descarga, datos, diseño ni servicios de recuperación. El bucket sigue figurando como no público.

**Verificación real superada:** con la sesión existente, `Life Deco Art.png` cargó en el Hub mediante blob autenticado (1080 × 190); «Descargar archivo» generó un PNG de 17.305 bytes cuya firma y dimensiones se comprobaron en disco. La imagen siguió cargada y el botón habilitado. No se creó contenido de prueba, no se alteró numeración ni se ejecutó Marketing. [revision-configuracion-real-hub.md](revision-configuracion-real-hub.md) contiene configuración exacta, alcance y reversión.

**A08:** se resuelve el bloqueo CORS observado para ese archivo en la versión publicada actual. No cierra la validación de las cabeceras/reglas locales aún sin publicar, ni el recorrido completo PDF/móvil/tableta. **A02:** el inventario anterior observó seis objetos activos (tres PNG, un PDF y dos tipografías), todos con campo de token antiguo y sin etiqueta `purpose`; no se copiaron valores de tokens al informe ni se revocaron. Tres nombres coinciden con recursos de marca visibles; los otros tres contienen «Prueba Hub», lo cual no prueba que no se utilicen. Queda pendiente correlación completa y decisión individual de revocación cuando proceda.

Se registran también las consultas anteriores: Firestore `(default)` en `nam5` muestra PITR y copias programadas inhabilitados, sin filas de copias; el bucket en `us-east1` tiene borrado recuperable de siete días y versionado desactivado. Las reglas publicadas siguen siendo anteriores a los refuerzos locales: Storage usa UID propietario sin consulta a Firestore; el permiso específico entre servicios sigue siendo un requisito del futuro despliegue autorizado, no una modificación realizada aquí. A01, recuperación integral, enlaces antiguos, verificaciones finales y protección/publicación siguen pendientes según su alcance.

Solo se editaron estos documentos para registrar la operación. No se repitieron suites de código porque el código no cambió; la evidencia nueva es la lectura de configuración y el recorrido real de imagen/descarga. **Avance global orientativo: 87 %**, estimación de preparación total que incluye los pasos de publicación aún no autorizados; no equivale a porcentaje de hallazgos cerrados.

## Fase 2 — revisión directa de IAM, federación y cola, 27 de noviembre de 2026

La propietaria autorizó consultar directamente su sesión existente de Google Cloud. El navegador pudo acceder y se resolvió el bloqueo anterior para estas comprobaciones. **No se cambiaron permisos, reglas, variables, datos, código o diseño; no hubo commit, push, integración ni despliegue.** No se crearon/ejecutaron tareas ni se enviaron correos. El formulario del proveedor OIDC se consultó sin editar campos y se abandonó con Cancelar.

[revision-configuracion-real-hub.md](revision-configuracion-real-hub.md) registra la evidencia exacta:

- **A15 / federación:** proveedor Vercel habilitado, emisor y audiencia de `lifedecoartcom`, `google.subject = assertion.sub` y condición que exige los IDs verificados de equipo/proyecto y entorno `production`. La asignación IAM utiliza además el sujeto exacto de ese proyecto y entorno.
- **A15 / Firestore:** el rol personalizado tiene cuatro permisos de entidades: crear, obtener, listar y actualizar. La condición identifica la base `(default)` del Hub, sin nombrar colecciones específicas. Se verificó la configuración, no un ensayo de operaciones reales ni aislamiento por colección.
- **A15 / Cloud Tasks:** existe la cola `hub-marketing-waits`, región `us-east4`, y el principal Vercel de producción tiene en ese recurso el rol para agregar tareas. Al consultar: cero tareas, cero en ejecución, tasa máxima 5/s y máximo cinco simultáneas. La cola ya figuraba en ejecución; no se modificó ese estado ni se ensayó una entrega.
- Se mostraron las asignaciones de agentes de Google antes ocultas y se registraron los cuatro roles de Firebase Admin. No se inspeccionaron claves ni se eliminaron permisos suponiéndolos innecesarios.

**A15 avanza y permanece abierto por puntos delimitados:** políticas restantes a nivel de recurso/suplantación, permiso Storage Rules → Firestore, correspondencia de reglas publicadas y configuración pendiente de Auth/recuperación. La consulta no cierra A04 ni A08 y no modifica la autorización pendiente de A01. Solo se actualizaron estos dos documentos; no procede repetir suites de aplicación por una anotación de evidencia. Las pruebas anteriores conservan su fecha y alcance; no se presentan como nuevas ejecuciones.

## Fase 2 — prueba aislada A01 y lectura de configuración real, 27 de noviembre de 2026

Se ejecutó la autorización de prueba aislada y revisión en modo lectura. **No se cambió el modelo financiero del Hub ni ningún dato real; no hubo commit, push, integración o despliegue.** No se concedieron permisos, cambiaron secretos/variables o corrigieron dominios como parte de la revisión.

### A01 — núcleo viable en el prototipo, no integrado

[a01-prueba-aislada.md](a01-prueba-aislada.md) registra **30 pruebas superadas** con `tests/firebase/a01-proof.rules`, proyecto fijo `demo-lda-a01-proof` y puertos propios. Se validaron cobro/reembolso de cinco documentos acoplados, límites por pago original, omisiones y falsificaciones, cuenta ajena/sin sesión/acceso revocado, concurrencia, reintento, compra y anulación. La proyección de cálculo se comparó con `totals` actual, con diez conjuntos adicionales y el extremo entero seguro. Se corrigió en el prototipo la división porcentual para reproducir el redondeo existente; el cálculo del Hub no se modificó.

Una sonda separada confirmó aceptación de 16 lecturas distintas y rechazo de 24. Se prepararon 400 clientes y sus recibos en una generación aislada: no fueron visibles a mitad de preparación ni antes de cambiar la referencia activa; después se leyeron las 400 filas. El ensayo no equivale a una recuperación financiera mixta ni valida todavía la emisión y migración completas del Hub. Los grupos/saldos iniciales del recorrido de cobros son fixtures administrativos. **A01 sigue abierto hasta la integración completa y sus pruebas, que esta autorización no incluye.**

La huella de nueve archivos protegidos coincide antes/después (`.tools/a01-proof-source-guard.json`). Las reglas del prototipo no se deben desplegar en producción. La configuración del emulador y los tests quedan fuera del sitio publicado.

### Configuración real — evidencias nuevas

[revision-configuracion-real-hub.md](revision-configuracion-real-hub.md) contiene fuentes, alcance y actuaciones propuestas:

- **Vercel:** proyecto/producción existente `READY`, Node 24 y SSO `all_except_custom_domains`. Ocho variables de Marketing destinadas solo a producción; no se descifraron sus valores. La ruta no secreta de cola tiene el formato del proyecto Hub, sin acreditar permisos o funcionamiento de Cloud Tasks.
- **Firebase Auth:** lectura pública del endpoint que usa el SDK confirmó dominios `localhost`, `lifedecoart-hub.firebaseapp.com`, `lifedecoart-hub.web.app` y `lifedecoart.com`, y número de proyecto consistente. No acredita MFA, proveedores, IAM ni federación.
- **A08:** GET y HEAD reales de `/panel` y `/panel.html` devolvieron 200 sin `X-Frame-Options`, CSP o CSP Report-Only. Las cabeceras locales continúan pendientes de publicación autorizada; la verificación interactiva sigue bloqueada. No se modificó el sitio para probarlas.
- **A15:** `www.lifedecoart.com` no está en los dominios listados del proyecto Vercel ni de Auth; la conexión HTTPS de esta revisión falla por `ERR_TLS_CERT_ALTNAME_INVALID`. El dominio oficial sin `www` responde. No se eludió TLS ni se cambió DNS/certificado/dominio; la corrección necesita un plan y autorización propios.
- **A16:** GitHub devolvió 200 con `protected:false` para `main` y lista vacía de reglas aplicables. La falta de protección queda confirmada en esta lectura; ya no se atribuye únicamente a una limitación del conector. No se activaron checks, reglas ni workflows remotos.

**Acceso pendiente:** Firebase CLI no tiene una sesión administrativa utilizable y la selección de navegador falló con `GetCursorPos failed: Acceso denegado (0x80070005)`. Se solicitó elegir una revisión guiada de IAM/federación o mantener esa parte pendiente; el tiempo transcurrido no se trata como respuesta. No se pidieron contraseñas, claves o tokens ni se intentó obtenerlos de otra aplicación.

### Validación y estado

En esta continuación pasaron **30 pruebas aisladas de A01 y 289 pruebas generales**. No se repitieron las suites del Hub/CMS/proveedor que no cambiaron; sus resultados anteriores se conservan debajo, sin sumarlos como una nueva ejecución. La suite general utilizó el bloqueo de conexiones. Evidencia: `.tools/fase2-round7-a01-proof.txt`, `.tools/fase2-round7-unit.txt` y el control de huellas. Las correcciones de sintaxis/compatibilidad del prototipo se completaron antes de contar la ejecución final.

Se mantienen seis hallazgos con cierre pendiente: A01/A04 altos y A02/A08/A15/A16 medios. A01 avanza en viabilidad y A08/A15/A16 tienen ahora evidencia remota más precisa; no se declara producción lista. Rama `codex/auditoria-tanda-1`, HEAD `548c8ee0aae23784b218e9fa8ea229d27552cca1`; `main` local `d6ddb3a9ad48d1c7f5a2c09755164c5076f495d4`, sin cambios ni integración. El candidato limpio antiguo continúa obsoleto.

## Fase 2 — propuesta de A01 y ensayos ampliados de A04, 27 de noviembre de 2026

Alcance autorizado: preparar una propuesta concreta de A01 y continuar los ensayos de A04, **sin cambiar el modelo financiero**, sin commit, push o despliegue. Se respetó ese alcance; no se editaron para esta continuación el dominio financiero, el almacén del Hub, sus reglas, lectores de saldos ni la interfaz. No se instalaron bibliotecas ni se conectaron servicios nuevos.

### A01 — propuesta lista para revisión, no implementada

[a01-propuesta-integridad-financiera.md](a01-propuesta-integridad-financiera.md) concreta los resúmenes verificables por deuda, control de reembolso por pago, recibos tipados, ID de intención para reintentos y asociación única de anticipos. Describe ejemplos, numeración, monedas de suscripciones administrativas, migración en sombra, tratamiento de incoherencias y reversión antes/después de nuevas operaciones. Conservar pagos e historial no equivale a fabricar pagos nuevos para cuadrar una proyección.

La propuesta identifica dos condiciones que deben demostrarse antes de una implementación completa: cálculo documental verificable compatible con líneas/precisión actuales, y operaciones grandes/recuperación de 400 registros con visibilidad atómica e historial verificable dentro de los límites de reglas. No se presenta como garantizada una solución todavía sin ensayo de reglas. La autorización recibida para preparar esta propuesta no autoriza implementarla ni migrar datos. **A01 permanece abierto con el refuerzo limitado anterior.**

### A04 — nuevos ensayos completados

[a04-ensayos-recuperacion.md](a04-ensayos-recuperacion.md) detalla una exportación y una nueva ejecución de importación de Authentication, Firestore y Storage emulados. `firebase.recovery.json` y `tests/firebase/recovery-run.mjs` usan exclusivamente `demo-lda-recovery`, localhost y carpetas de ensayo nuevas dentro de `.tools`. No se pasan credenciales administrativas reales. La configuración de prueba se excluyó del sitio mediante `.vercelignore`.

Resultados comprobados después de importar: acceso de la propietaria ficticia con el mismo UID, bloqueo de cuenta ajena/anónima/deshabilitada, numeración, saldo, pago parcial, historial, siete colecciones de Marketing y bytes/metadatos de dos objetos Storage, incluido uno sin referencia en el Hub. Las reglas de autorización no se relajaron para el ensayo. La preparación cuenta como una prueba y la segunda ejecución contiene tres verificaciones.

El importador administrativo se ensayó además con **200 cambios aceptados y 201 rechazados**, y una precondición inválida enviada a un commit real del emulador: no persistieron datos, recibos o manifiesto parciales. No se modificaron los límites ni el importador para hacer pasar estos casos.

La exportación integral del emulador no amplía la copia JSON del Hub: esta sigue sin cubrir cuentas Auth u objetos sin referencia. Los hashes sintéticos de Auth no prueban una restauración de contraseñas reales; las reglas del repositorio se cargan explícitamente en cada ciclo. Dominios, OAuth/MFA, IAM/federación, secretos, reglas publicadas, retención y operación real del proveedor siguen requiriendo revisión. **A04 permanece abierto por esa cobertura y las recuperaciones fuera de los límites preparados.**

### Validación y estado

**320 pruebas distintas superadas, cero fallos:** 289 Node, 22 del emulador Hub, 5 del emulador CMS y 4 del nuevo ensayo de proveedor local. La suite Node pasó con 47 procesos y cero intentos de conexión bajo el bloqueo de red. Los ensayos de proveedor permiten únicamente conexiones de datos a sus emuladores localhost; no se confunden con el ensayo Node sin red. No se ejecutaron Gmail, Cloud Tasks o automatizaciones reales.

Evidencia: `.tools/fase2-round6-unit.txt`, `.tools/fase2-round6-hub.txt`, `.tools/fase2-round6-cms.txt` y `.tools/fase2-round6-provider-recovery.txt`. `git diff --check` sin errores. Las ejecuciones fallidas de preparación del fixture se corrigieron y no se cuentan como evidencia de éxito; el ensayo exportación/importación final pasó completo.

**Siguen seis pendientes o con cierre pendiente:** A01 y A04 altos; A02, A08, A15 y A16 medios. Esta continuación no modifica el estado de los cuatro últimos. Rama `codex/auditoria-tanda-1`, HEAD `548c8ee0aae23784b218e9fa8ea229d27552cca1`; `main` local continúa en `d6ddb3a9ad48d1c7f5a2c09755164c5076f495d4`, sin integración ni archivos preparados en el índice. El candidato limpio anterior sigue obsoleto. Se preservaron cambios ajenos y prototipos.

## Fase 2 — cierre local de A13 y avance de A04, 27 de noviembre de 2026

Se continuó desde el árbol de trabajo anterior, sin publicar ni reiniciar el diagnóstico. **A13 queda corregido en el contrato local ensayado**: las rutas reales ya no reúnen todas las automatizaciones o todos los trabajos en una invocación. El adaptador antiguo usado por pruebas de compatibilidad conserva su recorrido anterior; la API real utiliza el adaptador con `nativePage` y `queryPage`, y por tanto el ejecutor acotado.

### Cambios y evidencia

- `marketing/work-queue.cjs` persiste lotes internos con arrendamiento, cursor y continuación en la cola existente. `marketing/automations.cjs` distribuye flujos por páginas de cinco y crea trabajo independiente para cada flujo, alta, reprogramación o cancelación. El cron atiende como máximo cuatro bloques internos atrasados y cinco envíos inciertos por llamada; los despertadores ejecutan un solo bloque. Se conserva el límite de doce pasos de envío por instancia del motor. No se crea infraestructura ni se ejecutan tareas reales durante los ensayos.
- Las esperas pendientes y las bajas ya no recorren miles de secuencias en la solicitud inicial. La baja queda vigente antes de la limpieza, incluso si Tasks falla. Los trabajos conservan la generación de suscripción: volver a suscribirse no revive entregas anteriores ni permite que una distribución antigua actúe como consentimiento nuevo. Las pruebas de espera anteriores se encuentran por un campo derivado, sin escanear trabajos normales.
- Listado y resúmenes se sirven por páginas y el cliente reúne la respuesta completa antes de presentarla. Rechaza fallos, duplicados y cursores repetidos. Las pestañas antiguas reciben 426 en listado, métricas y resúmenes en lugar de interpretar un fragmento como total. No cambió el HTML de presentación, el CSS, los botones ni la estructura visual.
- La preparación de campos pasa a **esquema 2** (`testPending` e índices de trabajos internos). Una preparación antigua lista no satisface `requireIndexes`; se exige reconstruirla en una futura ventana autorizada. La recuperación también reinicia ese marcador a esquema 2.
- Pruebas de A13: **6.001 flujos distribuidos**, **6.001 esperas reparadas**, **6.001 cancelaciones reanudadas**, listado de más de 5.000 flujos, prueba anterior entre 6.001 trabajos normales, baja con Tasks caído y rechazo de trabajos anteriores después de una nueva suscripción. Los ensayos previos de 6.001 facturas y 6.001 entregas siguen pasando. Son pruebas funcionales locales de volumen y límites, no una medición de rendimiento o cuota de Google/Vercel en producción.

### A04: aplicación administrativa segura preparada

`marketing/recovery-import.cjs`, expuesto solo como método administrativo del adaptador y **sin ruta HTTP ni control nuevo en el Hub**, vuelve a leer las siete colecciones dentro de una transacción REST. Compara el estado y el plan revisados; exige identidad propietaria, Marketing pausado y ausencia de envíos/trabajos en ejecución y pruebas pendientes. Conserva bajas e historial, pone los trabajos recuperados en revisión y valida tipos mínimos de contactos/secuencias.

Aplica un máximo de **200 cambios de datos** más sus recibos y un manifiesto en un único commit. La revisión lee páginas de 25 más un documento de continuación, con límites de 1.000 registros por colección, 2.000 totales, 4 MB de registros actuales, 850.000 bytes por registro escrito y 8 MB por solicitud final. Si se supera un límite, se rechaza sin fragmentar ni aplicar parcialmente: una copia mayor requiere otro procedimiento administrativo. Un conflicto obliga a preparar otro plan. Si se pierde la respuesta del commit, el error conserva el ID de manifiesto para comprobarlo antes de reintentar. No se sustituyen recibos existentes.

Pruebas: importación completa o ninguna; conflicto, fallo y respuesta perdida; plan alterado o desactualizado; cuenta no propietaria; ventana activa; límites y secuencia corrupta. **El adaptador REST real también pasó en Firestore emulado**, conservando la baja, recuperando flujo pausado y trabajo en revisión, y rechazando reejecutar el plan antiguo. El importador no tiene acceso a Gmail o Cloud Tasks.

| Hallazgo pendiente | Estado real y motivo por el que sigue abierto |
|---|---|
| **A01, alto** | Se respeta «refuerzo limitado; A01 sigue pendiente». La integridad financiera completa requiere el modelo/migración documentado; no se implementa silenciosamente ni se repite la misma pregunta de aprobación. |
| **A04, alto** | Importador acotado y ensayo local preparados. Falta el ejercicio integral del proveedor: Auth/IAM, configuración, retención, objetos no referenciados y casos fuera de sus límites. No se restauró producción ni se activaron backups pagados/PITR. |
| **A02, medio** | Pendiente inventario y clasificación reales de enlaces/archivos, y revocación individual cuando se autorice. No se debe invalidar una imagen usada en correos entregados como si fuera un adjunto privado. |
| **A08, medio** | Nuevo intento con la skill Computer Use y `@oai/sky`: Chrome abre su selector de perfiles, pero rechaza el clic con `coordinate input geometry is unavailable`. No se certifica navegación, login, adjuntos ni móvil/tableta. La CSP de recursos sigue en diagnóstico. |
| **A15, medio** | Dominios Firebase Auth, federación e IAM reales requieren revisión manual. Las verificaciones previas de metadatos Vercel no equivalen a comprobar todos esos permisos. No se cambiaron variables, secretos ni servicios. |
| **A16, medio** | Los controles locales están preparados. El conector de GitHub confirma la existencia de `main`, pero no devuelve sus reglas de protección; no se supone que esté protegida o desprotegida. Ejecutar Actions y verificar su obligatoriedad queda para la publicación autorizada. |

**Quedan seis hallazgos abiertos o con cierre pendiente.** A13 se suma a los corregidos localmente; su preparación de datos y validación operativa de la cola forman parte del futuro despliegue, no una actuación ya realizada. Se mantienen todas las decisiones y evidencias anteriores debajo.

**Validación final: 314 pruebas distintas superadas, cero fallos:** 289 Node, 20 del emulador Hub y 5 del emulador CMS. Después de añadir las validaciones finales del importador se volvió a ejecutar ese recorrido REST emulado de forma selectiva, sin contar dos veces la misma prueba. La suite Node se ejecutó con conexiones bloqueadas. Evidencia local: `.tools/fase2-round5-unit-final.txt`, `.tools/fase2-round5-hub.txt`, `.tools/fase2-round5-recovery-final.txt` y `.tools/fase2-round5-cms.txt`. El control final de diferencias no detectó errores de espacios.

No hubo correos, Tasks o automatizaciones reales; tampoco commit, push, integración ni despliegue. Los cambios permanecen en `codex/auditoria-tanda-1`, HEAD `548c8ee0aae23784b218e9fa8ea229d27552cca1`; `main` local continúa en `d6ddb3a9ad48d1c7f5a2c09755164c5076f495d4`. El candidato limpio antiguo continúa obsoleto. Los cambios ajenos anteriores y prototipos se preservan.

## Fase 2 — continuación, 27 de noviembre de 2026

Se retomó el trabajo preparado, sin repetir el diagnóstico. Se corrigió el recorrido de eventos comerciales de **A13**: el adaptador real ya no reúne todos los registros del Hub con `nativeList`. Consulta clientes por `kind` y documentos relacionados por `clientId`, con cursores ligados a propietaria, filtro y colección. Cada tarea trata un cliente y hasta veinte documentos relacionados, más un documento para detectar continuación. No requiere un servidor, biblioteca, índice compuesto ni cola nuevos; reutiliza el programador existente sin ejecutarlo en producción.

`marketing/domain-scan.cjs` guarda referencias y avance en trabajos internos de `marketingSequences`. Conserva el día original para cumpleaños, calcula inactividad al terminar el historial del cliente y reintenta con los mismos identificadores de eventos. Los arrendamientos impiden que dos tareas avancen simultáneamente el mismo cursor; un arrendamiento abandonado puede recuperarse. Pausa, eliminación o una nueva época de activación invalidan el barrido antiguo. Los trabajos internos no participan en métricas ni consultas de correos. Reintentar una inscripción existente ya no reescribe su estado ni sus entregas.

La recuperación administrativa también pone los estados `scan-queued` y `scan-working` en revisión y elimina su programación; no los reanuda al restaurar una copia. Los recibos y la exportación de siete colecciones siguen vigentes.

| Hallazgo | Estado después de esta continuación |
|---|---|
| **A01, alto** | Sin cambio: refuerzo limitado aprobado; integridad financiera completa pendiente del cambio de modelo ya documentado. No se modificaron reglas financieras ni se añadieron servidores. |
| **A04, alto** | La preparación de recuperación cubre ahora también los barridos internos, con prueba de cuarentena. Siguen pendientes el importador administrativo y el ensayo integral del proveedor. |
| **A02, medio** | Sin cambio: inventario/clasificación y eventual revocación de enlaces reales requieren una actuación autorizada; no se tocaron archivos ni tokens reales. |
| **A08, medio** | Sin cambio: verificación visual y de cabeceras reales pendiente; no se convirtió la CSP de diagnóstico en una política exigible sin comprobar los recorridos. |
| **A13, medio** | Avance comprobado: barrido reanudable de 6.001 facturas, fallo de cola/guardado, concurrencia, medianoche, inactividad, bajas y pausas. **Sigue abierto:** listado y recorridos completos de automatizaciones conservan el límite de 5.000 y falta acotar globalmente el trabajo entre muchos flujos simultáneos. También faltan carga de cola y permisos/índices efectivos del proveedor. El recorrido es eventual, no una instantánea transaccional mientras se editan documentos. |
| **A15, medio** | Sin cambio: dominios Firebase Auth, federación e IAM requieren revisión manual. No se cambiaron servicios ni variables. |
| **A16, medio** | Sin cambio: controles locales preparados; Actions, cuota y protección efectiva de `main` requieren comprobación autorizada. |

**Validación final de esta continuación: 298 pruebas superadas, cero fallos:** 274 Node, 19 del emulador Hub y 5 del emulador CMS. Las ocho pruebas nuevas incluyen 6.001 facturas por páginas y un recorrido del motor real con buzón en memoria: un fallo al guardar el avance no duplica la entrega y una baja evita la inscripción. El emulador comprueba el adaptador REST real, tipos nativos, continuación de clientes, rechazo de cursores de otra propietaria/filtro, máximo por página e índice de barridos separado de métricas. La suite Node se ejecutó con conexiones bloqueadas. Evidencia local: `.tools/fase2-round4-unit.txt`, `.tools/fase2-round4-hub.txt` y `.tools/fase2-round4-cms.txt`. El primer arranque restringido del emulador no abrió su puerto; el ensayo válido se ejecutó después con permiso para los puertos locales, siempre en proyectos `demo-`.

No cambió el diseño ni se eliminaron funciones. No hubo correos, Tasks o activaciones reales, escrituras de producción, commit, push, integración ni despliegue. Los cambios permanecen en `codex/auditoria-tanda-1`; el candidato limpio anterior sigue obsoleto. **Persisten siete hallazgos abiertos o con cierre pendiente; este avance no equivale a cerrar la Fase 2.** El impacto de lecturas, escrituras y tareas adicionales queda documentado en `preparacion-marketing-fase-2.md` para revisarlo antes de autorizar producción.

## Fase 2 — tercera ronda, 26 de noviembre de 2026

Se continuó con los ocho hallazgos pendientes, por prioridad, respetando el refuerzo limitado de A01 ya elegido. No se añaden servidores, servicios, bibliotecas ni proyectos. No hubo cambio de producción. La propietaria delegó la decisión sobre reparaciones antiguas: se conservaron y pasaron a ejecución manual, mientras que la suite del Hub sigue automática.

| Hallazgo | Resultado de esta ronda | Lo que falta para su cierre |
|---|---|---|
| **A01, alto** | Se documentó un diseño viable sin servidor nuevo y el límite concreto del contrato actual en `a01-limite-y-diseno-pendiente.md`. Se preservaron reglas y transacciones del refuerzo limitado; no se modificó el modelo financiero ni se migraron saldos. | Sigue abierto por decisión anterior: la integridad total requiere cambiar y ensayar resúmenes/asientos/recibos verificables, con migración y recuperación compatibles. No basta con añadir más `getAfter` a un lote grande. No se solicita de nuevo aprobar el refuerzo limitado. |
| **A04, alto** | `marketing/recovery.cjs` prepara un plan administrativo sin escribir: mantiene bajas, preserva estado actual/consentimientos/entregas, pausa flujos, deshabilita bienvenida y pone trabajos activos en revisión. Incluye huellas para comprobar concurrencia; rechaza reemplazar recibos distintos y admite copias antiguas sin séptima colección. Ensayado con una copia activa en Firestore local y motor sin envíos/tareas. | El panel no importa Marketing automáticamente. Falta un importador administrativo revisado que aplique precondiciones, y el ensayo integral del proveedor: Auth/IAM, configuración, objetos no referenciados y recuperación de datos reales en entorno autorizado. No se activaron backups pagados ni PITR. |
| **A02, medio** | Storage emulado confirmó que un enlace emitido sobrevive a retirar `panelAccess`, y que revocar solo su token lo invalida sin borrar el archivo ni impedir el acceso autenticado restablecido. Actualizado `politica-archivos-hub.md`. | Inventario y clasificación reales de enlaces, especialmente imágenes usadas en correos, y revocación individual autorizada de los privados. Ningún token real fue consultado, impreso o revocado. |
| **A08, medio** | Se conservó el refuerzo de enmarcado y la CSP de recursos en diagnóstico. Se intentó de nuevo el navegador local, incluso por teclado; Chrome no admitió control del proceso/ventana y el integrado no alcanzó localhost. | Revisar login, adjuntos, PDF y vistas previas con cabeceras reales antes de exigir la CSP completa. No se afirma que el navegador o las cabeceras publicadas se hayan comprobado. |
| **A13, medio** | `marketing/query-index.cjs` prepara campos derivados por páginas, sin cambiar el JSON de negocio. `marketing/firestore.cjs` consulta por filtros/cursores estables; secuencias usan solo estados pertinentes. Métricas pasan por páginas de hasta 100 más un documento de continuación y el cliente acumula o rechaza el resultado incompleto. Probado con 6.001 entregas y con bajas que solo actualizan tres trabajos pendientes. Preparación pendiente provoca rechazo explícito; no omisión silenciosa. API administrativa `prepare-queries` solo para la propietaria; no ejecutada en producción. | **Continúa abierto:** `nativeList` del barrido de eventos comerciales y el listado completo de flujos mantienen su límite anterior. Faltan carga con muchos trabajos simultáneamente pendientes y un límite global de trabajo/tiempo para todos los recorridos de alta cardinalidad. La preparación real e índices efectivos del proveedor no se han ejecutado/verificado. No se declara resuelta la escalabilidad completa. |
| **A14, medio** | **Corregido en el contrato local:** cada modificación y recibo se guardan con `documents:commit` y precondiciones. El adaptador no actualiza recibos existentes, los clientes no acceden directamente y se exportan en `marketingHistory`. Actor de API verificado, acción, versión/huellas y correlación sin cuerpo/email/secretos. Errores muestran referencia UUID en el aviso existente. Pruebas de atomicidad, fallo, conflicto y actor, además de emulador REST real. | Verificar IAM/retención/logs de producción al preparar la publicación. El control es de aplicación, no almacenamiento WORM contra un administrador de Google. No se inventó auditoría anterior al código nuevo. Una solicitud con varias mutaciones tiene varios recibos con la misma correlación; no se promete una única transacción global de toda la solicitud. |
| **A15, medio** | Se mantuvieron los bloqueos de código fuera de producción. Lectura del conector Vercel: proyecto `life-deco-art`, Node 24, ocho variables de Marketing destinadas solo a producción y protección SSO para despliegues salvo dominios personalizados. No se solicitaron valores descifrados ni cambios. GitHub confirmó el repositorio y acceso administrativo, no una política de rama. | Revisar dominios autorizados de Firebase Auth, condiciones de federación e IAM reales. Los metadatos de Vercel no prueban aislamiento completo ni validan credenciales de Gmail/Tasks. No se cambiaron variables, dominios, identidades ni servicios. |
| **A16, medio** | 28 workflows antiguos se conservan manuales por criterio delegado. Cada publicador prepara un hook que exige pruebas del Hub/CMS antes del push; la suite independiente sigue automática y no publica. Se corrigió un YAML inválido preservando el contenido de seis literales de reparación. Los 29 YAML son válidos. Detalle e inventario en `controles-publicacion-hub.md`. | Ejecutar y revisar Actions cuando se autorice publicar; comprobar cuota, protección de `main` y obligatoriedad/bypass de checks en GitHub. El control local del runner no sustituye esa configuración externa. No se ejecutó ningún workflow ni se alteraron protecciones remotas. |

**Resultado:** A14 se añade a los corregidos localmente. Del diagnóstico actual quedan **7 abiertos o con cierre pendiente**: A01/A04 altos y A02/A08/A13/A15/A16 medios. El cierre local no equivale a publicación ni certificación de producción. La Fase 2 sigue abierta.

### Compatibilidad, riesgos y comprobaciones

- Las copias nuevas tienen siete colecciones de Marketing. El plan admite las anteriores sin `marketingHistory`. Se conservan recibos y entregas, sin reencolar. La recuperación privada actual del Hub no se convirtió en restauración automática de Marketing.
- La preparación de consultas debe ejecutarse en una futura ventana autorizada y con flujos pausados, mediante la identidad verificada de la propietaria. Se puede reanudar o reiniciar. Hasta prepararla, métricas y operaciones que requieren esos campos rechazan la consulta; las bajas mantienen su estado y la activación se rechaza antes de modificar el flujo.
- Las pestañas antiguas reciben HTTP 426 para métricas. El cliente nuevo valida todas las páginas y descarta respuestas de otro flujo. La nueva paginación no es una instantánea transaccional de métricas mientras se producen cambios concurrentes.
- Los recibos añaden una escritura por mutación y almacenamiento/lecturas al exportar; la preparación también genera operaciones. El impacto y la secuencia están en `preparacion-marketing-fase-2.md`. No se activa ni se promete gratis un producto nuevo. No se publicará sin revisar ese impacto.
- No se cambió diseño, colores, tipografía ni estructura visual. Solo se añadió la referencia de fallo al mensaje existente. Los cambios de workflows compartidos afectan su ejecución/publicación, no el diseño o lógica comercial de la web pública.
- Las pruebas de reglas y API usan datos ficticios, emuladores y sustitutos de Gmail/Tasks. No se enviaron mensajes, se activaron automatizaciones reales ni se tocaron saldos, numeración o usuarios de producción.

**Validación final: 290 pruebas superadas, cero fallos:** 266 Node, 19 del emulador Hub y 5 del emulador CMS. La suite Node pasó con conexiones bloqueadas: 44 procesos y cero intentos de conexión. Las consultas REST, colisión de recibo sin escritura parcial, preparación, recuperación y revocación de token se probaron solo en emuladores demo locales. Los 29 workflows tienen YAML válido y la comprobación cubre los 28 publicadores manuales y el control común. No se ejecutó el hook para publicar ni Actions remoto.

Se mantiene HEAD `548c8ee0aae23784b218e9fa8ea229d27552cca1` en `codex/auditoria-tanda-1`; `main` local no fue integrado ni modificado y no se preparó ningún commit en el índice. Se preservaron los cambios ajenos anteriores y prototipos. El candidato/manifiesto antiguo está obsoleto.

## Fase 2 — segunda ronda, 26 de noviembre de 2026

La propietaria autorizó continuar por prioridad, sin commit, push ni despliegue. Decidió: Marketing solo para su cuenta propietaria; sesión por pestaña/ventana con cierre tras 30 minutos de inactividad y aviso previo; fecha de nacimiento completa opcional para cumpleaños. No se cambiaron reglas publicadas, usuarios, variables de entorno ni servicios externos.

### Corregidos en código local en esta ronda

| ID | Cambio y comprobación | Riesgo o límite práctico |
|---|---|---|
| A06 | `api/marketing.js` comprueba el UID propietario ya utilizado en las reglas privadas de Storage, tanto en las declaraciones como en la respuesta verificada de Authentication, además de `panelAccess.enabled`. Pruebas: propietaria autorizada, otra cuenta, cuenta deshabilitada, identidad distinta y acceso revocado. | Habilitar otra cuenta del Hub no le concede Marketing. No se asume que el UID del CMS sea el mismo. No se cambió ninguna cuenta real. |
| A07 | `panel/store.mjs` espera `setPersistence(browserSessionPersistence)` antes de observar Auth o ingresar; salir invalida inmediatamente el estado local. `panel/idle-session.mjs` avisa al minuto 29 y vence al 30. `panel/app.mjs` usa el aviso existente y comprueba el reloj al volver de una pestaña suspendida. Pruebas de aviso, renovación, suspensión, salida y fallo de persistencia. | La persistencia de Firebase es por pestaña/ventana. Es un bloqueo del cliente, no revocación administrativa de todos los tokens ya emitidos. Los datos no guardados pueden perderse al vencer; el aviso permite continuar antes del cierre. La comprobación visual y del navegador real sigue pendiente. |
| A12 | `panel/client-model.mjs`, `panel/schema.mjs` y ambos formularios de clientes de `panel/app.mjs` incluyen fecha de nacimiento opcional con el control existente. `panel/domain.mjs` valida fecha real y no futura; `panel/recovery.mjs` comprueba ese dato al recuperar. `marketing/automations.cjs` da prioridad al campo explícito `dateOfBirth`, incluso vacío, conservando `birthday` antiguo solo como alternativa cuando no exista el campo nuevo. | No se inventaron fechas ni se activó ningún flujo. Se probaron fecha bisiesta, fechas imposibles/futuras, edición y borrado, y entrada única en el motor con correo ficticio capturado en memoria. Falta comprobar visualmente el campo. |
| A17 | `vercel.json` aplica la misma regla privada a `/panel` y `/panel.html`, además de conservar la de `/panel/:path*`. Prueba de configuración de no caché, no indexación y no enmarcado. | La respuesta efectiva de Vercel sigue sin verificarse; la configuración está sin publicar. |
| A18 | `panel/automation-editor.mjs` reutiliza la misma función de filas al cargar y buscar. Se reemplaza solo el cuerpo de tabla: aparecen el vacío y las filas recuperadas al borrar la búsqueda. `tests/automation-navigation.test.mjs` comprueba que no se reconstruye el buscador ni se guarda/activa nada. | No cambia colores, tipografía, botones ni estructura de la tabla. Comprobación visual pendiente. |

### Avances que no cierran todavía el hallazgo

| ID | Trabajo realizado | Pendiente real |
|---|---|---|
| A04 — alto | Nuevo ensayo en `tests/firebase/rules.test.mjs`: crear cliente, cotización y factura emitida, pago parcial y adjunto; exportar con las seis colecciones ficticias de Marketing leídas del emulador; simular pérdida local; recuperar registros mediante el adaptador real con reglas; comprobar numeración, saldo, recibo nuevo y bytes del archivo en ruta nueva. Ensayo administrativo separado de Marketing conserva bajas y entregas con los flujos ya pausados. | El ensayo no convierte la recuperación del panel en un importador de Marketing ni prueba la transformación de una copia con flujos activos/trabajos pendientes. Faltan ensayo administrativo integral del proveedor, Auth/IAM, configuración, retención y recuperación de objetos no referenciados. No activar productos de pago. |
| A02 — medio | Nuevas subidas llevan metadato `purpose`: `hub-private` o `email-public-image`. Solo la segunda vía obtiene deliberadamente un enlace reutilizable; pruebas de ambas y conservación de control de sesión. Procedimiento en `docs/politica-archivos-hub.md`. | Inventario real y ensayo de revocación de URLs antiguas. No se revocó ningún token ni se invalidaron imágenes de correos entregados. El metadato no es una nueva barrera de autorización. |
| A08 — medio | Cabecera exigible: `frame-ancestors 'none'; base-uri 'self'; form-action 'self'`, además de `X-Frame-Options: DENY`. Política de recursos propuesta en `Content-Security-Policy-Report-Only` para módulos Firebase, fuentes locales, blobs y vista previa. | Comprobar login, adjuntos y vistas previas en navegador con cabeceras reales antes de exigir la política de recursos. Report-Only solo diagnostica: no bloquea scripts ni envía informes a un servicio nuevo; no se configuró receptor remoto. |
| A15 — medio | El almacén real rechaza orígenes distintos de HTTPS en el dominio oficial y su `www`; el servidor local con fixtures sustituye ese almacén. `api/marketing.js` y `api/brand-file.js` rechazan entornos Vercel distintos de `production`, también entorno ausente, antes de contactar servicios. Pruebas: localhost, preview, dominio engañoso, development y variable ausente, sin llamadas externas. | Verificar dominios Auth, variables y federación reales por entorno. No se creó un Firebase de pruebas ni se cambiaron variables. En una preview no funcionan las operaciones reales de Marketing ni la descarga real de marca; es la restricción preparada para impedir acceso a producción. Un operador con credenciales administrativas aún debe aislar sus herramientas. |
| A16 — medio | `.github/workflows/hub-tests.yml` prepara Node y emuladores Hub/CMS en proyectos `demo-`, sin secretos ni permisos de escritura. `tests/firebase/run.mjs` admite Java portátil Windows y Java del entorno Linux; configuración YAML validada y ejecutor probado localmente. No se eliminó ningún workflow anterior. | No se ha ejecutado GitHub Actions ni se ha exigido el check en protección de rama. Revisar los workflows antiguos con escritura y la cuota/coste de minutos de Actions antes de activar/publicar el flujo. No se autoriza por este documento ningún push. |

### Pendientes prioritarios que conservan su alcance

- **A01, alto:** se mantiene el refuerzo limitado aprobado y el cierre pendiente. No se han relajado reglas ni añadido servidores. El contrato actual no permite declarar garantizados todos los saldos y entradas del historial; requiere diseñar y probar un cambio de modelo antes de afirmar cierre integral. La decisión anterior de refuerzo limitado sigue vigente y no se solicita de nuevo.
- **A13, medio:** siguen pendientes los recorridos de Marketing que escanean historial y fallan por encima de 5.000 registros. El siguiente cambio debe usar consultas o recorridos paginados con límites por invocación, avance reanudable y compatibilidad con los documentos anteriores; probar bajas, esperas, métricas y duplicados con más de 5.000 registros. No se ha eliminado simplemente el límite ni se afirma escalabilidad comprobada.
- **A14, medio:** falta un recibo inmutable por acción de Marketing, con actor/versión/correlación, unido atómicamente a la operación y cubierto por exportación/recuperación y pruebas. No basta con guardar una lista editable dentro del flujo o imprimir el cuerpo de correos en logs. Los logs efectivos del proveedor requieren revisión manual.

**Estado del diagnóstico actual:** 10 de los 18 hallazgos iniciales corregidos localmente (A06, A07, A09, A10, A11, A12, A17, A18, A20, A21). **8 permanecen abiertos o con cierre pendiente:** A01 y A04 altos; A02, A08, A13, A14, A15 y A16 medios. No hay bajos pendientes en el código de ese diagnóstico; la publicación y comprobación visual siguen pendientes. A03 continúa fuera del alcance Hub; A05 y A19 ya estaban corregidos localmente antes del diagnóstico actual.

**Validación final de la ronda: 264 pruebas superadas, cero fallos**: 244 Node, 15 del emulador Hub y 5 del emulador CMS. Los rechazos `PERMISSION_DENIED` de casos inválidos son resultados esperados de las pruebas. Node conserva pruebas de tipografía y orden de hojas, pero eso no acredita un recorrido visual. El navegador integrado no pudo acceder al servidor local y Chrome nativo no admitió la interacción; no se certifican capturas ni revisión en móvil/tableta.

Los ensayos de envío usan sustitutos en memoria. El ensayo de recuperación no ejecuta el motor de Marketing, Gmail ni Cloud Tasks. No hubo activación o envío real, escritura en producción, cambio de reglas publicadas, commit, push o integración. Rama y HEAD siguen siendo los indicados en la primera ronda. El candidato limpio y su manifiesto anteriores **ya no representan este árbol**; no usarlos como autorización para publicar.

Fuentes de configuración contrastadas: [persistencia Auth y límites por pestaña](https://firebase.google.com/docs/auth/web/auth-state-persistence), [condiciones/límites de reglas Firestore](https://firebase.google.com/docs/firestore/security/rules-conditions), [CSP de enmarcado](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors), [configuración de cabeceras Vercel](https://vercel.com/docs/project-configuration/vercel-json).

## Primera ronda — seguimiento conservado del 26 de noviembre de 2026

La propietaria indicó iniciar las correcciones del Hub sin volver a pedir una aprobación general por IDs. Se conserva el diagnóstico de Fase 1 debajo como evidencia inicial; sus conteos y referencias describen ese momento. No se ha terminado la Fase 2 ni se declara listo producción.

| Hallazgo | Estado local y evidencia de la corrección |
|---|---|
| A09 — importes no seguros | Corregido el caso reproducido: `panel/domain.mjs:11` rechaza resultados fuera del entero seguro, incluyendo sumas, pagos, saldos y calculadora; `panel/statistics.mjs` y `panel/sales-metrics.mjs` comprueban las sumas monetarias principales. Se rechaza también NaN numérico. Pruebas de extremos, acumulación y un importe decimal ordinario. No sustituye los controles de reglas pendientes en A01. |
| A10 — tipografías en recuperación | `panel/recovery.mjs` admite WOFF, WOFF2, OTF y TTF, conservando la lista cerrada de formatos. Prueba de recuperación WOFF2 con ruta nueva, MIME, tamaño y recibo; HTML sigue rechazado. |
| A11 — retomar pedido cancelado | `panel/domain.mjs:198` excluye los pedidos cancelados al buscar un pedido vigente de la cotización. La propietaria delegó la decisión comercial. El nuevo pedido recibe el siguiente número; se conservan el anterior y su historial. Prueba de reconversión, conservación y rechazo de duplicados vigentes. Facturas siguen usando su estado `anulada`. |
| A20 — frontera de tamaño | `panel/store.mjs` rechaza archivos de tamaño igual o superior a 15 MiB, como las reglas actuales. `panel/recovery.mjs` comprueba el tamaño decodificado de todos los adjuntos antes de subirlos. Pruebas en el límite exacto, sin subir archivos reales. |
| A21 — recibo de recuperación demasiado grande | `panel/recovery.mjs:6` proyecta el recibo con rutas nuevas y metadatos antes de subir adjuntos o escribir registros; `panel/store.mjs` lo verifica también con el actor real. Usa el margen de 850.000 bytes del guardado ordinario. Pruebas: rechazo del lote reproducido, cero subidas y cero registros escritos; 400 registros pequeños siguen admitidos. |

Quedan **13 hallazgos abiertos o con cierre pendiente** del diagnóstico actual: 2 altos (A01, A04), 9 medios (A02, A06, A07, A08, A12, A13, A14, A15, A16) y 2 bajos (A17, A18). A05 y A19 ya estaban corregidos localmente; A03 corresponde al CMS y queda fuera del alcance de estas correcciones.

Validación actual: **247 pruebas superadas, cero fallos**: 228 Node, 14 del emulador Hub y 5 del emulador CMS. Los emuladores usan proyectos `demo-` locales sin credenciales de producción. No se probaron escrituras en producción. Las pruebas locales no conectan estas operaciones con Gmail ni Cloud Tasks. No se ejecutó envío, activación ni recuperación real.

No hubo commit, push, integración en `main` ni despliegue. HEAD continúa en `548c8ee0aae23784b218e9fa8ea229d27552cca1`, rama `codex/auditoria-tanda-1`. Se preservaron los cambios anteriores ajenos en `cms.js`, `panel.html`, `panel/login.css` y los prototipos. El candidato limpio documentado en la etapa anterior debe regenerarse antes de una futura publicación: sus huellas no representan estas correcciones nuevas.

Los cinco cambios no alteran el diseño ni añaden dependencias o infraestructura. A21 limita los lotes que la recuperación automática acepta; conserva la copia original y deriva los demasiado grandes a recuperación administrativa. El margen de JSON no garantiza toda condición de tamaño del proveedor ni resuelve fallos de red posteriores a una subida. A04 sigue pendiente de ensayo integral.

---

## Diagnóstico original de Fase 1

Fecha: 26 de noviembre de 2026, America/Santo_Domingo. **Este diagnóstico actual se limita al Hub.** Se conserva al final, en un anexo plegado, el informe previo y su seguimiento para no perder decisiones ni mezclarlo con los resultados actuales.

## Alcance y estado examinado

- Rama: `codex/auditoria-tanda-1`. Base Git: `548c8ee0aae23784b218e9fa8ea229d27552cca1`, más los cambios locales existentes. No existe un commit nuevo de la tanda.
- Se revisaron los módulos de `panel/`, sus modelos/formularios, entrada `panel.html`, reglas privadas, `api/marketing.js`, `api/brand-file.js`, servicios de `marketing/`, pruebas y configuración de despliegue que afecta al Hub. Se inventariaron 45 archivos principales de entrada/módulos/API/reglas para la revisión estática de seguridad.
- **No se auditó en esta fase el CMS ni la web pública.** Los archivos de reglas del CMS en la raíz no se consideran reglas del Hub. La configuración compartida de Vercel/GitHub se contempla solo en cuanto publica o protege el Hub.
- No se cambió código, diseño, librerías, reglas, configuración, datos ni estados de automatización. No hubo commit, push, integración, despliegue, activación, correos ni solicitudes de escritura en producción. **La única escritura de esta fase es la actualización solicitada de este informe.**
- Los hallazgos describen el código local actual. **Qué commit y qué reglas sirven producción requiere revisión manual.** No se trasladan a esta fase como comprobaciones actuales las consultas HTTP de días/etapas anteriores.

## Resultado y prioridades

**No se declara el Hub listo para producción con datos reales.** Hay defectos reproducidos y controles operativos pendientes de comprobación. La clasificación combina seguridad, integridad, recuperación y calidad; no equivale a afirmar 18 vulnerabilidades explotadas ni una filtración.

| Riesgo | Hallazgos abiertos o con cierre pendiente |
|---|---:|
| Crítico confirmado | 0 |
| Alto | 2 |
| Medio | 13 |
| Bajo | 3 |
| **Total Hub** | **18** |

Se mantienen los IDs anteriores para no romper su seguimiento. **A03 queda fuera por corresponder al CMS. A05 y A19 están corregidos en el código local y no se cuentan como defectos abiertos.** A20 y A21 se añaden en esta revisión. Que una corrección exista localmente no demuestra que esté publicada.

| Bloque para una futura aprobación | IDs | Prioridad |
|---|---|---|
| Integridad y recuperación | A01, A04, A09, A10, A21 | Empezar por los dos altos; A01 requiere diseño adicional para su cierre completo |
| Acceso y archivos | A02, A06, A07, A08, A20 | Revisar permisos, sesiones y enlaces compartidos |
| Lógica comercial y Marketing | A11, A12, A13, A14, A18 | Recorridos y funcionamiento sostenido |
| Entornos y publicación | A15, A16, A17 | Aislar pruebas y controlar qué se publica |

Esta organización no aprueba ninguna corrección ni reactiva la Fase 2.

## Tecnología y recorrido de los datos

El Hub usa HTML/CSS y módulos JavaScript nativos. `panel/app.mjs` coordina rutas y vistas; modelos de dominio separan clientes, ventas, pedidos, catálogo, finanzas, agenda, contenido y administración. `panel/store.mjs` usa Firebase Auth/Firestore/Storage, SDK web 10.12.2, en el proyecto independiente `lifedecoart-hub`.

Las operaciones comerciales se calculan en el navegador y se guardan mediante transacciones con versión global en `panelData/{uid}`. Las reglas privadas constituyen su frontera de autorización; no ejecutan el código JavaScript del dominio. Marketing sí tiene API Node: comprueba la cuenta y `panelAccess`, utiliza Firestore con identidad federada, Gmail OAuth y Cloud Tasks. Los secretos se toman del entorno del servidor, sin mostrar sus valores aquí.

Los módulos de interfaz y los PDFs no se consideran controles de seguridad del servidor. El PDF es una implementación propia; no se ha atribuido al Hub una dependencia jsPDF inexistente. Las dependencias del emulador están separadas de la web.

## Pruebas y evidencia de esta Fase 1

- Se volvió a ejecutar la suite existente: **219 pruebas Node, 219 superadas, cero fallos**. No se generaron nuevos archivos de pruebas ni informes auxiliares.
- Sonda local contra el manejador real de API: **27 combinaciones de acción/método administrativas sin sesión devolvieron 403**, con cero llamadas de red. Esto no prueba las políticas publicadas ni todos los roles reales.
- Sondas en memoria con módulos actuales reprodujeron: total monetario `1e26` fuera del entero seguro; rechazo de WOFF2 al recuperar; pedido cancelado bloqueando la reconversión; consulta de 5.001 trabajos fallida; y cuatro registros aceptados cuya copia posterior en el historial supera 1 MiB.
- Se verificó estáticamente la discrepancia del tamaño exacto permitido para archivos. No se subió ningún archivo real.
- Las 14 pruebas de emulador Hub de la etapa anterior permanecen como evidencia anterior, **no como pruebas ejecutadas de nuevo en esta fase**. Se compararon las huellas de los 22 archivos del candidato previamente verificado: no cambiaron. No se arrancaron emuladores ahora, porque crearían logs/cachés fuera de la única escritura documental autorizada.
- Revisión de secretos literales de alta confianza en los 45 archivos seleccionados: sin coincidencias de claves privadas PEM o tokens GitHub reconocibles. **No es una certificación de todos los formatos, historial Git, variables de entorno o cuentas del proveedor.** No se imprimieron valores de credenciales. La configuración web pública de Firebase no se trata como una clave administrativa.
- No se iniciaron sesiones reales ni se cambiaron permisos de cuentas para probar. DNS, hosting, configuración del servidor, reglas publicadas, MFA, logs, retención y backups del proveedor se marcan expresamente como revisión manual.

## Hallazgos, de mayor a menor riesgo

### A01 — Alto — La integridad financiera y la totalidad del historial siguen dependiendo del navegador

**Estado: pendiente; refuerzo local parcial existente, no cierre integral.** Archivos/líneas: `panel/firestore.rules:10`, `:18`, `:39`, `:97`; `panel/domain.mjs:41`, `:213`; `panel/store.mjs:35`.

**Hallazgo:** las reglas actuales ya exigen tipos, pagos enteros positivos, incremento de versión, actor y recibo nuevo. Pero `target` de un pago se comprueba como cadena, no como destino financiero existente y coherente; no se calcula el saldo ni lo reembolsado previamente. El esquema de los demás registros es básico. Cada registro que se escribe exige su antes/después en el recibo, pero el recibo puede declarar entradas adicionales que no se comprueban contra todos sus documentos.

**Por qué importa:** con una sesión habilitada se pueden presentar escrituras que el formulario rechazaría: pagos sin destino válido, sobrepagos, transiciones inconsistentes o historial con entradas declaradas que no representan escrituras reales. No es un acceso anónimo demostrado. Tampoco se puede afirmar integridad completa porque las operaciones normales pasen las pruebas.

**Cómo corregirlo:** diseñar referencias, saldos y recibos verificables desde reglas y transacciones, por tipo de operación. Conservar atomicidad y numeración; comprobar rechazos con el emulador. El cierre requiere revisar el modelo de datos y los límites de reglas, sin trasladar operaciones ni añadir infraestructura por iniciativa propia. No basta con ampliar la lista de campos requeridos. [Límites y condiciones de reglas](https://firebase.google.com/docs/firestore/security/rules-conditions).

### A04 — Alto — La copia ampliada no constituye una recuperación integral comprobada

**Estado: ensayo local ampliado superado; cierre integral y revisión del proveedor pendientes.** Referencias del diagnóstico: `panel/store.mjs:68`, `:104`, `:121`; `panel/recovery.mjs:4`, `:17`; `marketing/backup.cjs:2`; `docs/recuperacion-hub.md:9`.

**Hallazgo:** ya se exportan seis colecciones de Marketing, por páginas y con fallo explícito. Sin embargo, `restoreBackup` recupera solo registros privados faltantes y archivos correspondientes; no reimporta Marketing, ni revierte registros corruptos existentes, ni reconstruye Auth, permisos o infraestructura. Marketing se exporta secuencialmente, no como una instantánea global. El ensayo de recuperación administrativa integral del proveedor sigue pendiente.

**Por qué importa:** disponer de un JSON descargado no garantiza poder recuperar consentimientos, bajas, entregas y documentos comerciales después de una pérdida. No se afirma que el proveedor carezca de copias: eso no se verificó.

**Cómo corregirlo:** completar el procedimiento administrativo y ensayarlo en un entorno aislado, con conteos y relaciones comprobados, preservando bajas y evitando reencolar correos ya enviados o inciertos. Verificar por separado la recuperación de Firestore y Storage, retención, acceso y costes. No activar servicios con coste ni restaurar producción sin aprobación. El problema de tamaño específico se detalla separadamente en A21.

### A02 — Medio — Los enlaces de descarga emitidos requieren una política propia de revocación

**Estado: requiere revisión manual; acceso con sesión reforzado localmente.** Archivos/líneas: `panel/store.mjs:56`, `:64`; `panel/storage.rules:4`; `api/brand-file.js:24`.

**Hallazgo:** las reglas y la API ahora consultan `panelAccess.enabled`. Pero `uploadEmailImage` puede obtener y devolver una URL de descarga reutilizable. No existe en estos módulos un procedimiento que clasifique los enlaces emitidos como públicos/privados o invalide los ya compartidos al retirar acceso.

**Por qué importa:** una comprobación autenticada no demuestra qué ocurre con una URL anteriormente emitida. No se ha probado que haya adjuntos privados reales expuestos; las imágenes destinadas a correos pueden requerir publicación deliberada. No se deben romper esos enlaces indiscriminadamente.

**Cómo corregirlo:** inventariar URLs y uso previsto, ensayar acceso/revocación con un archivo ficticio y documentar qué enlaces son públicos por diseño. Definir invalidación para los privados y probar su efecto antes de aplicarla. [Descargas de Storage](https://firebase.google.com/docs/storage/web/download-files).

### A06 — Medio — Marketing concede alcance global a toda cuenta habilitada del Hub

**Estado: corregido localmente con la política aprobada de propietaria única; ver segunda ronda.** Referencias del diagnóstico: `api/marketing.js:12`, `:27`, `:46`, `:50`, `:67`; `marketing/automations.cjs:28`; `marketing/backup.cjs:2`.

**Hallazgo:** la autorización exige cuenta válida y `panelAccess.enabled`, pero no un rol específico de Marketing. Listados, contactos, configuración y exportación son globales; algunas mutaciones de flujos sí comprueban `ownerUid`.

**Por qué importa:** el diseño documentado es de propietaria única, así que no se declara una filtración entre cuentas reales. Si se habilita otra cuenta para un espacio privado, también obtendría alcance global de Marketing. Falta hacer explícito ese límite antes de ampliar accesos.

**Cómo corregirlo:** mantener explícitamente la cuenta propietaria como autoridad global o definir roles/propiedad aprobados. Aplicar el criterio tanto a lecturas/exportación como a mutaciones y probar cuenta ajena/revocada. No crear usuarios reales para probar.

### A07 — Medio — No hay política propia de persistencia ni bloqueo por inactividad

**Estado: política aprobada e implementada localmente, con pruebas; comprobación visual pendiente.** Referencias del diagnóstico: `panel/store.mjs:2`, `:9`, `:11–14`; `panel/app.mjs:92`.

**Hallazgo:** se utiliza Auth sin `setPersistence` ni cierre/bloqueo por inactividad. Firebase documenta persistencia local predeterminada en web; el código no establece una política distinta.

**Por qué importa:** cerrar la ventana puede dejar una sesión recuperable en un equipo compartido. La expiración del ID token no equivale a terminar una sesión renovable. No se afirma que se guarden contraseñas en texto plano ni que una cookie HttpOnly resuelva automáticamente este modelo Bearer.

**Cómo corregirlo:** acordar persistencia, inactividad y autenticación reciente para operaciones sensibles; implementar y probar recarga, cierre, revocación y cambio de cuenta. MFA, límites del proveedor y parámetros de sesión efectivos requieren inspección administrativa. [Persistencia de Auth](https://firebase.google.com/docs/auth/web/auth-state-persistence).

### A08 — Medio — No se declara una política de enmarcado ni CSP del Hub

**Estado: refuerzo de enmarcado preparado; CSP de recursos en diagnóstico y revisión efectiva pendiente.** Referencias del diagnóstico: `vercel.json:6`, `:22`; `panel.html:1`; contraste con la página pública de baja en `api/marketing.js:33`.

**Hallazgo:** el Hub no declara `frame-ancestors`, `X-Frame-Options` o CSP en los archivos examinados. La CSP de la página de baja no protege el panel.

**Por qué importa:** falta una defensa declarada frente a enmarcado engañoso y una barrera adicional frente a ejecución de contenido inyectado. No se demostró un XSS ni un ataque de clickjacking. No se presume qué cabeceras pueda añadir el proveedor fuera del repositorio.

**Cómo corregirlo:** preparar una política compatible con Firebase y los recursos reales, impedir enmarcado y verificar login, módulos, adjuntos y vistas previas. No imponer una CSP que rompa el editor o cambie el diseño.

### A09 — Medio — Cantidades válidas individualmente producen totales monetarios no seguros

**Estado: corregido localmente en Fase 2; ver seguimiento inicial.** Evidencia del diagnóstico: `panel/domain.mjs:11`, `:12`, `:32`.

**Hallazgo:** el límite por entrada de `finite` permite cantidad y precio de `1e12`; `totals` produjo `1e26`, fuera de `Number.isSafeInteger`. Se valida la entrada individual, pero no la seguridad del resultado de productos/sumas en centavos.

**Por qué importa:** una entrada extrema o importación equivocada puede introducir pérdida de precisión monetaria. No se afirma un fallo de redondeo en todos los importes cotidianos.

**Cómo corregirlo:** acordar límites comerciales y rechazar resultados fuera del entero seguro antes de guardar o emitir; mantener consistencia entre documentos, pagos, PDF y estadísticas. Probar límites y fracciones habituales, sin modificar importes reales.

### A10 — Medio — Una tipografía permitida no se admite en recuperación

**Estado: corregido localmente en Fase 2; ver seguimiento inicial.** Evidencia del diagnóstico: `panel/store.mjs:50–53`; `panel/recovery.mjs:21`.

**Hallazgo:** subir WOFF/WOFF2/OTF/TTF está permitido, pero la expresión de recuperación de adjuntos admite solo imágenes, vídeos y PDF. Una copia ficticia con `data:font/woff2` fue rechazada.

**Por qué importa:** una copia de recursos válidos de Marca puede no restaurarse.

**Cómo corregirlo:** alinear formatos/límites entre subida, copia y recuperación y comprobar el ciclo de cada formato. No retirar las tipografías existentes como solución.

### A11 — Medio — Cancelar un pedido no libera coherentemente su cotización para conversión

**Estado: corregido localmente; decisión comercial delegada por la propietaria.** Evidencia del diagnóstico: `panel/domain.mjs:87`, `:195–197`.

**Hallazgo:** una ruta excluye pedidos `cancelado`, pero `convert` busca cualquier documento cuyo estado no sea `anulada`. Con un pedido cancelado ligado a la cotización, la nueva conversión falla como documento existente.

**Por qué importa:** dos recorridos aplican reglas diferentes para el mismo trabajo. Puede impedir retomar un encargo cancelado.

**Cómo corregirlo:** decidir si debe permitirse nueva conversión y unificar ambos recorridos, conservando documentos, pagos y trazabilidad. No borrar el pedido ni decidir la política por la propietaria.

### A12 — Medio — Cumpleaños se ofrece sin captura de fecha en Clientes

**Estado: corregido localmente con fecha completa opcional aprobada; pruebas superadas.** Referencias del diagnóstico: `panel/automation-model.mjs:1–6`; `marketing/automations.cjs:301`; `panel/client-model.mjs:18–24`; `panel/schema.mjs:5`.

**Hallazgo:** el motor busca `birthday`/`dateOfBirth`, pero el formulario y su modelo no capturan esos campos. El rango de edad no los sustituye.

**Por qué importa:** se puede preparar un flujo sin que los clientes creados por el recorrido normal tengan el dato necesario. No se descarta que existan fechas importadas externamente.

**Cómo corregirlo:** acordar la captura voluntaria y el tratamiento de fechas ausentes, o una comprobación visible antes de activar. No inventar fechas ni eliminar el disparador.

### A13 — Medio — El histórico completo de Marketing tiene un corte de 5.000 registros

**Estado: reproducido con datos ficticios.** Archivos/líneas: `marketing/automations.cjs:10–18`, `:274`, `:313`; `marketing/firestore.cjs:108`.

**Hallazgo:** métricas y barridos cargan colecciones históricas completas. Con 5.001 trabajos ficticios, incluso terminados, la consulta lanzó error. También existe un corte en la lectura nativa de eventos del Hub.

**Por qué importa:** el crecimiento histórico puede detener consultas/barridos. No significa que todas las tareas ya programadas se detengan: tienen rutas propias de ejecución.

**Cómo corregirlo:** procesar por cursores/lotes y consultas por estado/fecha; definir retención sin borrar consentimientos ni entregas arbitrariamente. Probar volumen alto sin ejecutar envíos.

### A14 — Medio — Marketing no tiene trazabilidad completa de cambios y fallos

**Estado: pendiente; logs del proveedor requieren revisión manual.** Archivos/líneas: `marketing/automations.cjs:39`, `:54`, `:80`; `marketing/service.cjs:71`, `:98`; `api/marketing.js:226–227`.

**Hallazgo:** hay propietario/fechas/versiones y resultados de entregas, pero no un historial inmutable por acción y actor equivalente al de `panelData`. Algunos errores se absorben para reintentar o se devuelven genéricamente sin correlación visible.

**Por qué importa:** puede ser difícil reconstruir quién modificó una versión, contacto o flujo y por qué falló una operación. No se afirma que Vercel/Google carezcan de logs.

**Cómo corregirlo:** registrar acciones/fallos con actor, versión e identificador de correlación, minimizando datos personales y sin secretos ni cuerpo del correo. Verificar acceso y retención de los logs reales.

### A15 — Medio — Una URL de prueba no aísla los datos de producción

**Estado: bloqueo local de conexiones reales fuera de producción preparado y probado; configuración del proveedor pendiente.** Referencias del diagnóstico: `panel/firebase-config.mjs:5`; `panel/store.mjs:9`; `marketing/firestore.cjs:1`; `marketing/tasks.cjs:5`.

**Hallazgo:** frontend y backend fijan el proyecto Hub, sin selección de entorno o emulador en la aplicación publicada. Una preview podría usar datos reales si se autentica una cuenta habilitada y la configuración externa lo permite. Las pruebas automatizadas sí utilizan sustitutos/emuladores.

**Por qué importa:** abrir una URL de prueba no garantiza que las escrituras sean ficticias.

**Cómo corregirlo:** definir aislamiento o una política que impida escrituras con credenciales reales en previews. Verificar dominios Auth, variables e identidad federada por entorno. No crear proyectos o servicios nuevos sin aprobación.

### A16 — Medio — La publicación compartida no incorpora una puerta comprobada de pruebas del Hub

**Estado: workflow de pruebas preparado; ejecución remota, workflows anteriores y obligatoriedad pendientes.** Referencias del diagnóstico: `.github/workflows/bust-subpage-runtime-cache.yml:8`, `:33`; `.github/workflows/finalize-product-detail.yml:7`, `:26`; conjunto `.github/workflows`.

**Hallazgo:** existen workflows de reparaciones puntuales con permiso `contents: write` y `git push`, algunos a `main`, en el repositorio que entrega el Hub. No se encontró una ejecución de `tests/*.test.mjs` como requisito en esos workflows. El hallazgo se limita al control de publicación del Hub compartido; no reabre una auditoría del CMS.

**Por qué importa:** que las pruebas se ejecuten hoy no obliga a que el próximo cambio/publicación las ejecute. No se ha confirmado que esos workflows sigan activos ni que eludan protecciones de GitHub.

**Cómo corregirlo:** revisar qué automatismos siguen siendo necesarios, acordar su desactivación si procede y exigir las pruebas del Hub antes de publicar. Verificar permisos y protección de rama; no eliminar workflows por iniciativa propia.

### A21 — Medio — Recuperación acepta un lote cuyo historial excede el límite de documento

**Estado: corregido localmente mediante comprobación previa del tamaño; ver límites en el seguimiento inicial.** Evidencia del diagnóstico: `panel/recovery.mjs:8`, `:17`; `panel/store.mjs:36`, `:112–130`.

**Hallazgo:** recuperación limita cada registro y el número de registros, pero no anticipa el tamaño del `after` completo que ahora copia en un único documento de historial. Cuatro registros de 300.068 bytes fueron aceptados por `planRecovery`; sus notas suman 1.200.000 bytes y el mapa `after` ocupa 1.200.325 bytes en JSON, ya por encima del máximo de 1 MiB por documento. La ruta de recuperación tampoco tiene la comprobación de tamaño del historial que sí existe en `commit`.

**Por qué importa:** una copia válida puede fallar al persistir el historial, aunque tenga mucho menos de 400 registros. Los archivos se suben antes de la transacción: si luego falla, pueden quedar nuevas cargas sin una recuperación finalizada. La transacción protege los registros existentes, pero no revierte esas subidas previas. La prueba anterior de 400 registros pequeños no cubría este caso; no se presenta como prueba suficiente de tamaños reales.

**Cómo corregirlo:** prevalidar el tamaño del historial/lote antes de subir archivos o escribir; diseñar un recibo/segmentación compatible con las reglas y la atomicidad aprobada. Probar el máximo por documento y petición y el fallo tras una subida. No dividir silenciosamente una recuperación atómica ni sobrescribir datos para sortearlo. [Límites oficiales de Firestore](https://firebase.google.com/docs/firestore/quotas).

### A17 — Bajo — `/panel.html` no tiene la misma política declarada que `/panel`

**Estado: corregido localmente; respuesta publicada requiere revisión manual.** Referencias del diagnóstico: `vercel.json:8`, `:16`; `panel.html:5`.

**Hallazgo:** las cabeceras específicas son para `/panel` y `/panel/:path*`, no la ruta alternativa `/panel.html`. El HTML sí incluye meta robots.

**Por qué importa:** hay entradas al mismo Hub con políticas declaradas diferentes de caché/indexación. No es un bypass de autenticación, y `noindex` no protege datos.

**Cómo corregirlo:** redirigir la alternativa o aplicar la misma política y comprobar ambas respuestas publicadas.

### A18 — Bajo — Buscar puede ocultar todas las filas sin mostrar el estado vacío

**Estado: corregido localmente con prueba de búsqueda/vacío/recuperación de filas.** Referencias del diagnóstico: `panel/automation-editor.mjs:97–105`, `:339–342`.

**Hallazgo:** el render inicial genera el mensaje vacío, pero el evento de búsqueda solo cambia `row.hidden`. Una búsqueda sin coincidencias sobre filas ya cargadas puede dejar una tabla sin filas ni mensaje.

**Por qué importa:** se puede confundir ausencia de coincidencias con carga incompleta.

**Cómo corregirlo:** unificar el cálculo del estado vacío entre búsqueda/filtros y conservar foco, filtros y presentación aprobada.

### A20 — Bajo — El límite exacto de archivo no coincide entre cliente y reglas

**Estado: corregido localmente y probado en el límite exacto, sin subir archivos reales.** Evidencia del diagnóstico: `panel/store.mjs:50`; `panel/storage.rules:13`.

**Hallazgo:** el cliente rechaza `size > 15 * 1024 * 1024`, mientras las reglas admiten solo `size < 15 * 1024 * 1024`. Por tanto, 15.728.640 bytes pasan el primer control y son rechazados al guardar.

**Por qué importa:** un archivo aparentemente dentro del máximo anunciado falla después por permisos/tamaño, con un resultado confuso.

**Cómo corregirlo:** igualar la frontera y el texto de ayuda; comprobar justo debajo, exactamente en el límite y justo encima, sin aumentar tamaños por iniciativa propia.

## Cobertura por sección del Hub

| Sección/bloque | Archivos principales inspeccionados | Evidencia y límite |
|---|---|---|
| Acceso y rutas | `panel.html`, `panel/app.mjs`, `panel/store.mjs`, reglas privadas | Cuenta/UID y permiso se comprueban en datos; sesión real, MFA y reglas publicadas pendientes |
| Inicio | `panel/home-model.mjs`, `panel/home-phrases.mjs`, `panel/app.mjs` | Modelos y pruebas de resumen/frases; no verificación visual en producción |
| Clientes | `panel/client-model.mjs`, `panel/schema.mjs`, dominio | Validación/modelo/relaciones en pruebas; no se descargaron perfiles reales |
| Ventas/PDF | dominio, `sales-editor`, `sales-metrics`, `sales-preview`, `pdf` | Cálculos y recorridos probados localmente; A09/A11 y cierre A01 pendientes |
| Pedidos | dominio, `order-state`, `order-editor`, aplicación | Etapas, anticipos y guardado; no se crearon pedidos reales |
| Catálogo/inventario | `catalog-cost`, `catalog-editor`, dominio, esquema | Modelos, proveedores y compras; A05 corregido localmente |
| Finanzas/Estadísticas | `finance`, `finance-editor`, `statistics`, dominio | Pruebas de caja, saldos, filtros y cálculos; no auditoría contable de datos reales |
| Agenda/Contenido | `agenda-model`, `agenda`, `content-model`, `content` | Lógica, recurrencia, estado y pruebas existentes; no se programaron acciones externas |
| Administración/recuperación | `admin-model`, `admin`, `store`, `recovery` | Cobertura de copia y validación revisadas; A04/A10/A21 pendientes |
| Marketing/Automatizaciones | editor/modelo, `panel/marketing`, API y servicios `marketing/` | Pruebas con dobles y API sin sesión; no activaciones ni correos reales |
| Interfaz común | `ui-standards`, `panel-layout`, `composer`, iconos, CSS y entrada | Se conserva el diseño; la revisión estática/pruebas no certifica todos los tamaños de pantalla |

## Controles observados sin convertirlos en garantía de producción

- El manejador administrativo no confía solo en decodificar el JWT: consulta la cuenta Firebase y `panelAccess`. Las 27 solicitudes administrativas sin sesión fueron rechazadas localmente.
- Las escrituras ordinarias actuales vinculan versión, registros e historial en una transacción. Pagos y movimientos no admiten edición/borrado bajo las reglas preparadas. Esto no cierra A01 ni A21.
- Las entradas de texto usadas en vistas se escapan en los módulos revisados; las plantillas de correo validan bloques, enlaces HTTPS y estilos. No se ha reproducido un XSS. Tampoco se certifica todo posible contenido almacenado o configuración externa.
- No hay SQL en esta arquitectura; no se inventa una inyección SQL por usar formularios. La autenticación por Bearer de API no es una sesión de cookie propia; no se declara un fallo CSRF sin demostrar el recorrido.
- El programador firma trabajos y comprueba estado/pausa/baja antes de procesar; se preservan resultados inciertos para evitar reenvío automático. No se ejecutó esa programación con servicios reales.
- Las contraseñas se delegan a Firebase Auth; no se encontró un almacén propio de contraseñas en los módulos inspeccionados. Algoritmo/parámetros del proveedor, MFA, bloqueo de intentos y revocación efectiva requieren revisión manual.
- No se ha confirmado una vulnerabilidad concreta del SDK 10.12.2 aplicable al Hub en esta revisión. Debe contrastarse el inventario con avisos oficiales antes de cerrar dependencias; la edad de una versión, por sí sola, no demuestra una vulnerabilidad. No se instaló ni actualizó ninguna librería.

## Requiere revisión manual antes de autorizar producción

| Qué falta verificar | Comprobación concreta y sin supuestos |
|---|---|
| Producción real | Commit Vercel activo y reglas publicadas en `lifedecoart-hub`; comparar con este candidato, no con el nombre de la rama |
| Hosting/DNS/TLS/cabeceras | Dominio oficial, certificado, redirecciones y respuestas de `/panel` y `/panel.html`; no se certifican desde los archivos |
| Auth y roles | Cuenta propietaria/UID, usuarios habilitados, MFA, dominios autorizados, límites de intentos, revocación, recuperación y política de sesiones |
| IAM y entornos | Restricción de identidad federada, variables por entorno y permiso Storage → Firestore; no mostrar secretos ni ampliar roles para probar |
| Recuperación | Existencia, cobertura y retención de copias del proveedor; recuperación de datos y archivos en entorno aislado; costes antes de activar servicios |
| Archivos y datos personales | Inventario de URLs con token, finalidad/acceso/retención de datos de contacto e identidad, MIME/contenido real y enlaces externos; no borrar campos o registros sin aprobación |
| Marketing | Estado real de flujos, trabajos pendientes y buzón; límites/alertas de Gmail/Tasks y configuración de cron. No asumir que cerrar pestañas pausa trabajos |
| Observabilidad | Acceso/retención de logs y alertas del proveedor, identificadores de fallo y procedimiento de recuperación |
| GitHub/Vercel | Protecciones de `main`, workflows activos y comprobaciones obligatorias; disponibilidad real de rollback |
| Recorrido visual | Acceso y lectura en escritorio/tableta/móvil; escrituras ficticias solo en emuladores. H3 real consume numeración incluso como borrador |

## Punto de parada de esta revisión

**Fase 1 terminada; Fase 2 iniciada posteriormente por indicación de la propietaria.** Consultar el seguimiento al principio del informe. Sigue prohibido publicar o activar servicios sin autorización expresa.

<details>
<summary>Historial anterior conservado — no forma parte de los conteos ni del alcance de esta Fase 1 solo Hub</summary>

# Auditoría anterior — diagnóstico y seguimiento de la Tanda 1

> **Actualización de Fase 2 — Tanda 1:** trabajo local en `codex/auditoria-tanda-1`, autorizado el 26 de noviembre de 2026. Ver la sección final para el estado actual. Las descripciones y cantidades de la Fase 1 que siguen se conservan como diagnóstico histórico; no representan por sí solas el estado del código preparado. No se han publicado reglas ni código.

Fecha del informe: 26 de noviembre de 2026, America/Santo_Domingo. Inspección y consultas HTTP realizadas el 25; el 26 se confirmó que HEAD y los archivos modificados seguían iguales.

Base: `548c8ee0aae23784b218e9fa8ea229d27552cca1`, rama `codex/marketing-directo`.

## Estado y límites

**No considero justificado cerrar todavía la preparación para datos reales.** Hay defectos reproducidos y comprobaciones de infraestructura y permisos pendientes. Esto no significa que se haya demostrado una intrusión o una filtración.

Se hizo diagnóstico, sin corregir código, desplegar, cambiar reglas, crear usuarios, escribir registros de producción, activar automatizaciones ni enviar correos. La única escritura de esta fase es este informe, solicitada expresamente como excepción a la revisión sin cambios.

Ya existían modificaciones locales en `cms.js`, `panel.html` y `panel/login.css`, además de prototipos sin seguimiento. Se conservaron. Se distinguió el código local de las respuestas observadas en la web publicada; no se supone que esas modificaciones locales estén desplegadas.

Los hallazgos sobre reglas de Firebase describen **las reglas versionadas**. Las consultas anónimas de prueba no permiten reconstruir todas las reglas publicadas: su coincidencia con el repositorio requiere revisión manual. No se probaron escrituras ofensivas en producción ni se descargaron datos de clientes.

### Resumen de riesgos

| Nivel | Cantidad |
|---|---:|
| Crítico confirmado | 0 |
| Alto | 4 |
| Medio | 12 |
| Bajo | 2 |
| **Total** | **18** |

Las comprobaciones manuales de la sección final no se cuentan como vulnerabilidades confirmadas. No encontrar un crítico en este alcance no certifica que no exista ninguno.

## Panorama técnico verificado

- El Hub es HTML, CSS y módulos JavaScript nativos: `panel.html`, `panel/app.mjs` y módulos de dominio, formularios, estadísticas, agenda y marketing. No hay `package.json` ni lockfile de dependencias de la aplicación.
- Autenticación, datos y archivos privados usan Firebase Auth, Firestore y Storage mediante SDK web 10.12.2. El proyecto del Hub es `lifedecoart-hub`, separado del CMS. La configuración web de Firebase es pública por diseño; no equivale a una clave administrativa.
- El navegador ejecuta las operaciones comerciales en `panel/domain.mjs` y escribe directamente a `panelData/{uid}` mediante transacciones de Firestore. No hay API comercial intermedia para Clientes/Ventas/Finanzas. Por ello las reglas del proveedor son autorización del lado del servidor, y deben sostener también las invariantes que no sea aceptable delegar al cliente.
- Marketing tiene funciones Node en `api/marketing.js` y `api/brand-file.js`; usa Firestore REST con identidad federada, Gmail OAuth, Cloud Tasks para esperas y un cron de recuperación. Los secretos se leen de variables de entorno, no de la configuración pública del navegador.
- `vercel.json` define rutas, cabeceras y el cron. `main` es la versión publicada por el flujo Git del proyecto. Esto no prueba las protecciones de rama, permisos de Vercel ni configuración IAM: se marcan como revisión manual.
- El diseño aprobado documenta una **propietaria única** (`panel/IMPLEMENTACION.md:5`). No hay un sistema implementado de roles por departamento. No se presume que existan cuentas de ventas, finanzas o lectura.

## Método y pruebas realizadas

1. Lectura de autenticación, recuperación, persistencia, reglas de ambos proyectos, APIs, modelos comerciales, archivos, exportación/restauración y flujos de Marketing. Inspección de configuración, SDK externos y workflows.
2. Suite existente: `node --experimental-vm-modules --test tests/*.test.mjs`: **210 aprobadas, 0 fallidas**. Usan datos ficticios y adaptadores simulados. En particular, `tests/panel-store.test.mjs:20` simula Firestore; no ejecuta sus reglas. No se hizo una prueba integral real de escritura entre todos los servicios.
3. Prueba aislada en memoria del manejador real de Marketing: **26 acciones administrativas sin Bearer devolvieron 403; cero escrituras**. Incluyó lectura, borradores, activación, pausa, eliminación, pruebas, procesos y suscriptores. La configuración secreta fue ficticia y los servicios estaban bloqueados/simulados.
4. Consultas HTTP de solo lectura, sin cookies ni Authorization, a producción:

| Consulta | Resultado observado |
|---|---|
| `/panel` | 200, `Cache-Control: no-store`, `X-Robots-Tag: noindex, nofollow` |
| `/panel.html` | 200, caché pública con revalidación, sin `X-Robots-Tag` HTTP; el HTML sí contiene meta robots |
| `/api/marketing?action=automations` | 403 |
| `/api/marketing?action=settings` | 403 |
| `/api/marketing?action=subscribers` | 403 |
| `/api/brand-file` con UUID ficticio, sin token | 401 |
| Firestore Hub, `panelData/audit-no-user/records`, sin token | 403 |
| Firestore Hub, `panelAccess/audit-no-user`, sin token | 403 |

5. Sondas sintéticas, sin conexión de escritura: límite monetario, recuperación de una fuente, conversión con pedido cancelado, listado de automatización de otra propietaria y límite de 5.001 trabajos históricos. Los resultados relevantes se describen en los hallazgos.
6. Secretos: escaneo de 2.593 blobs textuales únicos de las referencias alcanzables del historial Git, con patrones de claves privadas, credenciales de servicios y tokens de proveedores. Se revisaron las coincidencias de tokens dentro de cadenas Base64 de recursos incrustados: no constituyen credenciales independientes. No se confirmó un secreto privado expuesto en ese escaneo. No cubre forks, objetos inalcanzables, reflogs externos, archivos de otras máquinas ni el almacén de secretos del proveedor. No se reproducen claves ni tokens en este informe.

## Hallazgos — mayor a menor riesgo

### A01 — Alto — Las reglas privadas no sostienen las invariantes financieras

**Estado actual: pendiente; refuerzo limitado preparado localmente por aprobación expresa.** Saldos e integridad completa del historial siguen pendientes. Evidencia del diagnóstico original: `panel/firestore.rules:16`, `panel/firestore.rules:19`, `panel/firestore.rules:29`, `panel/firestore.rules:34`; `panel/store.mjs:35` y `panel/domain.mjs:53`.

Las reglas permiten a la cuenta habilitada crear pagos y movimientos comprobando básicamente su ID y tipo. No exigen importe positivo/entero, destino válido, saldo, fecha, historial asociado ni una transición comercial válida. Los metadatos solo requieren una versión entera, sin exigir incremento. Esas comprobaciones viven en JavaScript del navegador. La cuenta también puede crear entradas de historial sin acreditar que correspondan a una transacción real.

**Por qué importa:** una petición directa con una sesión autorizada puede saltarse las restricciones de la interfaz, introducir pagos inventados, romper relaciones o reiniciar contadores. No es un acceso anónimo demostrado; es un problema de integridad y trazabilidad con sesión autorizada. Las transacciones y bloqueos del navegador no son una frontera de seguridad.

**Cómo se corregiría:** definir esquema, límites e invariantes por tipo en reglas, exigir versión/cambios consistentes y que registro e historial correspondan a la operación; si ciertas operaciones requieren ejecución de confianza, acordar antes su ubicación y alcance. Probar reglas reales con cuenta propia, cuenta ajena y datos inválidos en entorno aislado. La elección entre reforzar reglas y trasladar operaciones debe aprobarse; no se implementó ninguna.

### A02 — Alto — Revocar `panelAccess` no revoca el acceso a archivos de la misma forma

**Estado actual: corrección de acceso con sesión preparada y probada localmente; requiere revisión manual de enlaces con token y publicación autorizada.** Evidencia del diagnóstico original: `panel/storage.rules:6`, `panel/storage.rules:8`, `api/brand-file.js:16` y `api/brand-file.js:23`; contraste con `panel/firestore.rules:5`.

Firestore exige `panelAccess.enabled`; Storage exige autenticación y un UID fijo, pero no el permiso de acceso al Hub. La API de archivos valida la cuenta y delega en Storage sin consultar `panelAccess`.

**Por qué importa:** deshabilitar el acceso al Hub mediante ese documento no garantiza que la cuenta, todavía autenticada, pierda acceso a sus adjuntos. Deshabilitar la cuenta de Auth es otra medida distinta. No se revocó una cuenta real para probarlo.

**Cómo se corregiría:** acordar un único mecanismo de revocación y aplicarlo también al acceso y entrega de archivos; comprobarlo con un archivo ficticio antes/después de revocar. Revisar aparte los enlaces de descarga ya emitidos: un enlace con token de Storage puede requerir invalidación propia. No asumir que cambiar reglas invalida todos esos enlaces.

### A03 — Alto — Las reglas versionadas del CMS confían en cualquier cuenta autenticada

**Estado actual: restricción preparada y probada localmente; requiere revisión manual del UID, autorización administrativa y despliegue aprobado.** Evidencia del diagnóstico original: `firestore.rules:7`, `firestore.rules:13`, `firestore.rules:18`, `storage.rules:5` y `storage.rules:6`.

Las reglas de la raíz permiten escritura de contenido, catálogos e historial a cualquier `request.auth != null`; Storage permite además eliminación a cualquier cuenta autenticada. No hay lista de administradores ni claim de rol. La lectura pública de imágenes publicadas es esperable; el hallazgo es la amplitud de los permisos de escritura/eliminación.

**Por qué importa:** si se habilita o crea otra cuenta en ese proyecto y esas son las reglas activas, obtiene facultades de administración de contenido. El CMS y el Hub usan proyectos distintos, pero se sirven bajo el mismo sitio: alterar contenido ejecutable puede comprometer también la confianza del origen web. No se ha demostrado autorregistro habilitado, una cuenta atacante ni acceso a datos privados del Hub.

**Cómo se corregiría:** confirmar primero en qué proyecto está publicada cada regla, comprobar proveedores/creación de cuentas y limitar escrituras del CMS a administración explícita. Mantener separadas las reglas del Hub y del CMS; no reemplazar unas por otras. Añadir un procedimiento reproducible de despliegue, pues no hay `firebase.json`/`.firebaserc` que establezca aquí esa correspondencia.

### A04 — Alto — La copia del panel no cubre la recuperación integral del negocio

**Estado actual: exportación ampliada y cobertura documentada localmente; recuperación integral y respaldo del proveedor requieren revisión manual.** Evidencia del diagnóstico original: `panel/store.mjs:68`, `panel/store.mjs:74`, `panel/store.mjs:77`, `panel/admin.mjs:35`; colecciones en `marketing/automations.cjs:4` y `marketing/service.cjs:4`.

La exportación recoge `panelData` y sus adjuntos, pero no suscriptores, consentimientos, plantillas, automatizaciones ni trabajos de Marketing. La restauración es aditiva: recupera registros faltantes; no restaura versiones anteriores de registros existentes, todo el historial ni configuración/autenticación del proveedor. El propio panel indica que el respaldo automático está pendiente; la documentación lo distingue de la copia manual.

**Por qué importa:** el archivo llamado copia completa no constituye por sí solo una restauración completa tras pérdida o corrupción del entorno. No se verificó si el proveedor tiene actualmente backups/PITR o políticas de Storage.

**Cómo se corregiría:** concretar y documentar la cobertura de recuperación, incluir los datos de Marketing y verificar un ensayo aislado. Confirmar copias de Firestore y archivos por separado, retención, cifrado, ubicación y quién puede restaurar. Antes de activar cualquier servicio con coste, pedir autorización. Mantener la recuperación aditiva existente; no sobrescribir datos reales para probar.

### A05 — Medio — Crear proveedores está excluido de las reglas del Hub

**Estado actual: corregido y probado localmente; despliegue pendiente de autorización.** Evidencia del diagnóstico original: `panel/firestore.rules:18`, `panel/domain.mjs:8`, `panel/domain.mjs:55`, `panel/schema.mjs:12`.

El dominio, formularios y catálogo admiten `suppliers`, pero la lista de tipos permitidos en `allow create` lo omite. Con esas reglas, guardar un proveedor nuevo falla aunque los demás tipos funcionen. Las pruebas de persistencia simuladas no detectan esa discrepancia.

**Corrección propuesta:** incluir proveedores bajo el mismo esquema y autorización privados, con prueba de creación/edición y rechazo a otro UID. No ampliar genéricamente el permiso a cualquier tipo.

### A06 — Medio — Marketing tiene alcance global para cualquier cuenta habilitada

**Estado: pendiente de decisión sobre permisos. Evidencia:** `api/marketing.js:26`, `api/marketing.js:45`, `api/marketing.js:49`, `api/marketing.js:68`, `api/marketing.js:105`; `marketing/automations.cjs:28`.

El servidor verifica una cuenta Firebase y `panelAccess.enabled`, pero no un rol administrativo de Marketing. Listados de automatizaciones, suscriptores y plantillas son globales. Guardar/activar una automatización sí comprueba su `ownerUid`, pero listarla no. Una sonda sintética devolvió una automatización de `owner-B` sin filtro de propietario.

**Por qué importa:** el diseño actual declara propietaria única. Por eso no se afirma una filtración entre cuentas reales: no se comprobó que haya una segunda cuenta habilitada. Pero habilitar otra cuenta para su panel privado le daría lectura y determinadas acciones globales de Marketing, sin que su interfaz de roles lo advierta.

**Corrección propuesta:** preservar la política de propietaria única haciéndola explícita en el servidor, o aprobar un modelo de roles/alcances. Si los datos deben ser privados por cuenta, filtrar por propietario. Probar cuentas autorizada, ajena y revocada, sin enviar correos.

### A07 — Medio — Sesión persistente sin caducidad de inactividad de la aplicación

**Estado: pendiente de política de sesión. Evidencia:** `panel/store.mjs:9`, `panel/store.mjs:12`, `panel/store.mjs:13`; `panel/app.mjs:92`.

Se usa Firebase Auth sin configurar persistencia de sesión ni bloqueo por inactividad. La persistencia predeterminada del SDK web conserva la sesión tras cerrar el navegador. El ID token se obtiene desde JavaScript para Marketing; no es una cookie de sesión propia HttpOnly.

**Por qué importa:** quien use un equipo compartido puede dejar accesibles datos de clientes y finanzas tras cerrar una ventana. Esto no implica que el SDK almacene contraseñas en texto plano ni que la expiración corta del ID token cierre toda la sesión: hay renovación de credenciales.

**Corrección propuesta:** acordar si se permite recordar sesión, cuánto dura la inactividad y si exportar/restaurar requiere autenticación reciente. Implementar esa política sin prometer que atributos de cookies solucionan un flujo que usa Bearer. Verificar cierre, recarga, cambio de cuenta y revocación.

### A08 — Medio — El Hub no declara defensa contra enmarcado ni una CSP propia

**Estado: pendiente. Evidencia:** `vercel.json:6`, `vercel.json:22`, `panel.html:1`; contraste con CSP de la baja en `api/marketing.js:32`.

No hay `frame-ancestors` ni `X-Frame-Options` para el Hub en el código revisado. Tampoco una CSP de la aplicación. La consulta HTTP a `/panel` y `/panel.html` confirmó ausencia de ambos encabezados de enmarcado y de CSP en ese momento. Sí se observaron HSTS y `nosniff`.

**Por qué importa:** falta una barrera contra interfaz enmarcada para inducir clics y una defensa adicional ante inyección de scripts. No se demostró un XSS concreto ni se intentó ejecutar una operación por clickjacking.

**Corrección propuesta:** prohibir enmarcado del panel y diseñar una CSP compatible con los módulos/servicios realmente usados, verificando login, archivos y Marketing antes de endurecerla. No copiar una política que bloquee Firebase o cambie el diseño.

### A09 — Medio — Importes extremos aceptados producen totales fuera del entero seguro

**Estado: pendiente. Evidencia:** `panel/domain.mjs:11`, `panel/domain.mjs:12`, `panel/domain.mjs:32`.

`finite()` limita cada entrada a `1e12`, pero los productos y sumas de cantidades, precios, impuestos y centavos no verifican `Number.isSafeInteger`. La sonda con cantidad y precio permitidos de `1e12` produjo total `1e26`, no entero seguro.

**Por qué importa:** entradas equivocadas o importadas pueden introducir pérdida de precisión en dinero. No se afirma un error de redondeo en los importes cotidianos cubiertos por pruebas.

**Corrección propuesta:** acordar límites comerciales razonables y rechazar resultados no seguros en cálculos y persistencia, conservando centavos y coherencia entre total, PDF, pagos y estadísticas. Añadir pruebas de extremos y de fracciones habituales.

### A10 — Medio — Una tipografía admitida no puede restaurarse desde su copia

**Estado: pendiente. Evidencia:** `panel/store.mjs:52`, `panel/recovery.mjs:21`.

La subida acepta WOFF/WOFF2/OTF/TTF, pero la validación de archivos de la copia solo acepta imágenes, vídeos y PDF. Una copia sintética con `font/woff2` fue rechazada con «Un adjunto de la copia no es válido».

**Por qué importa:** recursos válidos de Marca pueden impedir recuperar una copia que los incluya.

**Corrección propuesta:** hacer coincidir tipos y límites de exportación/restauración con los de almacenamiento, validar el archivo y probar un ciclo completo con todos los tipos permitidos. No retirar tipografías ni recursos existentes.

### A11 — Medio — Un pedido cancelado bloquea la conversión de su cotización

**Estado: pendiente de confirmar política comercial. Evidencia:** `panel/domain.mjs:195`, `panel/domain.mjs:197`; contraste con comprobación de pedidos no cancelados en `panel/domain.mjs:87`.

Al convertir una cotización, se busca cualquier origen con estado distinto de `anulada`. Los pedidos se cancelan como `cancelado`, así que el pedido cancelado sigue bloqueando. Otra ruta del dominio sí excluye `cancelado`. La sonda sintética reprodujo el bloqueo.

**Por qué importa:** dos recorridos del mismo trabajo aplican criterios diferentes y pueden impedir recrear un pedido después de cancelarlo.

**Corrección propuesta:** confirmar primero si un pedido cancelado permite nueva conversión. Aplicar la misma regla en formulario y dominio, conservando antecedentes, anticipos y factura vinculada. No decidir por la propietaria qué documentos reemplazar.

### A12 — Medio — Cumpleaños se ofrece como disparador sin dato editable en Clientes

**Estado: pendiente de decisión. Evidencia:** `panel/automation-model.mjs:1`, `marketing/automations.cjs:301`, `panel/client-model.mjs:18`, `panel/client-model.mjs:23`, `panel/schema.mjs:5`.

El motor consulta `birthday` o `dateOfBirth`. El formulario/modelo actual de Clientes no captura ni persiste esos campos; rango de edad no permite obtener el día y mes. Clientes normales creados desde el Hub carecen del dato necesario. Puede funcionar con datos antiguos o cargados externamente; no se presupone que existan.

**Por qué importa:** puede activarse un flujo aparentemente completo que no encuentre destinatarios de cumpleaños.

**Corrección propuesta:** acordar cómo se obtiene voluntariamente ese dato y cómo se comunica su ausencia. Conservar la función; no inventar fechas ni añadir campos de datos personales sin aprobación.

### A13 — Medio — El histórico acumulado puede detener el barrido de Marketing

**Estado: pendiente. Evidencia:** `marketing/automations.cjs:10`, `marketing/automations.cjs:18`, `marketing/automations.cjs:274`, `marketing/automations.cjs:314`, `marketing/firestore.cjs:108`.

Las consultas acumulan colecciones enteras y lanzan error tras 5.000 registros. Métricas y `drain()` cargan trabajos históricos, incluidos terminados. Con 5.001 trabajos ficticios terminados, la consulta falló. La lectura de eventos del Hub tiene un límite similar.

**Por qué importa:** alcanzar un volumen histórico detiene tareas de barrido/consulta en vez de procesar por lotes. No significa que toda entrega ya programada en Cloud Tasks se detenga; esas rutas tienen su propio procesamiento.

**Corrección propuesta:** consultas/lotes con cursores y selección por estado/fecha; definir conservación de histórico sin eliminar consentimientos o entregas arbitrariamente. Probar más de 5.000 trabajos sin envíos reales.

### A14 — Medio — Las acciones y fallos importantes de Marketing no tienen auditoría completa

**Estado: pendiente. Evidencia:** `marketing/automations.cjs:39`, `marketing/automations.cjs:54`, `marketing/automations.cjs:80`, `marketing/service.cjs:77`, `marketing/service.cjs:98`, `api/marketing.js:221`.

El estado de flujos conserva propietario/fechas y las entregas guardan resultados, pero no hay un historial inmutable de quién cambió cada versión, pausó, editó un suscriptor o hizo pruebas. Algunos errores se absorben para reintento o se devuelven genéricamente sin correlación visible. El historial de `panelData` no cubre estas colecciones de Marketing.

**Por qué importa:** investigar un cambio o fallo de envío puede requerir reconstrucción manual y no permitir distinguir cuenta, versión y operación. No se afirma que Vercel/Google carezcan de sus propios logs; no se inspeccionaron.

**Corrección propuesta:** registro mínimo de acciones y fallos con ID de correlación, actor y versión, sin secretos ni cuerpo de correos. Confirmar antes la retención y el acceso a logs del proveedor.

### A15 — Medio — El frontend de pruebas y producción apunta al mismo proyecto de datos

**Estado: pendiente y requiere revisión manual de entornos. Evidencia:** `panel/firebase-config.mjs:5`, `panel/store.mjs:9`, `marketing/firestore.cjs:1`; variables en `marketing/tasks.cjs:5`.

El proyecto Firebase del navegador y el backend de Marketing está fijado en código. No hay selección de proyecto por entorno ni emulador en la aplicación. Una preview que cargue ese frontend puede operar sobre el mismo Hub real si se inicia sesión con una cuenta habilitada. Las pruebas Node, en cambio, usan simulaciones.

**Por qué importa:** «URL de prueba» no equivale a datos aislados. La disponibilidad de secretos por entorno, los dominios autorizados y permisos federados podrían restringir parte del acceso, pero no se verificó su configuración.

**Corrección propuesta:** definir un aislamiento explícito o una política que impida pruebas de escritura con las cuentas de producción en previews. No crear proyectos/servicios nuevos sin autorización. Verificar que staging no envíe correo ni programe tareas reales.

### A16 — Medio — Quedan workflows temporales que escriben el repositorio, sin una puerta de pruebas del Hub

**Estado: pendiente y requiere revisión manual de GitHub. Evidencia:** `.github/workflows/bust-subpage-runtime-cache.yml:7`, `.github/workflows/bust-subpage-runtime-cache.yml:33`, `.github/workflows/cms-hotfix-deploy-pulse-2118.yml:40`; conjunto de `.github/workflows`.

El repositorio conserva workflows de reparaciones puntuales con `contents: write` y comandos `git push`; algunos apuntan a `main`. Se activan por sus rutas o manualmente según cada archivo. No se encontró en esos workflows una ejecución de la suite `tests/*.test.mjs` como requisito previo del Hub.

**Por qué importa:** siguen existiendo mecanismos temporales capaces de reescribir/publicar código al activarse. Que hoy se hayan ejecutado 210 pruebas manualmente no asegura que los siguientes cambios las ejecuten. No se afirma que hayan corrido ni que actualmente eludan protecciones de rama: eso requiere revisar GitHub.

**Corrección propuesta:** inventariar qué tareas están completadas, acordar deshabilitación/archivo de las que ya no correspondan y fijar validaciones reproducibles antes de integrar. No eliminar workflows ni cambiar permisos sin autorización.

### A17 — Bajo — `/panel.html` no recibe las mismas cabeceras que `/panel`

**Estado: pendiente. Evidencia:** `vercel.json:8`, `vercel.json:16`, `panel.html:5`.

La ruta directa `/panel.html` queda fuera de las dos reglas de cabeceras privadas. HTTP confirmó diferencia de caché y ausencia de `X-Robots-Tag` en esa ruta. El HTML conserva meta robots, y la autenticación de datos sigue siendo independiente.

**Por qué importa:** hay dos entradas al mismo Hub con políticas distintas. Esto no es un bypass de autenticación y `noindex` no es una medida de control de acceso.

**Corrección propuesta:** redirigir la entrada alternativa o asignarle las mismas cabeceras y comprobar ambas rutas.

### A18 — Bajo — La búsqueda puede ocultar todas las filas sin mostrar el mensaje vacío

**Estado: pendiente. Evidencia:** `panel/automation-editor.mjs:105`, `panel/automation-editor.mjs:339`, `panel/automation-editor.mjs:342`.

El mensaje vacío se genera al renderizar la lista; la búsqueda posterior solo cambia `row.hidden`. Si había registros y el término no coincide con ninguno, todas las filas quedan ocultas y no se crea el mensaje. El filtro de estado sí vuelve a renderizar y muestra el mensaje. El código actual conserva esta diferencia.

**Por qué importa:** el usuario puede confundir ausencia de coincidencias con carga incompleta. No compromete datos.

**Corrección propuesta:** compartir el cálculo/renderizado del estado vacío entre búsqueda y filtro, manteniendo búsqueda, foco y mensaje centrado.

## Cobertura por sección y permisos

Las secciones siguientes no tienen endpoints comerciales propios: comparten `panelData/{uid}` y las reglas de Firestore. Es incorrecto exigir una API Node inexistente para cada pantalla o considerar que ocultar el menú protege esos datos.

| Sección | Fuente revisada y frontera real | Verificación y límite |
|---|---|---|
| Inicio | `panel/home-model.mjs`, `panel/app.mjs`; registros privados | Pruebas de resúmenes y período. Sin prueba UI anónima independiente de la sesión real |
| Clientes | `panel/client-model.mjs`, `panel/domain.mjs`; Firestore | Pruebas de formulario/duplicados/relaciones; reglas por UID revisadas |
| Ventas | `panel/sales-editor.mjs`, `panel/domain.mjs`, `panel/pdf.mjs` | Pruebas de versiones, importes, cobros, PDF y guardado simulado |
| Pedidos | `panel/order-editor.mjs`, `panel/order-state.mjs`, dominio | Pruebas de progreso, guardado, anticipos y vínculos; A11 |
| Catálogo | `panel/catalog-editor.mjs`, `panel/catalog-cost.mjs`, dominio | Pruebas de costes, stock y guardado; discrepancia de proveedores A05 |
| Finanzas | `panel/finance*.mjs`, dominio | Pruebas de atomicidad simulada, fechas, pago/reembolso, saldos y CSV; A01/A09 |
| Estadísticas | `panel/statistics.mjs`, modelos de ventas | Pruebas de períodos, comparación y exclusiones; no reconciliación de saldos reales |
| Contenido | `panel/content*.mjs` | Pruebas de publicaciones y relaciones; publicación a redes es manual |
| Agenda | `panel/agenda*.mjs` | Pruebas de recurrencia y relaciones |
| Administración | `panel/admin*.mjs`, `panel/recovery.mjs` | Pruebas de cobros de suscripción, conversión a DOP y recuperación; A04/A10 |
| Marketing/Automatizaciones | `api/marketing.js`, `marketing/*.cjs`, editor/modelo | Rechazo anónimo local y tres GET reales; pruebas con buzón/reloj ficticios; A06/A12/A13/A14 |

**Roles distintos:** no existen roles diferenciados implementados que se hayan podido ensayar como tales. La etiqueta «Propietaria» de Administración es texto fijo (`panel/admin.mjs:35`), no una prueba de autorización del servidor. Falta una matriz real con cuentas de prueba (sin permiso, propietaria, otra cuenta habilitada y revocada) contra reglas desplegadas y APIs. Se requiere revisión manual; no se usaron ni crearon credenciales ajenas ni se cerró la sesión de la propietaria.

## Controles observados y áreas sin defecto confirmado

- **Contraseñas:** el Hub delega en `signInWithEmailAndPassword`; no guarda la contraseña en Firestore. Firebase documenta scrypt modificado como valor habitual; el algoritmo y parámetros efectivos de este proyecto no se verificaron y requieren revisión manual. No exportarlos al informe.
- **2FA:** no hay enrolamiento ni resolución de `auth/multi-factor-auth-required` en el login actual. No se comprobó el estado de Identity Platform ni factores de la cuenta. Es viable según Firebase, pero habilitarlo sin adaptar/probar el login puede bloquear el acceso. Es una decisión pendiente, no una función añadida en esta fase.
- **Intentos/bloqueo:** no hay contador o bloqueo propio en la aplicación. Firebase tiene límites del proveedor; no se hizo fuerza bruta ni se concluye que no exista protección. Confirmar configuración, políticas y alertas de Auth manualmente.
- **Sesión:** `signOut` existe y el callback limpia el estado al quedar sin cuenta (`panel/app.mjs:476`). El adaptador verifica cambios de sesión durante operaciones y subidas. No se certificó el almacenamiento efectivo de credenciales en el navegador de la propietaria; no hay cookie HttpOnly propia que inspeccionar.
- **Recuperación:** `sendPasswordResetEmail` se llama con correo validado y mensajes generales (`panel/app.mjs:107`, `panel/store.mjs:14`). No se envió un enlace real. Plantilla, caducidad, dominio de acción, llegada del correo y resistencia a enumeración del proveedor requieren revisión manual.
- **Autenticación de Marketing:** aunque el código primero decodifica claims JWT, no confía solo en ese decode: consulta `accounts:lookup` y comprueba proyecto, UID y habilitación. No se registra como «JWT sin verificar» por omitir una biblioteca local. Vigencia/revocación con cuentas reales sigue pendiente.
- **CSRF:** los comandos administrativos revisados usan `Authorization: Bearer`, no una cookie que el navegador envíe automáticamente. Eso reduce el CSRF clásico sin necesitar inventar un defecto por falta de token CSRF. La suscripción pública exige Origin, y la baja exige su enlace firmado. Esto no protege frente a XSS, robo de token o clickjacking.
- **SQL/XSS:** no se usa SQL en estas rutas. Las vistas revisadas escapan texto; los correos validan bloques/enlaces y el PDF escapa delimitadores. Las pruebas de texto enriquecido pasan. No se demostró un XSS concreto en esos recorridos, ni se afirma haber probado todo dato posible. A01 mantiene importancia porque las reglas aceptan datos fuera del contrato del cliente.
- **Archivos:** rutas privadas con UUID, límite de tamaño y MIME tanto en adaptador como en reglas propuestas. `brand-file` limita identificador, no sigue redirecciones y fija `nosniff`. MIME declarado no prueba el contenido binario: el tratamiento de archivos maliciosos y enlaces de descarga debe verificarse con archivos ficticios en un entorno aislado. No se subieron ejecutables o archivos maliciosos a producción.
- **Dinero:** se usa DOP y centavos para operaciones comerciales; las suscripciones en moneda extranjera exigen tasa y generan gasto/pago en DOP. No se certifica contabilidad fiscal ni legalidad de documentos. Los PDF se identifican como sin comprobante fiscal; no se modificó esa decisión.
- **Automatizaciones:** normalización y límites de pasos/bloques, checks de activación, pausa, baja y verificación de estado antes del envío. Las pruebas cubren espera, reintentos y duplicación con reloj/buzón simulados. No se realizó envío real, inscripción, baja real ni activación. Que existan acciones de prueba autenticadas no las convierte en bypass público; sí deben tener permisos y auditoría claros.
- **Debug:** no se encontró en los módulos del Hub/API revisados un acceso de emergencia, clave administrativa literal o ruta de escritura anónima de prueba. Hay fixtures bajo `tests` y `.impeccable`, excluidos en `.vercelignore`. No se alteraron ni eliminaron. Los workflows puntuales quedan en A16.
- **Errores:** login usa mensajes generales y el manejador exterior de Marketing devuelve un mensaje genérico. Algunos errores de negocio exponen mensajes del módulo, pero no se observaron secretos ni trazas completas en las respuestas revisadas. La falta de diagnóstico correlacionable está en A14.

## Dependencias y secretos: alcance de la conclusión

El Hub importa Firebase web 10.12.2 directamente de gstatic; sus funciones Node usan módulos propios y bibliotecas estándar. El PDF es un escritor propio (`panel/pdf.mjs:1`), **no jsPDF**: no corresponde atribuirle CVE de esa biblioteca. El sitio/CMS usa React/ReactDOM 18.3.1 y Babel standalone 7.29.0 en su cargador (`support.js:1144`), con recursos locales/fallbacks CDN. No se encontró aquí un servidor React Server Components al que atribuirle sus vulnerabilidades específicas.

Se consultaron las fuentes oficiales enlazadas abajo. No se confirmó una CVE aplicable a los módulos identificados durante esta revisión. **Esto no equivale a un análisis completo de composición:** sin manifiesto/lockfile no es válido afirmar que `npm audit` dejó todo limpio; no se ejecutó ni se inventó ese resultado. Requiere revisión manual el inventario de los archivos `vendor`, su procedencia/integridad, dependencias transitivas, runtime Node de Vercel y boletines vigentes al corregir.

El escaneo histórico fue por patrones y con revisión de candidatos; no reemplaza la revisión del almacén de secretos de Vercel/Google/GitHub. Si en la revisión manual aparece una credencial privada real, corresponde revocarla/rotarla y revisar sus usos, sin imprimirla ni limitarse a borrarla del último commit. No se encontró evidencia que justifique afirmar que eso ya ocurrió.

## Requiere revisión manual antes del cierre

| Área | Acción concreta y evidencia a conservar |
|---|---|
| Reglas desplegadas | Exportar/consultar reglas actuales de Firestore y Storage de **cada** proyecto, comparar con sus archivos correctos y probar permisos con cuentas de prueba. No copiar reglas de la raíz al Hub |
| Auth | Confirmar algoritmo de hash sin divulgar parámetros, política de contraseñas, proveedores, autorregistro, MFA, dominios y protección de enumeración; ensayar login, cierre, cuenta revocada y recuperación |
| Matriz de roles | Acordar propietaria única o alcances distintos; comprobar GET/POST y acceso directo por UID, sin utilizar datos reales como fixture |
| IAM y secretos | Confirmar alcance mínimo de identidad federada, proveedor OIDC restringido al proyecto/entorno autorizado, permisos de Firestore/Cloud Tasks/Gmail, variables separadas por entorno y acceso de operadores; no copiar sus valores |
| Hosting/DNS/certificados | Confirmar proyecto/dominios correctos, registros DNS, certificado y renovación; una conexión HTTPS exitosa y HSTS observados no verifican todo lo anterior |
| Backups/restauración | Confirmar tareas y retención reales de Firestore y Storage, cobertura de Marketing, copia externa, responsable y ensayo de restauración sin tocar producción. No activar cargos sin autorización |
| Despliegue/GitHub | Revisar branch protection, permisos de Actions, workflows temporales y comprobaciones obligatorias; no inferir estas políticas de un `git push` exitoso |
| Logs/alertas | Verificar retención y acceso a logs de Auth/Vercel/Google, fallos de colas, consumo y alertas; incluir simulación de fallo sin enviar correos |
| Datos personales | `panel/schema.mjs:5` y `panel/client-model.mjs:23` guardan contacto, documento fiscal/identidad, dirección, edad, género, intereses y observaciones. Justificar finalidad y necesidad de campos opcionales, retención y acceso; no borrar campos ni datos sin decisión de la propietaria |
| Adjuntos | Ensayar tipo/tamaño real, autorización tras revocar, URLs con token, archivos dañados y restauración por tipo; no asumir que una copia de Firestore contiene los archivos |
| Recorrido real aislado | Cliente → cotización → aceptación → pedido/factura → anticipo/pago → entrega → finanzas/estadísticas; incluir cancelación, devolución, dos pestañas y caída de red. Repetir Agenda/Contenido/Administración. Marketing con buzón bloqueado o destinatario ficticio, sin activar producción |

## Fuentes primarias consultadas

- [Persistencia de Firebase Auth](https://firebase.google.com/docs/auth/web/auth-state-persistence): documenta la persistencia local predeterminada; respalda A07, no verifica la sesión de un dispositivo concreto.
- [Importación de usuarios y hashes Firebase](https://firebase.google.com/docs/auth/admin/import-users): explica scrypt modificado; los parámetros efectivos del proyecto quedan pendientes.
- [TOTP MFA en la web](https://firebase.google.com/docs/auth/web/totp-mfa) y [límites de Authentication](https://firebase.google.com/docs/auth/limits): capacidades y límites del proveedor, sin asumir que una configuración esté activada.
- [Avisos de seguridad del SDK Firebase](https://github.com/firebase/firebase-js-sdk/security/advisories) y [notas de versiones](https://firebase.google.com/support/release-notes/js): fuentes para inventario; ausencia de un aviso en una lista no certifica toda la cadena de dependencias.

## Punto de parada de Fase 1 (histórico)

**Fase 1 terminada. No se inició la Fase 2.** Todos los hallazgos continúan pendientes o requieren revisión manual según su ficha. Este informe no está publicado ni se modificó código de aplicación durante la auditoría.

Esperar «Aprobado» e indicación de qué IDs corregir. Antes de cada corrección aprobada se anunciará archivo y cambio; se verificará sin alterar diseño, retirar funcionalidades, instalar bibliotecas ni enviar correos por iniciativa propia. Las decisiones de comportamiento, permisos o servicios con coste se consultarán antes de implementarlas.

## Fase 2 — Tanda 1, 26 de noviembre de 2026

### Alcance aprobado y decisiones

Se aprobaron exclusivamente A03, A05, A01, A02 y A04. La propietaria confirmó que el CMS debe quedar limitado a su cuenta actual, autorizó herramientas de pruebas locales y eligió **refuerzo limitado para A01, manteniéndolo pendiente**. No se trasladaron operaciones a un servidor, ni se añadió infraestructura. Las tandas 2 y 3 siguen sin aprobar.

No se tocó producción para probar. Tampoco se crearon permisos, cuentas ni documentos administrativos reales, ni se activaron respaldos con coste. No hubo envíos de Gmail, activaciones de automatizaciones, despliegues de reglas, publicación web ni integración en `main`. Se preservaron los cambios anteriores en `cms.js`, `panel.html` y `panel/login.css`.

### Cambios preparados

| ID | Estado local | Qué cambió | Qué falta para cerrar |
|---|---|---|---|
| A03 | Preparado y probado; requiere revisión manual | Reglas de raíz exigen `cmsAccess/{uid}.enabled`; el cliente no puede concederse permisos. Storage consulta la misma lista; lectura pública publicada conservada. Configuraciones CLI separadas en `firebase.cms.json` y `firebase.hub.json` | Comparar reglas publicadas por proyecto; verificar UID del CMS, habilitar exclusivamente esa cuenta con autorización y coordinar el despliegue. No se copió el UID del Hub al CMS |
| A05 | Corregido localmente; publicación pendiente | `suppliers` admitido; creación/edición propias verificadas, cuentas ajenas/anónimas y tipo inválido rechazados | Autorización de despliegue |
| A01 | **Pendiente; refuerzo limitado aprobado preparado** | Esquema base de registros, esquema cerrado de pagos/movimientos, pagos en centavos enteros positivos y seguros, versión inicial 1 y avance exactamente uno, contadores sin retroceso, recibo nuevo de operación con UID y versiones. Cada registro escrito exige su valor anterior y posterior en ese recibo. `panel/store.mjs` prepara el contrato también al recuperar | No se recalculan saldos, reembolsos acumulados ni todas las relaciones/transiciones en reglas. Tampoco se recorren todas las entradas declaradas en el recibo para garantizar que se escribieron: pueden declararse entradas adicionales. Requiere diseño posterior; no se marca corregido integralmente |
| A02 | Acceso con sesión corregido localmente; requiere revisión manual | `panel/storage.rules` exige `panelAccess.enabled` además del UID propietario; `api/brand-file.js` comprueba ese permiso antes de acceder a Storage | Revisar permiso de consulta entre Storage y Firestore y sus lecturas facturables. Examinar los enlaces de descarga con token ya emitidos: no quedan invalidados por este cambio ni se deben romper los usados en correos sin decisión expresa. Despliegue no autorizado todavía |
| A04 | Exportación ampliada y documentada; requiere revisión manual | Copia existente añade seis colecciones completas de Marketing por páginas, incluyendo consentimientos, bajas y entregas. API de solo lectura autenticada; falla ante páginas incompletas o cambio de sesión. Guía en `docs/recuperacion-hub.md` | La lectura de Marketing es secuencial, no una instantánea global. Restauración administrativa de Marketing y ensayo integral del proveedor pendientes. No se restauran automáticamente flujos/trabajos, no se reencolan mensajes y no se activaron servicios de pago |

Los registros existentes se siguen leyendo sin migración. Para escribir bajo las reglas nuevas se necesita el cliente compatible con `operationId` y `history.version`. **No desplegar reglas sin coordinar la versión del cliente y la recarga de pestañas antiguas.** Procedimiento y correspondencia de proyectos: `docs/despliegue-reglas.md`.

Las cantidades negativas/fraccionarias de inventario se conservaron; los importes enteros positivos se aplican a pagos almacenados en centavos. Los demás documentos mantienen su representación monetaria actual. El esquema base no sustituye la validación completa del contenido de cada sección. No se adelantaron correcciones de A09, A10, A11 ni de otros IDs fuera de alcance.

### Verificación local de la tanda

- Suite existente más pruebas añadidas: **219 pruebas Node superadas**, sin fallos. Incluye persistencia atómica, pestaña obsoleta, cambios de sesión, pagos, suscripciones administrativas, copia de Marketing, API de archivos y regresión puntual de A19.
- CMS: **5 pruebas superadas en emuladores reales de Firestore/Storage**. Cuenta administradora simulada, otra cuenta, sin sesión, protección de la lista de acceso, lectura pública, historial privado y revocación.
- Hub: **14 pruebas superadas, cero fallos**, después de la corrección puntual de A19 autorizada expresamente. Las pruebas de reglas incluyen proveedores, permisos propios/ajenos/anónimos, MIME/tamaño, revocación, pagos inválidos, cantidades fraccionarias/negativas, versiones, actor, correspondencia antes/después, falta de recibo y una escritura atómica de 400 registros.
- Los intentos inválidos producen `PERMISSION_DENIED` de forma esperada. Esos rechazos son parte de las pruebas, no accesos reales ni cambios de producción.
- Se añadieron pruebas de integración que cargan el `panel/store.mjs` real y usan el SDK contra el emulador. Pasaron la escritura sobre metadatos anteriores sin `operationId`, la factura creada manualmente con pago, compras/inventario, ingreso independiente, configuración y recuperación aditiva. La prueba cotización → pedido/factura → pago/reembolso descubrió A19 y ahora **pasa completa**, sin omitirla ni convertirla en un fallo esperado. La factura convertida no contiene `stage`, el pedido conserva `pendiente` y los valores `undefined` en otros campos siguen siendo rechazados por el SDK.
- Pruebas de la exportación: ruta sin sesión rechazada, cuenta autorizada y permiso comprobado, paginación, lista cerrada de colecciones, fallo/cursor repetido y cambio de cuenta. Las peticiones a proveedores están simuladas; se rechaza cualquier destino distinto de los expresamente previstos y no se llama a Gmail ni Cloud Tasks.
- Las pruebas no certifican contraseñas, MFA, configuración del proveedor Auth, reglas actualmente publicadas ni recuperación integral del proveedor. No se inició sesión ni se escribió con una cuenta real.

Herramientas y ejecución: `tests/firebase/README.md`. Java y cachés quedan en `.tools/`, excluido de Git y Vercel; las dependencias de pruebas se fijan con lockfile bajo `tests/firebase/`. La web conserva su SDK 10.12.2 y su tecnología existente.

### A19 — Medio — La conversión de cotización a factura contiene un valor no persistible

**Estado: corregido localmente tras autorización puntual expresa; publicación pendiente. Evidencia:** `panel/domain.mjs:198`, contrato de escritura de `panel/store.mjs:43`; regresión en `tests/panel-domain.test.mjs` y recorrido completo en `tests/firebase/rules.test.mjs` con SDK y emulador reales.

En el diagnóstico, `convert` asignaba `stage: undefined` al crear una factura. Firestore rechazaba ese objeto con `invalid-argument` antes de evaluar las reglas. El mismo valor aparecía también en la versión base anterior a la tanda; no lo introdujo el refuerzo de reglas. Las simulaciones previas aceptaban el objeto y no detectaban la incompatibilidad.

**Por qué importa:** bloquea convertir una cotización aprobada en factura desde ese recorrido, aunque el cálculo del dominio sea válido. No implica datos parcialmente guardados: la transacción se rechaza.

**Corrección realizada:** se omite `stage` exclusivamente al convertir a factura, incluido un posible valor heredado de la cotización, y se mantiene `stage: pendiente` para pedidos. La cotización original no se modifica por esta omisión. No se habilitó una omisión global ni `ignoreUndefinedProperties`. La propietaria aprobó explícitamente esta corrección adicional; no se amplió el alcance a otros hallazgos.

La Fase 1 registró 18 hallazgos. A19 es un hallazgo adicional de riesgo medio, identificado al usar el emulador y corregido con una modificación acotada y pruebas de regresión. El total de comprobaciones de esta preparación es **238 superadas**: 219 generales, 14 Hub y 5 CMS.

### Publicación y trabajo pendiente

Las reglas quedan **sin desplegar** hasta autorización expresa. No se declara producción preparada ni se cierran los pendientes manuales por haber pasado pruebas locales. Para publicar deben coordinarse reglas, permiso CMS verificado, cliente compatible y revisión de costes de consultas entre servicios. No se realizaron acciones correspondientes a las tandas 2 y 3.

Plan escrito solicitado: `docs/plan-despliegue-tanda-1.md`, con creación del permiso CMS antes de las reglas, orden de código/reglas del Hub, pestañas abiertas, verificaciones, reversión, costes y resumen por archivo. **No se creó ningún commit de la tanda, no hubo push ni integración en `main`.** La rama de trabajo sigue siendo `codex/auditoria-tanda-1`.

### Revisión previa a autorización de despliegue

Respuestas completas en `docs/respuestas-previas-despliegue-tanda-1.md`. Se construyó un árbol candidato limpio desde HEAD, sin los cambios previos de `cms.js`, `panel.html`, `panel/login.css` ni prototipos. Pasaron nuevamente las 238 pruebas completas; tres pruebas públicas adicionales verificaron el `cms.js` original con reglas nuevas, sin sesión y con cuenta no administradora, para nueve páginas de contenido, nueve catálogos y Storage público. Las 219 generales también pasaron con red real bloqueada, sin intentos de conexión registrados. No se creó un commit candidato ni se publicó esa copia.

Se rectificó el plan: H3 ficticio solo en emuladores. La conversión a factura consume FAC incluso en borrador; anular no libera el consecutivo. El borrador no suma ingresos/cuentas por cobrar/ventas confirmadas sin emisión o pago, pero permanece en listados, CSV según filtros, copias e historial y afecta el indicador de cotizaciones activas. No se probará con documentos ficticios en producción.

Las lecturas públicas identificadas del CMS son compatibles con las reglas preparadas. El Google Apps Script externo del formulario Contacto no está en el repositorio: su comportamiento interno y posible acceso a Firebase requieren revisión manual antes de confirmar ese extremo a extremo. No se envió Contacto ni una suscripción real. Tampoco se ha certificado ni alterado el estado de trabajos Marketing ya programados en producción.

</details>

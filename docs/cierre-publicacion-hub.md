# Cierre del Hub y publicación pendiente

## Cierre completado — 28 de noviembre de 2026

**100 % del alcance de cierre acordado para el Hub.** Publicación y limpieza ejecutadas, guardado real de configuración comprobado, archivos conservados/descargados y respaldo recuperable verificado. Diseño y funciones conservados; sin correos ni automatizaciones activados para probar.

La propietaria delegó el criterio tras conocer las cuatro protecciones concretas de main. Se activaron y releyeron: `hub-tests` obligatorio, rama actualizada antes de integrar, exigencia también a administradores, borrado y push forzado deshabilitados. A16 queda cerrado para este alcance. El rechazo inicial de revisión automática quedó resuelto con esa decisión posterior; no se eludió.

Las menciones inferiores a autorización pendiente son antecedentes anteriores a esta confirmación. A02 conserva la excepción explícita de seis enlaces; CMS y mejoras opcionales fuera del alcance no se presentan como trabajo pendiente del cierre del Hub. «Listo para usar» no constituye una garantía de cero errores futuros.


## Publicado y verificado — 28 de noviembre de 2026

La propietaria autorizó publicación y limpieza. **El Hub está publicado y el inicio limpio comprobado en producción.** Commit `c0cd7563f845cd3ba1f276237dc8b90856b6b035`, Vercel `dpl_5JLtJWpjtJr664PvzBbDxh2dskCR` READY, dominio oficial confirmado. Suite completa GitHub en success antes de integrar; 394 pruebas locales superadas.

Se eliminaron atómicamente 84 documentos de trabajo, se conservaron acceso/configuración y seis archivos originales, y se inicializaron contrato financiero 2 y consultas esquema 2. Guardado real de configuración confirmado desde la interfaz sin inventar ventas: versión 45, una entrada legítima de historial administrativo, cero registros de negocio y cuatro contadores en cero. Imágenes/PDF descargados correctamente; acceso sin autenticación ni token rechazado. Sin correos enviados ni automatizaciones activadas para probar. Reglas CMS, cambios previos ajenos y prototipos no publicados.

[Informe de publicación y estado por hallazgo](publicacion-hub-20261128.md). A16 conserva únicamente la autorización pendiente para proteger permanentemente main: la revisión automática rechazó añadir esas restricciones sin confirmación exacta. El workflow ya está publicado y funciona. No se afirma protección de rama ni cierre de esa decisión todavía. Esta actualización sustituye los estados inferiores de «sin publicar», «limpieza pendiente» y «98 %», que se conservan como antecedentes.


28 de noviembre de 2026. Este documento sustituye la secuencia de migración de datos antiguos para el inicio limpio autorizado. No autoriza ni acredita una publicación.

## Decisión y límite del trabajo

La propietaria autoriza vaciar los registros de trabajo actuales, incluidos los de Marketing. Se conservan acceso, configuración, marca, secciones, funciones e integraciones. Los archivos originales de Storage se conservan: incluyen recursos de marca y los seis enlaces cuya conservación fue aprobada. No se borran archivos por deducción ni se revocan tokens.

La limpieza real se coordina con la publicación; todavía no se ejecutó sobre la base original. No tiene sentido migrar los saldos e historiales ficticios que se decidió descartar. La copia cifrada para USB y otras ampliaciones de recuperación quedan fuera de este cierre; no se presentan como requisitos nuevos para publicar.

## Evidencia final

- Candidato limpio de HEAD `548c8ee0aae23784b218e9fa8ea229d27552cca1`, con archivos seleccionados de la auditoría. Excluye los cambios previos de `cms.js`, `panel.html`, `panel/login.css` y los prototipos ajenos. Manifiesto local: `.tools/candidate-final-manifest.json`.
- **394 pruebas superadas:** 336 generales, 26 de reglas/recorridos Hub, 18 de contrato financiero, 5 CMS, 5 recuperación (una de preparación y cuatro de restauración) y 4 de archivos. Cero fallos. Tras el último ajuste del inicio limpio se repitieron las 336 generales y las 18 financieras; las otras suites no tuvieron cambios de código.
- Restauración real del respaldo nativo a `hub-audit-restore-20261128`: operación terminada, 86 documentos iguales a los originales, cero diferencias. Snapshot del respaldo: 28 de noviembre, 16:29:27 UTC; identificador `434c1ac1-388f-461d-9524-0e01be35f1a9`.
- Ensayo real de inicio limpio únicamente sobre esa copia: 84 documentos eliminados, configuración y acceso conservados, registros de trabajo vacíos, cuatro contadores en cero y contrato financiero 2. Los 86 documentos originales se comprobaron sin cambios. El ensayo cloud utilizó marcador de consultas aún no listo; la inicialización definitiva `ready=true/phase=2` se verificó después en emulador, condicionada en producción a backend nuevo y solicitudes antiguas terminadas.
- Recorrido SDK/emulador desde el estado vacío: cliente, cotización, aprobación, conversión a factura, emisión y cobro; primeros números COT0001/FAC0001 y saldos correctos. No se crearon operaciones ficticias reales.
- Respaldos automáticos activos; primera recuperación de archivos comprobada por bytes/SHA-256, Firestore restaurado a otra base. Calendario de archivos a las 05:00 de Santo Domingo, sin depender de la computadora. Estimación anterior USD 0,15–0,18/mes, variable; no es tope ni factura. La restauración aislada añade un costo puntual y almacenamiento/lecturas de prueba.
- Producción y `origin/main` se verificaron en SHA `548c8ee...`, despliegue Vercel `dpl_39WUJYjWnV3Z11DUwDVkDvjkSWpx` READY. El `main` local `d6ddb3a...` está atrasado y no representa la publicación actual.

No hubo commit, push, integración, publicación de reglas del Hub/CMS, despliegue web, correos ni tareas de Marketing disparadas para estas pruebas.

## Única ventana de publicación, después de autorización

1. Confirmar autorización para publicar el candidato y ejecutar la limpieza ya aprobada. Registrar las reglas actualmente publicadas y conservar el despliegue anterior. Verificar respaldo READY y configuración/identidad correctas, sin copiar secretos a Git.
2. Cerrar las pestañas del Hub en todos los dispositivos y mantener la ventana sin escrituras. Comprobar que no hay procesos de Marketing ni solicitudes antiguas en curso antes del vaciado. No probar enviando correos ni activar automatizaciones. Si no se puede garantizar el cierre de esas escrituras, detener el vaciado y resolver ese bloqueo concreto; no borrar mientras se siga escribiendo.
3. Preparar el commit selectivo desde el candidato y publicarlo en la rama de trabajo. Exigir suite verde antes de integrar; comprobar la política real de protección de rama y permisos de Actions. No subir el árbol completo, prototipos o los tres cambios ajenos excluidos. No crear PR sin autorización específica.
4. Integrar y verificar cliente/backend compatibles en el despliegue oficial READY. Mantener las pestañas cerradas y sin operaciones durante la coordinación. Verificar que el nuevo backend escribe el esquema 2 y que terminaron las solicitudes antiguas.
5. Publicar exclusivamente las reglas del Hub con proyecto explícito: `firebase deploy --config firebase.hub.json --project lifedecoart-hub --only firestore:rules,storage`. Revisar antes el permiso existente de Storage para consultar Firestore; no otorgar permisos nuevos por deducción. No publicar reglas CMS ni cambiar su documento de acceso.
6. Obtener inventario privado fresco de la base original y revisar el plan de `scripts/hub-fresh-start.mjs`. Contrastar su huella y alcance con la autorización. Ejecutar solo desde Cloud Shell con identidad propietaria, respaldo READY y las confirmaciones explícitas del operador `--apply --allow-live-reset --backend-ready --authorization RESET_TEST_DATA_KEEP_STRUCTURE`, además de snapshot, UID, proyecto, base, digest y respaldo verificados. No usar el inventario antiguo del ensayo. El módulo compara versiones y realiza una transacción única; si hubo cambios, aborta, sin reintentos ciegos ni borrados parciales. Después comprobar otra vez ausencia de registros de trabajo: documentos nuevos no incluidos en el inventario deben investigarse, nunca borrarse automáticamente.
7. Abrir una pestaña nueva, recarga completa e inicio de sesión. Verificar secciones/diseño, listas vacías, configuración de marca, lectura de imagen y descarga de adjunto, permisos y cabeceras. Mantener desactivados los flujos de Marketing. La prueba financiera completa queda en emulador; el primer registro real debe ser trabajo auténtico, no una factura ficticia que consuma numeración.
8. Dar el cierre: enlace oficial, commit publicado, despliegue READY y resultados de las verificaciones. Si falla una comprobación, informar y corregir dentro de la misma ventana, sin declarar el Hub listo.

## Reversión y alcance de la garantía

Antes de activar el nuevo contrato o guardar datos nuevos, se puede volver al despliegue anterior registrado y a sus reglas compatibles, con la ventana cerrada. Después del vaciado/contrato nuevo no se instalan reglas antiguas ni se restaura el respaldo sobre datos reales nuevos: mantener las escrituras detenidas y reparar con un cliente compatible. Los registros descartados están en el respaldo; su restauración se haría primero a otra base, como ya se ensayó. No se promete un tiempo fijo para una reversión que depende del punto alcanzado.

La preparación local está terminada para este alcance. El cierre en producción requiere publicar y pasar las comprobaciones del paso 7. Eso es lo que falta; no otra ronda indefinida de auditoría. «Listo para usar» significa correcciones verificadas y recuperación comprobada, no prometer ausencia absoluta de errores futuros.

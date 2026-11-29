# Hub publicado e inicio limpio verificado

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


28 de noviembre de 2026, America/Santo_Domingo. La propietaria autorizó expresamente publicación y limpieza («Sí, ambos») y posteriormente la lectura mínima de Firestore para el agente administrado de Storage.

## Resultado operativo

- Web oficial: https://lifedecoart.com/panel
- Commit integrado por avance normal de la rama de trabajo a `main`: `c0cd7563f845cd3ba1f276237dc8b90856b6b035`. Sin push forzado ni PR.
- Despliegue de producción Vercel: `dpl_5JLtJWpjtJr664PvzBbDxh2dskCR`, **READY**, alias oficial confirmado. URL del artefacto: `life-deco-3jyuzkwl8-lifedecoartcom.vercel.app`.
- Suite completa en GitHub: [Hub tests, ejecución 46192998381](https://github.com/melanilino/life-deco-art/actions/runs/46192998381), terminada en **success** antes de integrar. Candidato local: 394 pruebas superadas; GitHub completó todas las etapas de la misma suite.
- No se publicaron los cambios previos ajenos de `cms.js`, `panel.html`, `panel/login.css` ni los prototipos. No se publicaron reglas ni cambios de acceso del CMS.

## Reglas, acceso y limpieza ejecutados

Se guardaron las reglas previas y se confirmó el respaldo nativo READY antes de cambiar la base. Se cerró la ventana de escrituras deshabilitando temporalmente el documento de acceso existente, sin cambiar Firebase Authentication ni sus credenciales. Se verificó ausencia de automatizaciones activas y de colas en `us-east1`; no se hicieron invocaciones de envío o procesamiento para probar.

Las reglas publicadas son exactamente las del commit verificado:

| Recurso del Hub | Ruleset publicado |
|---|---|
| Firestore | `projects/lifedecoart-hub/rulesets/2dd15f33-5474-47d4-bcc9-f401d328f38f` |
| Storage original | `projects/lifedecoart-hub/rulesets/71d62e09-1bd6-4169-82b5-cc6df14210f2` |

El permiso entre servicios, autorizado por la propietaria, se concedió únicamente a `service-958803398471@gcp-sa-firebasestorage.iam.gserviceaccount.com`, agente administrado ya existente. Se comprobó que `roles/firebaserules.firestoreServiceAgent` contiene **solo `datastore.entities.get`**. La política se actualizó conservando sus vínculos y etag; no se otorgaron Owner, Editor, creación, modificación, borrado ni acceso a otro proyecto. Referencia oficial: https://firebase.google.com/docs/rules/manage-deploy#manage_permissions_for_cross-service_cloud_storage_security_rules.

Con el nuevo backend READY y las escrituras anteriores detenidas, se obtuvo inventario privado fresco de 86 documentos. `scripts/hub-fresh-start.mjs` eliminó **84 documentos de trabajo** mediante un único commit atómico de 86 escrituras con precondiciones de versión. Se conservaron acceso y configuración; se inicializó contrato financiero 2 y consultas de Marketing esquema 2 listo. La versión pasó de 43 a 44; los cuatro contadores quedaron en cero. El acceso original se restableció y se comprobó igualdad de todos sus campos.

Los seis archivos originales de Storage se conservaron, según la excepción aprobada de enlaces; no se borraron objetos ni tokens. Al vaciar los registros de recursos, sus fichas de prueba dejan de aparecer en las listas del Hub. La configuración de marca guardada se conservó. No se afirma que se conservaron fichas que fueron incluidas en el vaciado autorizado.

## Comprobaciones posteriores

- Apertura de la web oficial con la sesión propietaria existente: Inicio, Clientes, Finanzas, Configuración, Marca, Suscriptores y Automatizaciones cargan. No se extrajeron tokens de sesión ni se solicitó contraseña. No equivale a un nuevo inicio de sesión introduciendo credenciales.
- Inicio y Finanzas muestran cifras en cero; Clientes y Suscriptores muestran cero registros. Sin ventas, facturas, pagos o numeración ficticios en producción.
- Guardado real desde Configuración → Información del negocio → Editar → Guardar, manteniendo los valores mostrados. La interfaz confirmó «Cambios guardados». Lectura administrativa posterior: versión **45**, contrato 2, cuatro contadores cero y **cero registros de negocio**. Queda una entrada de historial administrativo y sus metadatos de operación legítimos; no se borraron para ocultar la verificación.
- El nombre del negocio y `marketingBrand` coinciden con los valores previos. El guardado puede normalizar campos vacíos del formulario, sin cambiar su significado.
- No existen automatizaciones ni suscriptores almacenados. La interfaz puede mostrar «Bienvenida a la comunidad» en borrador: es la plantilla inicial virtual que ya proporciona la aplicación, no una automatización activada ni un registro reintroducido durante la prueba.
- Se descargaron en memoria los seis objetos mediante sus enlaces conservados: tres PNG, un PDF y dos tipografías, **209.381 bytes**. Tamaños y firmas PNG/PDF válidos. Las seis solicitudes al mismo objeto sin autenticación ni token recibieron 403. No se imprimieron tokens ni contenido de archivos. Esta prueba valida los enlaces antiguos; no se presenta como una prueba del flujo completo de carga/descarga de un adjunto nuevo con credenciales recién introducidas.
- El dominio oficial sirve el nuevo cliente con `financialWriter` y persistencia de sesión. `/panel` responde 200, `Cache-Control: no-store`, `X-Frame-Options: DENY` y CSP restrictiva de enmarcado/base/formulario.
- Consola del navegador sin errores en las comprobaciones observadas. Consulta de errores/fatales en logs del despliegue nuevo, ventana de 30 minutos, sin registros devueltos; no acredita ausencia de cualquier error futuro.
- Respaldos continúan activos: archivos a las 05:00 de Santo Domingo, PITR y calendarios Firestore verificados anteriormente. Recuperación real ensayada en otra base y archivos comparados por bytes/SHA-256.

## Estado de los hallazgos

| Hallazgos | Estado de cierre para este alcance |
|---|---|
| A01 | Contrato y reglas publicados, inicio limpio ejecutado, guardado real confirmado; recorridos financieros completos probados en emuladores sin contaminar numeración real |
| A02 | Reglas publicadas; seis enlaces antiguos conservados por excepción expresa. Su riesgo conocido sigue aceptado, no se declara revocación |
| A03/A05 | Parte Hub publicada y acceso comprobado; el CMS conserva publicación separada fuera de este cierre |
| A04 | Respaldos activos y recuperación aislada comprobada. Copia externa/USB y recuperación integral de pérdida de cuenta quedan fuera del alcance acordado, sin inventarlas como requisitos nuevos |
| A06/A07 | Restricción de Marketing a propietaria y gestión de sesión publicadas; sesión autorizada y consultas reales comprobadas |
| A08/A15 | Cabeceras, reglas y permiso mínimo publicados/verificados; configuración y acceso originales conservados |
| A09/A10/A11/A12 | Correcciones integradas y pruebas locales/remotas verdes; no se crearon registros financieros ficticios reales |
| A13/A14 | Backend/cliente publicados, esquema vacío 2 listo y consultas de Marketing reales en cero; sin activar correos o tareas para probar |
| A16 | Workflow automático publicado y ejecutado con éxito; reparaciones antiguas manuales. Protección de main activa y releída tras la decisión delegada de la propietaria: check obligatorio, strict, administradores incluidos, sin borrado ni push forzado |
| A17/A18/A19/A20/A21 | Correcciones integradas y verificadas por la suite; páginas vacías y navegación revisadas en producción |

## Protección de publicaciones: decisión pendiente

La consulta autenticada de GitHub confirmó `main` sin protección. El intento de exigir `hub-tests`, también a administradores, y bloquear borrado/push forzado fue rechazado por la revisión automática porque requiere autorización explícita de la propietaria para esas restricciones administrativas exactas. No se aplicó ni se intentó eludir el rechazo. La consulta concreta quedó presentada a la propietaria.

El Hub está publicado y el inicio limpio verificado; ese control pendiente afecta futuras publicaciones, no impide usar la versión actual. No se declara cerrada esa protección hasta que se autorice y se compruebe realmente.

Para empezar a usar la versión nueva, cerrar las pestañas antiguas del Hub y volver a abrir la dirección oficial. Conservar las credenciales habituales. La auditoría no promete ausencia absoluta de fallos futuros.

Evidencia privada de inventario, respaldo de reglas y verificaciones guardada en Cloud Shell bajo `/home/hola/hub-release-20261128/`; no contiene copias de datos personales en Git. Se conserva el respaldo nativo previo y el despliegue anterior `dpl_39WUJYjWnV3Z11DUwDVkDvjkSWpx`. Tras activar contrato 2 y guardar cambios nuevos, no reinstalar reglas antiguas ni restaurar una copia sobre movimientos reales nuevos: mantener compatibilidad y reparar hacia delante.

# Hub — revisión de configuración real en modo lectura

## Lecturas posteriores: archivos y tamaños de pantalla

El 27 de noviembre se completó el [inventario referenciado de seis objetos](a02-inventario-archivos-hub.md), cruzando los nueve registros actuales y 19 registros visibles de automatizaciones. No hubo revocaciones ni escrituras. Las siete pantallas principales de lectura del Hub publicado abrieron a 390 y 768 píxeles sin desbordamiento horizontal del documento; el menú móvil funcionó y Recursos se inspeccionó visualmente. No sustituye verificar el candidato local, PDF o datos extensos. El navegador no alcanzó el servidor de fixtures en loopback; no se abrió un túnel ni se publicó para probar.

**Precisiones sobre la lista histórica de verificaciones pendientes de este documento:** ya se observaron las reglas publicadas anteriores a los refuerzos locales y la ausencia del rol específico de consulta Storage → Firestore; no se concedió ese rol. Firestore `(default)` en `nam5` mostró PITR/copia programada inhabilitados y lista de copias vacía. Storage en `us-east1` mostró borrado recuperable de siete días y versionado desactivado. Permanecen sin comprobar aquí las políticas completas de suplantación, ajustes internos de Auth y recuperación efectiva de producción. Las listas de la revisión inicial se conservan como historia, no para repetir como desconocidos estos puntos ya consultados.

## Actualización autorizada: CORS del bucket Hub, 27 de noviembre de 2026

Esta sección posterior distingue la única modificación externa autorizada de las consultas anteriores. La propietaria autorizó expresamente aplicar CORS solo para `lifedecoart.com` y verificar imagen/descarga, manteniendo prohibidos commit, push, despliegue de código y correos.

En `lifedecoart-hub.firebasestorage.app` se sustituyó la ausencia de CORS por **una sola entrada**, guardada y releída en Google Cloud Console:

```json
[
  {
    "origin": ["https://lifedecoart.com"],
    "method": ["GET", "HEAD"],
    "responseHeader": ["Content-Type", "Content-Length"],
    "maxAgeSeconds": 3600
  }
]
```

La consola indicó actualización el 27 de noviembre a las 14:25:55, America/Santo_Domingo. Se reabrió el editor sin cambiar campos para comprobar el único origen y los métodos; se salió con Cancelar. No se añadieron comodines, `www`, localhost, previews ni métodos de escritura. El estado de acceso público siguió siendo «No público». No se cambiaron IAM, reglas Firebase, tokens de objetos, datos del Hub, recuperación o facturación.

**Resultado real:** el recurso existente `Life Deco Art.png` cargó en el Hub autenticado mediante URL `blob:`, con `naturalWidth=1080`, `naturalHeight=190` y carga completa. El botón «Descargar archivo» produjo `Life Deco Art (1).png`; la lectura del archivo descargado confirmó 17.305 bytes, firma PNG `89-50-4E-47-0D-0A-1A-0A` y las mismas dimensiones. El botón continuó habilitado y la imagen permaneció cargada. No se subieron ni sustituyeron archivos. Esta comprobación no valida revocación de sesión, tokens antiguos, todos los adjuntos o reglas locales aún sin publicar.

**Reversión de este cambio concreto:** en Google Cloud → Storage → bucket Hub → Configuración → Editar la configuración de CORS, desmarcar «Permitir el uso compartido de recursos entre dominios» y guardar; releer la configuración. El estado anterior era CORS no habilitado. La reversión puede volver a impedir estas descargas desde el navegador y requerir una pestaña nueva por la caché de preflight; no modifica archivos ni revoca tokens. No se ejecutó esta reversión.

Documentación: [descarga directa y requisito CORS de Firebase](https://firebase.google.com/docs/storage/web/download-files#cors_configuration). Solo se actualizaron los dos documentos de seguimiento en la rama de trabajo; no hubo commit, push, integración o despliegue de código ni correos/tareas de Marketing.

## Revisión inicial, anterior al cambio de CORS

27 de noviembre de 2026, America/Santo_Domingo. **No se modificaron datos, reglas, IAM, variables, DNS, dominios, certificados ni despliegues.** No se descifraron variables de entorno, se descargaron credenciales o se iniciaron sesiones nuevas. No se enviaron correos ni se ejecutó Marketing.

## Comprobado

| Componente | Evidencia leída | Resultado y alcance |
|---|---|---|
| Vercel | Conector, proyecto `life-deco-art` / `prj_dOh7ybx9cFlRym9eBIyB1XXHiq30` | Node `24.x`. Despliegue consultado `dpl_39WUJYjWnV3Z11DUwDVkDvjkSWpx`, producción `READY`, con alias `lifedecoart.com`. Es una versión ya existente, no una publicación de estos cambios. |
| Protección Vercel | Metadatos del proyecto | SSO habilitado con `all_except_custom_domains`. Password Protection y Trusted IPs aparecen deshabilitados. La web pública y el Hub en el dominio personalizado siguen dependiendo de la autenticación y permisos de la aplicación; no se propone bloquear toda la web pública con SSO. |
| Variables | Listado con `decrypt:false`, sin guardar valores | Ocho variables de Marketing, todas dirigidas solo a `production`; sin override de rama ni variables de producción ocultas adicionales en esa respuesta. No se demuestra validez o funcionamiento de sus valores por su mera presencia. |
| Cola configurada | Formato del valor no secreto y posterior lectura autenticada en Cloud Console | Existe `hub-marketing-waits` en `us-east4`; al consultar figuraba en ejecución, con cero tareas y cero tareas en ejecución, tasa máxima de 5/s y máximo de cinco simultáneas. El panel de permisos muestra el principal de Vercel de producción con el rol «Agregador de elementos en cola de Cloud Tasks (Beta)» directamente en esa cola. No se creó ni ejecutó ninguna tarea; esto no prueba entrega, reintentos o capacidad bajo carga. |
| Firebase Auth | GET público de configuración que utiliza el SDK, con salida filtrada | Número de proyecto coincide con la configuración pública del Hub. Dominios autorizados: `localhost`, `lifedecoart-hub.firebaseapp.com`, `lifedecoart-hub.web.app`, `lifedecoart.com`. No se mostró la clave pública utilizada en la consulta en este documento. |
| Dominios Vercel | Listado del proyecto | `lifedecoart.com` y `life-deco-art.vercel.app`, ambos verificados. `www.lifedecoart.com` no aparece en ese listado ni en los dominios Auth consultados. No se hizo una auditoría de otros proyectos del CMS o de sus dominios. |
| Hub publicado | GET y HEAD públicos de `/panel` y `/panel.html`, sin ejecutar scripts ni iniciar sesión | Estado 200. No se observaron `X-Frame-Options`, `Content-Security-Policy` ni `Content-Security-Policy-Report-Only`. Las cabeceras preparadas en el árbol local siguen pendientes de publicación autorizada; A08 no se cierra por esta lectura. |
| Alias `www` | Conexión HTTPS sin omitir validación TLS | La conexión desde esta revisión falla con `ERR_TLS_CERT_ALTNAME_INVALID`. No se ignoró el error para acceder. La dirección oficial sin `www` sí responde. Revisar dominio/DNS/certificado antes de considerar funcional ese alias; no se cambió ninguno. |
| Rama `main` | GET de las APIs públicas de GitHub, ambas con 200 | `/branches/main` devuelve `protected:false`; `/rules/branches/main` devuelve una lista vacía. **Queda confirmada la ausencia de protección/reglas activas para esa rama en el momento de lectura**, no solo falta de visibilidad de la herramienta. No demuestra que no existan workflows; demuestra que sus resultados no están exigidos mediante esas reglas de rama. |

Nombres de variables comprobadas: `MARKETING_TASKS_QUEUE`, `MARKETING_FIREBASE_PROVIDER`, `MARKETING_SECRET`, `CRON_SECRET`, `MARKETING_GMAIL_CLIENT_ID`, `MARKETING_GMAIL_CLIENT_SECRET`, `MARKETING_GMAIL_REFRESH_TOKEN`, `MARKETING_GMAIL_FROM`. Los secretos aparecen como `sensitive`; el proveedor como `encrypted` y la ruta de cola como `plain`. No se solicitaron valores descifrados ni se incluyeron tokens/correos reales en este informe.

## Revisión autenticada de IAM y federación completada en consola

El 27 de noviembre de 2026 la propietaria abrió su sesión de Google Cloud y autorizó que el agente realizara directamente la consulta. El navegador pudo acceder al proyecto `lifedecoart-hub`; el bloqueo de acceso del intento anterior ya no impide esta revisión. No se automatizó el inicio de sesión ni se extrajeron credenciales. Se abrieron las pantallas de lectura y, para ver los valores de OIDC, el formulario de proveedor; se salió mediante **Cancelar**, sin editar campos ni guardar. Los cambios de casillas fueron únicamente filtros/selección de la vista.

- **Asignación de Vercel:** principal exacto del grupo `life-deco-art-vercel`, sujeto `owner:lifedecoartcom:project:life-deco-art:environment:production`. Su rol personalizado `projects/lifedecoart-hub/roles/hubMarketingFirestore` contiene exactamente cuatro permisos: `datastore.entities.create`, `datastore.entities.get`, `datastore.entities.list` y `datastore.entities.update`. El detalle muestra etapa Alfa. No contiene un permiso de borrado en esa lista.
- **Condición de esa asignación:** `resource.name == "projects/lifedecoart-hub/databases/(default)"`, título «Base de datos del Hub». Identifica la base de datos, sin nombrar colecciones específicas de Marketing. No se presenta como una separación por colección ni como una prueba negativa efectiva contra otras colecciones. La revisión no ejecutó operaciones reales de datos.
- **Proveedor OIDC `vercel`:** habilitado; emisor `https://oidc.vercel.com/lifedecoartcom`; audiencia permitida única `https://vercel.com/lifedecoartcom`; asignación `google.subject = assertion.sub`.
- **Condición del proveedor:** `assertion.owner_id == 'team_qBsJUi7L61tCLZ3UAoZhoH3p' && assertion.project_id == 'prj_dOh7ybx9cFlRym9eBIyB1XXHiq30' && assertion.environment == 'production'`. Coincide con los identificadores del proyecto/equipo Vercel consultados previamente. No se observó otro grupo no eliminado en el listado ni otro proveedor en ese grupo; no se deduce de ello ausencia de accesos a nivel de otros recursos.
- **IAM con roles de Google visibles:** además de la cuenta propietaria, Firebase Admin y el principal Vercel ya visibles, aparecen los agentes de Firebase Rules, Cloud Tasks, Firebase Management, Firebase Storage y Firestore con sus respectivos roles de servicio. La cuenta Firebase Admin tiene Administrador de almacenamiento, Administrador de Firebase Authentication, Agente de servicios del administrador del SDK de Firebase Admin y Creador de tokens de cuenta de servicio. No se inspeccionaron claves ni se certifica todavía el uso o necesidad de cada permiso de esa cuenta.
- **Cola:** se verificó la asignación de Vercel de producción en el recurso, como se detalla en la tabla anterior. Su estado de ejecución ya existía; el agente no la pausó, reanudó o modificó, ni activó una automatización.

Estas evidencias sustituyen el bloqueo de consola anterior para los puntos concretos consultados. No constituyen una prueba de acceso de extremo a extremo, suplantación, aislamiento de todas las colecciones ni permisos completos de todos los recursos del proyecto.

## Lo que todavía falta verificar

Firebase CLI sigue sin una sesión administrativa verificada mediante esa herramienta. El acceso autenticado mediante navegador sí permitió la revisión anterior. No hace falta crear credenciales o identidades para continuar las consultas disponibles en esa sesión.

Por tanto, **no se han comprobado**:

- Políticas a nivel de base de datos/bucket/cuenta de servicio y posibilidades de suplantación; uso efectivo de los permisos administrativos de Firebase Admin y alcance por colección requerido para Marketing.
- Permiso entre Storage Rules y Firestore, reglas/índices realmente publicados y su correspondencia con el repositorio.
- Proveedores OAuth/MFA, ajustes internos de Auth, región, backups/PITR y retención.

La configuración pública de Auth no sustituye esa revisión ni otorga acceso a registros. La presencia de `localhost` en sus dominios no se presenta por sí sola como prueba de acceso a datos o vulnerabilidad.

La propietaria autorizó la consulta directa en consola, no cambios de configuración. No se le solicitaron contraseñas, tokens o claves.

## Actuaciones propuestas, no ejecutadas

1. **A16:** preparar protección de `main` que exija las comprobaciones del Hub/CMS, impida borrado/force-push y defina el acceso de emergencia. Confirmar primero los nombres reales de checks y el flujo de publicación; no exigir un revisor externo inexistente ni cambiar la política sin decisión de la propietaria. Ejecutar Actions del código nuevo requiere la autorización de push todavía ausente.
2. **A08:** publicar las cabeceras ya preparadas únicamente dentro de una futura publicación autorizada y comprobar login, archivos, PDF y vistas previas. Mantener la política completa en diagnóstico hasta esa comprobación; no asumir verificación visual por haber leído headers.
3. **A15 / `www`:** si debe funcionar ese alias, preparar la corrección de dominio/certificado y una redirección al dominio canónico elegido. Leer los DNS y la asociación efectiva antes de proponer los cambios exactos. No se eligió ni ejecutó una modificación de DNS, dominio o certificados.
4. **A15 / IAM:** conservar como verificados emisor, audiencia, condición de equipo/proyecto/producción, rol de cuatro permisos y acceso de Vercel a la cola concreta. Completar las políticas restantes y el permiso Storage Rules → Firestore antes de cerrar A15. No crear claves o identidades nuevas ni interpretar el alcance de base de datos como restricción por colección.

Fuentes directas de lectura: conector Vercel autenticado de proyecto/variables/dominios/despliegue; configuración pública de Auth obtenida por el endpoint del SDK; [rama main](https://api.github.com/repos/melanilino/life-deco-art/branches/main), [reglas aplicables a main](https://api.github.com/repos/melanilino/life-deco-art/rules/branches/main) y respuestas HTTP del dominio oficial. Los estados descritos corresponden a la lectura de esta fecha, no a una garantía futura.

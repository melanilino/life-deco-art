# WEB — Seguimiento de la fase 2

Plan autorizado el 2 de diciembre de 2026. Pesos: WEB-01 20%, WEB-02 20%, WEB-03 15%, WEB-04 10%, WEB-05 10%, WEB-06 5%, WEB-07 8%, WEB-08 4%, WEB-09 4%, WEB-10 4%.

## Estado vigente

**Los diez hallazgos iniciales están corregidos, publicados y verificados; la auditoría general no se considera cerrada por ese porcentaje.** El 3 de diciembre se amplió la verificación a suscripciones, entrega y baja reales, que no se habían comprobado de extremo a extremo. El seguimiento vigente está en `docs/auditoria-web-recorridos.md`. El texto posterior es una bitácora: las menciones de pendiente corresponden al momento en que se preparó cada commit.

| Hallazgo | Peso | Cierre |
|---|---:|---|
| WEB-01 HTML del CMS | 20% | Sanitización de blog y HTML legal; pruebas reales de DOM |
| WEB-02 Contenido editorial | 20% | Proyección pública, reglas finales y lecturas remotas verificadas |
| WEB-03 Confirmación de Contacto | 15% | API verificable y una prueba real recibida en Inbox |
| WEB-04 Estados archivados | 10% | Estados y marcadores de retirada coherentes |
| WEB-05 Información de ofertas | 10% | Datos propios de cada oferta; placeholders conservados |
| WEB-06 Tipos del sitemap | 5% | Errores controlados sin caché de respuestas inválidas |
| WEB-07 Catálogo del sitemap | 8% | Entidades, paginación y coherencia de fichas |
| WEB-08 Esperas de origen | 4% | Plazos y respuestas de error controladas |
| WEB-09 Enmarcado | 4% | Cabecera aplicada y comprobada en producción |
| WEB-10 Teclado de Contacto | 4% | Formulario semántico, Enter y validación comprobados |

WEB-02 se publicó en `7c5621b2a7fd97aacf50369452f46bcd53848589`, con Vercel READY. Se respaldaron los originales y las reglas; se crearon cinco copias públicas, se comprobó su contenido y se cerró el acceso anónimo editorial. Las comprobaciones HTTP confirman 403 editorial y 200 público, sin interrumpir el sitemap. Detalles en `docs/web-publicacion-segura.md`.

## WEB-01 — Protección de HTML

Corrección implementada: sanitizador compartido en `web-rich-text.js`; lectura del blog heredado, entidades posts y campos legales; defensa adicional antes de insertar HTML del blog y del DOM. Se conservan los formatos permitidos del blog y las clases y estilos tipográficos utilizados por los títulos y secciones legales. No se cambian reglas Firebase ni datos almacenados.

Verificaciones: 16 comprobaciones reales de DOM en Chrome (`node tests/web-rich-text-run.mjs`), 336 pruebas Node aprobadas y 5 pruebas de compatibilidad CMS con Firebase demo local aprobadas. Incluyen contenido ejecutable, URLs peligrosas, formato normal, marca legal y lectura por ambas fuentes del blog. No se usaron sesiones personales ni se enviaron correos.

La línea preexistente `auth.languageCode = 'es'` de `cms.js` y las ediciones de `panel.html` y `panel/login.css` quedan fuera del commit de esta corrección.

Publicación y comprobación remota: pendientes al preparar este registro. El bloque no cuenta como publicado hasta verificarlas. Los otros nueve bloques siguen pendientes.

## WEB-06 — Tipos de datos del sitemap

Se validan las listas antes de recorrerlas y un catálogo mal formado devuelve 503 sin caché, en lugar de una excepción sin controlar. Tres pruebas Node aprobadas: formato incorrecto, ausencia/lista vacía e identificadores válidos codificados. Sin cambios visuales. Publicación pendiente.

## WEB-07 — Catálogo completo del sitemap

Se incorporan productos, cursos, talleres, recursos y posts guardados como entidades, con paginación, deduplicación y estados públicos explícitos. Un error de origen devuelve 503 sin caché en lugar de publicar una lista incompleta. Seis pruebas Node aprobadas, incluidas paginación, archivo que prevalece y fallos de origen. Publicación pendiente.

## WEB-08 — Esperas de servicios externos

Cada lectura de Firestore del hero y sitemap tiene un plazo de cinco segundos, también al consumir el cuerpo. Se mantiene la respuesta de respaldo existente del hero. Nueve pruebas Node relacionadas aprobadas, incluidas tres simulaciones de vencimiento. Publicación pendiente.

## WEB-09 — Enmarcado externo

Las rutas públicas declaran frame-ancestors self: mantienen vistas del mismo sitio e impiden enmarcado por terceros. No se restringen scripts, estilos ni fuentes y se preserva la protección más estricta del panel. Cuatro pruebas de cabeceras aprobadas. Verificación HTTP pendiente tras despliegue.

WEB-01: publicado y verificado en Vercel READY, commit b0004a41f50d90cee4270acc7fe60a8efc7758b1, dominio https://lifedecoart.com. Avance publicado 20%.

## WEB-10 — Contacto con teclado

Se utiliza un formulario real, envío semántico y prevención de navegación. Se conserva el estilo y las validaciones existentes; no se ha cambiado el destino ni el criterio de éxito de Apps Script (WEB-03 sigue pendiente). Tres pruebas aprobadas: estructura de envío, datos vacíos, correo inválido y bloqueo de doble envío. Publicación pendiente.

## WEB-04 — Estados de publicación

Blog, recursos, cursos/talleres e Inicio admiten únicamente Activo, Publicado y registros heredados sin estado. Los estados archivados/borradores de entidades prevalecen sobre copias antiguas y los detalles no reviven un ID retirado mediante su placeholder. Los placeholders que no tienen un registro retirado se conservan. Cuatro pruebas aprobadas sobre lógica real de plantillas. Esto controla la presentación; no cierra la lectura directa de WEB-02 y no se afirma lo contrario. Publicación pendiente.

## WEB-05 — Información comercial por oferta

Una oferta real utiliza únicamente sus propios precios, materiales, condiciones, módulos, disponibilidad y testimonios. Las listas vacías y el precio cero se conservan. Los ejemplos preparados siguen en código y solo se usan cuando se selecciona expresamente un placeholder; una carga pendiente o fallida no muestra una oferta ajena. Ocho pruebas de oferta y publicación aprobadas. Sin cambios de estilos, colores, tipografía ni estructura de secciones. Publicación pendiente.

## Bloqueos de acceso encontrados y resueltos después

Firebase del CMS: las dos cuentas activas consultadas no tienen permiso para abrir lifedecoart-cms. La cuenta empresarial registrada aparece sin sesión activa. No se han modificado reglas ni datos reales. WEB-02 continúa pendiente.

Apps Script: el proyecto accesible llamado Contacto Web LDA no tiene implementaciones activas ni archivadas. No se ha demostrado que corresponda al endpoint de la web. No se creó ni sustituyó ningún receptor. WEB-03 continúa pendiente.

### Seguimiento de WEB-04 y WEB-07 — Tienda y ficha coherentes

La comprobación del sitemap detectó que la ficha elegía el catálogo heredado completo y podía ignorar un producto existente solo como entidad. Tienda y ficha ahora conservan el orden y ajustes visuales heredados, incorporan productos de entidad y respetan su retirada. El sitemap no inventa IDs de registros incompletos. Nueve pruebas de catálogo/sitemap aprobadas. Publicación pendiente.

## WEB-03 — Confirmación verificable de Contacto

La implementación empresarial activa de Apps Script coincide con la URL existente de la web. El código envía a la dirección empresarial y solo devuelve `result: success` después de `MailApp.sendEmail`. No se cambió esa implementación ni su destinatario.

Se sustituye la petición opaca del navegador por `/api/contact`, que valida los datos, limita tamaño y tiempo de espera y acepta únicamente la confirmación JSON del receptor. Un error HTTP, HTML, timeout o respuesta sin confirmación devuelve error al formulario. Ocho pruebas específicas aprobadas. La propietaria autorizó un único mensaje técnico a la dirección empresarial, con tipo Otro y sin constituir un pedido. Su ejecución real y el despliegue de este bloque estaban pendientes al preparar este registro.

### Cierre de Contacto y publicación

Código publicado en `ada476a1decb47446d2c8b7d80ecb368d6932045`, Vercel READY, dominio `https://lifedecoart.com`. Todas las comprobaciones de GitHub aprobaron antes de integrar en main.

La única prueba autorizada se ejecutó desde el formulario público. Se observó la confirmación en pantalla después de la aceptación de `/api/contact`. La búsqueda previa en Gmail no encontraba el texto de prueba; después del envío encontró exactamente un mensaje con ese texto y las etiquetas INBOX y UNREAD. No se reenviaron pruebas ni se cambió el estado de lectura del mensaje.

Validación final: 371 pruebas Node aprobadas, 16 comprobaciones DOM en Chrome, 6 pruebas del CMS con Firebase demo y comprobaciones reales de lectura pública/privada. El CMS autenticado de la propietaria cargó Inicio sin errores de permisos, sin modificar ni publicar contenido para probarlo. Las fuentes, colores y hojas de estilo se conservaron.

## Límites y revisiones manuales fuera del porcentaje

Se mantienen como requiere revisión manual los puntos del diagnóstico que no forman parte de estos diez cambios: inventario completo de DNS/SPF/DKIM/DMARC, permisos IAM y MFA de cuentas, cuotas y operación sostenida de proveedores, inventario de archivos de Storage y auditoría exhaustiva con lector de pantalla/dispositivos físicos. Una entrega a la propia cuenta no prueba la entregabilidad a todos los proveedores externos. No se declara que esas configuraciones estén correctas sin verificarlas.

El acceso directo a la implementación histórica de Apps Script sigue existiendo; esta tanda no introduce CAPTCHA ni una protección global de abuso para ese servicio. La nueva API valida solicitudes y confirma resultados, y no se presenta su validación de origen como autenticación contra clientes ajenos al navegador.

Los cambios locales previos de `cms.js` (idioma), `panel.html` y `panel/login.css` se conservaron sin publicar. No se cambió el Hub ni se instalaron dependencias.

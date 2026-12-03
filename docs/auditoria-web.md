# Auditoría de la WEB — Fase 1: diagnóstico

Fecha: 2 de diciembre de 2026. Alcance: web pública de Life Deco Art y dependencias que sirven sus recorridos públicos. No comprende una auditoría administrativa del HUB ni del CMS.

## Dictamen y límites

Se identifican **10 hallazgos: 2 altos, 5 medios y 3 bajos**. No se identificó un hallazgo crítico en lo revisado; esto no certifica ausencia de vulnerabilidades. Conviene resolver primero las dos rutas de HTML sin sanitizar y la lectura pública de contenido no publicado, antes de considerar cerrado el control de seguridad.

Este es un diagnóstico del código local, con base en el commit `573b71ff0e965d3b4cd6c906ea050c1d833d588c`, rama `codex/auditoria-tanda-1`. No certifica que producción tenga exactamente ese código. Ya existían modificaciones en `cms.js`, `panel.html` y `panel/login.css`, además de prototipos sin seguimiento; se conservaron. No se corrigió código, no se cambiaron integraciones y no se publicó nada. Este informe es el único archivo creado para la auditoría.

## Cobertura y comprobaciones

- Se recorrieron las plantillas públicas de Inicio, Sobre mí, Tienda, Productos, Aprende, Aprende Detalle, Recursos, Blog Post, Servicios, Encargos, Contacto, Privacidad y Términos; componentes NavBar y Footer; estilos y scripts compartidos; configuración de rutas, cabeceras, robots y sitemap.
- Se revisaron las dependencias públicas de `cms.js`, las reglas locales de Firebase y las funciones de imágenes, vídeo, sitemap y marketing. Los permisos administrativos se consideraron únicamente como frontera de la web pública.
- Comprobación de sintaxis con Node en diez archivos: funciones hero-video, hero-poster, sitemap y marketing; módulos core, service y gmail de marketing; site-enhancements, support e image-slot. Sin errores de sintaxis en esos archivos.
- Suite `node --experimental-vm-modules --test tests/marketing-*.test.mjs`: **85 pruebas aprobadas, 0 fallidas**. No demuestra entrega real de correo ni configuración correcta del proveedor.
- Reproducción aislada, sin escribir archivos: un catálogo `products` con objeto en lugar de lista provoca un `TypeError` en el sitemap. También se comprobó que el filtro que excluye únicamente `Borrador` admite `Archivado`.
- No se ejecutaron envíos reales, ataques contra producción, pruebas de carga ni una navegación visual exhaustiva en dispositivos. Las conclusiones de accesibilidad y funcionamiento se limitan a los comportamientos demostrables en código.

## Bloque 1 — Seguridad del contenido

### WEB-01 — HTML del CMS llega a la página sin sanitización completa

**Riesgo: alto.** Ubicaciones: `cms.js:73`, `cms.js:425`, `Blog Post.dc.html:252`, `site-enhancements.js:316`, `Politica de Privacidad.dc.html:112` y `Terminos y Condiciones.dc.html:107`.

**Hallazgo:** `sanitizePageContent` solo sanea el blog heredado dentro del documento Aprende. `getEntities('posts')` devuelve los datos de las entidades sin sanear su contenido. El artículo acaba insertándolo con `innerHTML`. Las páginas legales también insertan sus campos `data-cms-html` con `innerHTML`, sin pasar por ese saneamiento.

**Por qué importa:** contenido malicioso guardado mediante una cuenta de edición comprometida o una importación puede ejecutar código en el navegador de visitantes. No se comprobó una escritura anónima ni contenido malicioso actualmente publicado.

**Corrección concreta:** aplicar el sanitizador de lista permitida a cada entrada de HTML público, incluidos posts por entidades y campos legales. Conservar el formato legítimo necesario. Verificar cargas con atributos de eventos, protocolos peligrosos y elementos anidados, además de artículos y páginas legales normales. No basta con sanear solo al guardar.

### WEB-02 — Los estados de publicación no restringen la lectura en Firebase

**Riesgo: alto.** Ubicaciones: `firestore.rules:17`, `firestore.rules:23`, `cms.js:426` y `cms.js:429`.

**Hallazgo:** las reglas locales permiten leer todos los documentos de contenido y todas las entidades. El navegador descarga las entidades y después filtra su estado. Los documentos heredados pueden contener elementos publicados y borradores juntos.

**Por qué importa:** ocultar un borrador en pantalla no impide leerlo directamente. Puede exponer anticipadamente textos, precios o material en preparación. No se inspeccionó el contenido privado real ni se verificó qué versión de las reglas está desplegada.

**Corrección concreta:** separar el contenido público del editorial y permitir consultas públicas únicamente sobre publicaciones. Adaptar las consultas a esas restricciones y conservar acceso autenticado a la edición. Para arrays heredados, generar una proyección pública que no contenga borradores. **Requiere revisión manual:** contrastar reglas desplegadas y existencia real de material no publicado. Cambiar Firebase corresponde a una corrección autorizada posterior, no a esta fase.

## Bloque 2 — Formularios y contenido comercial

### WEB-03 — Contacto muestra éxito sin confirmación del servidor

**Riesgo: medio.** Ubicación: `Contacto.dc.html:289`, `Contacto.dc.html:291` y `Contacto.dc.html:295`.

**Hallazgo:** el envío a Google Apps Script usa `mode: 'no-cors'`. La respuesta es opaca y el código activa `submitted: true` cuando la petición termina, sin poder comprobar que el servidor aceptó o procesó el mensaje.

**Por qué importa:** una respuesta de error del servicio puede acabar presentada como mensaje enviado; la persona cree que su consulta llegó.

**Corrección concreta:** usar un endpoint que entregue una respuesta verificable, con validación en servidor y acuse de aceptación. Mostrar éxito solo tras ese acuse. Probar aceptación, rechazo, caída del servicio y reintento. **Requiere revisión manual:** código, permisos, destinatario y protección antispam de Apps Script, ausentes del repositorio revisado.

### WEB-04 — Estados archivados pasan filtros de publicación heredados

**Riesgo: medio.** Ubicaciones: `Blog Post.dc.html:248`, `Blog Post.dc.html:285`, `Aprende Detalle.dc.html:254`, `Recursos.dc.html:152` y `api/sitemap.js:28`.

**Hallazgo:** varios filtros excluyen únicamente `Borrador`. El estado `Archivado`, que el propio CMS escribe en `cms.js:452`, sigue pasando esos filtros. La ruta moderna de entidades sí usa una lista más restrictiva en `cms.js:429`.

**Por qué importa:** las fuentes heredadas pueden volver a mostrar o indexar contenido archivado, con diferencias entre listas, detalles y buscadores.

**Corrección concreta:** unificar la definición de publicación mediante una lista explícita de estados admitidos, con una decisión compatible sobre registros antiguos sin estado. Usarla en listados, detalles y sitemap; verificar publicado, activo, borrador y archivado. Esto no sustituye la restricción de lectura de WEB-02.

### WEB-05 — Una oferta puede heredar precio, testimonios y condiciones de otra

**Riesgo: medio.** Ubicaciones: `Aprende Detalle.dc.html:354`, `Aprende Detalle.dc.html:361`, `Aprende Detalle.dc.html:373`, `Aprende Detalle.dc.html:378` y `Aprende Detalle.dc.html:395`.

**Hallazgo:** al combinar una oferta del CMS con el objeto de respaldo, los campos vacíos heredan precio, testimonios, preguntas frecuentes y política de cancelación del curso o taller de ejemplo. Si no se encuentra la oferta, se utiliza el respaldo completo.

**Por qué importa:** una oferta nueva o un identificador inválido puede mostrar información comercial que no le corresponde. No se afirma que las ofertas actuales tengan esos campos incompletos.

**Corrección concreta:** limitar los respaldos a datos realmente compartidos y aprobados. Validar los campos comerciales de cada oferta y distinguir una oferta inexistente de un contenido incompleto. No eliminar placeholders ni inventar condiciones: acordar su estado visible antes de corregirlo. Probar una oferta completa, otra incompleta y un identificador desconocido.

## Bloque 3 — Sitemap y disponibilidad

### WEB-06 — Un dato con tipo inesperado rompe el sitemap

**Riesgo: medio.** Ubicación: `api/sitemap.js:28`, `api/sitemap.js:29` y `api/sitemap.js:30`.

**Hallazgo:** se llama a `.filter()` sobre campos que solo se comprueban por su valor verdadero. Un objeto en `products`, por ejemplo, no es una lista y provoca una excepción. Se reprodujo el `TypeError` con datos simulados.

**Por qué importa:** una edición o migración de datos mal formada puede dejar el mapa del sitio sin respuesta válida.

**Corrección concreta:** validar tipos con `Array.isArray`, normalizar los registros y controlar explícitamente errores de esquema. Añadir pruebas con campos ausentes, vacíos, objeto y lista válida.

### WEB-07 — El sitemap no usa todo el catálogo público y disimula fallos de origen

**Riesgo: medio.** Ubicaciones: `api/sitemap.js:16`, `api/sitemap.js:22`, `api/sitemap.js:26`, `api/sitemap.js:33`; contraste con `cms.js:425`.

**Hallazgo:** el sitemap consulta únicamente los documentos heredados de Tienda y Aprende, sin integrar `cmsEntities`, que las páginas públicas sí usan. Además, ante un fallo de lectura devuelve objetos vacíos y puede servir un XML parcial con estado 200 y caché compartida.

**Por qué importa:** nuevas publicaciones guardadas solo como entidades no se descubren por este sitemap; una caída temporal puede dejar una versión incompleta cacheada. No se comprobó qué publicaciones de producción están afectadas.

**Corrección concreta:** generar el sitemap desde el mismo catálogo público normalizado que alimenta las páginas, con la misma prioridad y estados. Ante errores del origen, responder de forma explícita o conservar una última versión íntegra válida, evitando cachear silenciosamente una lista truncada.

## Bloque 4 — Robustez y accesibilidad

### WEB-08 — Las lecturas del hero y sitemap no tienen plazo explícito

**Riesgo: bajo.** Ubicaciones: `api/hero-video.js:6`, `api/hero-poster.js:6` y `api/sitemap.js:18`.

**Hallazgo:** las peticiones al origen no reciben una señal de cancelación ni un límite de espera definido por la aplicación.

**Por qué importa:** un origen lento mantiene la función esperando hasta los límites de la plataforma y retrasa la respuesta o el respaldo previsto. No se midieron tiempos reales de producción.

**Corrección concreta:** definir un plazo acotado mediante `AbortSignal`, tratar el vencimiento y verificar el respaldo del hero y el error controlado del sitemap con un origen simulado lento.

### WEB-09 — La configuración pública no declara protección contra enmarcado

**Riesgo: bajo; endurecimiento.** Ubicaciones: `vercel.json:6`, `vercel.json:28` y `support.js:845`.

**Hallazgo:** las cabeceras globales de la web declaran `nosniff` y política de referente, pero no una política `frame-ancestors` para las páginas públicas. Las políticas del panel no cubren esas rutas. El motor compartido usa `new Function`, relevante al preparar una CSP de scripts.

**Por qué importa:** el repositorio no establece la restricción de que una página ajena enmarque los recorridos públicos. Es una defensa adicional, no prueba de un ataque ni de ausencia de cabeceras añadidas por el hosting.

**Corrección concreta:** definir los orígenes autorizados para enmarcar la web y aplicar `frame-ancestors` a sus rutas. Para una CSP de scripts más amplia, inventariar primero las dependencias y probar en modo de informe; imponerla sin considerar el motor actual puede romper el sitio. **Requiere revisión manual:** cabeceras HTTP efectivas en producción.

### WEB-10 — Contacto no tiene envío nativo mediante formulario

**Riesgo: bajo.** Ubicaciones: `Contacto.dc.html:170`, `Contacto.dc.html:191` y `Contacto.dc.html:277`.

**Hallazgo:** el contenedor es un `div` con `role="form"` y el botón es `type="button"`. El rol no proporciona el comportamiento nativo de enviar con Enter desde los campos.

**Por qué importa:** el recorrido de teclado depende de llegar al botón y activarlo, en lugar del envío habitual del formulario. No significa que el botón sea inaccesible con teclado.

**Corrección concreta:** utilizar un formulario real con manejador de envío y botón submit, conservando exactamente su diseño. Verificar Enter, activación del botón, validaciones y prevención de doble envío.

## Revisiones manuales pendientes

Estos puntos **no se declaran correctos ni fallidos** a partir del repositorio:

1. **Hosting y despliegue:** commit servido, rutas efectivas, cabeceras de seguridad, TLS/HSTS, caché y límites de funciones de Vercel.
2. **DNS y correo:** SPF, DKIM, DMARC, remitente autorizado, recepción en buzones, rebotes y baja real. El código local actual de Comunidad usa una API propia con Gmail; el historial de Brevo/MailerLite no prueba la integración que está activa hoy en producción.
3. **Firebase:** reglas efectivamente desplegadas, permisos de cuentas, datos no publicados accesibles y configuración de Storage. No se descargaron datos de clientes.
4. **Contacto:** implementación real y registros de Apps Script, validación en servidor, límites de abuso y entrega al destinatario.
5. **Secretos operativos:** variables de entorno, permisos, rotación y registros del proveedor. No se imprimieron secretos y no se certifica la configuración remota.
6. **Experiencia real:** recorrido en móvil, tableta y escritorio; teclado y lector de pantalla; comparador con scroll, reducción de movimiento, formularios, descargas y enlaces externos. El análisis estático no sustituye esas pruebas.
7. **Operación de Comunidad:** funcionamiento del cron y su autenticación, cuotas del proveedor y criterio del límite global de 100 solicitudes diarias de `api/marketing.js:216`. Revisar su adecuación con el volumen esperado sin retirar las protecciones existentes.

## Orden propuesto para la fase 2

Primero WEB-01 y WEB-02; después WEB-03, WEB-04 y WEB-05; luego WEB-06 y WEB-07; finalmente WEB-08 a WEB-10. Cada corrección debe ser individual, preservar el diseño y comprobar los recorridos relacionados. Los cambios de integraciones externas requieren la autorización correspondiente. **No se ha iniciado la fase 2.**

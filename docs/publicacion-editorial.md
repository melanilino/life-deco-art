# Publicación del diseño editorial

La web pública incorpora el prototipo editorial aprobado, con navegación compartida, portada de cuaderno, hoja perforada de Aprende, recurso gratuito independiente, fichas y filtros móviles. Se mantienen las rutas públicas y los datos publicados del CMS. La ruta antigua del encargo redirige al formulario en Inicio.

## Integración y verificación

- Catálogo y categorías de Tienda, contenidos de Aprende, fichas, imágenes y enlaces externos siguen leyendo las fuentes públicas existentes.
- Formularios de contacto y comunidad conservan sus endpoints. El encargo en Inicio prepara la solicitud en WhatsApp, como el recorrido anterior.
- Los archivos y enlaces pendientes en el CMS siguen pendientes; no se generan destinos ni archivos de ejemplo para producción.
- Pruebas locales de lógica e interfaz: 412 aprobadas con `node --experimental-vm-modules --test tests/*.test.mjs`.
- Revisión local en navegador: Inicio, Tienda, Aprende, Sobre mí, Contacto, producto, curso, taller, recurso, artículo, servicios y documentos legales en móvil y escritorio. Se comprobó selección de categorías, ordenamiento de Talleres y acceso directo al formulario.
- No se enviaron formularios reales durante la revisión para evitar crear registros o enviar comunicaciones de prueba.

# WEB-02 — Preparación de publicación segura

Estado: **aplicado y verificado en Firebase y producción**, commit de código `7c5621b2a7fd97aacf50369452f46bcd53848589`.

## Verificado en la consola

La sesión de la cuenta empresarial permite abrir `lifedecoart-cms`. Authentication contiene una única cuenta del CMS, con el correo empresarial. Se verificó su UID en la consola; no se publica en este documento.

Las reglas encontradas inicialmente permitían leer `content` y `cmsEntities` anónimamente y escribirlas con cualquier usuario autenticado. Se respaldaron y sustituyeron por las reglas finales del repositorio, con la propietaria verificada habilitada en `cmsAccess`.

El inventario encontró cinco documentos de contenido y cero entidades. Los originales editoriales se conservaron; se crearon cinco copias públicas y la autorización de la propietaria. Las copias se compararon con el respaldo normalizando la representación de mapas y listas vacíos de Firestore.

## Corrección aplicada

- `content` y `cmsEntities` mantienen los datos editoriales completos y pasan a ser privados para la propietaria habilitada.
- `publicContent` y `publicEntities` contienen una copia para la web. Los objetos retirados o en borrador conservan únicamente ID y estado, para impedir que reaparezcan desde un placeholder antiguo; no contienen su texto, precio o imágenes.
- El CMS guarda ambas versiones en una transacción. Las ediciones parciales conservan los otros campos. El borrado de una entidad deja un marcador público de retirada sin su contenido.
- Las cachés editoriales y públicas usan claves distintas. Hero, portada y sitemap consultan exclusivamente la copia pública.
- `scripts/web-publication-migrate.mjs` prepara la copia inicial y la autorización de la propietaria en una sola confirmación. Guarda respaldo local, comprueba la versión de los documentos y se niega a reemplazar documentos de destino existentes. No modifica el Hub.

## Orden aplicado

1. Autorizar la herramienta Firebase CLI ya instalada con la cuenta empresarial, guardando su configuración dentro de `.tools/firebase-auth`. No crear claves de servicio ni instalar bibliotecas.
2. Confirmar que la cuenta autorizada y el proyecto son los verificados. Preparar el respaldo y las cinco copias públicas; crear la autorización de la propietaria comprobada.
3. Publicar reglas transitorias que permitan leer ambas fuentes y restrinjan las escrituras a la propietaria. No cerrar la fuente antigua antes de que la nueva esté disponible.
4. Publicar el código verificado en GitHub y comprobar el despliegue READY y las lecturas públicas.
5. Publicar las reglas finales privadas; comprobar que una lectura anónima editorial se rechaza y una lectura pública funciona. Verificar edición autenticada del CMS con la propietaria, sin publicar contenido ficticio en la web.

No ejecutar estos pasos en otro orden ni usar las reglas del Hub. Antes de una recuperación, conservar las fuentes editoriales y el respaldo; no reabrir borradores al público como solución automática.

## Pruebas

Seis pruebas reales de Firebase demo aprobadas: propietaria, cuenta ajena, visitante anónimo, proyección de borrador/publicado, retirada y restauración de estado, conservación del texto editorial y permisos de Storage. También hay pruebas unitarias de proyección REST, conservación de tipos y formato heredado, y unión de cambios parciales.

Las transacciones mantienen la operación completa: no se reduce el número de elementos admitidos artificialmente. Se conservan los límites de tamaño y duración de Firestore; [notas oficiales de Firestore](https://docs.cloud.google.com/firestore/docs/release-notes#March_29_2023).

## Verificación remota final

Vercel READY con el commit indicado. La lectura anónima de `content/inicio`, `cmsEntities/products/items` e historial devuelve 403. `publicContent/inicio` y `publicEntities/products/items` devuelven 200. El sitemap responde 200 con 40 URL. La compatibilidad de edición se verificó en Firebase demo; no se publicaron piezas o textos ficticios para probar el CMS real. Se desplegó únicamente Firestore del CMS, sin modificar Storage, Authentication ni el Hub.

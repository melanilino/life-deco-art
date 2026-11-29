# Archivos y enlaces del Hub

## A02 cerrado — seis enlaces antiguos revocados, 28 de noviembre de 2026

La propietaria autorizó expresamente revocar los seis enlaces para comenzar de cero. Esta decisión sustituye la conservación temporal anterior; esa excepción ya no sigue vigente.

Se retiró únicamente el metadato del token de descarga de los seis objetos inventariados en el bucket original del Hub, usando precondiciones de generación y metageneración. Se guardó la metadata previa solo en un directorio privado de Cloud Shell. No se copiaron tokens al repositorio ni al informe.

**Resultado verificado:** seis objetos actualizados y seis enlaces anteriores rechazados con 401/403. Los seis archivos conservan la misma generación, tamaño, tipo y SHA-256 de contenido; los demás metadatos permanecen iguales. La lectura administrativa de los bytes sigue funcionando. No se borraron archivos, no se crearon enlaces de reemplazo ni se cambiaron reglas, IAM, diseño, configuración del Hub, registros de negocio o servicios de respaldo. No hubo correos ni automatizaciones ejecutados.

Archivos: Prueba Hub - logo principal.png; Life Deco Art.png; Prueba Hub - documento.pdf; Camelia Beauty.ttf; Montserrat-Light.otf; Prueba Hub - logo adicional.png. Las fichas antiguas ya fueron vaciadas durante el inicio limpio autorizado; se puede cargar el contenido nuevo desde el Hub.

Evidencia privada: `hub-token-revocation-result.log` y directorio privado `hub-token-revocation-*` de la cuenta propietaria en Cloud Shell. Una recuperación futura no debe reintroducir tokens antiguos; no se ha restaurado ninguno. Las secciones inferiores quedan como historial del estado anterior.


Preparado localmente el 26 de noviembre de 2026. No se han consultado ni revocado enlaces reales.

| Uso | Código | Tratamiento |
|---|---|---|
| Adjuntos, comprobantes, biblioteca, fuentes y manual de marca | `panel/store.mjs`: `upload`, `downloadFile`; `api/brand-file.js` | Metadato `purpose: hub-private` en subidas nuevas. El código devuelve ruta privada; descarga con sesión y autorización, sin crear deliberadamente una URL reutilizable. Las vistas usan blobs temporales. |
| Imágenes destinadas al contenido de un correo | `panel/store.mjs`: `uploadEmailImage` | Metadato `purpose: email-public-image`. Devuelve una URL reutilizable para que el destinatario pueda cargar la imagen. Considerar la imagen compartible: no subir comprobantes ni datos privados por esta vía. Revocar acceso al Hub no invalida por sí mismo un enlace ya emitido. |
| Archivos anteriores sin metadato | Objetos ya guardados en Storage | No se reclasifican ni invalidan automáticamente. Revisar su uso antes de cambiar enlaces que puedan existir en correos ya entregados. |

La clasificación es informativa, no un nuevo permiso de Storage. Se mantienen las reglas privadas y el límite de tamaño. El JSON de copia contiene datos y rutas sensibles; guardarlo en un lugar privado. Una restauración de archivos crea rutas nuevas y debe revisar por separado las URLs de imágenes utilizadas en Marketing.

## Revisión manual de enlaces anteriores

1. Abrir Firebase Console y seleccionar **lifedecoart-hub**, nunca el proyecto del CMS. Ir a **Storage → Files** y a la carpeta `panel-private` de la propietaria.
2. Revisar cada objeto que haya tenido un enlace compartido: nombre original, tipo, uso en registros y correos. Revisar el metadato `purpose` para objetos nuevos. No copiar tokens ni enlaces completos a este informe o a incidencias públicas.
3. Clasificarlo como adjunto privado o imagen compartible de correo. Un metadato ausente no demuestra exposición.
4. Si un objeto privado tiene un enlace reutilizable, autorizar su revocación individual. En el panel de detalles de ese objeto, usar la opción de revocar/renovar el token de descarga si está disponible. La ubicación y disponibilidad exactas de ese control requieren comprobar la consola actual; no se afirma haber realizado esos clics.
5. Si la consola no ofrece ese control, preparar una actualización administrativa del metadato `firebaseStorageDownloadTokens` del objeto concreto mediante herramientas oficiales. No borrar el archivo ni cambiar todos los tokens del bucket. Esta acción externa necesita autorización y una copia del metadato previo guardada de forma privada para revertirla.
6. Ensayar primero con una imagen ficticia: comprobar el enlace sin sesión antes de revocar; revocarlo; comprobar que el enlace antiguo falla y que el acceso autenticado al archivo sigue funcionando. No usar documentos de clientes para el ensayo.
7. Revocar una imagen pública de correo puede romper su visualización en mensajes entregados. Decidirlo por objeto, conservando el archivo. A02 permanece pendiente de este inventario y ensayo reales.

Referencia del proveedor: [descarga y obtención de URLs de Storage](https://firebase.google.com/docs/storage/web/download-files). Los metadatos añadidos no garantizan la revocación de URLs anteriores.

## Ensayo local completado en la tercera ronda

Se subió un archivo ficticio a Storage emulado y se obtuvo un enlace. Tras retirar `panelAccess.enabled`, la descarga autenticada falló, mientras que el enlace ya emitido siguió devolviendo el archivo. Revocar **solo el token ficticio** invalidó ese enlace. Al restablecer el acceso local, se pudieron leer los mismos bytes con sesión: el archivo no se borró.

La prueba valida el riesgo y la revocación en el emulador, no el inventario ni los botones actuales de la consola de producción. No se consultó, imprimió ni revocó ningún token real. A02 conserva pendiente revisar los objetos reales y decidir la revocación individual de enlaces privados, preservando las imágenes compartibles de correos.

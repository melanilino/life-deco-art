# A02 — inventario y referencias de archivos del Hub

## A02 cerrado — seis enlaces antiguos revocados, 28 de noviembre de 2026

La propietaria autorizó expresamente revocar los seis enlaces para comenzar de cero. Esta decisión sustituye la conservación temporal anterior; esa excepción ya no sigue vigente.

Se retiró únicamente el metadato del token de descarga de los seis objetos inventariados en el bucket original del Hub, usando precondiciones de generación y metageneración. Se guardó la metadata previa solo en un directorio privado de Cloud Shell. No se copiaron tokens al repositorio ni al informe.

**Resultado verificado:** seis objetos actualizados y seis enlaces anteriores rechazados con 401/403. Los seis archivos conservan la misma generación, tamaño, tipo y SHA-256 de contenido; los demás metadatos permanecen iguales. La lectura administrativa de los bytes sigue funcionando. No se borraron archivos, no se crearon enlaces de reemplazo ni se cambiaron reglas, IAM, diseño, configuración del Hub, registros de negocio o servicios de respaldo. No hubo correos ni automatizaciones ejecutados.

Archivos: Prueba Hub - logo principal.png; Life Deco Art.png; Prueba Hub - documento.pdf; Camelia Beauty.ttf; Montserrat-Light.otf; Prueba Hub - logo adicional.png. Las fichas antiguas ya fueron vaciadas durante el inicio limpio autorizado; se puede cargar el contenido nuevo desde el Hub.

Evidencia privada: `hub-token-revocation-result.log` y directorio privado `hub-token-revocation-*` de la cuenta propietaria en Cloud Shell. Una recuperación futura no debe reintroducir tokens antiguos; no se ha restaurado ninguno. Las secciones inferiores quedan como historial del estado anterior.


## Revisión autenticada completada, 28 de noviembre de 2026

La propietaria completó la verificación de identidad. Se releyeron **individualmente los seis objetos** en Cloud Storage, con la cuenta propietaria del proyecto correcto. En cada uno se abrió «Editar metadatos» solo para leer y se salió con **Cancelar**, sin modificar campos ni guardar. Se obtuvo únicamente el nombre original y la presencia/no vaciedad del token, nunca su valor. Los seis siguen activos en Storage, aunque tres registros del Hub estén archivados.

| Archivo | Tamaño mostrado | MIME | Token de descarga presente/no vacío | Resultado |
|---|---:|---|---|---|
| Prueba Hub - logo principal.png | 401 B | image/png | Sí | Conservado |
| Life Deco Art.png | 17,3 KB | image/png | Sí | Conservado |
| Prueba Hub - documento.pdf | 602 B | application/pdf | Sí | Conservado |
| Camelia Beauty.ttf | 99,2 KB | font/ttf | Sí | Conservado |
| Montserrat-Light.otf | 91,5 KB | font/otf | Sí | Conservado |
| Prueba Hub - logo adicional.png | 401 B | image/png | Sí | Conservado |

Los metadatos `originalName` coinciden con el inventario previo; ninguno tiene `purpose`. Las últimas modificaciones que muestra la consola siguen siendo del 17/11. El listado usa tamaños redondeados para los objetos mayores; total aproximado 209,4 KB, presupuestado conservadoramente como 210.000 bytes. El bucket continúa en `us-east1`, clase mostrada «Regional» y acceso público «No público».

**Alcance:** revisión de existencia y metadatos de los seis destinos y conservación de sus tokens. No se construyeron, imprimieron ni abrieron URLs con tokens; por tanto, no se certifica aquí una descarga anónima de cada enlace ni ausencia en correos históricos. Tampoco se afirma que «No público» invalide los enlaces con token. Se mantiene la excepción temporal decidida por la propietaria; A02 conserva ese riesgo conocido hasta decidir su tratamiento definitivo. No se borraron recursos ni se cambió acceso alguno.

El bloqueo de identidad descrito en la sección siguiente está resuelto. Esa sección conserva el estado anterior a la verificación.

## Decisión de la propietaria y revisión del 28 de noviembre

La propietaria indicó revisar los enlaces individualmente y **conservarlos todos por ahora**. No se autoriza por ello revocar tokens, borrar archivos, cambiar permisos ni declarar públicos los recursos. Se conserva también el acceso histórico de los tres registros archivados.

| Archivo | Tratamiento individual acordado | Verificación actual pendiente |
|---|---|---|
| Prueba Hub - logo principal.png | Conservar objeto, registro archivado y enlace; el nombre no acredita que sea prescindible | Releer metadatos y comprobar acceso sin modificar el token |
| Life Deco Art.png | Conservar imagen de marca activa y enlace; acceso autenticado comprobado el 27/11 | Revalidar estado actual y tamaño |
| Prueba Hub - documento.pdf | Conservar documento, registro archivado y enlace; no abrir su contenido si bastan los metadatos | Releer metadatos y comprobar acceso sin modificar el token |
| Camelia Beauty.ttf | Conservar fuente activa y enlace | Releer metadatos y comprobar acceso sin modificar el token |
| Montserrat-Light.otf | Conservar fuente activa y enlace | Releer metadatos y comprobar acceso sin modificar el token |
| Prueba Hub - logo adicional.png | Conservar objeto, registro archivado y enlace | Releer metadatos y comprobar acceso sin modificar el token |

Se buscaron los seis IDs exactos en `panel`, `marketing` y `api` locales: sin referencias literales. Esto no inspecciona datos almacenados ni correos entregados. La lectura del 27/11 de los registros y automatizaciones sigue teniendo su alcance y fecha originales; no se presenta como una revisión actual de cada URL.

**Bloqueo actual de lectura:** la sesión inicial de Google Cloud no tenía acceso al proyecto. La cuenta propietaria existente requiere verificar identidad; se entregó el navegador a la propietaria. No se solicitaron permisos nuevos ni se extrajeron credenciales. Hasta volver a entrar no se certifican los tamaños o el estado actual de los seis enlaces. A02 permanece abierto, con decisión temporal de conservación registrada.

27 de noviembre de 2026, America/Santo_Domingo. Consulta de Google Cloud Storage, Firestore y Hub con la sesión propietaria existente. No hubo escrituras de datos, revocación de tokens, borrados, envíos ni tareas de Marketing. Los formularios de campos se abrieron solo para leer valores completos y se cerraron con Cancelar, sin editar ni pulsar Actualizar. No se incluyen valores de tokens ni enlaces de descarga con credenciales.

## Alcance comprobado

El listado de objetos activos del bucket Hub mostró una carpeta propietaria con seis archivos. Se contrastaron los nueve documentos visibles de `panelData/{propietaria}/records`, incluidos los archivados. Los seis objetos tienen una referencia `path` en un registro de recurso: **ninguno de estos seis queda clasificado como huérfano**. Los otros tres registros revisados no aportaron referencias a esos objetos. La comprobación fue secuencial, no una instantánea transaccional.

| Archivo | ID del objeto | Registro de recurso | Estado archivado |
|---|---|---|---|
| Prueba Hub - logo principal.png | `077301e3-c5e5-449d-b626-6404807ed714` | `d70084d6-1741-4c98-b22a-3f3b38fcb444` | Sí |
| Life Deco Art.png | `0fe0f1b0-1672-4219-ab86-f88c75e21833` | `81f67890-9cae-496d-91e5-b498a9fb5639` | No figura archivado; visible entre los activos |
| Prueba Hub - documento.pdf | `47e24afc-8451-4ebf-8d05-7919dac723ab` | `7a045e06-f1bf-4b51-9f6a-37e1376bc1ca` | Sí |
| Camelia Beauty.ttf | `5a537d00-02ce-4ed0-8717-2b3d9ec332ba` | `7b5c0fcc-8e9d-4faf-b71a-f49710b878f1` | No figura archivado; visible entre los activos |
| Montserrat-Light.otf | `c5801de8-f893-4703-87f9-404b84bc197f` | `7401d5c3-10a9-47aa-a57f-3e346803b755` | No figura archivado; visible entre los activos |
| Prueba Hub - logo adicional.png | `f86a1af6-7280-4e05-acb6-63255fc10edb` | `768c464a-4703-4c2a-a972-a8c6b2a286df` | Sí |

En la lectura anterior de metadatos, los seis tenían el campo `firebaseStorageDownloadTokens` y ninguno tenía `purpose`. No se copiaron sus valores ni se construyeron URLs con ellos para probarlas. El estado «No público» del bucket no se usa como prueba de que un enlace antiguo con token sea inválido.

## Contraste con Marketing

Se leyeron completos, mediante el campo String presentado por la consola, los 19 registros visibles de `marketingAutomations`, incluido `welcome`. En su contenido actual no se encontraron los seis IDs de objeto ni URLs de `firebasestorage.googleapis.com`. No se modificaron borradores, estados o plantillas ni se activó un flujo.

Esto **no demuestra ausencia de enlaces en mensajes ya entregados**, copias antiguas, otros buzones, historial de entregas u otros sistemas. No se consultó Gmail ni se reenvió un correo para verificarlo. La inspección no constituye una copia de seguridad y no amplía las garantías de consistencia del exportador.

## Propuesta concreta y decisiones pendientes

1. Conservar los seis objetos y sus registros, incluidos los archivados. Archivar no equivale a autorizar borrado o pérdida de acceso histórico.
2. Mantener la descarga con sesión del Hub. El CORS autorizado ya permitió comprobar el PNG de marca, sin cambiar reglas ni revocar tokens.
3. Antes de invalidar un token, decidir con la propietaria si ese archivo debe seguir accesible por un enlace compartido o por un correo antiguo. Si se autoriza retirarlo, hacerlo por objeto, mantener el archivo/historial y comprobar tanto el acceso autenticado como el rechazo del enlace anterior. La prueba con archivos ficticios ya realizada no autoriza revocar los reales.
4. Si debe conservarse una imagen pública en un correo entregado, documentar esa excepción y mantener su enlace; no tratarla como un adjunto privado por compartir carpeta.

**Estado A02:** inventario y referencia de los seis objetos actuales completados; decisión/revocación de enlaces históricos y comprobación posterior pendientes. No se declara cerrado el hallazgo.

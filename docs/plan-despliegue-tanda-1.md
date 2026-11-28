# Plan de despliegue de la Tanda 1

**Secuencia vigente:** la propietaria autorizó descartar los datos de prueba. Para ese inicio limpio seguir [cierre-publicacion-hub.md](cierre-publicacion-hub.md), que sustituye la migración histórica descrita debajo. La publicación sigue pendiente de autorización.


**Actualización del 28 de noviembre de 2026 — A01:** el contrato financiero 2 cambia la coordinación del Hub. Aplicar [el plan específico de A01](a01-publicacion-y-reversion.md), con ventana sin escrituras, cliente/backend compatibles, reglas, inventario administrativo y apertura de pestañas al terminar. No utilizar la antigua secuencia de pruebas/escrituras entre publicar el cliente y endurecer reglas, ni su reversión tras aceptar movimientos nuevos. La secuencia del CMS sigue separada. No hay autorización ni despliegue ejecutado.

**A01, actualización local del 27 de noviembre:** el contrato financiero completo sigue sin estar listo para publicar. El cliente local añade `history.intent` y `history.result`; una versión intermedia de reglas con lista cerrada sin esos campos lo rechazaría. No ejecutar el orden antiguo «código primero» sin comprobar la compatibilidad exacta del candidato y las reglas efectivamente publicadas. Revisar la secuencia y el plan de reversión al finalizar A01, antes de solicitar autorización. [Estado local y límites](a01-implementacion-local.md). No se hizo ningún despliegue.

**Actualización del 27 de noviembre de 2026:** el árbol actual exige la preparación de consultas de Marketing en **esquema 2**. Publicar cliente y backend compatibles en una misma ventana autorizada; cerrar/recargar las pestañas anteriores, que reciben 426 en listado, métricas y resúmenes. Consultar `preparacion-marketing-fase-2.md` para la preparación por páginas y el uso adicional de la cola existente. No hay un candidato limpio actualizado ni autorización de publicación.

El importador administrativo de Marketing está preparado y ensayado en emulador, sin ruta HTTP ni botón nuevo. No ejecutarlo como paso de despliegue ni como comprobación del sitio. Conserva límites de tamaño/cantidad y exige ventana pausada, plan revisado y transacción única; ver `recuperacion-hub.md`. Publicar código no autoriza restaurar datos, reencolar trabajos, activar flujos ni enviar pruebas.

**Tercera ronda de Fase 2:** este plan original no basta para publicar el árbol actual. Revisar antes `preparacion-marketing-fase-2.md`: hay recibos atómicos nuevos, séptima colección de copia, preparación obligatoria y reanudable de campos de consulta, y protocolo de métricas paginadas. Cerrar pestañas antiguas y publicar cliente/backend compatibles en la misma ventana autorizada. Una pestaña antigua recibe una indicación de recarga en lugar de un total parcial.

Revisar también `controles-publicacion-hub.md`: las 28 reparaciones históricas quedan manuales por criterio delegado de la propietaria, con pruebas previas a publicar. La suite del Hub sigue automática. Nada de ello se ha ejecutado remotamente. Las copias, controles operativos y el impacto de escrituras/almacenamiento adicional deben revisarse antes de autorizar la publicación. No usar el manifiesto antiguo como si identificara este candidato.

Preparado el 26 de noviembre de 2026, America/Santo_Domingo. **Documento de instrucciones futuras: no se ha ejecutado ningún despliegue ni se ha integrado nada en `main`.** Las autorizaciones de corrección no sustituyen la autorización pendiente para publicar reglas y código.

**Actualización por las rondas posteriores de Fase 2:** este plan describe la Tanda 1 original, no un candidato autorizado del árbol actual. Antes de cualquier publicación, regenerar una copia limpia y revisar el conjunto final, excluyendo cambios ajenos y prototipos. El manifiesto anterior quedó obsoleto. Consultar el seguimiento actual de `auditoria-hub.md`.

Los cambios posteriores requieren comprobar además: UID propietario para Marketing; persistencia de sesión y cierre por inactividad; fecha opcional de nacimiento; cabeceras privadas de `/panel.html`; y restricciones de entorno. Las API reales ahora exigen `VERCEL_ENV=production` y el almacén real exige el dominio oficial HTTPS. No usar previews ni `vercel dev` con credenciales reales como ensayo del Hub; usar fixtures/emuladores. Verificar el valor administrado por Vercel sin cambiar variables ni exponer secretos.

El nuevo workflow de pruebas solo está preparado: no fue ejecutado en GitHub ni se activó protección de rama. Revisar permisos de workflows anteriores, cuota/coste de Actions y exigir el check antes de considerar cerrada A16. El bloqueo de enmarcado está preparado, pero la política de recursos permanece en diagnóstico hasta verificar login, archivos y vistas previas. No interpretar estas notas como autorización de publicación.

Alcance: A03, A05, refuerzo limitado de A01, A02, exportación/documentación de A04 y corrección puntual A19. A01 continúa pendiente para su cierre integral. No se activan automatizaciones, correos, copias automáticas, PITR ni nuevos servicios de pago.

**Revisión previa a autorización:** H3 se comprueba mediante escritura únicamente en emuladores; no se crearán cotizaciones/facturas ficticias en producción, porque consumen numeración incluso en borrador. Las comprobaciones posteriores de producción se limitan a lectura, o a una operación auténtica necesaria y autorizada. La implementación externa de Google Apps Script de Contacto sigue pendiente de inspección antes de certificar compatibilidad completa. Detalle y evidencia en `respuestas-previas-despliegue-tanda-1.md`.

## 1. Condiciones antes de empezar

1. La propietaria debe autorizar expresamente la ventana y los despliegues. La ventana se programa para un momento sin trabajo administrativo. Reservar unos 45–60 minutos, incluyendo comprobaciones y margen de reversión; es una previsión operativa, no un plazo del proveedor.
2. Mantener acceso administrativo a Firebase Console y Vercel en una ventana separada del Hub/CMS. Confirmar que puede editar reglas y permisos; no depender de poder entrar al Hub para reparar Firebase.
3. Verificar los destinos por **ID**, en Configuración del proyecto → General:

   | Aplicación | Proyecto | Reglas Firestore | Reglas Storage | Configuración CLI |
   |---|---|---|---|---|
   | CMS | `lifedecoart-cms` | `firestore.rules` | `storage.rules` | `firebase.cms.json` |
   | Hub | `lifedecoart-hub` | `panel/firestore.rules` | `panel/storage.rules` | `firebase.hub.json` |

4. En cada proyecto, abrir **Firestore Database → Reglas** y **Storage → Reglas**. Copiar el texto actualmente publicado, sin editarlo, a cuatro archivos locales privados: `.tools/rollback/cms.firestore.rules`, `cms.storage.rules`, `hub.firestore.rules`, `hub.storage.rules`. Anotar la fecha y la versión visible. **No usar `git show` como sustituto de estas copias:** todavía no se ha confirmado que las reglas publicadas coincidan con Git. Crear `.tools/rollback` dentro del proyecto si no existe.
5. En Vercel, seleccionar el proyecto cuyo dominio sea `lifedecoart.com`, abrir **Deployments** y registrar la URL/ID, commit y estado del despliegue que sirve actualmente producción. Confirmar que es elegible para Instant Rollback y conservarlo. El ID real queda por registrar; el HEAD local `548c8ee` no prueba cuál está publicado.
6. Preparar una copia privada de datos y adjuntos con el mecanismo disponible y verificar su descarga. Las copias anteriores a esta tanda no contienen Marketing: conservarlo mediante el procedimiento administrativo autorizado o verificar primero la exportación ampliada en la etapa del código web. No afirmar que hay recuperación integral/PITR. Los detalles están en `recuperacion-hub.md`.
7. Preparar el commit selectivo de la tanda en la rama de trabajo, con revisión de sus archivos. **Excluir los cambios previos de `cms.js`, `panel.html`, `panel/login.css` y los prototipos ajenos.** No publicar todo el directorio de trabajo tal como está. Este commit todavía no se ha creado.
8. Ejecutar las pruebas en el commit candidato. Resultado local de esta preparación: **219 generales + 14 Hub + 5 CMS = 238 superadas**, cero fallos. Comandos:

   ```powershell
   node --experimental-vm-modules --test tests/*.test.mjs
   node tests/firebase/run.mjs cms
   node tests/firebase/run.mjs hub
   ```

9. Usar datos ficticios únicamente en los emuladores. En producción, elegir documentos/adjuntos reales ya existentes para la verificación de lectura. No crear ventas, clientes o proveedores ficticios, no modificar una venta real para probar ni borrar historial. Una prueba de escritura real necesita una operación auténtica aprobada; H3 completo ya está cubierto localmente.

## 2. CMS: crear el acceso ANTES de las reglas

Estos pasos administrativos los realiza la propietaria en su consola; no se han realizado durante la preparación.

1. Abrir [Firebase Console del CMS](https://console.firebase.google.com/project/lifedecoart-cms/overview). Confirmar `lifedecoart-cms` en la configuración general.
2. Menú izquierdo **Compilación / Build → Authentication → Usuarios / Users**.
3. Buscar la cuenta con la que normalmente se inicia sesión en el CMS. Abrir su fila/detalle y copiar el **UID de usuario**. No copiar el correo como ID, ni el UID del proyecto Hub. Si no se encuentra la cuenta o está inhabilitada, detenerse; no crear una segunda cuenta para sortear el problema.
4. Menú **Compilación / Build → Firestore Database → Datos / Data**. Elegir la base **`(default)`**.
5. Si no existe la colección, pulsar **Iniciar colección / Start collection**, escribir `cmsAccess` y pulsar **Siguiente / Next**. Si ya existe, abrirla y pulsar **Añadir documento / Add document**.
6. En **ID de documento**, pegar exactamente el UID copiado. **No usar ID automático**. Si ya existe ese documento, abrirlo y editar únicamente el campo necesario, conservando los demás.
7. Añadir el campo `enabled`, elegir tipo **boolean / booleano**, y seleccionar el valor **true**. No guardarlo como texto `"true"`. Pulsar **Guardar / Save**.
8. Revisar visualmente la ruta `cmsAccess / UID-copiado` y que `enabled` aparezca como booleano verdadero. Revisar la colección: únicamente la cuenta actual de la propietaria debe quedar habilitada. Si hay otras entradas, detenerse y revisarlas con ella; no eliminarlas automáticamente.
9. Mantener abierta Firebase Console. Este documento por sí solo no cambia las reglas actuales. No avanzar si UID, proyecto o tipo del campo son dudosos.

### Publicar y comprobar el CMS, en este orden

Los comandos siguientes son para el responsable técnico, desde `C:\Proyectos\Life Deco Art`, después de autorización. Usan la CLI local ya preparada, sin instalarla globalmente:

```powershell
$taskFirebaseCli = Join-Path (Get-Location) 'tests/firebase/node_modules/firebase-tools/lib/bin/firebase.js'
# Solo si falta una sesión administrativa de CLI: abre el navegador para autenticarte.
node $taskFirebaseCli login

# CMS: primero Firestore.
node $taskFirebaseCli deploy --config firebase.cms.json --project lifedecoart-cms --only firestore:rules
```

1. Comprobar salida correcta y, en la consola del CMS, que **Firestore → Reglas** muestra la nueva versión. Si falla el comando, no ejecutar el siguiente.
2. Abrir [el CMS oficial](https://lifedecoart.com/cms), guardar cualquier trabajo pendiente, cerrar su sesión y volver a entrar con la cuenta cuyo UID se habilitó. Abrir una sección existente y comprobar que puede leer sus datos administrativos. No usar la consola de Firebase para concluir que la web tiene permiso: la consola administrativa puede saltarse las reglas del cliente.
3. Comprobar escritura con el simulador de reglas de Firestore: **Firestore → Reglas → Simulador de reglas / Rules playground**; operación **create**, ubicación `content/verificacion-tanda-1` (la consola puede mostrar ya el prefijo de la base), autenticación activada y UID propio verificado. Usar datos de prueba simples y pulsar **Ejecutar / Run**. Debe permitirla. Repetir sin autenticación y con un UID ficticio distinto: debe rechazar ambas escrituras. El simulador evalúa la regla sin crear ese contenido publicado. No introducir contraseñas o tokens.
4. Para comprobar un guardado real de la interfaz, elegir con la propietaria una sección existente y guardar **sin cambiar sus valores**, anotando los valores previos. Comprobar confirmación, recargar y verificar que siguen iguales. No usar un cambio de texto público como prueba improvisada. Si la interfaz no ofrece guardar sin cambios, no declarar esta comprobación realizada: acordar un elemento reversible antes de continuar.
5. Si falla un acceso legítimo, revisar primero UID y booleano de `cmsAccess`; detener el avance y usar la reversión si no se resuelve. Solo con esta etapa correcta, publicar Storage:

   ```powershell
   node $taskFirebaseCli deploy --config firebase.cms.json --project lifedecoart-cms --only storage
   ```

6. Si Firebase pide habilitar la consulta Storage → Firestore, seguir la sección 6; no aceptar permisos distintos ni cambios de facturación sin autorización.
7. Volver a iniciar sesión en el CMS y abrir una imagen/archivo existente desde su interfaz. En el lugar de edición habitual con campo de archivo, seleccionar un archivo ficticio pequeño del formato admitido. Si su selección publica o sustituye contenido al guardarse, acordar antes el elemento reversible y su restauración; no sobrescribir un archivo importante. La prueba de subida y escritura no debe darse por realizada solo porque se ve una imagen pública.
8. Abrir la web pública en ventana privada y comprobar contenido e imágenes. Su lectura pública debe conservarse. Registrar resultado de ambas etapas antes de pasar al Hub.

## 3. Hub: coordinar código, reglas y pestañas

**Orden obligatorio: código compatible → Firestore Hub → Storage Hub.** Las reglas anteriores admiten los campos nuevos; las reglas nuevas rechazan escrituras del cliente anterior. Por eso no se publican primero las reglas.

1. Guardar o cancelar formularios pendientes del Hub y del CMS. Cerrar sus pestañas en todos los equipos/dispositivos que se usen para administrar. Mantener abiertas solo las consolas de Firebase/Vercel y este plan. No dejar una pestaña vieja de fondo lista para guardar.
2. Confirmar en `lifedecoart-hub` que `panelAccess/{UID-propio-del-Hub}` ya existe y contiene booleano `enabled: true`. Contrastar ese UID con Authentication del Hub y con el UID fijo conservado en `panel/storage.rules`. Si no coinciden, detenerse; no copiar el UID del CMS ni ampliar permisos.
3. Tras autorización, integrar únicamente el commit revisado de la tanda en `main` mediante el flujo Git del proyecto y dejar que Vercel despliegue. No crear un despliegue desde el directorio con cambios ajenos, ni una vista previa obligatoria. En **Vercel → proyecto → Deployments**, esperar **Ready** y comprobar commit, entorno **Production** y dominio oficial. Si está configurado otro mecanismo de publicación, confirmarlo antes de ejecutar; no asumir que una subida de archivos publica producción.
4. Abrir **una pestaña nueva** de [Hub](https://lifedecoart.com/panel). Pulsar **Ctrl+F5**. Iniciar sesión y cargar los datos. Registrar que se sirve el commit nuevo; el responsable técnico puede comprobar en DevTools → Network la respuesta de `panel/store.mjs` y que contiene `operationId`, y de `panel/domain.mjs` la corrección de A19. No inspeccionar ni copiar tokens en un informe.
5. Ejecutar las comprobaciones H1–H4 de lectura de la sección 4. Su variante de escritura ficticia solo se ejecuta en emuladores. Comprobar también el CMS después de esta publicación web compartida. Si falla, detenerse antes de endurecer las reglas.
6. Cerrar de nuevo las pestañas de administración. Publicar **solo Firestore del Hub**:

   ```powershell
   node $taskFirebaseCli deploy --config firebase.hub.json --project lifedecoart-hub --only firestore:rules
   ```

7. Confirmar versión en la consola. Abrir pestaña nueva, Ctrl+F5, iniciar sesión y repetir H1–H4 de lectura. No crear otra cotización de prueba. Cuando ocurra la primera escritura auténtica necesaria y autorizada, confirmar que deja `operationId` en `panelData/{UID}/meta/state` y la misma versión en `history/{operationId}`. No exigir crear un registro ficticio para producir esos campos, ni editar los metadatos para forzar un resultado.
8. Con esa etapa aprobada, publicar **solo Storage del Hub**:

   ```powershell
   node $taskFirebaseCli deploy --config firebase.hub.json --project lifedecoart-hub --only storage
   ```

9. Resolver únicamente el permiso de consulta entre servicios autorizado. Repetir H1 y H4 en pestaña nueva, leyendo un adjunto privado propio existente. La subida ficticia ya se prueba en el emulador; si se verifica una subida real, debe ser un archivo auténtico necesario y autorizado. Comprobar que no hubo errores de permiso y que el archivo puede abrirse después de recargar.
10. Hacer una última comprobación del CMS y del sitio público. Si todo pasa, anotar commits, versiones de reglas, hora local y resultados. Comunicar a la propietaria que puede reabrir el Hub. Los demás dispositivos deben abrir pestaña nueva/recargar antes de volver a trabajar.

No se invalida ni se altera deliberadamente ninguna sesión real para comprobar revocación en producción. Las pruebas de cuenta ajena y revocada ya se realizaron localmente. No pulsar **Activar**, **Enviar prueba**, recuperación de contraseña ni acciones de procesamiento, ni enviar suscripciones o Contacto durante esta verificación. No se ha comprobado que todas las automatizaciones reales estén pausadas. La ventana no detiene por sí misma formularios públicos, tareas externas o envíos que ya estuviesen activos: confirmar su estado previamente y, si se necesita cambiarlo, pedir autorización.

## 4. Comprobaciones del Hub después de cada etapa

Las comprobaciones de producción son de lectura sobre registros existentes. Las escrituras ficticias se hacen únicamente en emuladores; las de negocio reales, solo cuando sean necesarias y estén autorizadas. Esta separación no prueba un guardado nuevo en producción sin realizarlo: verifica acceso/lectura publicados y conserva la evidencia local de escritura. No se han realizado estas acciones en producción.

| Prueba | Pasos y resultado esperado |
|---|---|
| H1: acceso | Abrir pestaña nueva en `/panel`, Ctrl+F5; iniciar sesión con la cuenta del Hub. Ver Inicio y abrir Clientes, Catálogo y Administración. No debe aparecer acceso pendiente ni error de permisos. Cerrar sesión, recargar la URL y comprobar que los datos privados no quedan visibles; volver a iniciar sesión |
| H2: proveedor | **Catálogo → Proveedores**; elegir **Proveedores** y abrir un proveedor propio ya existente. Buscarlo y recargar sin editarlo. Crear/editar un proveedor ficticio se verifica con `node tests/firebase/run.mjs hub`; en producción, guardar únicamente el siguiente proveedor real que se necesite y se autorice |
| H3: cotización a factura | **Solo en emulador**, `node tests/firebase/run.mjs hub` recorre creación de cliente/cotización, enviada/aprobada, conversión a pedido/factura y pagos/reembolso con datos ficticios. Ya pasó: factura sin `stage`, pedido Pendiente. **En producción**, abrir cotización y factura reales vinculadas existentes y recargar; no pulsar **Crear factura**, **Emitir** ni registrar pagos para la verificación. La siguiente conversión real necesaria y autorizada servirá de comprobación de escritura real y consumirá legítimamente su número |
| H4: adjunto | Abrir desde el Hub un recurso o adjunto privado propio existente, después de iniciar sesión y recargar. La subida ficticia se prueba en el emulador; no crear ni sustituir archivos reales para probar. Una imagen pública o una URL antigua con token no demuestra que el control privado esté funcionando |
| H5: copia ampliada | **Administración → Seguridad**, usar la descarga de copia disponible. Abrir el JSON localmente en un editor privado y comprobar `marketing.collections` con sus seis nombres: `marketingSubscribers`, `marketingSettings`, `marketingTemplates`, `marketingAutomations`, `marketingSequences`, `marketingRate`. No imprimir contactos en registros ni adjuntar la copia a este informe. No restaurarla ni ejecutar trabajos. Revisar `includesFiles` según la modalidad elegida |

H5 se hace tras publicar el código compatible y se puede repetir al terminar. El botón puede registrar `lastBackup` y un historial administrativo: no altera consecutivos comerciales ni envía correos, pero no es una interfaz absolutamente sin escrituras. Para cualquier fallo: anotar etapa, hora y mensaje sin secretos; dejar de guardar y no continuar con el siguiente despliegue.

## 5. Reversión: pasos, orden y tiempos

### Preparar los comandos antes de la ventana

Después de guardar los cuatro textos publicados indicados en la sección 1, crear **en `.tools/rollback`** estas dos configuraciones. No contienen claves y no deben publicarse con la web:

`firebase.cms.json`:

```json
{"firestore":{"rules":"cms.firestore.rules"},"storage":{"rules":"cms.storage.rules"}}
```

`firebase.hub.json`:

```json
{"firestore":{"rules":"hub.firestore.rules"},"storage":{"rules":"hub.storage.rules"}}
```

Para ejecutar un comando de reversión, conservar `$taskFirebaseCli` con la ruta absoluta definida antes y usar:

```powershell
Push-Location -LiteralPath '.tools/rollback'
try {
  # EJEMPLO CMS: ejecutar solo la reversión correspondiente al fallo.
  node $taskFirebaseCli deploy --config firebase.cms.json --project lifedecoart-cms --only firestore:rules
} finally { Pop-Location }
```

No ejecutar los cuatro comandos indiscriminadamente. Desde esa carpeta, estas son las combinaciones exactas:

| Qué restaurar | Comando, después de `Push-Location` |
|---|---|
| Firestore CMS anterior | `node $taskFirebaseCli deploy --config firebase.cms.json --project lifedecoart-cms --only firestore:rules` |
| Storage CMS anterior | `node $taskFirebaseCli deploy --config firebase.cms.json --project lifedecoart-cms --only storage` |
| Firestore Hub anterior | `node $taskFirebaseCli deploy --config firebase.hub.json --project lifedecoart-hub --only firestore:rules` |
| Storage Hub anterior | `node $taskFirebaseCli deploy --config firebase.hub.json --project lifedecoart-hub --only storage` |

**Alternativa sin terminal, por cada regla:** Firebase Console → seleccionar el ID correcto → Firestore Database o Storage → **Reglas** → seleccionar todo el editor → pegar el texto del archivo anterior correspondiente → **Publicar / Publish** → comprobar la fecha/versión. No pulsar publicar en el otro proyecto. Esto vuelve a publicar una versión anterior del texto; no borra los registros existentes.

### Elegir la reversión correcta

- **Fallo del CMS después de Firestore:** comprobar primero el UID y `enabled` en `cmsAccess`. Si hay que revertir, restaurar únicamente Firestore CMS, abrir pestaña nueva y repetir el acceso. No tocar Hub ni Vercel por un error aislado de autorización del CMS.
- **Fallo de archivos CMS después de Storage:** restaurar Storage CMS anterior y volver a comprobar. Si se abandona toda la etapa del CMS, restaurar también Firestore CMS. Las reglas anteriores vuelven a tener los riesgos descritos en A03: es una recuperación temporal, no un cierre de seguridad.
- **Fallo de código web antes de publicar reglas Hub:** usar la reversión de Vercel descrita abajo. Las reglas Hub siguen siendo las anteriores.
- **Fallo de Firestore Hub con código nuevo correcto:** detener escrituras/cerrar pestañas; restaurar Firestore Hub anterior, esperar propagación y reabrir con Ctrl+F5. El código nuevo puede mantenerse con esas reglas anteriores; los documentos ya creados no se eliminan.
- **Fallo aislado de Storage Hub:** restaurar únicamente Storage Hub anterior y comprobar H4. Conservar Firestore y código si funcionan.
- **Reversión completa de Hub tras publicar sus reglas:** detener escrituras y cerrar pestañas → restaurar Storage Hub anterior si se cambió → restaurar Firestore Hub anterior → confirmar propagación con una pestaña nueva y cerrarla → revertir código en Vercel → abrir pestañas nuevas y repetir H1–H4. **No servir primero el cliente antiguo con las reglas nuevas.**

### Revertir la web en Vercel

1. Abrir Vercel → proyecto del dominio `lifedecoart.com` → **Overview → Production Deployment → Instant Rollback**. También puede estar en el menú `…` de **Deployments**.
2. Seleccionar el despliegue anterior registrado, comprobar dominio y commit, pulsar **Continue** y **Confirm Rollback**. No elegir un despliegue de otro proyecto. La elegibilidad depende del plan: comprobarla antes de la ventana.
3. Esperar la confirmación, abrir el dominio en pestaña nueva con Ctrl+F5 y repetir las comprobaciones. Esta reversión afecta la web compartida, incluido el CMS; no revierte Firebase, datos ni tareas externas.
4. Alternativa de CLI, solo si Vercel CLI está autenticada y vinculada al proyecto/equipo correctos: `vercel rollback <URL-o-ID-anterior-verificado>`. El marcador debe sustituirse; no se ha inventado una URL ni instalado esa CLI para este plan.
5. Registrar el estado de Vercel: Instant Rollback desactiva la asignación automática de producción. No reactivarla por accidente con otra promoción. Revisar después el commit de `main` en una rama de corrección; no hacer `reset --hard`, reescritura de historial ni un push de emergencia sin revisión.

Vercel documenta estos pasos y el cambio de asignación automática en [Instant Rollback](https://vercel.com/docs/instant-rollback). No se cambian variables de entorno en este procedimiento.

### Cuánto puede tardar

| Operación | Tiempo de respuesta previsto y condición de cierre |
|---|---|
| Detectar y decidir detener | Objetivo operativo: comenzar la reversión en 2–5 minutos desde un fallo confirmado. No seguir creando registros mientras se investiga |
| Volver a publicar una regla anterior | Reservar 2–5 minutos para ejecutar/publicar, más propagación. Firebase advierte varios minutos; Firestore indica hasta 1 minuto para consultas nuevas y hasta 10 minutos para listeners activos. Estos no son SLA de recuperación. Cerrar pestañas y comprobar realmente el permiso, no solo mirar el reloj |
| Cambio de dominio a despliegue Vercel anterior | Vercel lo describe como inmediato tras confirmar, sin reconstrucción. Reservar 2–5 minutos para los clics y comprobaciones. No garantiza eliminar clientes antiguos de pestañas abiertas |
| Reversión completa Hub | Reservar 10–20 minutos si se conservan las copias y el despliegue elegible. Es una estimación operativa; ante fallo de consola/red/IAM puede tardar más |

Fuentes de propagación: [gestión de reglas](https://firebase.google.com/docs/rules/manage-deploy), [actualización de reglas Firestore](https://firebase.google.com/docs/firestore/security/get-started). Storage debe comprobarse de forma efectiva: no se le asigna el plazo de Firestore como garantía.

No eliminar `cmsAccess`, `panelAccess`, historiales ni metadatos para revertir una versión de software. Una reversión de reglas/código no restaura datos ni deshace escrituras ya confirmadas. La recuperación de datos es una operación distinta, con autorización propia.

## 6. Permiso Storage → Firestore y lecturas adicionales

Las nuevas reglas de Storage consultan **solo la base `(default)` del mismo proyecto**: `cmsAccess/{uid}` en CMS y `panelAccess/{uid}` en Hub. Al publicar puede aparecer una solicitud para conceder al agente de Storage permiso de consulta de Firestore. No se crea una API ni un servidor nuevo.

Antes de aceptarla, confirmar proyecto, autorización de la propietaria y alcance. En Google Cloud Console → **IAM y administración → IAM**, seleccionar el proyecto correcto y activar **Include Google-provided role grants / Incluir concesiones de roles proporcionadas por Google**. La identidad relevante termina en `@gcp-sa-firebasestorage.iam.gserviceaccount.com`; el rol documentado es **Firebase Rules Firestore Service Agent**. Usar el aviso guiado de Firebase; no conceder Owner/Editor ni generar claves privadas. Si pide otra cosa, detenerse y revisar. [Procedimiento oficial](https://firebase.google.com/docs/rules/manage-deploy#manage_permissions_for_cross-service_cloud_storage_security_rules).

Si se revierte este permiso: **primero** publicar reglas de Storage que no lo necesiten y confirmar que funcionan; solo después retirar, con autorización, el rol añadido de ese agente en IAM → editar su acceso → quitar únicamente ese rol → guardar. No borrar la cuenta de servicio ni otros roles. Si ese rol ya existía antes de la tanda, no retirarlo como parte de esta reversión.

Estas consultas consumen cuota de Firestore y pueden generar cargos. Cada evaluación de Storage consulta un documento de acceso con `exists/get`; no asumir que cada aparición textual es una lectura facturada independiente ni prometer una caché efectiva. Como presupuesto conservador para esta implementación, contemplar hasta dos consultas por evaluación de Storage y medir el consumo real. La API privada de archivos añade además su lectura de `panelAccess`. [Lecturas desde reglas Storage](https://firebase.google.com/docs/storage/security/rules-conditions).

También cuentan las lecturas dependientes de las reglas Firestore de A01, las consultas normales del Hub y la exportación manual de Marketing (un documento por página, más comprobaciones de autorización). En reglas Firestore se factura por documento dependiente necesario, no por repetir su referencia. La cuota general publicada es 50.000 lecturas diarias para la base elegible; hay que confirmar consumo y elegibilidad de cada proyecto, sin asumir que toda la cuota está libre. [Facturación Firestore](https://firebase.google.com/docs/firestore/pricing).

**Cálculo orientativo:** coste adicional = lecturas adicionales efectivamente facturables ÷ 100.000 × tarifa de la ubicación. La tabla consultada muestra **US$0,03/100.000 en la selección predeterminada Iowa**; no se presenta como tarifa confirmada de `nam5` ni del CMS. A esa tarifa de ejemplo, 10.000 lecturas facturables serían US$0,003; 100.000, US$0,03. No incluye almacenamiento, transferencia, operaciones Storage, escrituras, impuestos ni otros consumos. En [precios oficiales](https://cloud.google.com/firestore/pricing), elegir la ubicación real de cada base y registrar su tarifa antes de aceptar costes. La documentación local sitúa el Hub en `nam5`; su ubicación publicada y la del CMS requieren confirmación en consola.

Para observarlo: Firebase → proyecto → **Firestore → Usage/Uso**, y Google Cloud → proyecto → **Billing/Facturación → Reports/Informes**, filtrando Firestore y el periodo. Anotar consumo antes/después; no activar presupuestos/servicios de pago adicionales sin autorización. No se ha concedido ningún permiso entre servicios ni activado respaldos con coste durante esta preparación.

## 7. Archivos de la tanda: explicación y riesgo

Riesgo aquí significa qué podría fallar al publicarlo, no una vulnerabilidad nueva confirmada.

| Archivo | Para qué cambió | Riesgo práctico |
|---|---|---|
| `firestore.rules` | CMS limita administración a `cmsAccess` | Alto si falta el UID habilitado: bloquea guardados; crear acceso antes |
| `storage.rules` | CMS limita subida/borrado a esa misma autorización | Puede bloquear archivos si falta permiso entre servicios; lectura pública conservada |
| `panel/firestore.rules` | Proveedores, esquemas, versiones y recibo de operación | Alto por compatibilidad con pestañas/clientes antiguos; A01 no queda cerrado integralmente |
| `panel/storage.rules` | Adjuntos privados exigen acceso Hub vigente | Puede bloquear acceso si UID/permiso no coincide; URLs históricas con token siguen pendientes |
| `panel/store.mjs` | Escribe recibo compatible; amplía copia con Marketing | Requiere coordinación con reglas; copia tarda más y no es instantánea global |
| `panel/domain.mjs` | A19: omite `stage` solo en factura convertida y lo mantiene en pedido | Bajo y localizado; sin omisión global de valores inválidos |
| `api/brand-file.js` | Verifica permiso Hub antes de entregar archivo | Si falla la consulta, no entrega el archivo; falla cerrado |
| `api/marketing.js` | Añade ruta autenticada de copia, solo lectura | Expone datos privados solo a autorización existente; no ejecuta envíos |
| `marketing/backup.cjs` | Lista cerrada de seis colecciones, por páginas pequeñas | Más peticiones y tiempo; no modifica datos ni exporta secretos de entorno |
| `firebase.cms.json` | Selecciona reglas del CMS y puertos locales | Riesgo de destino si se omite `--project`; el plan lo exige |
| `firebase.hub.json` | Selecciona reglas del Hub y puertos locales | Igual: no intercambiar configuraciones |
| `.gitignore` | Excluye herramientas y logs locales de Git | No cambia la web; evita subir herramientas y resultados |
| `.vercelignore` | Excluye herramientas, pruebas, configuraciones y documentos operativos del sitio | Los documentos dejan de ser artefactos públicos del despliegue; no altera funciones del Hub |
| `tests/brand-file.test.mjs` | Comprueba autorización/revocación de la API de archivos | Solo pruebas, sin peticiones reales |
| `tests/panel-store.test.mjs` | Prueba copia, paginación, sesión y persistencia | Solo pruebas; simula proveedor y no sustituye al emulador |
| `tests/marketing-backup.test.mjs` | Prueba ruta de copia y ausencia de envíos/escrituras | Solo pruebas, proveedores simulados |
| `tests/panel-domain.test.mjs` | Regresión puntual de A19, incluidos campos heredados | Solo pruebas de cálculo/objetos |
| `tests/firebase/rules.test.mjs` | Ejecuta reglas y adaptador real con datos ficticios | Escribe exclusivamente en emuladores demo; no prueba configuración Auth publicada |
| `tests/firebase/run.mjs` | Arranca/detiene emuladores con proyectos demo | Necesita puertos locales disponibles; no ejecuta `deploy` |
| `tests/firebase/package.json` | Herramientas de prueba autorizadas | Dependencias de desarrollo separadas de la web |
| `tests/firebase/package-lock.json` | Fija versiones e integridades de esas herramientas | Debe conservarse para reproducibilidad; no es una actualización del SDK web |
| `tests/firebase/README.md` | Explica ejecución y límites de las pruebas | Documento, sin acciones automáticas |
| `docs/auditoria-hub.md` | Estado de cada hallazgo y resultados actuales | Informe privado del proyecto; no equivale a cierre de pendientes manuales |
| `docs/despliegue-reglas.md` | Correspondencia de proyectos y comandos | Instrucciones futuras, no despliegue ejecutado |
| `docs/recuperacion-hub.md` | Qué incluye la copia y cómo recuperarla sin repetir envíos | Restauración administrativa de Marketing sigue manual |
| `docs/plan-despliegue-tanda-1.md` | Orden, verificaciones, reversión y costes | Plan pendiente de autorización, con datos de producción por confirmar |

Las herramientas descargadas y cachés están en `.tools/`, y las dependencias instaladas en `tests/firebase/node_modules/`; se excluyen del despliegue y del seguimiento. **No se cambiaron colores, tipografía, menú ni diseño.** Los cambios preexistentes en `cms.js`, `panel.html`, `panel/login.css` y prototipos no forman parte de esta tanda ni se deben colar en su publicación.

## 8. Estado de salida de esta preparación

- A19 corregido y comprobado localmente: factura sin `stage`, pedido con etapa Pendiente. No se añadió `ignoreUndefinedProperties` ni una limpieza general de `undefined`.
- 238 pruebas superadas: 219 generales, 14 Hub y 5 CMS; cero fallos. Las comprobaciones de producción de este plan siguen sin ejecutar.
- Repetidas las 238 en una copia limpia sin los tres cambios previos ni prototipos; tres pruebas adicionales de lecturas públicas del CMS también en verde. Las 219 generales pasaron además con red real bloqueada y cero intentos de conexión. Evidencia y límite de Apps Script externo en `respuestas-previas-despliegue-tanda-1.md`.
- Nada integrado en `main`, sin commit nuevo de la tanda, sin push, sin despliegue y sin permisos administrativos reales concedidos.
- A01 continúa pendiente de cierre integral; revisión de enlaces con token de A02, aprovisionamiento/confirmación del CMS y recuperación integral de A04 siguen pendientes.

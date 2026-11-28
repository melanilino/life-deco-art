# Reglas Firebase: proyectos separados

Preparación local de la Tanda 1, 26 de noviembre de 2026. **No se han desplegado estas configuraciones. Las reglas requieren autorización expresa antes de publicarse.**

## Correspondencia comprobada en código

| Aplicación | Proyecto Firebase | Configuración web | Reglas Firestore | Reglas Storage | Configuración CLI |
|---|---|---|---|---|---|
| Hub | `lifedecoart-hub` | `panel/firebase-config.mjs` | `panel/firestore.rules` | `panel/storage.rules` | `firebase.hub.json` |
| CMS | `lifedecoart-cms` | `firebase-config.js` | `firestore.rules` | `storage.rules` | `firebase.cms.json` |

Los archivos de reglas no contienen el ID del proyecto. Su destino lo determina la consola seleccionada o el argumento `--project` de Firebase CLI. Antes de esta tanda no había configuración CLI versionada; no se puede deducir el último despliegue a partir del repositorio.

## Confirmar lo publicado, sin modificarlo

1. Abrir Firebase Console y comprobar el **ID**, no solo el nombre visible, en Configuración del proyecto → General.
2. En `lifedecoart-hub`, leer Firestore → Reglas y Storage → Reglas, comparándolas exclusivamente con los archivos de `panel/` de la tabla.
3. Repetir en `lifedecoart-cms`, comparando exclusivamente con los archivos de raíz.
4. Conservar una copia de las reglas publicadas y su fecha para poder revertir. No pulsar Publicar durante esta comprobación.
5. Confirmar en Authentication el UID de la cuenta administradora del CMS. Compartir correo no implica compartir UID entre proyectos. No copiar el UID del Hub como sustituto.

La comprobación de las reglas publicadas y del UID del CMS sigue pendiente; no se afirman como verificados por esta guía.

### Preparación administrativa de A03 (pendiente, no ejecutada)

La propietaria aprobó acceso solo para su cuenta actual. Tras verificar su UID en Authentication **del CMS**, preparar en Firestore del CMS el documento `cmsAccess/{UID-verificado}` con `enabled: true`. Confirmar que no existan otras cuentas habilitadas en esa colección. Las reglas no permiten escribir esta lista desde ningún cliente, ni siquiera desde una sesión habilitada.

Este paso debe coordinarse con el despliegue autorizado; sin el documento, las nuevas reglas cierran la administración por defecto. No se creó ningún documento de producción en esta tanda.

Storage consulta esa misma autorización en Firestore. Firebase puede solicitar permiso para que el agente de reglas de Storage consulte Firestore; esas lecturas usan cuota y pueden generar cargos. No se activará ese permiso ni ningún servicio sin autorización. Referencia: https://firebase.google.com/docs/storage/security/rules-conditions

## Publicación futura, solo después de autorización

Desde la raíz del repositorio, con Firebase CLI autenticada en una cuenta administradora y las pruebas locales superadas:

```powershell
# HUB exclusivamente; no ejecutar sin autorización.
firebase deploy --config firebase.hub.json --project lifedecoart-hub --only firestore:rules,storage

# CMS exclusivamente; no ejecutar sin autorización.
firebase deploy --config firebase.cms.json --project lifedecoart-cms --only firestore:rules,storage
```

No usar un `firebase deploy` genérico ni depender del último proyecto seleccionado. Vercel despliega la web; publicar código web no publica por sí mismo estas reglas. Si cambia el contrato de escritura del cliente, coordinar ambos despliegues antes de publicar para evitar rechazos de operaciones legítimas.

El refuerzo limitado de A01 añade `operationId` a los metadatos y `version` al historial de cada transacción. `panel/store.mjs` ya prepara esos campos, incluida la recuperación aditiva. **Una pestaña con el cliente anterior no puede escribir bajo las nuevas reglas.** Acordar una ventana de publicación y recarga de pestañas, confirmar el cliente compatible y publicar las reglas solamente con autorización. No desplegar las reglas de manera aislada sobre clientes antiguos.

Para A02, Storage conserva además el UID fijo de la propietaria del Hub y exige `panelAccess.enabled`. La API de archivos consulta también ese permiso con la sesión del solicitante. El permiso entre Storage y Firestore y los enlaces con token emitidos anteriormente requieren revisión manual antes del cierre. Los enlaces ya compartidos no se invalidan indiscriminadamente: pueden usarse en correos o materiales existentes.

## Pruebas locales

Se utilizarán IDs `demo-...`, exclusivamente en emuladores de Firestore y Storage ligados a `127.0.0.1`. Las pruebas no deben cargar credenciales reales ni llamar a Gmail, Cloud Tasks o datos de producción. Las herramientas de prueba y Java se preparan únicamente con autorización; no son dependencias del navegador.

Herramientas autorizadas y preparadas localmente. Ejecución reproducible y versiones en `tests/firebase/README.md`:

```powershell
node tests/firebase/run.mjs cms
node tests/firebase/run.mjs hub
```

No se deben confundir pruebas Node con Firebase simulado con la ejecución real del motor de reglas. Hasta ejecutar el emulador no se declararán verificadas estas reglas.

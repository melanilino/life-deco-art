# Pruebas de reglas locales

El respaldo automático preparado se ensaya aparte con `node tests/firebase/backup-run.mjs`: solo Storage demo en localhost, seis archivos sintéticos, sin credenciales reales ni servicios activados. No ejecutarlo en paralelo con otras suites. Forma parte del workflow/hook preparados; los detalles de garantías y límites están en `docs/respaldo-automatico-local.md`.

Herramientas autorizadas para la Tanda 1. No forman parte de la web ni crean infraestructura: Node 24, Java portátil 21 en `.tools/java/`, Firebase CLI 15.37.0, `@firebase/rules-unit-testing` 6.0.0 y SDK Firebase 13.4.0 para pruebas. El SDK del navegador de producción sigue sin cambios en 10.12.2.

El lockfile fija dependencias de desarrollo. Con npm y Java preparados dentro del proyecto:

```powershell
node .tools/npm/package/bin/npm-cli.js ci --prefix tests/firebase --cache .tools/npm-cache --ignore-scripts --no-fund --no-audit
node tests/firebase/run.mjs cms
node tests/firebase/run.mjs hub
```

El lanzador elige exclusivamente `demo-lda-cms` o `demo-lda-hub`, usa `127.0.0.1:8080` y `127.0.0.1:9199` y desactiva la UI. Ejecutar CMS y Hub **en secuencia**: comparten puertos. Cada ejecución arranca y detiene los emuladores. Descargas y caché de emuladores quedan en `.tools/`, excluido de Git y Vercel.

Las pruebas abortan sin las variables de host de los emuladores o ante destinos distintos de localhost. Las cuentas y datos son ficticios. El UID fijo de la regla Storage del Hub se usa como identidad simulada; no se obtiene un token real de esa cuenta. La autorización del CMS se siembra únicamente en el emulador, nunca en producción.

`realStore()` conecta las funciones reales de Firestore al `panel/store.mjs` actual. Solo simula el estado de inicio de sesión y normaliza objetos entre los realms de Node VM y el SDK; las transacciones y la evaluación de reglas ocurren realmente en el emulador. No prueba contraseñas, recuperación de acceso ni configuración del proveedor Auth.

## Alcance de A01

Actualización del 28 de noviembre: el almacén usa el contrato financiero certificado de `panel/firestore.rules` y `panel/financial-contract.mjs`. Se ensayan estructura/historial, cálculo por líneas, saldos, pagos originales y reembolsos, numeración, cargos administrativos, respuesta perdida, preparación/cancelación y recuperación mixta de 400 registros. `realStore()` simula únicamente la identidad y el almacenamiento de sesión y puede perder deliberadamente la respuesta después de confirmar; transacciones/reglas/Storage se ejecutan en emuladores reales.

La escritura antigua `operation()` de los tests es ahora un ataque de cliente incompatible y se rechaza incluso con datos bien formados. Los casos válidos usan `certified()` o el almacén real. No se conserva una vía antigua permisiva para hacer pasar las pruebas.

La suite adicional se ejecuta con:

```powershell
node tests/firebase/financial-contract-run.mjs
```

Utiliza exclusivamente `demo-lda-a01-contract`, Firestore `127.0.0.1:8085` y hub de emuladores `127.0.0.1:4405`, con **las mismas reglas del Hub**. Incluye ataques que omiten el dominio, comprobación de publicación incompleta, revocación durante una operación e inventario administrativo de 600 registros. No utiliza las reglas del prototipo `a01-proof.rules` como sustituto de las del Hub.

Los ejecutores comparan huellas de fuentes/reglas antes y después; si cambian durante la suite, ese resultado no sirve para certificar el candidato. Ejecutar las suites de emuladores en secuencia para evitar competir por puertos auxiliares y ficheros de registro.

El workflow `hub-tests.yml` y el hook de publicación preparados ejecutan lógica, Hub, contrato financiero, CMS y recuperación, en secuencia. El ejecutor financiero admite Java local Windows, `JAVA_HOME` o PATH en Linux. Esto no significa que el workflow se haya publicado o ejecutado en GitHub. `node tests/firebase/recovery-run.mjs` exporta/importa Auth, Firestore y Storage demo y comprueba también un cobro certificado y reintento después de recuperar; no envía correos ni ejecuta automatizaciones.

`scripts/financial-migration-local.mjs` está bloqueado a proyectos demo/localhost y recibe un adaptador de pruebas. El contexto administrativo se limita al emulador. No crea una excepción administrativa en Security Rules ni habilita un endpoint de producción.

Los objetos existentes se siguen leyendo. Las nuevas escrituras requieren cliente y reglas compatibles. El despliegue y el aprovisionamiento del permiso del CMS se describen en `docs/despliegue-reglas.md`; no los ejecuta este lanzador.

Detalles del contrato, coste de operaciones y alcance de cierre: `docs/a01-contrato-financiero.md`. Coordinación futura del Hub: `docs/a01-publicacion-y-reversion.md`. No hay autorización de publicación ni de migración real.

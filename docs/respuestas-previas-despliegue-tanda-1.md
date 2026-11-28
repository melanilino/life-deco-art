# Respuestas antes de autorizar el despliegue de la Tanda 1

26 de noviembre de 2026, America/Santo_Domingo. Solo revisión, pruebas locales y documentación. **No se hizo commit, push, integración, despliegue ni prueba de escritura en producción.**

## 1. Cambios previos y candidato limpio

| Archivo previo | Qué cambia exactamente | ¿Lo necesita la tanda? | Orden propuesto |
|---|---|---|---|
| `cms.js:10` | Añade `auth.languageCode = 'es'`: idioma de Firebase Auth, incluido el usado para comunicaciones de recuperación cuando se solicitan. No cambia UID, permisos ni acceso a Firestore | No. El candidato utiliza el archivo original de HEAD, sin esa asignación | Fuera de la tanda; se puede revisar/publicar después por separado si se aprueba. No es requisito previo |
| `panel.html:13` | Cambia únicamente el parámetro de versión de `panel/login.css`: de `20261115-hub-login` a `20261115-title-alignment` | No. No cambia el contrato de escritura ni el código del Hub | Publicarlo, si se aprueba, junto con el ajuste visual de `panel/login.css`, en una tarea separada posterior |
| `panel/login.css:36` | Añade posicionamiento relativo al `span` del título de acceso, desplazándolo 4 px hacia abajo y 5 px hacia la derecha | No | Junto con el cambio de versión anterior, después de aprobación visual; no mezclarlo con seguridad |

**La tanda funciona sin los tres cambios previos en el alcance probado. Ninguno debe publicarse antes ni obligatoriamente junto con ella.** Se conservaron sin modificar en el directorio de trabajo.

### Cómo se construyó y comprobó la copia

- No existe un commit nuevo candidato: por instrucción expresa no se creó ninguno. Se verificó un **árbol candidato de publicación** en `.tools/candidato-tanda-1-20261126/`.
- Base extraída con `git archive`: `548c8ee0aae23784b218e9fa8ea229d27552cca1`. Encima se copiaron por lista explícita los 22 archivos de código/configuración/pruebas de la tanda y los documentos preparados. No se copió el resto del directorio de trabajo.
- `cms.js`, `panel.html` y `panel/login.css` de la copia se compararon con HEAD y contienen su versión original. Se normalizaron únicamente finales de línea CRLF/LF para comparar texto; no se aceptaron diferencias funcionales.
- No se incorporaron los prototipos sin seguimiento ni `revision-canva/`. El prototipo versionado `prototipo-tipografia.html` se retiró **solo de la copia de prueba**, nunca del proyecto original.
- Las dependencias de desarrollo fijadas por lockfile, Java y la caché de emuladores se reutilizaron mediante enlaces locales. Los módulos de aplicación y pruebas se cargaron desde la copia candidata; no desde los archivos modificados excluidos.
- Se compararon los demás archivos versionados de la copia con la base, salvo la lista seleccionada y el prototipo excluido. No se encontraron cambios adicionales de contenido.
- Huella SHA-256 del manifiesto de archivos seleccionados: `9091caadc80db8fc8c50736eb37b9cc42d80908a4406a4919ae3e0e7d8bbb5f4`. Es una huella de los archivos de la tanda, **no un hash de commit ni una certificación de producción**. El manifiesto incluye las huellas individuales.

| Ejecución en la copia limpia | Resultado |
|---|---|
| Suite general completa, `node --experimental-vm-modules --test tests/*.test.mjs` | **219/219** |
| Reglas/adaptador Hub, `node tests/firebase/run.mjs hub` | **14/14**, emuladores demo locales |
| Reglas CMS, `node tests/firebase/run.mjs cms` | **5/5**, emuladores demo locales |
| Comprobación pública adicional con `cms.js` original y reglas nuevas | **3/3**, descrita abajo |
| Repetición de las 219 generales con sockets/red real bloqueados | **219/219**, 36 procesos protegidos y cero intentos de red registrados |

Total de casos distintos: **238 de la suite completa + 3 adicionales = 241 en verde**. La repetición sin red no se suma de nuevo. Los emuladores no prueban el servicio Auth publicado ni el código de servicios externos. El SDK del navegador continúa en 10.12.2; el adaptador local de pruebas usa el SDK 13.4.0 fijado para el entorno de pruebas.

Evidencia local: `.tools/candidato-manifiesto-20261126.json`; `pruebas-generales.txt`, `pruebas-hub.txt`, `pruebas-cms.txt` y `pruebas-generales-sin-red.txt` dentro de `.tools/candidato-tanda-1-20261126/.tools/`; y `.tools/pruebas-publicas-candidato.txt` en el proyecto original. No se incluyeron credenciales ni datos reales.

## 2. Sitio público completo y permisos del CMS

**No encontré en el código del sitio público un flujo que escriba en Firebase CMS usando una cuenta cualquiera, anónima o autenticada.** Los consumidores públicos llaman a las lecturas de `cms.js`; sus operaciones de escritura/subida están llamadas desde `CMS.dc.html`, la administración. No aparece `signInAnonymously` ni un alta automática de cuenta anónima en el código propio revisado.

Las reglas nuevas conservan `allow read: if true` en `content/*`, `cmsEntities/*/items/*` y Storage público. Por eso no requieren `cmsAccess` para el visitante, aunque su navegador haya conservado una sesión Firebase no administradora.

### Archivos y flujos revisados

| Archivo | Flujo y destino reales en el código | Efecto de las reglas nuevas del CMS |
|---|---|---|
| `Inicio.dc.html:555` | Lee `inicio`, `tienda` y `aprende`; muestra contenidos y enlaces. No escribe pedidos ni contadores | Lecturas públicas conservadas |
| `NavBar.dc.html:42` | Lee `global` para navegación/WhatsApp | Conservado |
| `Footer.dc.html:190,230` | Lee `global`. Suscripción: POST a `/api/marketing?action=subscribe` | La lectura sigue pública; el alta va al backend Marketing del **Hub**, no al Firebase CMS |
| `Tienda.dc.html:380` | Lee `tienda`, `global`, categorías y productos; filtra en la interfaz y genera enlaces de producto/WhatsApp | Conservado; no registra una compra en Firestore CMS |
| `Productos.dc.html:239,374` | Lee producto/contenido/global; selección de variantes en estado de interfaz y consulta por WhatsApp | Conservado; no hay escritura de carrito, reserva o inventario del CMS |
| `Encargos.dc.html:185,218–254` | Lee `encargos`; reúne cantidades/opciones en memoria y genera un enlace de WhatsApp con el mensaje | Conservado. Pulsar el enlace no crea un pedido en Firebase CMS; enviar realmente el WhatsApp es una acción externa |
| `Aprende.dc.html:513,701` | Lee `aprende`, `global` y cursos/talleres/recursos/posts/esenciales/comunidades. Comunidad hace POST al backend Marketing del Hub | Lecturas conservadas; suscripción independiente de las reglas CMS, pero con posibles efectos de correo si se envía de verdad |
| `Aprende Detalle.dc.html:238,420` | Lee `aprende`, `global`, cursos/talleres y el tipo de entidad correspondiente. Reserva por enlace de WhatsApp/CTA configurado | Conservado en el código propio; no descuenta cupos mediante una escritura autenticada en el CMS |
| `Recursos.dc.html:140` | Lee `aprende` y recursos; abre el enlace de descarga configurado | Conservado. No se encontró un incremento persistido de descargas en Firebase CMS |
| `Blog Post.dc.html:208` | Lee `aprende` y posts; enlaces de compartir | Conservado; no contador de visitas/escritura al CMS |
| `Servicios.dc.html:122,231` | Lee servicios; consulta por WhatsApp | Conservado |
| `Sobre Mi.dc.html:265` | Lee `sobremi` | Conservado |
| `Contacto.dc.html:230,289` | Lee `contacto`; envía el formulario mediante POST a Google Apps Script | Lectura pública conservada. **La implementación externa de Apps Script requiere revisión manual**, ver límite siguiente |
| `Politica de Privacidad.dc.html` y `Terminos y Condiciones.dc.html` | Textos públicos y soporte de contenido mediante `site-enhancements.js` | Lecturas `privacidad`/`terminos` conservadas |
| `site-enhancements.js:295,349` | Mapea rutas a contenido, lee la página y `global`; navegación/estado local | Conservado; no escribe al CMS |
| `cms.js:391,425` | `getPageContent` lee Firestore y guarda caché en `sessionStorage`; `getEntities` consulta catálogos y filtra contenido publicado | La caché de sesión es del navegador, no una escritura a Firebase. Ambas lecturas pasan con las reglas nuevas |
| `support.js`, `image-slot.js:160–174`, recursos `vendor/` y estilos | Motor de interfaz/recursos; `image-slot` lee el sidecar y dispone de escritura mediante el host de edición `window.omelette.writeFile` | No se encontró una dependencia de escritura autenticada al Firebase CMS. El sidecar no es un contador ni pedido en Firestore |
| `api/hero-video.js:1–6`, `api/hero-poster.js:1–6` | GET sin credencial de CMS a `content/inicio`, seguido de redirección al recurso | Lectura pública conservada |
| `api/sitemap.js:1–18` | GET de `content/tienda` y `content/aprende` para construir URLs públicas | Lecturas conservadas |
| `api/marketing.js`, `marketing/service.cjs`, `marketing/firestore.cjs` | Suscripción/baja del Hub: servidor con identidad federada hacia `lifedecoart-hub` | No utiliza el permiso de cuenta cualquiera del CMS; reglas de CMS no modifican ese proyecto |

En el código actual no encontré un carrito/checkout persistente del CMS, ni escrituras de cupos, ventas, visitas o descargas mediante autenticación anónima. Los pedidos/reservas visibles se canalizan por enlaces y los contadores/etiquetas de cupos son contenido o estado de interfaz; no se borró ni sustituyó ninguna función por esta revisión. Esto no certifica lo que hagan plataformas externas enlazadas.

### Prueba adicional de compatibilidad pública

Se cargó el **`cms.js` original de la copia limpia**, con sus funciones reales, contra Firestore del emulador y las reglas CMS nuevas. Para cada identidad —sin sesión y cuenta autenticada no administradora— se leyeron los nueve documentos `global`, `inicio`, `tienda`, `aprende`, `contacto`, `encargos`, `sobremi`, `privacidad`, `terminos`; los nueve catálogos admitidos por `ENTITY_TYPES`; y un archivo público de Storage. Las funciones de escritura/inicio de sesión del módulo se sustituyeron por trampas que fallan si se usan: no se usaron al leer. Se verificó además el rechazo de escrituras de visitantes en contenido, productos y Storage.

**Resultado: las dependencias públicas del Firebase CMS identificadas en el repositorio son compatibles con las reglas nuevas.** No es una prueba visual de todas las pantallas publicadas ni un envío extremo a extremo de formularios.

**Límite que impide una confirmación total del formulario Contacto:** su Google Apps Script no está en el repositorio y no se ha inspeccionado su código/configuración. El navegador no le envía un token del CMS, pero el script podría usar credenciales propias. No puedo descartar desde aquí que internamente acceda a ese Firebase. Antes de cerrar esa compatibilidad debe revisarse el script, en modo lectura, y comprobar sus destinos/credenciales/permisos; no se debe enviar un formulario real como sustituto de esa revisión. Tampoco se ha certificado la configuración publicada de Firebase o de plataformas de reserva enlazadas.

## 3. H3: numeración, cifras, exportaciones y limpieza

**Sí: guardar el borrador de factura consume un consecutivo FAC.** `panel/domain.mjs:66–67,198–199` incrementa `counters.invoices` al convertir, antes de emitir. Crear la cotización ya había consumido un COT; crear también un pedido consume un PED. No son números provisionales que se devuelvan al cancelar.

Se reprodujo localmente con el dominio del candidato limpio, en memoria y sin guardar nada en producción:

| Resultado | Antes de convertir | Borrador creado | Después de anular ese borrador |
|---|---:|---:|---:|
| Contador FAC | 0 | 1 | 1 |
| Facturas conservadas en registros/copias | 0 | 1 | 1 |
| Ingresos de caja de este ejemplo | 0 | 0 | 0 |
| Por cobrar de este ejemplo | 0 | 0 | 0 |
| Ventas confirmadas / ingresos de Estadísticas | 0 | 0 | 0 |
| Entradas de historial del recorrido | 4 | 5 | 6 |
| Cotizaciones activas del ejemplo | 1 | 0 | 0 |

La siguiente conversión recibió **FAC-0002**, no FAC-0001. Archivar esa factura fue rechazado por el dominio, que exige conservar los documentos y cambiar su estado desde su ficha.

Precisiones:

- **Finanzas:** sin emitir ni registrar pagos, el borrador no entra como ingreso, movimiento de caja ni cuenta por cobrar (`cashflow`, `panel/domain.mjs:256`; `financePending`, `panel/finance.mjs:17`).
- **Estadísticas:** `confirmedSales`, `panel/statistics.mjs:12`, excluye borradores y anuladas, así que no suma ventas confirmadas ni facturación. Esto no significa que todo contador del Hub quede intacto: se crean cliente/cotización/factura e historial, y el resumen de cotizaciones activas cambia al detectar la factura vinculada (`panel/sales-metrics.mjs:16`).
- **Exportaciones/listados:** aparece en Ventas y en su CSV cuando los filtros incluyen borradores (`salesRows`, `panel/app.mjs:166,418`). El respaldo completo conserva el documento, la numeración y el historial, incluso anulado. El CSV de movimientos financieros no añade un pago inexistente.
- **Marketing:** el descubrimiento de compras requiere factura no borrador/no anulada y con `issuedAt` (`marketing/automations.cjs:289`). Mantenerla en borrador evita ese evento concreto; no convierte la creación en una operación sin rastro.

### Propuesta sin contaminar datos reales

1. Realizar H3 completo únicamente en emuladores demo con datos ficticios y el adaptador real. **Ya pasó en la copia limpia.** La numeración que se consume allí no es la de producción.
2. Después de un futuro despliegue, limitar la comprobación de producción a iniciar sesión, cargar datos y leer una cotización/factura real ya existente. No crear un cliente o documento ficticio, no convertir, no emitir y no pagar para la prueba.
3. Para comprobar posteriormente una escritura real de conversión, aprovechar la primera operación auténtica que la propietaria necesite y autorice. Consumirá legítimamente su consecutivo. No existe ahora un modo de simulación del Hub que permita pulsar **Crear factura** en producción sin persistirla.

**Rectificación del plan anterior:** proponer repetir H3 con otra cotización ficticia en cada etapa de producción sí habría dejado numeración y registros de prueba. Esa recomendación era inadecuada para una verificación sin contaminación. El plan se ha corregido para no hacerlo.

Si alguna vez ya se hubiera creado un documento ficticio en producción: con autorización, abrir la factura → **Anular** → registrar el motivo técnico; cancelar también la cotización/pedido de prueba cuando proceda, preservando vínculos e historial. Un cliente ficticio sin actividad real puede archivarse por su función existente. **No se liberan números, no se decrementan contadores, no se reutilizan consecutivos y no hay una limpieza completa que deje el sistema como si la prueba no hubiera ocurrido.** Aquí no fue necesario limpiar producción: no se crearon esos registros.

Evidencia: `.tools/efectos-h3-limpio.json` y `.tools/probar-numeracion-candidato.mjs`.

## 4. Correos, Cloud Tasks y automatizaciones

### Pruebas locales efectivamente ejecutadas

**No enviaron correos reales, no crearon tareas de Cloud Tasks ni activaron automatizaciones reales.**

- La suite general usa dobles de base de datos, correo y programador. `mail.send` añade a un array de mensajes ficticios; `scheduler.schedule` añade a un array de tareas ficticias. Las pruebas de `marketing/tasks.cjs` inyectan `fetcher` y `tokenProvider` falsos; aunque una aserción incluya una URL de Cloud Tasks, no la solicita a Google.
- Se repitió la suite completa de 219 pruebas con `fetch` externo y conexiones de socket bloqueadas: 36 procesos protegidos, cero intentos de red real, todas en verde. Las lecturas `data:` de adjuntos ficticios se permiten localmente.
- Las pruebas Hub/CMS/públicas usan `demo-lda-hub` o `demo-lda-cms`, datos ficticios y hosts `127.0.0.1`. El estado de inicio de sesión de los adaptadores está simulado; no se obtiene una sesión de propietaria real. No ejecutan el endpoint publicado de Marketing ni un cron de producción.
- No se llamó al formulario Contacto, suscripción pública, baja real, recuperación de contraseña ni enlaces de envío de WhatsApp. No se introdujeron destinatarios reales de prueba.

### Comprobaciones futuras del plan

No sería correcto garantizar cero efectos para **cualquier** interacción de la web:

| Acción | ¿Puede producir efectos reales? | Decisión para la verificación |
|---|---|---|
| Enviar suscripción desde Footer o Comunidad | **Sí.** `service.signUp` puede intentar bienvenida inmediatamente y enrolar una secuencia; esta puede enviar o programar tareas según los flujos activos | No enviar formularios ni llamar a `action=subscribe` |
| Emitir una factura, completar una entrega o crear otros eventos comerciales | **Sí**, pueden ser descubiertos por el barrido de Marketing y generar entradas/envíos/tareas | No usar operaciones comerciales ficticias de producción; H3 se comprueba en emulador |
| Activar flujo, Enviar prueba, Probar espera o forzar procesamiento | **Sí**, por diseño | No pulsarlos ni llamar a esos endpoints |
| Enviar Contacto | Llama a Google Apps Script; sus efectos internos no se verificaron y puede enviar notificaciones | No enviarlo; revisar código del script por separado |
| Recuperar contraseña | Solicita un correo real de Firebase Auth | No usarlo como comprobación de acceso |
| Leer documentos, abrir adjunto propio, iniciar sesión o exportar copia | El código revisado no llama a envío/encolado por esas acciones. El botón de copia puede registrar `lastBackup` y un historial administrativo; no es una operación comercial | Se pueden planificar sin envíos, manteniendo el alcance de lectura indicado y sin alterar flujos |

No se ha inspeccionado ni cambiado el estado actual de tareas/automatizaciones de producción. Un trabajo ya programado puede ejecutarse por su cuenta durante una ventana: cerrar pestañas o no pulsar botones no lo pausa. Cualquier garantía de **cero envíos en toda producción durante la ventana**, además de cero envíos causados por las pruebas, exige verificar y gestionar previamente esos trabajos con autorización expresa. No se hizo ni se da por hecho que estén todos pausados.

## Estado final

Rama de trabajo: `codex/auditoria-tanda-1`. HEAD sin cambios: `548c8ee0aae23784b218e9fa8ea229d27552cca1`. Referencia local `main` sin cambios: `d6ddb3a9ad48d1c7f5a2c09755164c5076f495d4`; no se afirma que esa referencia local sea una comprobación del despliegue remoto actual.

No hubo commit, push, integración, despliegue, cambio de reglas publicadas ni uso de datos reales para las pruebas. Solo se añadieron evidencia local y estas aclaraciones documentales. Quedan explícitas la revisión externa de Contacto y las demás revisiones manuales antes de autorizar una publicación.

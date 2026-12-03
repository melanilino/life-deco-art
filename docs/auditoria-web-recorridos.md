# WEB — Cobertura ampliada y Comunidad

Fecha: 3 de diciembre de 2026, America/Santo_Domingo.

## Rectificación de alcance

Cerrar los diez hallazgos del diagnóstico inicial no equivalía a verificar todos los recorridos de la web. Se retira el 100% como estado de la auditoría general. No se certifica producción sin distinguir pruebas reales, pruebas de código y revisiones manuales pendientes.

## WEB-11 — Bienvenida no configurada en el sistema utilizado por la web

Riesgo: medio. Ubicaciones: `Footer.dc.html:230`, `Aprende.dc.html:707`, `marketing/automations.cjs:133`, configuración real `marketingAutomations/welcome`.

Los dos formularios ya utilizan `/api/marketing?action=subscribe`, que registra contactos en el sistema del Hub. La configuración consultada inicialmente no tenía una secuencia personalizada activa; la interfaz ofrecía la bienvenida genérica inicial en borrador. La aceptación del formulario no demostraba la entrega de una bienvenida.

Corrección realizada: recuperar el contenido, imágenes, asunto y enlaces de la bienvenida original de la propietaria y adaptarlos a bloques editables del Hub. Se respaldó el borrador anterior antes de sustituirlo, con comprobación de versión y registro de auditoría. Se activó desde la interfaz una secuencia de Nueva suscripción, con ambos orígenes, un único correo y sin espera. La vía heredada de bienvenida está desactivada. No se conectó Brevo ni MailerLite y no se activaron correos de confirmación.

La maquetación es la del editor del Hub, no una reproducción exacta del HTML de Brevo. Se conservaron los textos originales, incluido su código comercial, sin inventar promociones. La baja se incorpora mediante el enlace firmado del propio sistema. Las dos imágenes originales de `imagenes-correo/` ya se sirven desde la web: se comprobó igualdad de archivos y se actualizó la automatización activa a esas URLs propias (versión 7).

## Pruebas reales de Comunidad

Se usaron exclusivamente las dos direcciones de prueba autorizadas por la propietaria. No se enumeran direcciones, identificadores de contactos, credenciales ni tokens de baja en este informe.

| Comprobación | Evidencia y resultado |
|---|---|
| Pie de página | Envío en Inicio publicado; confirmación visible; bienvenida encontrada en Inbox empresarial a las 10:04:57 locales |
| Aprende → Comunidad | Envío del formulario celeste publicado; confirmación visible; bienvenida encontrada en Inbox a las 10:05:23 locales |
| Remitente y contenido | Ambos mensajes desde `Life Deco Art <hola@lifedecoart.com>`, asunto personalizado, contenido original, enlaces a Tienda y WhatsApp, MIME HTML y texto |
| Repetición | Se repitió cada formulario con su misma dirección; la búsqueda posterior seguía encontrando exactamente dos mensajes, uno por dirección |
| Baja | Se abrió el enlace real de cada mensaje y se confirmó; ambas pantallas indicaron Suscripción cancelada |
| Persistencia de la baja | Consulta autorizada de los dos registros del Hub: `status=cancelled`, fecha de cancelación y origen correspondiente |
| Automatización final | Interfaz y configuración muestran bienvenida activa, un correo y orígenes `footer` y `community`; bienvenida heredada desactivada |

No se ejecutó el procesado global de pendientes ni se enviaron mensajes a clientes. No se promete recepción en todos los proveedores a partir de una prueba al buzón empresarial. La baja muestra confirmación en la web; no se configuró un correo adicional de cancelación.

## Inventario de recorridos y nivel de verificación

| Recorrido | Nivel comprobado | Límite explícito |
|---|---|---|
| Comunidad del footer, incluida su presencia compartida | Código y prueba real de envío/recepción/repetición/baja | La entrega probada corresponde al buzón empresarial |
| Comunidad de Aprende | Código y prueba real completa | Igual límite de entregabilidad |
| Contacto | Prueba real autorizada recibida anteriormente; proxy y receptor probados; Apps Script versión 2 desplegada | No se envió otro correo; los límites reducen abuso pero no eliminan ataques de agotamiento |
| Otros destinos de correo | Búsqueda de entradas email y destinos en plantillas públicas | Los dos formularios anteriores son las altas; Contacto envía una consulta, no suscribe |
| Inicio, Sobre mí, Tienda, Servicios y Encargos | Plantillas revisadas; rutas del sitemap responden 200 | No equivale a una prueba visual exhaustiva ni a enviar un pedido por WhatsApp |
| Catálogo y fichas de producto | Normalización/publicación; ordenar catálogo; frase, color y tamaño comprobados en navegador y teclado e incorporados al destino WhatsApp | No se envió un pedido ni se hizo un pago real |
| Cursos, talleres, blog y recursos | Pruebas de estados/contenido/sitemap; rutas HTTP | Cada descarga externa, reserva y contenido comercial necesita su propia comprobación; los placeholders se conservan |
| Privacidad y Términos | Sanitización probada y rutas HTTP | No se ha realizado una revisión legal |
| Sitemap y robots | Sitemap200, 40 URL únicas comprobadas con HTTP200; robots200; ruta inexistente404 | HTTP200 no demuestra que cada dato o interacción de la página sea correcto |
| Seguridad de publicación Firebase | Reglas y pruebas reales de lectura pública/privada, más emulador, documentadas en fase2 | No es una auditoría general del CMS o del Hub |
| Adaptación y accesibilidad | 18 vistas representativas a 390, 768 y 1440 px sin desbordamiento horizontal medido; teclado de producto y Comunidad; capturas representativas | No equivale a certificación de accesibilidad ni a pruebas físicas de todos los dispositivos |

Comprobación HTTP ampliada a las 10:08:59 locales: 40/40 URL del sitemap respondieron200; ninguna falló en esa muestra. La evidencia técnica de sesión se conserva localmente en `.tools/`, fuera de Git. Las pruebas de la tanda anterior siguen documentadas en su informe; no se presentan como ejecutadas de nuevo por este cambio de configuración.

## Actualización del cierre ampliado

- DNS: con autorización se retiraron 12 registros antiguos de Brevo/MailerLite y se editaron SPF y DMARC para retirar su autorización/destino de informes. Se conservaron los ocho registros restantes sin cambios y se verificó el DNS autoritativo: Google SPF, Google DKIM y MX presentes. SPF conserva `?all` y DMARC `p=none`; no se endurecieron sin comprobar todos los emisores legítimos. Las cachés externas pueden tardar en actualizarse.
- IAM y Storage: consulta real del proyecto CMS y del bucket; un propietario humano y cuentas de servicio; 89 objetos de medios. Acceso uniforme de bucket activo y sin miembros IAM `allUsers`/`allAuthenticatedUsers`. La lectura pública de medios sigue permitida por las reglas Firebase; no se afirma que todo el almacenamiento sea privado.
- Receptor Contacto: código versionado en `integraciones/contacto/`, límites y duplicados probados; versión 2 publicada en el mismo endpoint. POST inválido real rechazado sin correo. Detalle y límites en el informe de cierre.
- Los seis recursos de Gratis son contenido futuro, confirmado por la propietaria. Sus placeholders permanecen; no se presentan como descargas disponibles ni como fallos que deban eliminarse.
- Personalización de productos operativa; controles con teclado y mensaje WhatsApp verificados. Se preserva «Comprar — próximamente».
- Bienvenida y baja siguen verificadas únicamente con los dos alias autorizados; no se enviaron nuevos mensajes a clientes.

## Excepciones y revisiones manuales pendientes

- Contraste de los campos celestes de Comunidad: blanco sobre `#0CC0DF`, aproximadamente 2,18:1. La propietaria eligió conservar los colores. Es una excepción aceptada, no una comprobación aprobada de contraste.
- Firebase Authentication del proyecto CMS tiene MFA desactivada. Es una dependencia administrativa de publicación de la WEB; no se activa sin preparar el acceso y la inscripción de la propietaria. No se comprobó el segundo factor de su cuenta Google.
- Inventario de claves de cuentas de servicio: requiere revisión manual; la sesión CLI expiró antes de obtener esa evidencia. No se afirma que no existan claves gestionadas por usuarios.
- Firewall Vercel: requiere revisión manual; el conector devolvió 404/sin acceso a su configuración. No demuestra ausencia ni configuración correcta del firewall.
- Entregabilidad a otros proveedores y autenticación recibida fuera del buzón empresarial: requieren una prueba adicional autorizada si se quieren certificar. No se garantiza recepción universal.
- Lector de pantalla y dispositivos físicos: no verificados; no se certifica WCAG ni una matriz visual exhaustiva. La herramienta estática de interfaz funcionó en modo degradado por analizadores opcionales ausentes; no se usó para declarar conformidad.

Estos puntos siguen dentro del alcance WEB y se mantienen visibles. Los cambios y pruebas de la tanda ampliada se detallan en `auditoria-web-cierre.md`; no se declara un 100% general sin estas salvedades.

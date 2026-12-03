# WEB — Cobertura ampliada y Comunidad

Fecha: 3 de diciembre de 2026, America/Santo_Domingo.

## Rectificación de alcance

Cerrar los diez hallazgos del diagnóstico inicial no equivalía a verificar todos los recorridos de la web. Se retira el 100% como estado de la auditoría general. No se certifica producción sin distinguir pruebas reales, pruebas de código y revisiones manuales pendientes.

## WEB-11 — Bienvenida no configurada en el sistema utilizado por la web

Riesgo: medio. Ubicaciones: `Footer.dc.html:230`, `Aprende.dc.html:707`, `marketing/automations.cjs:133`, configuración real `marketingAutomations/welcome`.

Los dos formularios ya utilizan `/api/marketing?action=subscribe`, que registra contactos en el sistema del Hub. La configuración consultada inicialmente no tenía una secuencia personalizada activa; la interfaz ofrecía la bienvenida genérica inicial en borrador. La aceptación del formulario no demostraba la entrega de una bienvenida.

Corrección realizada: recuperar el contenido, imágenes, asunto y enlaces de la bienvenida original de la propietaria y adaptarlos a bloques editables del Hub. Se respaldó el borrador anterior antes de sustituirlo, con comprobación de versión y registro de auditoría. Se activó desde la interfaz una secuencia de Nueva suscripción, con ambos orígenes, un único correo y sin espera. La vía heredada de bienvenida está desactivada. No se conectó Brevo ni MailerLite y no se activaron correos de confirmación.

La maquetación es la del editor del Hub, no una reproducción exacta del HTML de Brevo. Se conservaron los textos originales, incluido su código comercial, sin inventar promociones. La baja se incorpora mediante el enlace firmado del propio sistema. Las dos imágenes originales se incluyen en `imagenes-correo/`; los enlaces activos se cambian a esas copias solo después de comprobar que producción entrega los mismos archivos.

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
| Contacto | Código, ocho pruebas específicas y prueba real autorizada recibida, documentada en fase 2 | No se reenvió otro mensaje; abuso directo del Apps Script sigue requiriendo revisión |
| Otros destinos de correo | Búsqueda de entradas email y destinos en plantillas públicas | Los dos formularios anteriores son las altas; Contacto envía una consulta, no suscribe |
| Inicio, Sobre mí, Tienda, Servicios y Encargos | Plantillas revisadas; rutas del sitemap responden 200 | No equivale a una prueba visual exhaustiva ni a enviar un pedido por WhatsApp |
| Catálogo y fichas de producto | Pruebas de normalización/publicación, rutas HTTP y pruebas previas de catálogo | No se hizo una compra ni un pago real |
| Cursos, talleres, blog y recursos | Pruebas de estados/contenido/sitemap; rutas HTTP | Cada descarga externa, reserva y contenido comercial necesita su propia comprobación; los placeholders se conservan |
| Privacidad y Términos | Sanitización probada y rutas HTTP | No se ha realizado una revisión legal |
| Sitemap y robots | Sitemap200, 40 URL únicas comprobadas con HTTP200; robots200; ruta inexistente404 | HTTP200 no demuestra que cada dato o interacción de la página sea correcto |
| Seguridad de publicación Firebase | Reglas y pruebas reales de lectura pública/privada, más emulador, documentadas en fase2 | No es una auditoría general del CMS o del Hub |
| Adaptación y accesibilidad | Pruebas de teclado/DOM y revisión de implementación anterior | Falta barrido exhaustivo con dispositivos físicos y lector de pantalla |

Comprobación HTTP ampliada a las 10:08:59 locales: 40/40 URL del sitemap respondieron200; ninguna falló en esa muestra. La evidencia técnica de sesión se conserva localmente en `.tools/`, fuera de Git. Las pruebas de la tanda anterior siguen documentadas en su informe; no se presentan como ejecutadas de nuevo por este cambio de configuración.

## Pendientes visibles antes de declarar cierre general

- DNS público consultado: un SPF autoriza Google y MailerLite (`include:_spf.mlsend.com`) y termina en `?all`; DMARC está en `p=none` y remite informes a una dirección de Brevo. Permanecen registros de verificación de los proveedores anteriores. No se modificó DNS. Revisar autorización vigente, selector DKIM y destino de informes antes de retirar registros o endurecer políticas. La entrega empresarial no verifica la autenticación recibida por proveedores externos.
- Revisar manualmente IAM, MFA, cuotas y operación sostenida; inventario de archivos de Storage y protección de abuso del receptor histórico de Apps Script.
- En Aprende → Gratis se comprobó en el navegador que los seis enlaces Descargar tienen `href="#"`: no hay archivo de descarga asociado en esa vista. Ubicaciones relacionadas: `Aprende.dc.html` (enlaces de recursos) y `Recursos.dc.html:214` (respaldo de `fileUrl` a `#`). Son espacios que se conservan por instrucción de la propietaria; requieren los archivos o destinos reales antes de considerar operativas esas descargas. No se inventaron ni ocultaron recursos. También falta verificar reservas y destinos externos de ofertas.
- Completar una pasada visual y de teclado por familias de páginas en móvil, tableta y escritorio, y lector de pantalla/dispositivos físicos si se requiere certificación de accesibilidad.

Estos pendientes pertenecen a la cobertura WEB y no se excluyen para dar un porcentaje mayor. La configuración de Comunidad queda verificada en los casos descritos; el cierre general permanece condicionado a la evidencia pendiente.

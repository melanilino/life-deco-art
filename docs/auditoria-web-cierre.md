# WEB — Cierre ampliado: correcciones y límites

Fecha: 3 de diciembre de 2026, America/Santo_Domingo.

Este informe complementa `auditoria-web.md`, `auditoria-web-fase2.md` y `auditoria-web-recorridos.md`. Las correcciones iniciales no representaban por sí solas el 100% de la auditoría WEB. Se mantienen visibles las dependencias administrativas y las excepciones aceptadas. No comienza aquí una auditoría general del CMS o del Hub.

## Hallazgos adicionales corregidos

| ID / riesgo | Hallazgo y ubicación | Por qué importa / corrección concreta | Evidencia |
|---|---|---|---|
| WEB-12 / alto | URLs de contenido CMS sin filtro estructural de protocolos; `web-rich-text.js:11`, `:107`, `:126` | Un destino manipulado podía conservar `javascript:`. Se filtran propiedades terminadas en URL/href, incluidos datos anidados y caché, admitiendo HTTP, HTTPS, mailto, tel y relativos; se rechazan credenciales y otros protocolos. | Cinco pruebas de contrato, reproducción aislada del enlace de recurso y 16 comprobaciones de HTML en Chrome. No se encontró ni insertó contenido malicioso en producción. Commit `c1e432d`. |
| WEB-13 / medio | Endpoint histórico Contacto sin límites propios; receptor desplegado y copia versionada `integraciones/contacto/Code.gs:14` | Acceso directo podía consumir envíos. Se valida entrada, serializa con ScriptLock, reserva un máximo persistente de 50 intentos/día, comprueba cuota y aplica caché para ráfagas, dirección y duplicados. | Ocho pruebas del receptor; 16 combinadas con proxy/formulario. Apps Script versión 2, mismo endpoint, código remoto cotejado con local. POST inválido real devuelve error sin correo. Commit `3dc9941`. |
| WEB-14 / medio | Frase decorativa y selección perdida en WhatsApp; `Productos.dc.html:109`, `:386` | El pedido no llevaba lo elegido. Input real, botones accesibles, selección limitada a variantes disponibles y mensaje con frase, color y tamaño. Se conservan precio y teléfono. | Cuatro pruebas específicas; navegador con frase y variantes, selección mediante Espacio/Enter y lectura del destino sin enviar pedido. Revisión móvil sin desbordamiento. Commit `5c5b5ef`. |
| WEB-15 / bajo | Hero iniciaba vídeo pese a preferencia de movimiento reducido; `Inicio.dc.html:675` | Se ignora una preferencia del visitante. La inicialización conserva el póster y omite iniciar el vídeo cuando reduce está activo. | Dos pruebas de inicialización: modo reducido y normal. No se certifica control de cambios de preferencia durante la reproducción. Commit `db219cd`. |
| WEB-16 / bajo | Metadatos sociales de 13 plantillas apuntaban a `/og-image.png`, inexistente; por ejemplo `Inicio.dc.html` y `Aprende.dc.html`, cabecera OG | Compartir podía perder imagen. Se usa la fotografía existente `/imagenes-proceso/pieza-terminada.jpg` con dimensiones reales 1920×1060. | Ruta anterior 404; destino JPEG 200, dimensiones leídas del archivo. No se modificó el aspecto de las páginas. Commit `71f08c0`. |
| WEB-17 / medio | Comunidad de Aprende respondía al clic, sin envío semántico con Enter; `Aprende.dc.html:287`, `:700` | El teclado no ofrecía el mismo recorrido. Formulario real con submit, prevención de navegación y guardia existente de envío en curso. | Cuatro pruebas: validación, payload, repetición y recuperación. Navegador local: Enter muestra error inválido; petición bloqueada por servidor de pruebas muestra reintento sin abandonar la página ni enviar correo. Colores conservados. |

Los límites de caché de Contacto son de mejor esfuerzo: CacheService puede expulsar entradas antes de tiempo. El máximo persistente diario no depende de esa caché. No se garantiza entrega exactamente una vez ni se elimina la posibilidad de agotamiento deliberado de la cuota. No se añadieron CAPTCHA, dependencias ni nuevos servicios.

## Configuración externa y recorridos verificados

- Comunidad utiliza automatizaciones del Hub: un correo personalizado, ambos orígenes y bienvenida heredada inactiva. Pruebas reales de alta, recepción, repetición y baja con los dos alias autorizados documentadas en `auditoria-web-recorridos.md`. Las dos bajas quedaron persistidas. Imágenes del correo alojadas en el dominio propio, cotejadas con los originales. No se enviaron más mensajes de prueba en esta tanda.
- GoDaddy: retirada autorizada de 12 registros de Brevo/MailerLite; edición de SPF y DMARC para retirar proveedor e informes antiguos. Ocho registros restantes conservados sin cambios. DNS autoritativo confirmó SPF de Google, Google DKIM y MX; SPF `?all` y DMARC `p=none` siguen vigentes. No se afirma propagación instantánea ni se endurece sin inventario completo de emisores.
- Firebase CMS: IAM consultado (un propietario humano y cuentas de servicio), 89 medios inventariados por metadatos; acceso uniforme del bucket, sin bindings públicos generales de IAM. La lectura pública prevista de medios depende de las reglas Firebase. No se descargaron ni eliminaron archivos de clientes.
- Sitemap: 40/40 rutas HTTP 200; robots 200; ruta inexistente 404. HTTP 200 no certifica todas las acciones ni contenido de cada página.
- Navegador: 18 vistas representativas de Inicio, Sobre mí, Tienda, producto, servicio, encargo, pestañas de Aprende, curso, taller, recurso, blog, Contacto y legales a 390, 768 y 1440 px. Sin desbordamiento horizontal medido; capturas representativas inspeccionadas. Ordenación del catálogo y destinos de reserva/WhatsApp revisados, sin pedidos ni pagos reales.
- Se conservan los seis recursos futuros de Gratis, confirmados por la propietaria, y los elementos «próximamente». No se presentan como descargas o compras operativas.
- Regresión local final: **394 pruebas, 394 aprobadas, 0 fallos**. Las pruebas de CI y el estado del despliegue se registran tras publicar; no se sustituyen por este resultado local.

## Pendiente real y excepción aceptada

| Riesgo / estado | Evidencia y ubicación | Próximo paso concreto |
|---|---|---|
| Medio / excepción aceptada | `Aprende.dc.html`, `.comunidad-input`: texto blanco sobre `#0CC0DF`, contraste aproximado 2,18:1. La propietaria pidió conservar los colores. | Se conserva. Si reconsidera esa decisión, aprobar cambio de texto o fondo y comprobar al menos 4,5:1 para texto normal. No se marca conforme. |
| Medio / pendiente | Configuración real de Firebase Authentication del proyecto CMS: MFA desactivada. No equivale a comprobar MFA de la cuenta Google. | Preparar inscripción y recuperación de la propietaria y compatibilidad del acceso antes de habilitar segundo factor. No activarlo a ciegas ni bloquear el acceso. Es dependencia de publicación de la WEB, no se excluye del informe. |
| Sin riesgo cuantificable por falta de evidencia / requiere revisión manual | Inventario de claves de cuentas de servicio: la sesión CLI expiró antes de obtenerlo. | Revisar claves gestionadas por usuarios en IAM, identificar uso y antigüedad; no revocar claves sin confirmar dependencias. No se afirma que no existan. |
| Sin riesgo cuantificable por falta de evidencia / requiere revisión manual | Configuración activa del firewall Vercel: conector devolvió 404/sin acceso. | Revisar reglas y protección de endpoints en el panel con acceso suficiente. El error no demuestra ausencia ni configuración segura. |
| Límite de verificación | Entrega comprobada en buzón empresarial; no en todos los proveedores. | Si se requiere evidencia adicional, autorizar un destino externo y revisar entrega y cabeceras de autenticación recibidas. No se promete recepción universal. |
| Límite de verificación | Sin lector de pantalla ni dispositivos físicos; detector estático de interfaz degradado por analizadores opcionales ausentes. | Pruebas asistivas/físicas si se busca certificar accesibilidad. No se declaran WCAG, auditoría legal ni revisión visual exhaustiva. |

## Estado

Correcciones de código de esta tanda verificadas localmente. Publicación y comprobación final pendientes al redactar este informe. No se declara 100% general ni ausencia de riesgos: siguen las excepciones y revisiones anteriores. No se cambió diseño, paleta, fuentes ni estructura visual; no se retiraron funcionalidades o placeholders.

# Receptor de Contacto Web LDA

`Code.gs` es la fuente verificada del Google Apps Script que recibe `/api/contact`. La implementación existente se actualizó a **versión 2 el 3 de diciembre de 2026**, manteniendo la URL, la cuenta de ejecución y el destinatario empresarial.

## Protección aplicada

- Validación de tipo, longitud y correo antes de usar MailApp.
- Máximo persistente de 50 envíos por día, con día local America/Santo_Domingo. Se reserva el cupo antes del envío.
- Controles adicionales en caché: 10 envíos cada 10 minutos, 5 por correo/hora y deduplicación del mismo contenido durante 5 minutos.
- Bloqueo para serializar comprobación y reserva; rechazo si no se obtiene o no queda cuota del servicio.
- Sin registros de nombres, mensajes ni correos. Las claves temporales usan resúmenes SHA-256; no son una anonimización absoluta.

El límite diario usa PropertiesService y no depende de la caché. CacheService puede desalojar entradas antes de su TTL; por eso los límites secundarios y la deduplicación son una defensa adicional, no una garantía de entrega exactamente una vez. Un atacante aún podría consumir el cupo disponible: no se presenta este control como un CAPTCHA ni como protección completa frente a denegación de servicio.

## Verificación

Ocho pruebas del receptor con MailApp, reloj, caché, propiedades y bloqueo simulados. Junto a las pruebas de API y formulario, 16 comprobaciones locales aprobaron, sin envío de mensajes reales. El texto pegado en Apps Script se contrastó mediante SHA-256 con este archivo. La interfaz confirmó la actualización de la implementación existente.

Después de publicar se envió únicamente `{}` al receptor: devolvió `result:error, reason:invalid` antes de ejecutar MailApp. No se repitió la prueba real de entrega que ya se había realizado y autorizado en la fase anterior.

## Volver a la versión anterior

En el mismo proyecto de Apps Script: Implementar → Administrar las implementaciones → editar la implementación existente → seleccionar Versión 1 → Implementar. No crear otra URL ni archivar la implementación actual. La copia de la fuente previa y la evidencia de sesión están en `.tools/`, fuera de Git. Restaurar la versión 1 también retiraría las nuevas validaciones y límites.

## Protección adicional del formulario público

- Regla activa en Vercel Firewall para `/api/contact`: cinco solicitudes por dirección IP en una ventana fija de 600 segundos; las siguientes reciben HTTP 429.
- Campo trampa invisible y rechazo de nombres y mensajes simultáneamente compuestos por cadenas aleatorias de letras con cambios repetidos de mayúsculas/minúsculas.
- Límite adicional de cinco intentos válidos por IP en diez minutos por instancia del servidor; el límite del cortafuegos no depende de la memoria de la instancia.
- El receptor de Apps Script conserva sus controles existentes. Las solicitudes directas a su URL no pasan por Vercel.

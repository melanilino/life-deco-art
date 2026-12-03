# Segundo factor del CMS — preparación

3 de diciembre de 2026. Rama `codex/auditoria-web-fase2`.

## Implementado, todavía no activado

- `CMS.dc.html`: formulario conserva acceso por contraseña; ante `auth/multi-factor-auth-required`, pide seis dígitos y resuelve el desafío de Firebase. Limpia contraseña/código; permite volver al acceso; impide envíos simultáneos. No introduce una sesión propia ni un modo de saltar el segundo factor.
- `cms-mfa.mjs`: controlador con SDK Firebase existente 10.12.2; inscripción tras verificar correo y reautenticar contraseña; código vinculado al identificador real del factor. Secretos y resolutores efímeros, sin almacenamiento persistente, registros ni servicios QR externos.
- `cms-seguridad.html` / `cms-seguridad.mjs`: pantalla autenticada separada para inscripción manual con una aplicación autenticadora. Se muestra la clave únicamente durante la configuración; cancela sin añadir factor y borra campos al abandonar. No genera códigos de recuperación propios.
- `vercel.json`: pantalla de inscripción sin caché, no indexable, sin enmarcado y con política de origen/conexión restringida.

No se modificaron `cms.js`, el Hub ni la estructura pública de la WEB por esta implementación. Sus cambios previos no pertenecen a esta tanda.

## Evidencia

11 pruebas específicas aprobadas: resolver TOTP, limpieza, validación y reintento, factor desconocido, cancelación, correo verificado, reautenticación, cambio de usuario, factor existente, concurrencia, confidencialidad de errores, integración de login y cabeceras. Regresión completa final: **405/405**, sin fallos. Se completará CI antes de publicación.

Navegador local: formulario de acceso renderizado con estilo conservado; pantalla de inscripción sin sesión impide preparar factores y pide iniciar sesión. No se inició sesión ni se generó un secreto real en la prueba. La inscripción y entrada con TOTP real quedan pendientes; no se presentan pruebas simuladas como activación efectiva.

## Bloqueo de activación detectado

Con cuenta empresarial y proyecto CMS confirmados, Google Cloud muestra «Habilitar Identity Platform». El proyecto no tiene habilitado ese requisito. La documentación oficial exige Firebase Authentication con Identity Platform para TOTP:

- https://firebase.google.com/docs/auth/web/totp-mfa
- https://cloud.google.com/identity-platform/pricing

No se habilitó, no se aceptaron condiciones ni se cambió facturación. La propietaria debe autorizar/habilitar ese servicio antes de activar proveedor TOTP e inscribir su cuenta. El precio depende de usuarios activos/proveedor; la página de Google ofrece franja gratuita para email. No se garantiza costo cero ni se habilita SMS. No debe comprarse un plan o activarse otro proveedor por inferencia.

## Secuencia pendiente

1. Propietaria revisa y habilita Identity Platform en el proyecto correcto; cualquier aceptación de condiciones la realiza ella.
2. Confirmar configuración, cuenta administrativa y correo verificado. Respaldar configuración y activar exclusivamente proveedor TOTP, preservando proveedores existentes.
3. Completar CI y publicar el cliente preparado antes de inscribir el factor real. Confirmar cabeceras y pantalla publicada.
4. Propietaria entra al CMS y configura el autenticador en Seguridad del acceso. Ella manipula contraseña, clave y códigos; no se copian al chat, evidencias o informe.
5. Comprobar inscripción persistida y una entrada real de contraseña + código, conservando acceso administrativo de recuperación. Solo entonces cerrar el hallazgo.

La verificación en dos pasos de la cuenta Google y la de Vercel no sustituyen el factor de Firebase de la aplicación CMS. Recuperación: validar identidad de la propietaria mediante su cuenta administrativa protegida y gestionar el factor afectado con Firebase; no implementar un bypass público ni desactivar MFA globalmente como recuperación rutinaria.

# Controles de publicación compartida que protegen el Hub

## Cierre completado — 28 de noviembre de 2026

**100 % del alcance de cierre acordado para el Hub.** Publicación y limpieza ejecutadas, guardado real de configuración comprobado, archivos conservados/descargados y respaldo recuperable verificado. Diseño y funciones conservados; sin correos ni automatizaciones activados para probar.

La propietaria delegó el criterio tras conocer las cuatro protecciones concretas de main. Se activaron y releyeron: `hub-tests` obligatorio, rama actualizada antes de integrar, exigencia también a administradores, borrado y push forzado deshabilitados. A16 queda cerrado para este alcance. El rechazo inicial de revisión automática quedó resuelto con esa decisión posterior; no se eludió.

Las menciones inferiores a autorización pendiente son antecedentes anteriores a esta confirmación. A02 conserva la excepción explícita de seis enlaces; CMS y mejoras opcionales fuera del alcance no se presentan como trabajo pendiente del cierre del Hub. «Listo para usar» no constituye una garantía de cero errores futuros.


26 de noviembre de 2026. Archivos preparados en la rama de trabajo. **Ningún workflow se ha ejecutado en GitHub durante esta corrección; no hubo commit, push ni despliegue.**

## Decisión de la propietaria

Al comprobar que los workflows antiguos se disparaban al modificar sus propios archivos, se consultó si debían seguir automáticos o quedar manuales. La propietaria delegó el criterio («Como sugieras»). Se eligió la recomendación: **conservar las 28 reparaciones, pero permitir su ejecución solo mediante `workflow_dispatch`**. Se conservaron los parámetros manuales que ya existían.

La suite nueva `.github/workflows/hub-tests.yml` permanece automática para ramas `main`/`codex/**` y pull requests, además de ejecución manual. No publica nada y solo tiene permiso de lectura del repositorio.

## Control preparado en cada reparación

Cada job que contiene `git push` prepara `.github/actions/prepare-hub-gate/action.yml` después del checkout. Ese paso instala las herramientas de prueba con las versiones del lockfile, Node 24 y Java 21, y configura **solo en el runner** el hook `.github/hooks/pre-push`.

Antes de publicar, el hook exige un árbol sin cambios pendientes y ejecuta la suite Node y ambos emuladores `demo-`. Si un comando falla, el push de ese job se detiene. Las pruebas se ejecutan sobre el contenido generado que el workflow intenta publicar, no solo sobre la versión anterior a su reparación. No se instaló este hook en la configuración Git local de la propietaria.

Se corrigieron seis literales Python multilínea que invalidaban el YAML de `fix-detail-entry-clicks.yml`, conservando su contenido normalizado a saltos de línea de Python. No se ejecutó esa reparación. La conversión a manual evita que esa corrección sintáctica la relance al publicar la auditoría.

## Verificado y pendiente

- Verificado localmente: 29 archivos de workflow con YAML válido; los 28 publicadores tienen el control común, ninguno conserva disparador automático y ninguno usa `git push --no-verify`. La suite del Hub conserva los disparadores automáticos. Existe una prueba de regresión para estas condiciones.
- No verificado: ejecución real de Actions, permisos/quota de la cuenta, protección de `main`, obligatoriedad de checks o capacidad de un administrador para omitirlos. El conector confirmó repositorio público y acceso administrativo disponible, pero no proporcionó la política de rama; las consultas públicas alternativas no fueron accesibles. No se interpreta eso como ausencia de protección.
- Los controles del runner no sustituyen las reglas de GitHub ni impiden que un administrador autorizado cambie la configuración. Tampoco certifican que una reparación antigua de la web pública siga siendo necesaria o visualmente correcta. Invocarla manualmente requiere revisar su finalidad.
- No se eliminaron scripts o funcionalidades del Hub/CMS. Se modificó únicamente el mecanismo de ejecución/publicación de estas reparaciones compartidas, según el criterio delegado.
- No se activó Actions mediante push. Ejecutar estas comprobaciones en el futuro consume minutos de la cuenta y descarga las herramientas oficiales fijadas; revisar la cuota/coste antes de habilitarlas.

## Inventario de reparaciones conservadas

<!-- El inventario exacto se añade debajo desde los archivos revisados. -->

- bust-subpage-runtime-cache.yml
- cms-hotfix-deploy-pulse-2118.yml
- cms-per-image-delete.yml
- finalize-detail-subpages.yml
- finalize-product-detail.yml
- fix-aprende-faq-single-gap.yml
- fix-cms-unexpected-token.yml
- fix-component-import-root.yml
- fix-detail-entry-clicks-v2.yml
- fix-detail-entry-clicks.yml
- fix-nested-dc-imports.yml
- fix-product-detail-mobile-v2.yml
- fix-product-detail-mobile.yml
- fix-product-mobile-overlap.yml
- fix-tienda-faq-gap.yml
- force-cms-hotfix-deploy.yml
- integrate-new-subpages.yml
- match-closing-cta-home-spacing.yml
- reapply-four-subpages.yml
- remove-nav-prerender.yml
- run-aprende-detail-renderer-fix.yml
- spotlight-padding-12.yml
- tienda-expand-short-product-titles.yml
- tienda-fill-remaining-title-lines.yml
- tienda-hero-buscas-script.yml
- tienda-hero-ti-montserrat.yml
- tienda-mobile-title-lines.yml
- tienda-remove-personalizado-titles.yml

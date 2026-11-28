# Plan de respaldos del Hub y cálculo previo a activación

## Actualización vigente: activación autorizada y verificada

Ya están activos PITR siete días, calendarios nativos 30 días/84 días y la copia de archivos privada con su job/calendario diario a las 05:00 dominicana. Primera copia Firestore READY; seis archivos/209.381 bytes recuperados en memoria, IAM real mínimo y dos invocaciones de calendario sin sobreescrituras comprobados. [Estado, recursos concretos, evidencia y pendientes](estado-cierre-hub-20261128.md). Costo actualizado de referencia **USD 0,15–0,18/mes**, variable. La publicación del Hub sigue detenida.

Pendientes de recuperación: restauración de Firestore en base aislada y cobertura privada de accesos/configuración y copia fuera del proyecto. No se configura una restauración sobre producción ni una base adicional por deducción. Lo siguiente mantiene el antecedente previo a activar.

## Antecedente: imagen y destino sin activar

Imagen OCI construida y verificada localmente en Linux con UID 1000: siete comprobaciones superadas. [Informe de imagen, permisos mínimos y coste](respaldo-imagen-permisos.md). Destino concreto propuesto `gs://lifedecoart-hub-backup-private`, aún sin crear y disponibilidad global no confirmada. La consola solo mostró el origen y la cuenta administrativa de Firebase; no se reutilizará esa identidad para respaldos.

Presupuesto actualizado **USD 0,16–0,19/mes** bajo volumen actual y uno/dos minutos diarios. No hay imagen publicada, recursos o permisos activados. Faltan autorización y ensayo operativo de destino, identidades, políticas, copias nativas/PITR y recuperación aislada. La cobertura separada de accesos/configuración y copia externa continúa pendiente. Los apartados inferiores mantienen el historial previo; prevalece esta actualización.

## Proceso preparado y probado, sin activar

Se implementó el worker de archivos, deshabilitado por defecto, y pasó 329 pruebas generales más cuatro de Storage demo. [Archivos, garantías, límites y coste revisado](respaldo-automatico-local.md). No se modificaron datos, enlaces, diseño o servicios. El calendario nativo de Firestore, destino cloud e imagen siguen sin activarse/construirse.

## Actualización: volumen y tarifa regional verificados

La identidad ya está verificada y el bloqueo descrito más abajo está resuelto. Se revisaron los seis objetos sin modificar sus enlaces y se obtuvo el tamaño de Firestore con índices: 550,711 KiB. Se confirmó la tarifa de `nam5`: USD 0,03/GiB-mes de respaldo y USD 0,18/GiB-mes de PITR. **Subtotal Firestore propuesto: aproximadamente USD 0,00076/mes al tamaño actual.**

[Medidas, cálculo completo y componente de automatización pendiente](coste-respaldos-hub-20261128.md). Firestore más un escenario de copias de los seis archivos suma unos USD 0,00225/mes en datos/operaciones modeladas, **sin ejecución del proceso, transferencia externa ni impuestos**. No se presenta como precio total cerrado. El ejemplo de Iowa y las medidas pendientes descritos más abajo son antecedentes; no sustituyen el cálculo regional actualizado. No se ha activado nada.

El presupuesto actualizado incluye además una opción concreta de automatización de archivos con job privado/calendario: **aproximadamente USD 0,17/mes en el escenario descrito**, sin deducir cuotas gratuitas, con duración de ejecución y tamaño de imagen supuestos todavía no medidos. No se eligió ni creó infraestructura en la cuenta. Esa opción necesita aprobación separada de servicios/destino y validación antes de activarse; no equivale a automatizar cuentas o secretos.

28 de noviembre de 2026, America/Santo_Domingo. **Propuesta preparada; nada activado.** No es autorización para servicios, cambios de configuración, nuevas identidades, escrituras reales, commit, push o despliegue. Solo Hub; mantener CMS separado.

## Cobertura propuesta

| Capa | Propuesta | Qué permite y qué no |
|---|---|---|
| Firestore del Hub, incluida la información de Marketing | Copia diaria, retención 30 días; copia semanal en domingo, retención 12 semanas | Punto consistente de la base; no incluye cuentas Auth, archivos Storage, secretos, DNS, IAM ni Cloud Tasks |
| Errores recientes de Firestore | PITR, ventana de siete días tras completar su acumulación | Recuperar una versión anterior; no envía correos ni restaura adjuntos por sí solo |
| Archivos Storage | Conservar la protección recuperable de siete días observada el 27/11; preparar copia separada de objetos, generaciones y metadatos, diaria 30 días/semanal 12 semanas | Incluir también objetos huérfanos y archivados. No revocar enlaces, copiar secretos al informe ni activar versionado o un bucket nuevo sin autorización |
| Copia fuera del entorno operativo | Copia cifrada bajo custodia de la propietaria, con la misma retención; destino privado pendiente de confirmar | Reduce dependencia del proyecto y de su cuenta; sincronizar borrados con el origen no equivale a un respaldo |
| Acceso y configuración | Procedimiento privado de recuperación de Auth y configuración, conservando UID y vínculo de acceso; inventario tras cada cambio | No incluir contraseñas, hashes, tokens o secretos en Git, informes o la copia de uso corriente |
| Recuperación | Ensayo aislado trimestral y después de cambios relevantes | Comparar saldos, numeración, bajas/consentimientos, bytes y acceso; flujos pausados y sin credenciales de envío ni Tasks reales |

La copia JSON local sigue siendo una capa complementaria: recuperación aditiva, límites existentes y cobertura documentada en `recuperacion-hub.md`. No se promete que sustituya una restauración integral.

La programación nativa permite un horario diario y uno semanal; no permite fijar la hora exacta de ejecución. La retención propuesta cabe en el máximo de 14 semanas. La restauración nativa utiliza otra base y exige coordinar el acceso/código antes de redirigir el Hub. [Documentación oficial de copias](https://firebase.google.com/docs/firestore/backups).

La protección recuperable de Storage mantiene temporalmente los objetos borrados o sustituidos; no es una copia independiente del proyecto. Tiene almacenamiento facturable. [Documentación oficial de Storage](https://docs.cloud.google.com/storage/docs/soft-delete).

## Medidas necesarias para cerrar el presupuesto

Última configuración verificada el 27/11: Firestore `(default)` en `nam5`, PITR y copias programadas deshabilitados; bucket Hub en `us-east1`, borrado recuperable siete días, versionado deshabilitado. **No se conoce todavía el tamaño facturable actual.**

La cuenta propietaria de Google Cloud pide verificar identidad. El navegador está entregado a la propietaria para ese paso. No se interpreta la falta de acceso de otra cuenta como ausencia de datos o tamaño cero.

Tras recuperar la sesión, consultar únicamente:

1. Firestore: edición, región, tamaño facturable con índices/metadatos, tendencia reciente y tamaño previsto con la evidencia nueva de A01. Nueve registros visibles del Hub no representan todo el tamaño de la base ni todas sus colecciones.
2. Storage: bytes vivos, borrados recuperables, generaciones, cantidad de objetos y tasa de modificaciones. Releer los seis objetos del inventario sin alterar enlaces.
3. Tarifa aplicable a `nam5`, moneda y posibles descuentos de la cuenta; confirmar el almacenamiento Standard/región del destino de archivos.
4. Destino y mecanismo de copia de archivos/accesos: coste de almacenamiento, operaciones, transferencia y ejecución. No crear el mecanismo para averiguar su coste.

## Cálculo reproducible

Definiciones: `D` = GiB facturables medios de Firestore; `S` = GiB de archivos medios por copia; `b` = precio de respaldo por GiB-mes en la región; `p` = precio PITR por GiB-mes; `s` = precio de almacenamiento de la copia de archivos.

Estimación de régimen estable, datos de tamaño constante, unas 30 copias diarias más 12 semanales:

```text
Firestore adicional mensual ≈ D × (42 × b + p)
Copia de archivos adicional mensual ≈ S × 42 × s
Total adicional ≈ las dos cantidades + operaciones + transferencia + ejecución
                  + retención recuperable del destino + pruebas de restauración
```

No multiplicar PITR por siete: su cálculo publicado usa el tamaño medio de la base. El primer mes las copias semanales aún no acumulan 12 semanas; el cálculo anterior es de régimen estable, no una promesa de factura. Si cambian los tamaños se suma cada copia según su tamaño/duración. Los precios son de almacenamiento adicional; no incluyen el gasto ordinario del Hub. [Tarifas y método oficial de Firestore](https://cloud.google.com/firestore/pricing).

### Ejemplo numérico de referencia, no presupuesto del proyecto

La tabla pública consultada muestra **Iowa por defecto**, no `nam5`: respaldo `0,000041096 USD/GiB-hora` y PITR `0,000205479 USD/GiB-hora`. A 730 horas/mes son aproximadamente `b=0,03` y `p=0,15`. **No se certifica que estas tarifas correspondan a la base del Hub.**

| Volumen hipotético de base | 42 copias + PITR, con esas tarifas de referencia |
|---|---:|
| 0,01 GiB | USD 0,0141/mes |
| 0,1 GiB | USD 0,141/mes |
| 1 GiB | USD 1,41/mes |
| 10 GiB | USD 14,10/mes |

Para archivos, el ejemplo oficial de Standard `us-east1` utiliza unos USD 0,020 por unidad de almacenamiento mensual. Con 1 GiB constante y 42 copias completas, solo almacenamiento sería aproximadamente USD 0,84/mes; 10 GiB, USD 8,40/mes. Son escenarios, **no el volumen del Hub**. Operaciones, red y protección recuperable se suman; no se deducen cuotas gratuitas sin comprobarlas. [Ejemplo oficial de Storage](https://cloud.google.com/storage/pricing-examples), [tarifas y unidades](https://cloud.google.com/storage/pricing).

No hay un total mensual personalizado aprobado. Falta sustituir `D`, `S` y las tarifas regionales/destino por medidas verificadas. Tampoco se convierte a pesos con una tasa supuesta ni se incluyen impuestos desconocidos. No se usa el número de documentos ni los 17.305 bytes de una imagen como si representaran todos los datos.

## Secuencia futura, previa aprobación separada

1. Terminar el inventario y el presupuesto completo; acordar destino privado, retención y límite de gasto. Un aviso de presupuesto no es un tope automático de gasto.
2. Presentar el importe y cobertura a la propietaria. Su aprobación de preparar este plan no autoriza activar servicios.
3. Con autorización explícita, configurar y verificar cada capa. No desplegar código como efecto secundario ni ampliar IAM por comodidad.
4. Verificar primera copia satisfactoria y capacidad de recuperación en destino aislado autorizado. La existencia de un calendario sin copia válida no cierra A04.
5. Conservar evidencia operativa sin secretos; revisar tamaño/coste mensual y ensayar restauración trimestral.

Hasta entonces: seis enlaces conservados, servicios sin activar y porcentaje global sin aumentar por una aprobación documental. **96 % orientativo**, con A02/A04 todavía pendientes de revisión real.

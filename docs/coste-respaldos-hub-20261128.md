# Coste de respaldos del Hub con volumen real observado

## Actualización vigente: respaldos activados y tamaño en Registry

[Estado operativo y cálculo completo](estado-cierre-hub-20261128.md). Imagen privada almacenada: **62.546.065 bytes = 0,05825056 GiB**, USD 0,005825/mes modelados. Sustituye el margen anterior de 0,162579 GiB sin comprimir. Total con las operaciones presupuestadas: **USD 0,143430/mes con un minuto diario o USD 0,178129 con dos; presupuesto redondeado USD 0,15–0,18/mes**. Volumen actual, una imagen retenida y sin deducir gratuidades; no es factura ni máximo. Cuatro ejecuciones de comprobación representan unos USD 0,00456 de CPU/memoria mínimos en total, sin convertirlos en cargo mensual fijo.

PITR, copias nativas, destino privado, job y calendario de archivos ya están activos por autorización expresa. Primera copia Firestore READY y archivos recuperados en memoria con IAM real; falta restaurar Firestore en base aislada y la cobertura externa/privada restante. Construcción con herramientas locales/Cloud Shell, sin Cloud Build ni Container Scanning habilitados. No se publicó el Hub. Los importes inferiores son antecedentes sustituidos por esta medición.

## Antecedente: imagen construida y medida localmente

Se construyó la imagen OCI localmente y superó siete comprobaciones en Linux con usuario sin privilegios. Capas sin comprimir: 174.567.424 bytes (0,162579 GiB); comprimidas y metadatos: 62.547.097 bytes. Se presupuesta conservadoramente el tamaño sin comprimir a USD 0,10/GiB-mes: **USD 0,016258/mes** de imagen, sustituyendo el supuesto anterior de USD 0,025. No es una medida de facturación efectiva de Registry: no se subió nada.

Con el resto del modelo medido de operaciones, el total es **USD 0,153863/mes con un minuto diario o USD 0,188562 con dos: presupuesto redondeado USD 0,16–0,19/mes**. Sin cuotas gratuitas supuestas; duración cloud, crecimiento, reintentos, impuestos y cobertura externa siguen condicionando el importe. La construcción fue local, sin cargo de Cloud Build. [Informe vigente: imagen, destino e IAM](respaldo-imagen-permisos.md). Ningún servicio activado. Los cálculos inferiores son antecedentes y no sustituyen este escenario actualizado.

## Actualización tras implementar y probar el proceso

[Resultado y coste revisado con peticiones medidas](respaldo-automatico-local.md): 329 pruebas generales y cuatro del emulador, cero fallos. El escenario sigue en **USD 0,17–0,20/mes**, condicionado al volumen actual, imagen de 0,25 GiB y uno/dos minutos de ejecución. No hay imagen construida ni recursos activados; tiempo y tamaño reales siguen pendientes antes de afirmar precio definitivo. Los cálculos anteriores se conservan como antecedentes.

28 de noviembre de 2026, America/Santo_Domingo. **Lectura y presupuesto; ningún servicio activado.** USD de lista, sin impuestos, conversión de moneda, descuentos ni consumo gratuito supuesto. Es una proyección con medidas reales de hoy, no una factura futura garantizada.

## Medidas verificadas

| Dato | Lectura y alcance |
|---|---|
| Base | Proyecto Hub, `(default)`, edición Estándar, Firestore nativo, región `nam5` |
| Tamaño con datos e índices | Métrica `firestore.googleapis.com/storage/data_and_index_storage_bytes`, recurso Firestore Database. La última hora muestra 550,711 KiB; equivale aproximadamente a 563.928 bytes o **0,000525199 GiB**. En siete días el gráfico varía entre 485,79 y 550,711 KiB. Se toma el extremo superior reciente, no la media mensual desconocida |
| Estado de recuperación | PITR y copias programadas siguen inhabilitados. La protección contra eliminación de la base también figura inhabilitada; no se modificó |
| Archivos activos | Seis objetos, alrededor de 209,4 KB según tamaños redondeados de la consola; cálculo conservador con **210.000 bytes = 0,000195578 GiB**. No se afirma haber medido todos los bytes recuperables borrados ni generaciones históricas |
| Ubicación y acceso de archivos | Bucket del Hub en `us-east1`, clase «Regional», «No público». Los seis tokens antiguos permanecen intactos |
| Facturación actual observada | Firebase muestra plan Blaze y coste del proyecto de USD 0,00 para noviembre al momento de consulta. Esto no concede gratuidad a PITR o respaldos ni predice la factura siguiente |

Las consultas fueron de interfaz y métricas, sin exportar la base real, descargar documentos privados, leer secretos o ejecutar comandos sobre producción. La consulta gráfica no guardó paneles, alertas o políticas.

## Firestore: tarifa regional confirmada y coste

Se abrió la página oficial, se seleccionó **North America 5 (nam5)** y duración **Mensual**. La tabla mostró respaldo **USD 0,03/GiB-mes**, PITR **USD 0,18/GiB-mes** y restauración **USD 0,40/GiB**. La tarifa de Iowa usada antes como ejemplo ya no es la aplicable a este cálculo. [Tarifa oficial seleccionable por región](https://cloud.google.com/firestore/pricing).

Con 30 copias diarias conservadas y 12 semanales, tamaño constante y acumulación completa:

| Concepto | Cálculo mensual | USD aproximados |
|---|---|---:|
| Copias diarias, retención 30 días | 0,000525199 × 30 × 0,03 | 0,000473 |
| Copias semanales, retención 12 semanas | 0,000525199 × 12 × 0,03 | 0,000189 |
| PITR siete días | 0,000525199 × 0,18 | 0,000095 |
| **Subtotal Firestore adicional** | **0,000525199 × 1,44** | **0,000756 ≈ 0,00076/mes** |

No multiplicar PITR por siete. La proyección usa tamaño estable; cambiará con el crecimiento, especialmente los certificados/historial de A01 todavía locales. Una base de 1 GiB costaría aproximadamente USD 1,44/mes para estas mismas capas. Una restauración al tamaño actual tendría una tarifa de datos de alrededor de USD 0,000210, aparte de la base de destino, actividad y transferencia que procedan. El coste efectivo usa las medidas y duración reales de cada copia, no el número de registros visibles en el Hub.

## Archivos: coste condicionado a destino y mecanismo

La propuesta mantiene **copias independientes**, sin rotar los enlaces originales. Para presupuestar se plantea destino privado Standard en `us-east1`, 42 copias completas retenidas y seis objetos constantes; **ese destino no se ha creado ni aprobado**. Tarifa Standard de referencia: USD 0,020/GiB-mes; operaciones clase A USD 0,005/1.000, clase B USD 0,0004/1.000. [Ejemplo oficial para us-east1](https://cloud.google.com/storage/pricing-examples), [tarifas y transferencia](https://cloud.google.com/storage/pricing).

Se estiman 34,79 ejecuciones mensuales: 30,4375 diarias más 4,3482 semanales. Cada ejecución modela una lista, seis lecturas y seis escrituras completas. Metadatos adicionales, paginación, reintentos o manifiestos incrementarían las operaciones.

| Concepto adicional de archivos | USD/mes aproximados |
|---|---:|
| Almacenamiento de 42 copias completas | 0,000164 |
| Operaciones clase A modeladas: lista + seis escrituras por ejecución | 0,001218 |
| Seis lecturas clase B por ejecución | 0,000083 |
| Margen de ocho copias equivalentes recuperables si el destino retiene borrados siete días | 0,000031 |
| **Subtotal de archivos modelado** | **0,001496** |

**Firestore + subtotal modelado de archivos: aproximadamente USD 0,00225/mes**, menos de un centavo de dólar con el volumen observado. **No es el precio final de una automatización completa:** falta confirmar destino, número real de operaciones y ejecución del proceso. Tampoco incluye las generaciones borradas originales aún no medidas, transferencia hacia una copia externa, almacenamiento externo, impuestos o crecimiento.

No se deducen cuotas gratuitas; podrían reducir algunos cargos de Storage, pero no se ha comprobado su disponibilidad agregada en la cuenta. Si el destino o el proceso usa otras regiones o clases, debe recalcularse.

## Automatización: separar coste fijo del volumen

Firestore ofrece sus calendarios nativos; no se añade Cloud Scheduler para esas copias. Automatizar la copia independiente de Storage/Auth/configuración requiere un mecanismo separado. Un job de Cloud Scheduler tiene tarifa de lista de USD 0,10/mes, con una cuota gratuita agregada que no se ha comprobado; **el job no incluye el proceso que ejecuta la copia**. [Precio oficial de Scheduler](https://cloud.google.com/scheduler/pricing).

Opciones pendientes de elección al aprobar la activación:

- **Primera etapa sin proceso nuevo de nube:** copias nativas de Firestore + procedimiento privado de copia de archivos/configuración. Los datos están presupuestados arriba, pero la copia externa necesita intervención de la propietaria y destino privado verificado. No se presenta como respaldo de archivos desatendido.
- **Cobertura automática completa:** añadir proceso y destino privados específicos, con permisos mínimos, retención y control de errores. Antes de crearlo se presentarán sus costes de ejecución, artefactos y transferencia. No se ofrece «USD 0,00225 total» ni un máximo mensual garantizado sin definirlos.

**Recomendación:** conservar el plan de protección propuesto, aprobar primero un presupuesto completo de su implementación y no crear infraestructura para descubrir su precio después. El dato ya resuelto es que el almacenamiento actual es muy pequeño; el coste fijo del mecanismo puede superar ampliamente al de los datos. Un límite de presupuesto/alerta no es un corte automático del gasto.

## Propuesta concreta para presupuestar la automatización de archivos

**Solo diseño de una opción; no implementada ni autorizada para crear servicios.** Para no dejar el mecanismo sin propuesta: un job privado de Cloud Run en `us-east1`, disparado diariamente por un único calendario. Copiaría los seis objetos y sus metadatos al destino privado con prefijos por fecha y manifestación de integridad; el domingo conservaría también la copia semanal. No modificaría objetos/tokens originales ni ejecutaría Marketing. Auth y secretos continuarían bajo un procedimiento administrativo privado separado, sin incorporarlos a ese job de archivos.

Escenario de tamaño actual, **duración supuesta de un minuto por ejecución** (aún no medida), 1 CPU, 0,5 GiB RAM y 30,4375 ejecuciones mensuales:

| Elemento | USD/mes de lista, sin deducir cuotas gratuitas |
|---|---:|
| Datos/operaciones de la base y archivos modelados arriba | 0,002253 |
| Un calendario Scheduler | 0,100000 |
| Ejecución: 1.826,25 CPU-segundos y 913,125 GiB-segundos | 0,034699 |
| Imagen del proceso, **supuesto de 0,25 GiB retenido** | 0,025000 |
| **Total del escenario** | **0,161952 ≈ USD 0,17/mes** |

La tarifa de referencia de ejecución es USD 0,000018/CPU-segundo y USD 0,000002/GiB-segundo; Jobs factura como mínimo un minuto por ejecución. [Cloud Run](https://cloud.google.com/run/pricing). El almacenamiento de imagen, sin aplicar cuota gratuita, se calcula a unos USD 0,10/GiB-mes. [Artifact Registry](https://cloud.google.com/artifact-registry/pricing). Preparar la imagen durante cinco minutos de `e2-standard-2` añadiría unos USD 0,03 por construcción, **duración supuesta**, no cuota de alta. [Cloud Build](https://cloud.google.com/build/pricing).

Es un escenario reproducible con tarifas oficiales y volumen real, **no una medición de un proceso ya existente ni una oferta de precio fijo**. Si cada ejecución durase dos minutos, el escenario subiría a unos USD 0,20/mes. Reintentos, tamaño/retención de imágenes, permisos y destinos efectivos, logs, manifiestos, exportaciones administrativas, transferencia externa, impuestos y crecimiento requieren su comprobación antes de afirmar un total final. No se activará análisis de imágenes, nuevos calendarios o servicios por omisión para realizar esa comprobación.

Recomiendo valorar esta opción si se desea que los archivos se copien sin depender de encender la computadora. Antes de activarla se necesita autorizar expresamente los servicios/destino y validar el proceso aislado. Puede proponerse una alerta de USD 1/mes como margen operativo inicial, **sin tratarla como límite automático ni garantía de coste**. No se configuró esa alerta ni se envió ninguna notificación.

## Qué falta para activar o cerrar A04

1. Confirmar destino privado y mecanismo de archivos/accesos; medir generaciones recuperables si se incluyen. Este es el componente aún sin precio total cerrado, no el tamaño actual de Firestore.
2. Presentar presupuesto de ese mecanismo y solicitar aprobación de activación separada. No hay autorización implícita por este informe.
3. Configurar solo lo aprobado y verificar primera copia válida y recuperación aislada autorizada. Los ensayos de emuladores no acreditan restauración real del proveedor.
4. Mantener el alcance del Hub separado del CMS y no reactivar Marketing para probar respaldos.

Se mantiene la revisión de A02 como conservación temporal de seis enlaces, no revocación. No hubo cambios de diseño, datos, reglas, permisos, servicios, commit, push o despliegue. **Avance global orientativo: 97 %**, sujeto a las verificaciones operativas y publicación futura autorizada; no es porcentaje de hallazgos cerrados.

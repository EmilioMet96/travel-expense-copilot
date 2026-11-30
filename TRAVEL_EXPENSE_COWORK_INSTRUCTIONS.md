# Travel Expense Copilot — Instrucciones de implementación para Claude

> **Tipo:** Especificación ejecutable para agente de desarrollo en Visual Studio Code / Visual Studio.  
> **Objetivo:** Construir una prueba de concepto funcional, no solo una maqueta.  
> **Idioma:** Documentación y mensajes al usuario en español; identificadores y código en inglés.

## 0. Instrucción principal al agente desarrollador

Actúa como arquitecto y desarrollador senior de extensibilidad de Microsoft 365 Copilot Cowork, MCP Apps, TypeScript y React. **Implementa** el proyecto en el workspace actual; no te limites a proponer una arquitectura o generar pseudocódigo. Inspecciona el repositorio, crea los archivos necesarios, instala dependencias disponibles, ejecuta pruebas y documenta los pasos de despliegue. No pidas confirmaciones sobre decisiones ya definidas aquí. Si falta acceso al tenant, credenciales o una capacidad del host, implementa todo lo que pueda verificarse localmente, documenta exactamente el bloqueo y no declares integración real sin probarla.

**Restricción crítica de compatibilidad:** Cowork plugins, Copilot UX Components de SPFx y MCP Apps **no son equivalentes**. Para renderizar una UI interactiva **dentro de Cowork**, usa como ruta principal **MCP Apps Extension (SEP-1865)**, cuyo widget HTML/JS se sirve desde un MCP server y se presenta en un iframe de Cowork. Usa Zava One como referencia de experiencia visual, separación de capas y patrones React, **no** como prueba de que un componente SPFx se puede insertar directamente en Cowork. Si el entorno también permite Copilot UX Components SPFx, trátalo como adaptador secundario opcional y separado, nunca como requisito para completar la PoC.

## 1. Contexto y objetivo de negocio

Un empleado solicita registrar gastos de un viaje de trabajo, adjunta varios comprobantes (PDF/JPG/PNG/XML), el **agente Cowork** analiza su contenido con capacidades de IA disponibles en la sesión, extrae los datos, clasifica los gastos y llama a una herramienta del plugin. Esa herramienta entrega un objeto estructurado a un **widget interactivo React** en Cowork. El empleado revisa, corrige, agrega o elimina gastos y pulsa **Submit**. El resultado es una confirmación **simulada y explícitamente etiquetada**; no hay persistencia, ERP, reembolso ni aprobación real.

**Resultado de demostración:** «De facturas a reporte editable dentro de Cowork, con confirmación simulada». La UI debe ser creíble, pulida y funcional, inspirada en aplicaciones modernas de expense management como Ramp, sin copiar marca, código o assets propietarios, la paleta de colores tiene que ser purpura.

## 2. Decisiones cerradas y límites

| Área | Decisión obligatoria |
|---|---|
| Host principal | Microsoft Copilot Cowork |
| Extensibilidad | Cowork plugin distribuible como Microsoft 365 app package |
| UI en Cowork | MCP Apps widget con React + TypeScript + Fluent UI v9, según compatibilidad real |
| Referencia | Zava One Hub: arquitectura compartida y diseño de componentes |
| Extracción | La realiza el agente con IA, **no** el servidor MCP ni servicios OCR externos |
| Adjuntos | El usuario los aporta en Cowork; validar disponibilidad real para el agente |
| Transferencia | El agente invoca la herramienta MCP con JSON normalizado |
| Persistencia | Ninguna; datos temporales de la invocación/widget |
| Submit | Simulado, sin escritura externa ni llamada a API de gastos |
| Backend | Solo servidor MCP mínimo para exponer herramientas y recurso UI; **no** backend de negocio |
| Moneda | USD por defecto únicamente si el usuario/contexto la confirma; no inventar monedas |
| Idioma UI | Ingles |
| Seguridad | No registrar datos sensibles de comprobantes en logs ni URL |

**No implementar:** SharePoint Lists, Dataverse, bases de datos, almacenamiento de archivos, Azure Document Intelligence, Azure OpenAI adicional, ERP, pagos, aprobaciones, SAT, timbrado, validación fiscal o autenticación empresarial personalizada no requerida para una demo local. No guardar información de gastos en localStorage, sessionStorage, cookies, disco o telemetría. El servidor puede conservar datos en memoria **solo si es indispensable para la comunicación del widget**, con expiración breve y sin prometer persistencia entre invocaciones.

## 3. Fuentes obligatorias que debes revisar antes de programar

1. Zava One Hub: https://github.com/pnp/spfx-copilot-components/tree/main/samples/zava-one-hub
2. Zava One technical walkthrough: https://github.com/pnp/spfx-copilot-components/blob/main/samples/zava-one-hub/demos/technical-walkthrough.md
3. Cowork MCP Apps widgets: https://learn.microsoft.com/en-us/copilot/cowork/mcp-apps-support
4. Desarrollo de plugins Cowork: https://learn.microsoft.com/en-us/copilot/cowork/cowork-plugin-development
5. Administración de plugins: https://learn.microsoft.com/en-us/copilot/cowork/cowork-manage-plugins
6. Copilot UX Components SPFx (solo referencia/alternativa): https://learn.microsoft.com/en-us/sharepoint/dev/spfx/copilot/overview-copilot-apps
7. Configuración SPFx (solo si se implementa adaptador opcional): https://learn.microsoft.com/en-us/sharepoint/dev/spfx/copilot/component-and-agent-configuration

**Tarea de investigación:** inspecciona el ejemplo C20 Expenses and Travel y el puente de contexto React de Zava One. Revisa las versiones y el contrato de MCP Apps en la documentación vigente. No copies 35 componentes ni crees web parts que la PoC no necesita. Verifica las APIs y el SDK instalado antes de elegir nombres de métodos o escribir manifests.

## 4. Experiencia de usuario objetivo

**Conversación:**

1. Usuario: «Quiero registrar los gastos de mi viaje a Monterrey».
2. Cowork: «Revisa las facturas del correo electronico del usuario en caso de no encontrar le pide al usuario adjuntar tus facturas o comprobantes para preparar el reporte».
3. Usuario adjunta varios PDF/JPG/PNG/XML **EN CASO DE NO TENER FACTURAS EN SU CORREO EN UN PERIODO DE 1 SEMANA**.
4. El agente lee cada documento accesible y extrae campos; no inventa datos faltantes.
5. El agente llama `show_expense_report` con un payload validado.
6. Cowork presenta un widget de gastos interactivo en la conversación.
7. El usuario edita campos, cambia categorías, elimina o agrega filas y ve totales recalculados.
8. Usuario pulsa **Submit** y confirma en la UI.
9. El widget muestra: **«Demostración: reporte enviado de forma simulada. No se guardaron datos ni se inició un reembolso.»**

**Si no hay acceso real a los adjuntos desde el agente:** no afirmar que fueron procesados. Mostrar un mensaje claro con la limitación; ofrecer una ruta de demostración con **fixtures explícitamente etiquetados** o una entrada manual, sin hacer pasar datos simulados por extracción real. El fallback no debe sustituir silenciosamente el flujo principal.

## 5. Arquitectura técnica

```text
Usuario + archivos en Cowork
          |
          v
IA del agente Cowork (lectura, extracción, clasificación)
          |
          | tools/call: show_expense_report(report JSON)
          v
Servidor MCP mínimo (TypeScript)
  |-- tools/list: herramienta con _meta.ui.resourceUri
  |-- tools/call: valida datos y devuelve structuredContent
  |-- resources/read(ui://...): HTML del widget
          |
          v
Cowork MCP Apps host (iframe sandbox)
          |
          v
React Expense Dashboard (estado efímero)
  |-- editar / agregar / eliminar
  |-- recalcular totales
  |-- Submit simulado + confirmación
```

**Contrato del host:** el servidor MCP anuncia la herramienta y el recurso `ui://` en los metadatos exigidos por MCP Apps; la llamada a la herramienta devuelve **datos**, no HTML; Cowork obtiene el HTML del recurso y entrega los datos al widget. Implementar comunicación widget-host usando SDK/protocolo MCP Apps documentado y verificar las limitaciones de Cowork. No asumir que el widget puede acceder al DOM padre, a tokens de Copilot, a los archivos originales ni a cualquier API de SPFx.

**Estrategia de estado:** la UI mantiene el borrador en memoria de React por invocación. Una nueva invocación del agente puede generar un nuevo snapshot; no prometer sincronización bidireccional automática con la conversación. Si se implementan acciones conversacionales sobre el reporte, definir explícitamente un mecanismo soportado por el host y demostrarlo; de lo contrario documentar que las ediciones son locales al widget.

## 6. Requisitos funcionales

### FR-01 Inicio del reporte
- Reconocer la intención de crear gastos de viaje.
- Pedir comprobantes si faltan.
- Nombre del reporte y destino opcionales; usar `null` cuando se desconocen.

### FR-02 Extracción por IA del agente
- Soportar PDF, JPG, JPEG, XML y PNG **en la medida en que Cowork permita leerlos**.
- Extraer comercio, fecha, descripción, subtotal, impuesto, total, moneda y categoría sugerida.
- Conservar referencia al archivo solo cuando el host entregue una referencia segura y utilizable.
- Identificar incertidumbre y campos faltantes mediante advertencias.
- Nunca inventar cantidades, fechas, RFC o impuestos.
- Distinguir subtotal, impuestos y total; evitar sumar subtotal + impuesto si el total ya los incluye.

### FR-03 Clasificación
- Categorías: `accommodation`, `transportation`, `meals`, `other`.
- Permitir cambio manual.
- No implementar políticas empresariales ni reglas fiscales.

### FR-04 Dashboard
- Cabecera: nombre del viaje, destino, número de gastos, estado.
- KPI: total del reporte, cantidad de gastos, importe por categoría.
- Tabla: comercio, fecha, categoría, descripción, impuesto, total, moneda, estado y acciones.
- Detalle editable accesible desde cada fila.
- Estado de revisión visible para datos incompletos.
- Vista vacía, carga, error de validación y confirmación simulada.
- Diseño responsive para ancho reducido inline y mayor superficie fullscreen **solo cuando el host lo permita**.

### FR-05 Edición
- Editar comercio, fecha, descripción, categoría, subtotal, impuesto, total y moneda.
- Agregar gasto manualmente.
- Eliminar gasto del borrador con confirmación adecuada.
- Recalcular KPIs inmediatamente.
- No modificar el documento original.

### FR-06 Cálculos
- Representar importes con decimal seguro o enteros de unidades menores; evitar errores de punto flotante.
- **No sumar monedas distintas** en un único total. Agrupar por moneda y mostrar desglose.
- El total de un gasto es el importe declarado/validado; no reemplazarlo silenciosamente con cálculos inferidos.
- Si el total falta, exigir revisión antes de enviar.

### FR-07 Submit simulado
- Botón habilitado solo cuando los campos mínimos son válidos.
- Mostrar revisión/confirmación explícita.
- Cambiar estado local a `submitted_demo`.
- Mostrar comprobante visual de demostración con número local efímero, sin fingir ID de ERP.
- No enviar datos a ninguna API ni persistirlos.

### FR-08 Referencias de documentos
- Mostrar nombre del archivo de origen cuando exista.
- Mostrar vista previa **solo si existe una URL o capacidad autorizada y soportada**.
- En ausencia de preview, mostrar «Vista previa no disponible»; no crear URLs falsas.

## 7. Modelo de datos y validación

Usar TypeScript estricto y Zod o equivalente para validar todos los payloads del agente. El siguiente contrato es **de dominio**, no un manifiesto MCP listo para copiar: el envoltorio de herramienta debe ajustarse al SDK real.

```ts
type ExpenseCategory = 'accommodation' | 'transportation' | 'meals' | 'other';
type ExpenseStatus = 'ready' | 'needs_review';
type ReportStatus = 'draft' | 'submitted_demo';

interface Expense {
  id: string;
  merchant: string | null;
  date: string | null; // YYYY-MM-DD
  description: string | null;
  category: ExpenseCategory;
  currency: string | null; // ISO 4217
  subtotal: string | null; // decimal como string
  tax: string | null;
  total: string | null;
  status: ExpenseStatus;
  sourceFileName: string | null;
  sourceReference: string | null;
  warnings: string[];
}

interface ExpenseReport {
  id: string;
  title: string | null;
  destination: string | null;
  startDate: string | null;
  endDate: string | null;
  status: ReportStatus;
  expenses: Expense[];
  warnings: string[];
}
```

Reglas:
- No usar valores monetarios `0` para representar importes desconocidos.
- Fechas ISO válidas; moneda ISO 4217 o `null`; importes decimales no negativos.
- IDs únicos dentro de cada reporte; generar IDs locales seguros si el agente no los provee.
- Normalizar entrada antes de renderizar y mostrar errores recuperables si falla.
- No permitir `submitted_demo` como estado de entrada confiable desde el agente; la transición debe requerir clic del usuario.
- No permitir contenido HTML arbitrario en campos extraídos.
- No exponer datos sensibles en logs, query strings ni contexto innecesario del modelo.

**Ejemplo de fixture sintético para pruebas locales (no extracción real):**

```json
{
  "id": "demo-report-001",
  "title": "Viaje a Monterrey",
  "destination": "Monterrey",
  "startDate": null,
  "endDate": null,
  "status": "draft",
  "expenses": [
    {
      "id": "demo-exp-001",
      "merchant": "Hotel Ejemplo",
      "date": "2026-11-12",
      "description": "Hospedaje",
      "category": "accommodation",
      "currency": "MXN",
      "subtotal": "3000.00",
      "tax": "480.00",
      "total": "3480.00",
      "status": "ready",
      "sourceFileName": "factura-ejemplo.pdf",
      "sourceReference": null,
      "warnings": []
    }
  ],
  "warnings": ["DATOS SINTÉTICOS PARA DEMOSTRACIÓN LOCAL"]
}
```

## 8. Herramientas y widget MCP

**Mínimo obligatorio:**
- `show_expense_report`: recibe reporte validado y lo presenta mediante widget MCP Apps.
- `ui://travel-expenses/dashboard`: recurso HTML/JS servido con MIME y metadatos conformes al protocolo.

**No crear** herramientas de submit real, guardado, reembolso o actualización de ERP. La edición y el submit simulado se resuelven dentro del widget. Si el SDK exige una herramienta adicional para comunicar eventos del widget, implementarla sin efectos externos y explicar por qué es necesaria.

Para `show_expense_report`:
- Descripción de uso positiva: mostrar reporte editable tras extraer comprobantes.
- Descripción negativa: no usar si faltan datos suficientes para crear al menos un gasto o si el usuario solo solicita información general.
- Validar argumentos en servidor y UI.
- Devolver `structuredContent` conforme al SDK/protocolo real.
- Declarar `_meta.ui.resourceUri` correctamente.
- Implementar `resources/read` del recurso UI.
- Usar SDK MCP Apps para recibir resultado de la herramienta en React; no inventar mensajes `postMessage`.
- Manejar host sin soporte de widget con respuesta textual clara, sin declarar éxito visual.

## 9. Instrucciones del agente Cowork

Generar un skill o instrucciones de plugin que establezcan:

1. Cuando el usuario quiera registrar gastos, solicitar documentos si no existen.
2. Analizar **solo** archivos realmente accesibles en el contexto de Cowork.
3. Procesar cada documento y registrar advertencias por campo faltante o ambiguo.
4. No fabricar datos; no usar fixtures como si fueran extracción.
5. Clasificar cada gasto en una de las cuatro categorías.
6. Construir un JSON válido con el contrato del apartado 7.
7. Invocar `show_expense_report` para abrir la UI.
8. Explicar que la revisión y Submit son de demostración.
9. No afirmar que se guardó, aprobó o reembolsó nada.
10. Si el host no expone archivos al agente, comunicar el límite y ofrecer el modo demo etiquetado.

Si la documentación permite pasar archivos al conector MCP con `contentEncoding: base64`, evaluar esa capacidad **solo para transportar/leer los archivos**; no introducir OCR ni un segundo modelo que reemplace la extracción del agente. Documentar qué contenido ve realmente el agente y qué recibe el servidor. Evitar transferir bytes de facturas al widget si no son necesarios.

## 10. Diseño UX

**Inspiración:** Ramp (patrones de producto) + Zava One (estructura y puente de host) + Fluent UI v9 (componentes).

Diseño visual:
- Fondo claro, tarjetas blancas, bordes suaves y sombras discretas.
- Barra superior con título, destino, badge `Borrador · Demo` y acción principal.
- KPI cards compactas y sección de desglose por categoría.
- Tabla responsive con estados de revisión y acciones claras.
- Panel lateral o diálogo para edición detallada.
- Colores de categoría consistentes; no depender solo del color.
- Botón Submit prominente con confirmación y estado final.
- Etiqueta permanente **«PoC · Sin persistencia»**.
- Formato monetario con `Intl.NumberFormat` por moneda.
- Accesibilidad: navegación por teclado, labels, foco, contraste, diálogos accesibles y feedback `aria-live`.

Evitar gráficos decorativos si perjudican la legibilidad. No descargar logos o assets de Ramp. Usar iconos Fluent permitidos.

## 11. Estructura de proyecto sugerida

Ajustar al generador/SDK vigente, manteniendo responsabilidades equivalentes:

```text
travel-expense-cowork/
  README.md
  package.json
  tsconfig.json
  src/
    server/
      index.ts                 # MCP server, herramientas y recurso UI
      expenseTool.ts           # validación de entrada y resultado
    shared/
      expenseTypes.ts
      expenseSchema.ts
      expenseMath.ts
    widget/
      main.tsx
      ExpenseApp.tsx
      components/
        ReportHeader.tsx
        SummaryCards.tsx
        ExpenseTable.tsx
        ExpenseEditor.tsx
        SubmitConfirmation.tsx
      hooks/
        useExpenseReport.ts
      styles/
  plugin/
    ...                        # app package / skill / connector, generado según tooling vigente
  tests/
    expenseSchema.test.ts
    expenseMath.test.ts
    expenseInteractions.test.tsx
  fixtures/
    demo-report.json           # solo para pruebas y demo etiquetada
  docs/
    ARCHITECTURE.md
    COWORK_DEPLOYMENT.md
    HOST_VALIDATION.md
    DEMO_SCRIPT.md
```

**Nota:** la estructura `plugin/` es ilustrativa. No inventar un manifiesto. Generarlo con tooling documentado (por ejemplo `wiqd`) y conservar sus versiones, esquemas, identificadores y nombres de archivos reales. Separar el paquete Cowork `.zip` del bundle del servidor MCP y de cualquier `.sppkg` opcional.

## 12. Implementación por fases, con entregables verificables

### Fase 1 — Reconocimiento técnico
1. Revisar archivos existentes y dependencias.
2. Revisar Zava One C20, puente de contexto y patrones de UI.
3. Verificar SDK MCP Apps, requisitos del servidor y empaquetado Cowork.
4. Crear `docs/ARCHITECTURE.md` con decisiones y riesgos.
5. Confirmar si el widget MCP Apps es compatible con la modalidad de Cowork disponible; documentar diferencias de tenant.

### Fase 2 — Proyecto ejecutable
1. Crear TypeScript, React, Fluent UI y servidor MCP mínimo.
2. Añadir scripts de desarrollo, build, test y lint.
3. Crear contrato y esquemas de validación.
4. Servir recurso UI y registrar herramienta.
5. Implementar vista local con fixture sintético etiquetado.

### Fase 3 — UI funcional
1. Dashboard responsive.
2. Tabla y detalle editable.
3. Agregar/eliminar gastos.
4. Totales correctos por moneda.
5. Estados de error/revisión.
6. Submit simulado con confirmación.

### Fase 4 — Integración MCP Apps
1. Conectar tool result real con widget React.
2. Probar payload válido, inválido y vacío.
3. Probar comunicación permitida por host.
4. Probar fallback textual cuando no se renderiza widget.
5. Confirmar que no se guardan datos ni se invocan servicios externos de gastos.

### Fase 5 — Plugin Cowork
1. Generar paquete Microsoft 365 app con skill/connector según documentación vigente.
2. Definir instrucciones del agente y herramienta MCP.
3. Validar manifiesto, iconos, URLs y referencias.
4. Generar `.zip` listo para cargar si se dispone de configuración de servidor accesible.
5. Documentar pasos de Microsoft 365 Admin Center > Agents > Tools > Registry > Upload, asignación a usuarios y permisos/consentimientos necesarios.
6. Si no existe endpoint MCP público o tenant disponible, entregar configuración plantilla **claramente no desplegable aún** y una lista exacta de requisitos pendientes.

### Fase 6 — Pruebas y demostración
1. Ejecutar build, tests y lint.
2. Probar con fixture local y, si el tenant lo permite, con facturas reales de prueba.
3. Validar renderizado **dentro de Cowork**, no solo navegador local.
4. Probar cambios de categoría, importes, eliminación y Submit.
5. Crear `docs/DEMO_SCRIPT.md` con demostración de 3–5 minutos.
6. Registrar en `docs/HOST_VALIDATION.md` qué se probó realmente y qué quedó pendiente.

## 13. Criterios de aceptación

- [ ] El proyecto se instala y compila sin errores.
- [ ] El servidor MCP registra una herramienta `show_expense_report` válida.
- [ ] La herramienta declara correctamente su recurso UI MCP Apps.
- [ ] El recurso UI renderiza el dashboard React con datos estructurados.
- [ ] El JSON de entrada se valida y errores no rompen la interfaz.
- [ ] El usuario puede editar, agregar y eliminar gastos.
- [ ] Los totales se recalculan correctamente, sin sumar distintas monedas.
- [ ] Los campos faltantes se señalan y bloquean Submit cuando corresponde.
- [ ] Submit solo cambia el estado local y muestra una confirmación **simulada**.
- [ ] No hay escrituras a bases de datos, SharePoint, ERP ni almacenamiento local.
- [ ] Existe un paquete/configuración de plugin Cowork validado hasta donde permita el entorno.
- [ ] La documentación distingue pruebas locales de pruebas reales en Cowork.
- [ ] La extracción real por IA solo se marca aprobada tras probar archivos accesibles al agente.
- [ ] El renderizado real en Cowork solo se marca aprobado tras verlo funcionar en ese host.

## 14. Pruebas mínimas

- Un gasto válido.
- Cinco gastos de distintas categorías.
- Campo `total` faltante.
- Moneda faltante.
- Dos monedas diferentes.
- Fechas inválidas.
- Valores monetarios decimales.
- Payload vacío o malformado.
- Edición de importe y actualización de KPI.
- Cambio de categoría y actualización del desglose.
- Eliminación de fila.
- Submit cancelado y Submit confirmado.
- Doble clic en Submit sin duplicar transición.
- UI estrecha y ancha.
- Archivo adjunto inaccesible: error honesto, sin inventar extracción.

## 15. Reglas de ejecución para Claude

- **Construye código real**, no solo documentación.
- Trabaja incrementalmente y deja el proyecto compilando después de cada fase.
- Usa los paquetes y APIs oficiales disponibles; verifica firmas antes de programar.
- No conviertas SPFx Copilot Components en el mecanismo principal de renderizado Cowork.
- No introduzcas servicios externos de IA: la extracción corresponde al agente.
- No uses datos ficticios en el flujo real; fixtures únicamente en pruebas o modo demo identificado.
- No hagas afirmaciones falsas sobre instalación, despliegue, extracción o renderizado.
- No publiques en el tenant ni solicites consentimientos de administrador sin autorización explícita del usuario; deja instrucciones y artefactos preparados.
- No guardes secretos en el repositorio.
- Si hay un bloqueo externo, continúa con las partes locales y enumera el bloqueo exacto.
- Antes de terminar, ejecuta pruebas y revisa que la UI no tenga errores obvios de layout.

## 16. Entrega final esperada

Entregar dentro del workspace:

1. Código fuente funcional del servidor MCP y widget React.
2. Contrato de datos y validaciones.
3. Fixtures sintéticos de prueba etiquetados.
4. Tests y comandos reproducibles.
5. Paquete o plantilla validada de plugin Cowork, según disponibilidad de endpoint/tenant.
6. `README.md` con instalación y ejecución local.
7. `docs/ARCHITECTURE.md` con decisiones técnicas.
8. `docs/COWORK_DEPLOYMENT.md` con pasos administrativos y prerequisitos.
9. `docs/HOST_VALIDATION.md` con evidencia real vs. pendiente.
10. `docs/DEMO_SCRIPT.md` con guion de presentación.

**Respuesta final del agente desarrollador:** resumen de lo implementado, comandos ejecutados y resultados, rutas de artefactos, limitaciones reales y pasos restantes para desplegar y probar en Cowork. No declares «PoC completa en Cowork» si únicamente se verificó localmente.

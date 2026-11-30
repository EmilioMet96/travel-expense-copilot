# Guion de demostración SPFx (3–5 minutos)

## 0. Aclaración inicial

“Esta PoC replica la arquitectura Zava One: la UI está en un componente SPFx
que SharePoint aloja y Copilot/Cowork invoca. El Submit es simulado. No existe
persistencia, ERP, aprobación ni reembolso.”

## 1. Mostrar el empaquetado (30 segundos)

Desde `spfx/travel-expense-cowork-spfx`, muestra:

```text
sharepoint/solution/travel-expense-cowork-spfx.sppkg
```

Explica que contiene:

- componente Copilot UX;
- herramienta `ShowExpenseReport`;
- agente declarativo base;
- assets client-side que alojará SharePoint.

## 2. Probar el componente en Copilot Workbench (60 segundos)

```powershell
npm run start
```

Abre:

```text
https://<tenant>.sharepoint.com/_layouts/15/copilotworkbench.aspx
```

Selecciona `TravelExpenseDashboardCopilotComponent` y usa el payload de fixture
documentado en `COWORK_DEPLOYMENT.md`.

## 3. Dashboard (60 segundos)

Destaca:

- `Draft · Demo`;
- `PoC · No persistence`;
- totales MXN y USD separados;
- categorías;
- archivo de origen;
- revisión de campos incompletos;
- inline/fullscreen basado en el host.

## 4. Interacción (90 segundos)

1. Edita un total y observa el KPI.
2. Cambia una categoría.
3. Agrega un gasto y muestra que Submit queda bloqueado.
4. Completa o cancela.
5. Elimina una fila solo después de confirmar.
6. Pulsa Submit, cancela una vez y vuelve a confirmar.

El componente publica el estado visible al `copilotBridge`, pero no modifica el
agente ni guarda datos externamente.

## 5. Mostrar la conexión Cowork (30–45 segundos)

Explica el endpoint:

```text
https://<tenant>.sharepoint.com/_api/mcp/spfx?solutionId=e00bb81e-996f-474c-9f5e-19bce7596bd5
```

El plugin Cowork no contiene otra web app ni el HTML. Descubre la herramienta
SPFx desde SharePoint y Cowork renderiza el Copilot UX Component.

## 6. Cierre

Pendientes para declarar la PoC desplegada:

- subir `.sppkg` al App Catalog;
- habilitarlo y ejecutar Add to Teams;
- provisionar el plugin Cowork;
- probar discovery, adjuntos y render en un tenant real.

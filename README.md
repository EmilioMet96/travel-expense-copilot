# Travel Expense Copilot

PoC de gastos de viaje que replica la arquitectura de **Zava One**:

- solución SPFx 1.24 con Copilot UX Component;
- UI React/Fluent UI alojada por SharePoint;
- agente declarativo y herramienta con discovery dinámico;
- paquete `.sppkg` para App Catalog;
- plugin Cowork separado que conecta con el MCP administrado de SPFx.

No existe backend MCP Node externo en la arquitectura final. El servidor MCP es
proporcionado por SharePoint/SPFx en:

```text
https://<tenant>.sharepoint.com/_api/mcp/spfx?solutionId=<solution-id>
```

## Proyecto principal

```text
spfx/travel-expense-cowork-spfx/
```

Ese proyecto contiene:

- `src/copilotComponents/travelExpenseDashboard/`
- `config/package-solution.json`
- `config/copilot-agent.json`
- `copilot/`
- `sharepoint/solution/travel-expense-cowork-spfx.sppkg` tras build

Identidad estable:

```text
Solution ID: e00bb81e-996f-474c-9f5e-19bce7596bd5
Component ID: 68cd8ff1-b6d0-4422-8389-c8d59337964f
Tool: ShowExpenseReport
```

## Requisitos

- Node.js 22.14–22.x
- Tenant con SharePoint App Catalog y SPFx 1.24
- Licencia Microsoft 365 Copilot para Workbench/Cowork
- Permiso de App Catalog y administración del agente

## Build y package

```powershell
cd "spfx\travel-expense-cowork-spfx"
npm install
npm run build
```

Salida principal:

```text
sharepoint\solution\travel-expense-cowork-spfx.sppkg
```

## Copilot Workbench

```powershell
npm run start
```

Después abre:

```text
https://<tenant>.sharepoint.com/_layouts/15/copilotworkbench.aspx
```

## Plugin Cowork

`plugin/manifest.json` replica el modelo de Zava:

```text
https://<tenant>.sharepoint.com/_api/mcp/spfx?solutionId=e00bb81e-996f-474c-9f5e-19bce7596bd5
```

Debe reemplazarse el token de tenant, GUID de plugin y datos del publicador
antes de empaquetar. `npm run plugin:package` falla deliberadamente mientras
queden tokens.

## Prototipo previo

`src/server` y `src/widget` conservan el prototipo MCP Apps inicial. No forman
parte de la arquitectura final Zava One y no deben desplegarse.

## Seguridad y límites

- Extracción: exclusivamente el agente de Cowork sobre archivos accesibles.
- Persistencia: ninguna.
- Submit: transición local simulada.
- No se modifican documentos originales.
- No hay ERP, pagos, aprobaciones ni reembolsos.
- No se transmiten bytes de recibo al componente.

Consulta:

- `docs/ARCHITECTURE.md`
- `docs/COWORK_DEPLOYMENT.md`
- `docs/HOST_VALIDATION.md`
- `docs/DEMO_SCRIPT.md`

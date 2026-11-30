# Arquitectura Zava One / SPFx

## Flujo final

```text
Usuario + archivos accesibles en Cowork
              |
              v
Agente Cowork
  - extrae datos con IA
  - clasifica
  - no inventa campos
              |
              | ShowExpenseReport(report)
              v
Endpoint MCP administrado por SPFx
https://<tenant>.sharepoint.com/_api/mcp/spfx?solutionId=...
              |
              | herramienta descubierta dinámicamente
              v
Copilot UX Component
  - incluido en el .sppkg
  - assets alojados por SharePoint App Catalog
  - React + Fluent UI v9
  - BaseCopilotComponent
              |
              v
Dashboard efímero en Copilot/Cowork
```

## Qué se despliega

### 1. Solución SPFx

`spfx/travel-expense-cowork-spfx/` genera:

```text
travel-expense-cowork-spfx.sppkg
```

El paquete incluye:

- Copilot UX Component;
- herramienta `ShowExpenseReport`;
- JSON Schema de la propiedad `report`;
- agente declarativo base;
- ZIP de agente Teams/Copilot;
- JavaScript y estilos client-side.

`includeClientSideAssets` está habilitado, por lo que SharePoint aloja los
assets. No se requiere CDN externo, App Service ni Storage.

### 2. Plugin Cowork

`plugin/manifest.json` replica el plugin manual de Zava One. Su connector
apunta al endpoint MCP administrado:

```text
/_api/mcp/spfx?solutionId=e00bb81e-996f-474c-9f5e-19bce7596bd5
```

SPFx descubre el catálogo de herramientas dinámicamente. El plugin no duplica
ni hardcodea el esquema de `ShowExpenseReport`.

## Adaptador de host

`TravelExpenseDashboardCopilotComponent` extiende `BaseCopilotComponent`:

- recibe `this.properties.report`;
- valida y normaliza IDs con una utilidad browser-safe;
- conserva una sola raíz React;
- renderiza con el documento y tema del host;
- solicita fullscreen solo cuando el host lo anuncia;
- actualiza el model context de forma explícita con el estado visible.

El componente React reutilizado es independiente del host.

## Estado

El estado vive en React durante la instancia. No se usa localStorage,
sessionStorage, cookies, servidor, base de datos ni disco. Un nuevo render del
agente puede crear un snapshot nuevo.

`submitted_demo` solo se establece después del clic confirmado y se refleja
como contexto visible; no representa una escritura.

## Aritmética

Los importes siguen como strings decimales. Se suman manualmente por dígitos,
sin `BigInt`, para mantener compatibilidad con el target SPFx. Cada moneda se
agrupa de forma independiente.

## Diferencias con el prototipo inicial

El directorio raíz `src/server` implementaba MCP Apps SEP-1865 con un servidor
Node. Fue útil para validar UX y contrato, pero no participa en el diseño Zava
One. En Zava:

- SharePoint aloja el componente;
- SPFx expone discovery MCP;
- no hay iframe MCP Apps con HTML servido por Node;
- el plugin conecta Cowork al endpoint SPFx de la solución.

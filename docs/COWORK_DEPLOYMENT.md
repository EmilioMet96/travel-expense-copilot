# Despliegue Zava One / SPFx en Copilot Cowork

## Requisitos

- App Catalog de SharePoint aprovisionado.
- SPFx 1.24.
- Permiso de carga/deployment en App Catalog.
- Licencia Microsoft 365 Copilot para pruebas y usuarios.
- Rol de administración para publicar el agente/plugin.
- Tenant con soporte de Copilot UX Components.

## 1. Build y artefactos

```powershell
cd "spfx\travel-expense-cowork-spfx"
npm install
npm run build
```

El build produce:

```text
spfx\travel-expense-cowork-spfx\sharepoint\solution\travel-expense-cowork-spfx.sppkg
spfx\travel-expense-cowork-spfx\teams\travelexpensedashboard-agent.zip
```

El `.sppkg` es el artefacto principal. El ZIP de agente se genera para el
flujo de baseline declarative agent del SPFx.

Identidad estable:

- Solution ID: `e00bb81e-996f-474c-9f5e-19bce7596bd5`
- Component ID: `68cd8ff1-b6d0-4422-8389-c8d59337964f`

No cambies estos IDs al actualizar la solución.

## 2. Copilot Workbench

```powershell
npm run start
```

Abre:

```text
https://<tenant>.sharepoint.com/_layouts/15/copilotworkbench.aspx
```

Selecciona el componente, envía como propiedades:

```json
{
  "report": {
    "id": "demo-report-001",
    "title": "Trip to Monterrey",
    "destination": "Monterrey",
    "startDate": null,
    "endDate": null,
    "status": "draft",
    "expenses": [
      {
        "id": "demo-exp-001",
        "merchant": "Hotel Example",
        "date": "2026-11-12",
        "description": "Hotel",
        "category": "accommodation",
        "currency": "MXN",
        "subtotal": "3000.00",
        "tax": "480.00",
        "total": "3480.00",
        "status": "ready",
        "sourceFileName": "synthetic-demo.pdf",
        "sourceReference": null,
        "warnings": []
      }
    ],
    "warnings": ["SYNTHETIC DATA FOR LOCAL DEMONSTRATION ONLY"]
  }
}
```

## 3. SharePoint App Catalog

1. Abre **Apps for SharePoint** en el App Catalog.
2. Carga `travel-expense-cowork-spfx.sppkg`.
3. Confirma confianza del client-side solution.
4. Habilita **Enable this app and add it to all sites**.
5. Selecciona **Enable app**.
6. En la fila de la app, usa **Add to Teams**. Esto hace la sincronización
   inicial del baseline declarative agent al catálogo del tenant.

SharePoint alojará automáticamente el JS/SCSS del componente porque
`includeClientSideAssets` está habilitado.

## 4. Verificar discovery SPFx

El endpoint administrado, equivalente al modelo Zava One, es:

```text
https://<tenant>.sharepoint.com/_api/mcp/spfx?solutionId=e00bb81e-996f-474c-9f5e-19bce7596bd5
```

Desde una sesión autorizada debe descubrir dinámicamente
`ShowExpenseReport`. No hace falta desplegar otro servidor MCP.

## 5. Plugin separado para Cowork

En `plugin/manifest.json`, reemplaza:

- `REPLACE_WITH_APP_GUID`;
- `REPLACE_WITH_PUBLISHER_NAME`;
- URLs `example.invalid`;
- `REPLACE-WITH-TENANT` por el hostname real.

La URL final debe ser:

```text
https://<tenant>.sharepoint.com/_api/mcp/spfx?solutionId=e00bb81e-996f-474c-9f5e-19bce7596bd5
```

Después ejecuta:

```powershell
npm run plugin:icons
npm run plugin:package
```

WIQD puede regenerar/validar este paquete, pero requiere aceptación humana de
su EULA:

```powershell
wiqd plugin validate --mode source --env dev
wiqd auth login --interactive
wiqd plugin provision --env dev
wiqd plugin package --env dev
wiqd plugin validate --mode package --env dev
```

## 6. Publicar y probar en Cowork

1. Carga el plugin en el flujo de Microsoft 365 Admin Center configurado para
   Cowork.
2. Asigna a usuarios piloto con licencia Copilot.
3. Completa consentimiento requerido por el connector.
4. En Cowork habilita el plugin desde **Sources & Skills > Plugins**.
5. Prueba:
   - discovery de `ShowExpenseReport`;
   - lectura real de adjuntos;
   - render inline/fullscreen;
   - edición, eliminación y submit simulado;
   - fallback cuando los archivos no son accesibles.

No declares éxito en Cowork hasta observar el componente en ese host.

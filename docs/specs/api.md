# API REST

- Base URL local: `http://localhost:3000/api/v1`
- Formato: JSON. Montos en centavos (`*_cents`).
- Autenticación: `Authorization: Bearer <JWT de Supabase>` en todos los endpoints salvo los marcados como públicos.
- Errores con forma estándar:

```json
{ "error": { "code": "BUDGET_TOO_LOW", "message": "El presupuesto mínimo es $10.00", "details": {} } }
```

## Usuario

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/me` | Perfil, preferencias y electrodomésticos del usuario |
| `PUT` | `/me/preferences` | Actualiza preferencias, restricciones y personas por defecto |
| `PUT` | `/me/appliances` | Reemplaza la lista de electrodomésticos |
| `GET` | `/me/summary` | Datos del dashboard: presupuesto de la semana, gasto del mes, ahorro, actividad reciente |

## Planes

| Método | Ruta | Descripción |
|---|---|---|
| `POST` | `/plans` | Crea un plan. Responde `202` con el plan en estado `generating`. |
| `GET` | `/plans` | Lista los planes del usuario |
| `GET` | `/plans/:id` | Estado y resumen del plan (para consultar mientras se genera) |
| `GET` | `/plans/:id/menu` | Menú por día y comida |
| `GET` | `/plans/:id/shopping-list` | Lista de compras agrupada por tienda |
| `PATCH` | `/plans/:id/shopping-list/:itemId` | Marca o desmarca un producto como comprado |
| `GET` | `/plans/:id/comparison` | Total por tienda y combinación recomendada |

### `POST /plans`

Petición:

```json
{
  "budget_cents": 15000,
  "days": 7,
  "people": 3,
  "start_date": "2026-11-30",
  "preferences": ["cocina-panamena", "rapido-entre-semana"],
  "restrictions": ["sin-lacteos"],
  "appliances": ["estufa", "olla-arrocera", "microondas", "licuadora"]
}
```

Respuesta `202`:

```json
{ "id": "6f1c…", "status": "generating" }
```

Errores: `400 VALIDATION_ERROR`, `422 BUDGET_TOO_LOW` (BR-02), `422 NO_FEASIBLE_PLAN` (no hay combinación que cumpla BR-01 con las restricciones dadas).

### `GET /plans/:id`

```json
{
  "id": "6f1c…",
  "status": "ready",
  "budget_cents": 15000,
  "total_cents": 13240,
  "savings_cents": 1760,
  "days": 7,
  "people": 3,
  "meals_count": 21,
  "avg_kcal_per_day": 1840,
  "warnings": []
}
```

### `GET /plans/:id/comparison`

```json
{
  "recommended": { "total_cents": 13240, "stores": ["el-rey", "super-99", "xtra", "riba-smith"] },
  "single_store": [
    { "store": "el-rey", "total_cents": 13985, "complete": true },
    { "store": "riba-smith", "total_cents": 15875, "complete": true }
  ],
  "items": [
    { "ingredient": "Arroz", "quantity": "10 lb", "prices": { "el-rey": 689, "super-99": 649, "xtra": 675, "riba-smith": 799 }, "best": "super-99" }
  ],
  "prices_updated_at": "2026-12-01T11:00:00Z"
}
```

## Recetas y catálogos

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/recipes/:id` | Receta con ingredientes, pasos y nutrición estimada |
| `GET` | `/appliances` | Catálogo de electrodomésticos (público) |
| `GET` | `/stores` | Supermercados y fecha de la última actualización de precios (público) |

## Administración (rol `admin`)

| Método | Ruta | Descripción |
|---|---|---|
| `POST` | `/admin/scrape-runs` | Encola una corrida de scraping (todas las tiendas o una) |
| `GET` | `/admin/scrape-runs` | Historial de corridas y su estado |
| `GET` | `/admin/quarantine` | Precios en cuarentena (BR-10) |

## Herramientas MCP (`packages/mcp-server`)

| Herramienta | Entrada | Salida |
|---|---|---|
| `search_products` | `query`, `store?` | Productos con precio vigente |
| `get_ingredient_prices` | `ingredient_id` | Precio por unidad base en cada tienda |
| `get_recipe` | `recipe_id` | Receta completa |
| `list_appliances` | (ninguna) | Catálogo de electrodomésticos |

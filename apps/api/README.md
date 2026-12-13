# @mealmate/api

API REST de MealMate con NestJS. Implementa el contrato de [`docs/specs/api.md`](../../docs/specs/api.md) bajo `/api/v1`.

```bash
npm run dev -w @mealmate/api     # http://localhost:3000/api/v1
npm test -w @mealmate/api
```

## Piezas

| Carpeta | Qué hace |
|---|---|
| `src/domain/` | Lógica pura y probada: ingredientes, recetas, coincidencia de productos y motor de planificación |
| `src/prices/` | Lee `packages/scraper/data/prices.json` y recarga el índice cuando cambia |
| `src/plans/` | Crea planes de forma asíncrona, lista de compras y comparador |
| `src/catalog/`, `src/me/` | Tiendas, electrodomésticos, recetas y resumen del dashboard |

## Motor de planificación

1. Filtra recetas por restricciones (BR-06) y electrodomésticos (BR-07).
2. Calcula el costo por porción con los precios vigentes (BR-14) y prioriza las preferencias.
3. Arma 3 comidas por día (BR-04) con la mayor variedad posible y prueba si la compra cabe en el presupuesto. Si no cabe, permite repetir recetas hasta 2 veces por semana (BR-05).
4. Arma la lista con el producto más conveniente de cada ingrediente, redondeado a la presentación de la tienda (BR-11, BR-12).
5. Si aun así no cabe, rechaza el plan con `BUDGET_INSUFFICIENT` y el mínimo necesario: nunca entrega un plan por encima del presupuesto (BR-01).

Lo que no se encuentra en ninguna tienda en línea usa un precio de referencia, que la interfaz marca como estimado.

## Variables de entorno

| Variable | Por defecto |
|---|---|
| `PORT` | `3000` |
| `PRICES_FILE` | `../../packages/scraper/data/prices.json` |
| `PLANS_FILE` | `data/plans.json` |
| `CORS_ORIGIN` | `http://localhost:5173` |

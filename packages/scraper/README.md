# @mealmate/scraper

Obtiene los precios de hoy de **Super 99** y **Riba Smith** y los deja en `data/prices.json`, que la API lee sola cuando cambia.

```bash
npm run scrape                          # desde la raíz, todas las tiendas
npm run scrape -- --store riba-smith    # una tienda
npm run scrape -- --max-pages 4         # prueba corta
```

## Cómo funciona

1. Lee el `robots.txt` de cada tienda y no visita rutas prohibidas (BR-08).
2. Recorre las categorías de alimentos y sus páginas, con 2.5 s entre peticiones y un `User-Agent` que identifica al proyecto.
3. Extrae los productos con tres estrategias, en orden: listado de Magento (Super 99), JSON-LD y una heurística genérica que asocia cada enlace `/producto/` con su precio (Riba Smith).
4. Normaliza el nombre y la presentación (`5 LBS` → 2268 g, `12 Unidades` → 12, `1L` → 1000 ml).
5. Pone en cuarentena cambios de precio mayores a 40 % frente al último válido (BR-10).

Guarda el HTML de la primera página de cada categoría en `data/html/` para revisar los adaptadores si una tienda cambia su página. `data/` no se sube al repositorio.

## Agregar o reparar una tienda

Sigue la skill `.claude/skills/new-store-adapter`. Los adaptadores están en `src/adapters.ts`.

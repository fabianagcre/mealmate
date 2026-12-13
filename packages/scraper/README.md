# @mealmate/scraper

Obtiene los precios de hoy de **Super 99** y **Riba Smith** y los deja en `data/prices.json`, que la API lee sola cuando cambia.

```bash
npm run scrape                          # desde la raíz, todas las tiendas
npm run scrape -- --store riba-smith    # una tienda
npm run scrape -- --max-pages 4         # prueba corta
```

## Cómo funciona

1. Lee el `robots.txt` de cada tienda y no visita rutas prohibidas (BR-08).
2. Espera 2.5 s entre peticiones y se identifica con un `User-Agent` del proyecto.
3. **Riba Smith:** recorre las categorías de alimentos y sus subcategorías. Toma el nombre del `<h3>` de cada tarjeta (trae la presentación) y el precio del mismo contenedor.
4. **Super 99:** sus listados de categoría se arman con JavaScript y llegan vacíos, así que usa el `sitemap.xml` que la tienda publica en su `robots.txt` (unos 36 000 productos). Elige hasta 3 productos por cada ingrediente de las recetas y lee el precio en la página de cada uno.
5. Normaliza el nombre y la presentación (`5 LBS` → 2268 g, `12 Unidades` → 12, `1L` → 1000 ml).
6. Pone en cuarentena cambios de precio mayores a 40 % frente al último válido (BR-10).

Guarda en `data/html/` la primera página de cada categoría y hasta tres páginas sin productos, para revisar los adaptadores si una tienda cambia su página.

Una corrida completa tarda unos 7 minutos (Super 99 120 productos y Riba Smith 48 páginas). `data/` no se sube al repositorio.

## Agregar o reparar una tienda

Sigue la skill `.claude/skills/new-store-adapter`. Los adaptadores están en `src/adapters.ts`.

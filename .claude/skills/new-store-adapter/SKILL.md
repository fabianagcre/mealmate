---
name: new-store-adapter
description: Usa esta skill para agregar o reparar el adaptador de scraping de un supermercado en packages/scraper de MealMate.
---

# Agregar un adaptador de supermercado

## 0. Verificación legal (obligatoria, BR-08)

1. Abre `https://<tienda>/robots.txt` y anota qué rutas permite.
2. Lee los términos de uso del sitio.
3. Si el sitio prohíbe la extracción automatizada o exige iniciar sesión, **detente** y avisa al humano. No intentes evadir bloqueos ni captchas.
4. Registra lo revisado en el PR.

## 1. Crea los archivos

```text
packages/scraper/src/stores/<store-id>/
├── adapter.ts          # implementa StoreAdapter
├── selectors.ts        # selectores CSS o rutas JSON
├── categories.ts       # categorías a recorrer
└── __fixtures__/       # HTML o JSON de ejemplo guardado
packages/scraper/test/stores/<store-id>.test.ts
```

## 2. Implementa la interfaz

```ts
export interface StoreAdapter {
  storeId: string;                      // 'super-99', 'riba-smith', 'el-rey', 'xtra'
  listCategoryUrls(): Promise<string[]>;
  parseProducts(page: Page | string): Promise<RawProduct[]>;
}

export interface RawProduct {
  externalSku: string;
  name: string;
  brand?: string;
  priceText: string;     // "B/. 2.49" o "$2.49"
  packageText: string;   // "2 lb", "1 L", "30 und"
  inStock: boolean;
  onSale: boolean;
  url: string;
}
```

## 3. Respeta la frecuencia

Configura el crawler con `maxRequestsPerMinute` de 30 o menos (2 segundos entre peticiones) y el `SCRAPER_USER_AGENT`.

## 4. Pruebas

- Prueba `parseProducts` con los fixtures: al menos 5 productos con nombre, precio y presentación correctos.
- Prueba un producto sin stock y uno en oferta.
- Las pruebas nunca llaman al sitio real.

## 5. Registra la tienda

Agrega la tienda a `stores/index.ts` y a la semilla de la tabla `Store`.

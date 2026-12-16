# Modelo de datos

Los montos se guardan siempre en **centavos** (enteros) para evitar errores de redondeo.

Este documento tiene dos partes:

1. [Implementación entregada](#implementación-entregada): cómo se guardan hoy los datos, en archivos JSON (ADR-09).
2. [Modelo objetivo](#modelo-objetivo-postgresql--prisma): el diseño relacional para PostgreSQL 16 con Prisma, que sigue siendo la meta cuando la app tenga varios usuarios.

## Implementación entregada

```mermaid
erDiagram
    PRICES_FILE ||--|{ PRODUCT : contiene
    PRICES_FILE ||--|{ STORE_RUN : registra
    PRODUCT }o--|| INGREDIENT : "se empareja con"
    RECIPE ||--|{ RECIPE_INGREDIENT : usa
    RECIPE_INGREDIENT }o--|| INGREDIENT : es
    PLAN ||--|| PLAN_CONFIG : "se arma con"
    PLAN ||--o| PLAN_RESULT : produce
    PLAN_RESULT ||--|{ MENU_DAY : tiene
    MENU_DAY ||--|{ MEAL : "3 por día"
    MEAL }o--|| RECIPE : usa
    PLAN_RESULT ||--|{ SHOPPING_GROUP : "una por tienda"
    SHOPPING_GROUP ||--|{ SHOPPING_ITEM : lista
    SHOPPING_ITEM }o--o| PRODUCT : "producto elegido"

    PRODUCT {
        string store
        string external_id
        string name
        string url
        int price_cents
        int regular_price_cents
        bool on_sale
        json size
        datetime scraped_at
    }
    PLAN {
        string id
        string user_id
        string status
        string name
        datetime created_at
        string_array checked
    }
    PLAN_CONFIG {
        int budget_cents
        int days
        int people
        date start_date
        string_array restrictions
        string_array appliances
    }
    SHOPPING_ITEM {
        string id
        string ingredient
        string product_name
        string quantity
        int price_cents
        bool stale
        bool reference
    }
```

| Archivo o módulo | Contenido | Quién escribe |
|---|---|---|
| `packages/scraper/data/prices.json` | `generated_at`, una corrida por tienda (`stores`), los productos y los precios en cuarentena (`quarantined`, BR-10). | Scraper (`npm run scrape`) |
| `packages/scraper/data/prices.backup.json` | Copia de seguridad de la última corrida buena. | Manual |
| `apps/api/data/plans.json` | Lista de `PlanRecord`: configuración, resultado (menú, lista y comparación) y productos marcados como comprados. Se escribe de forma atómica (archivo temporal y renombrado). | API (`PlansStore`) |
| `apps/api/src/domain/ingredients.ts` | 36 ingredientes con unidad, alérgenos, palabras clave, exclusiones y cantidad mínima. | Código |
| `apps/api/src/domain/recipes.ts` | 23 recetas con ingredientes, pasos, electrodomésticos, etiquetas y nutrición estimada. | Código |
| `localStorage` del navegador (`mm.session`) | Sesión: nombre, correo, foto y proveedor (`google` o `email`). | Frontend |

`PlansStore` y el servicio de precios exponen la misma interfaz que tendrán con PostgreSQL, así que migrar al modelo objetivo no cambia la API.

## Modelo objetivo (PostgreSQL + Prisma)

Base de datos: PostgreSQL 16, gestionada con Prisma ORM.

### Diagrama entidad-relación

```mermaid
erDiagram
    USER ||--o| USER_PREFERENCES : tiene
    USER ||--o{ USER_APPLIANCE : posee
    APPLIANCE ||--o{ USER_APPLIANCE : ""
    USER ||--o{ PLAN : crea
    PLAN ||--o{ PLAN_MEAL : contiene
    RECIPE ||--o{ PLAN_MEAL : ""
    RECIPE ||--o{ RECIPE_INGREDIENT : usa
    INGREDIENT ||--o{ RECIPE_INGREDIENT : ""
    RECIPE ||--o{ RECIPE_APPLIANCE : requiere
    APPLIANCE ||--o{ RECIPE_APPLIANCE : ""
    INGREDIENT ||--o{ PRODUCT : "se compra como"
    STORE ||--o{ PRODUCT : vende
    PRODUCT ||--o{ PRICE_SNAPSHOT : historial
    PLAN ||--o{ SHOPPING_ITEM : genera
    INGREDIENT ||--o{ SHOPPING_ITEM : ""
    PRODUCT ||--o{ SHOPPING_ITEM : "producto elegido"
    STORE ||--o{ SCRAPE_RUN : ""

    USER {
        uuid id PK
        string email
        string name
        datetime created_at
    }
    USER_PREFERENCES {
        uuid user_id PK
        string[] preferences
        string[] restrictions
        int default_people
    }
    APPLIANCE {
        string id PK
        string name
    }
    USER_APPLIANCE {
        uuid user_id FK
        string appliance_id FK
    }
    PLAN {
        uuid id PK
        uuid user_id FK
        int budget_cents
        int days
        int people
        date start_date
        string status
        int total_cents
        int savings_cents
        json config_snapshot
        datetime created_at
    }
    PLAN_MEAL {
        uuid id PK
        uuid plan_id FK
        int day_index
        string meal_type
        uuid recipe_id FK
        int servings
        int cost_cents
    }
    RECIPE {
        uuid id PK
        string name
        int prep_minutes
        int base_servings
        string[] tags
        json steps
        int kcal
        int protein_g
        int carbs_g
        int fat_g
        string image_url
    }
    RECIPE_INGREDIENT {
        uuid recipe_id FK
        uuid ingredient_id FK
        decimal quantity
        string unit
    }
    RECIPE_APPLIANCE {
        uuid recipe_id FK
        string appliance_id FK
    }
    INGREDIENT {
        uuid id PK
        string name
        string category
        string base_unit
        string[] allergens
    }
    STORE {
        string id PK
        string name
        string base_url
        boolean active
    }
    PRODUCT {
        uuid id PK
        string store_id FK
        uuid ingredient_id FK
        string external_sku
        string name
        string brand
        decimal package_size
        string package_unit
        string url
    }
    PRICE_SNAPSHOT {
        uuid id PK
        uuid product_id FK
        int price_cents
        int price_per_base_unit_cents
        boolean in_stock
        boolean on_sale
        boolean quarantined
        datetime captured_at
    }
    SHOPPING_ITEM {
        uuid id PK
        uuid plan_id FK
        uuid ingredient_id FK
        uuid product_id FK
        decimal quantity_needed
        int packages
        int price_cents
        boolean checked
    }
    SCRAPE_RUN {
        uuid id PK
        string store_id FK
        datetime started_at
        datetime finished_at
        string status
        int products_found
        int errors
    }
```

### Entidades

| Entidad | Descripción |
|---|---|
| `User` | Usuario autenticado. El `id` coincide con el de Supabase Auth. |
| `UserPreferences` | Preferencias (prioridad) y restricciones (obligatorias, BR-06) por defecto. |
| `Appliance` / `UserAppliance` | Catálogo de electrodomésticos y los que tiene cada usuario. |
| `Plan` | Configuración y resultado de un plan. `status`: `generating`, `ready`, `failed`. `config_snapshot` guarda la configuración usada. |
| `PlanMeal` | Una comida del plan: día, tipo (`breakfast`, `lunch`, `dinner`), receta y porciones. |
| `Recipe` | Receta con pasos, tiempo, nutrición estimada (BR-15) e imagen. |
| `RecipeIngredient` | Cantidad de cada ingrediente para las porciones base. |
| `RecipeAppliance` | Electrodomésticos que necesita la receta (BR-07). |
| `Ingredient` | Ingrediente canónico (por ejemplo, "arroz blanco") con su unidad base y alérgenos. |
| `Store` | Supermercado. |
| `Product` | Producto concreto de una tienda, emparejado con un ingrediente por el normalizador. |
| `PriceSnapshot` | Precio de un producto en un momento dado. Historial completo (ADR-04). |
| `ShoppingItem` | Línea de la lista de compras: producto elegido, paquetes a comprar (BR-11) y si ya se compró. |
| `ScrapeRun` | Registro de cada corrida de scraping por tienda. `status`: `running`, `success`, `partial`, `failed`. |

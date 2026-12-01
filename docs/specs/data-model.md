# Modelo de datos

Base de datos: PostgreSQL 16, gestionada con Prisma ORM. Los montos se guardan en **centavos** (`Int`) para evitar errores de redondeo.

## Diagrama entidad-relación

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

## Entidades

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

# @mealmate/web

Frontend de MealMate: React 19, TypeScript estricto, Tailwind CSS 4, Vite, React Router y TanStack Query.

## Comandos

Desde la raíz del repositorio (npm workspaces):

```bash
npm install
npm run dev -w @mealmate/web     # http://localhost:5173
npm test -w @mealmate/web        # Vitest + Testing Library
npm run lint -w @mealmate/web
npm run build -w @mealmate/web
```

## Datos

Mientras `apps/api` no exista, la app usa datos de demostración en `src/mocks/` con la misma forma que [`docs/specs/api.md`](../../docs/specs/api.md). Para usar la API real:

```bash
VITE_API_URL=http://localhost:3000 VITE_USE_MOCKS=false npm run dev -w @mealmate/web
```

## Rutas

| Ruta | Pantalla |
|---|---|
| `/` | Landing |
| `/acceso` | Login y registro |
| `/app` | Dashboard |
| `/app/nuevo-plan` | Configuración del plan |
| `/generando/:planId` | Generando el menú |
| `/app/menu` | Resultado: menú y recetas |
| `/app/lista` | Lista de compras |
| `/app/comparador` | Comparador de supermercados |

## Estructura

```text
src/
├── components/   # Sistema de diseño: Button, Card, Chip, SegmentedControl, Rings, Plate, Sidebar, IconTile
├── lib/          # Lógica de presentación con pruebas (formato, validación BR-02/BR-03, totales)
├── mocks/        # Datos de demostración con la forma de la API
├── pages/        # Las 8 pantallas
├── services/     # Tipos del contrato REST, cliente HTTP y hooks de TanStack Query
└── styles/       # Tokens del diseño en Tailwind (@theme)
```

El límite del presupuesto (BR-01) lo garantiza la API; el frontend solo valida para dar retroalimentación inmediata.

# Historial de cambios

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/). Versionado [SemVer](https://semver.org/lang/es/).

## [Sin publicar]

### Agregado

- Servidor MCP (`packages/mcp`) para que asistentes de IA consulten precios y recetas y armen planes.

- Pruebas E2E con Playwright (flujo principal en escritorio y móvil) y de integración de la API, ejecutadas en el CI.

- Diagrama de arquitectura final y matriz de entregables del curso (`docs/entregables.md`).

- Modo cocina en "Mi menú": porciones ajustables, ingredientes para marcar, pasos con avance y temporizador.

- Inicio de sesión con Google o con correo, con cierre de sesión; la app pide sesión para generar planes.

- Estructura inicial del repositorio (monorepo con `apps/` y `packages/`).
- Specs v1: outcome, arquitectura, reglas de negocio, modelo de datos, API, criterios de aceptación y AI Development Log.
- Diagrama de arquitectura de alto nivel (v1, original).
- Propuesta visual UX/UI de las 8 pantallas.
- Definición de 8 agentes de IA con roles y 2 skills reutilizables.
- Plantillas de issues y PRs, flujo de ramas y convención de commits identificables (humano o agente).
- Workflow de CI en GitHub Actions.
- `apps/web`: frontend con React 19, TypeScript, Tailwind CSS 4, Vite, React Router y TanStack Query.
- Sistema de diseño en código: tokens en Tailwind y componentes `Button`, `Card`, `Chip`, `SegmentedControl`, `Rings`, `Plate`, `Sidebar` e `IconTile`.
- Las 8 pantallas del diseño navegables con datos de demostración: landing, acceso, dashboard, nuevo plan, generando, menú, lista de compras y comparador.
- Capa `src/services/` tipada según la API, con cambio a la API real por variable de entorno.
- 24 pruebas (Vitest + Testing Library) de reglas BR-02, BR-03, BR-04, BR-12, BR-13 y BR-15 y de las pantallas.

- `packages/scraper`: scraping de Super 99 y Riba Smith con robots.txt, pausa entre peticiones, normalizador de presentaciones y cuarentena de precios (BR-08, BR-10).
- `apps/api`: API NestJS con los endpoints de planes, menú, lista de compras, comparador, recetas, tiendas y resumen.
- Motor de planificación que respeta BR-01 a BR-07 y BR-11 a BR-14, con 23 recetas semilla y 36 ingredientes.
- Comandos `npm run dev` (API y web juntas) y `npm run scrape`.
- Logos de las tiendas, foto de cada producto en la lista, animación de cocina al generar el plan y presupuesto escrito a mano.

### Corregido

- Claves repetidas en la actividad reciente del resumen.

- La lista de compras muestra la foto de cada producto también en planes guardados antes de esta función.

### Cambiado

- La pantalla de generación muestra un sartén animado, la semana llenándose de platos y los pasos con su avance.

- Las ilustraciones de los platos muestran la comida de cada receta (arroz, lentejas, maduro, huevo, sopas en tazón, etc.).

- Se vuelve al diseño anterior estilo iOS, sin fondos negros, con animaciones en la landing y en la app; solo se muestran las tiendas con precios en línea (Super 99 y Riba Smith).

- El frontend usa la API real por defecto; los datos de demostración quedan solo para las pruebas.
- Se quitan Redis, BullMQ, Sentry, Grafana y el login con Apple del alcance (ADR-07 a ADR-10).

- `docs/specs/api.md`: se documentan las respuestas de `GET /plans/:id/menu`, `GET /plans/:id/shopping-list` y el progreso de generación.

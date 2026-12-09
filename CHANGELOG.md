# Historial de cambios

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/). Versionado [SemVer](https://semver.org/lang/es/).

## [Sin publicar]

### Agregado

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

### Cambiado

- `docs/specs/api.md`: se documentan las respuestas de `GET /plans/:id/menu`, `GET /plans/:id/shopping-list` y el progreso de generación.

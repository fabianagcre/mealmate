# MealMate

> Come mejor. Gasta menos. Todo en un plan.

MealMate es una plataforma web que arma un **plan de comidas personalizado** a partir del presupuesto del usuario, los días que necesita cubrir, cuántas personas comen, sus preferencias y restricciones alimenticias y los electrodomésticos que tiene en casa.

Con precios obtenidos por **web scraping** de supermercados de Panamá, MealMate genera:

- Un menú por días y comidas, con recetas paso a paso e información nutricional estimada.
- Una lista de compras con cantidades exactas.
- Una comparación de precios entre supermercados y la combinación más económica.
- Un costo total estimado que **nunca supera el presupuesto** del usuario.

Proyecto final de **Tópicos Especiales II** (U.T.P. – F.I.S.C., grupo 1GS-241, II semestre 2026). El desarrollo se hace con **IA multiagente**: es un proyecto **individual**: la estudiante es la directora del proyecto y varios agentes de IA con roles definidos funcionan como su equipo en cada fase del ciclo de desarrollo.

---

## Estado del proyecto

| Fase | Estado |
|---|---|
| Idea y descubrimiento | Listo |
| Requerimientos y specs | Listo (v1) |
| UX/UI | Listo: [propuesta visual](docs/design/README.md) |
| Arquitectura | Listo (v1): [diagrama](docs/diagrams/arquitectura-v1-original.png) |
| Backlog | En GitHub Issues |
| Desarrollo | En curso: frontend, API con motor de planificación y scraping de Super 99 y Riba Smith |
| Testing, deploy y feedback | Pendiente |

## Cómo correrlo en tu computadora

Requisitos: Node.js 22 o superior y Git.

```bash
git clone https://github.com/fabianagcre/mealmate
cd mealmate
npm install
npm run scrape        # baja los precios de hoy de Super 99 y Riba Smith (unos 5 minutos)
npm run dev           # API en http://localhost:3000 y web en http://localhost:5173
```

En Windows también puedes hacer doble clic en `iniciar-mealmate.cmd` (instala, consulta precios y levanta todo) y en `actualizar-precios.cmd` para volver a consultar los precios.

Abre <http://localhost:5173>. Sin `npm run scrape` la app funciona igual, pero con precios de referencia marcados como estimados. Para una prueba corta del scraper: `npm run scrape -- --max-pages 4`.

## Ramas y ambientes

```text
agent/... o feat/...  ──PR──►  dev  ──PR──►  qa  ──PR──►  main
```

| Rama | Ambiente | Propósito |
|---|---|---|
| `dev` | Desarrollo | Integración de todo el trabajo diario |
| `qa` | Pruebas | Validación completa antes de publicar |
| `main` | Producción | Versión estable y entregable |

Detalle del flujo, convención de commits y autoría en [CONTRIBUTING.md](CONTRIBUTING.md).

## Arquitectura de alto nivel

![Arquitectura de alto nivel de MealMate](docs/diagrams/arquitectura-v1-original.png)

Detalle en [`docs/specs/architecture.md`](docs/specs/architecture.md).

## Stack

| Capa | Tecnología |
|---|---|
| Frontend | React + TypeScript + Tailwind CSS (Vite) |
| API | Node.js + NestJS + TypeScript |
| Base de datos | PostgreSQL + Prisma ORM (por ahora, archivo JSON local; ver ADR-09) |
| Scraping | fetch + Cheerio, respetando robots.txt |
| Autenticación | Supabase Auth (JWT) |
| IA generativa | Claude API, integrada mediante un servidor **MCP** propio |
| Pruebas | Vitest, Testing Library, Supertest, Playwright (E2E) |
| CI | GitHub Actions |

## Estructura del repositorio

```text
mealmate/
├── apps/
│   ├── web/            # Frontend React
│   └── api/            # API NestJS y motor de planificación
├── packages/
│   ├── scraper/        # Scraping de Super 99 y Riba Smith
│   └── mcp/            # Servidor MCP de precios, recetas y planes
├── docs/
│   ├── specs/          # Outcome, arquitectura, reglas, API, modelo de datos, criterios, AI log
│   ├── diagrams/       # Diagramas de arquitectura (original y final)
│   └── design/         # Propuesta visual UX/UI
├── .claude/
│   ├── agents/         # Definición de los agentes y sus roles
│   └── skills/         # Skills reutilizables por los agentes
├── .github/            # Plantillas de issues y PRs, CI
├── AGENTS.md           # Cómo trabajamos con agentes
└── CONTRIBUTING.md     # Ramas, commits y PRs
```

## Documentación

| Documento | Contenido |
|---|---|
| [Outcome](docs/specs/outcome.md) | Problema, usuario y resultado esperado |
| [Arquitectura](docs/specs/architecture.md) | Componentes, stack y decisiones |
| [Reglas de negocio](docs/specs/business-rules.md) | Reglas que el sistema debe cumplir |
| [Modelo de datos](docs/specs/data-model.md) | Entidades y relaciones |
| [API](docs/specs/api.md) | Endpoints REST |
| [Criterios de aceptación](docs/specs/acceptance-criteria.md) | Escenarios Gherkin por funcionalidad |
| [Servidor MCP](docs/specs/mcp.md) | Herramientas MCP para asistentes de IA |
| [AI Development Log](docs/specs/ai-log.md) | Bitácora del trabajo con IA |
| [Agentes](AGENTS.md) | Roles de cada agente |
| [Contribuir](CONTRIBUTING.md) | Ramas, commits identificables y PRs |
| [Cambios](CHANGELOG.md) | Historial de cambios |

## Autoría

| Rol | Responsable |
|---|---|
| Directora del proyecto | Estudiante del grupo 1GS-241 (proyecto individual) |
| Equipo de agentes de IA | Ver [AGENTS.md](AGENTS.md) |

Profesor: Regis Rivera.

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
| Idea y descubrimiento | Listo: [outcome](docs/specs/outcome.md) |
| Requerimientos y backlog | Listo: [criterios de aceptación](docs/specs/acceptance-criteria.md) e [issues](https://github.com/fabianagcre/mealmate/issues) |
| UX/UI | Listo: [propuesta visual](docs/design/README.md) |
| Arquitectura | Listo: [original y final](docs/specs/architecture.md) |
| Desarrollo | Listo: frontend, API, motor de planificación, scraping de Super 99 y Riba Smith y servidor MCP |
| Code review | Cada cambio entra por PR con CI y revisión |
| Testing | Listo: 80 pruebas unitarias y de integración (Vitest) y 9 E2E (Playwright) |
| Deploy | Local con lanzadores para Windows (ver abajo) |
| Feedback y mejoras | Registradas en el [AI log](docs/specs/ai-log.md) y el [CHANGELOG](CHANGELOG.md) |

Todos los requisitos del documento del curso y dónde está la evidencia: [docs/entregables.md](docs/entregables.md).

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

### Desplegar en Railway (o con Docker)

El `Dockerfile` construye un solo contenedor: la API NestJS sirve también la web compilada, en una sola URL. Usa los precios reales de `deploy/precios.json` (tomados el 13 de diciembre de 2026), porque las tiendas bloquean el scraping desde la nube.

1. En [railway.com](https://railway.com) inicia sesión con GitHub y crea un proyecto con **Deploy from GitHub repo** → `fabianagcre/mealmate`.
2. Railway detecta `railway.json` y construye con el `Dockerfile`.
3. En **Settings → Networking** pulsa **Generate Domain**.

Con Docker local: `docker build -t mealmate . && docker run -p 3000:3000 mealmate` y abre <http://localhost:3000>. Para actualizar los precios, corre el scraper en la PC y copia `packages/scraper/data/prices.json` a `deploy/precios.json`.

### Iniciar sesión con Google (opcional)

1. En [Google Cloud Console](https://console.cloud.google.com/apis/credentials) crea un **ID de cliente de OAuth** de tipo *Aplicación web*.
2. En **Orígenes de JavaScript autorizados** agrega `http://localhost:5173`.
3. Crea `apps/web/.env.local` con `VITE_GOOGLE_CLIENT_ID=<tu id>.apps.googleusercontent.com` y reinicia el servidor.

Sin ese archivo se puede entrar con correo.

### Servidor MCP

Con la API corriendo, abre el repositorio en Claude Code: el servidor `mealmate` (registrado en `.mcp.json`) aparece en `/mcp`. Detalle en [docs/specs/mcp.md](docs/specs/mcp.md).

### Pruebas

```bash
npm test                       # unitarias e integración de todos los paquetes (Vitest)
npm run e2e -w @mealmate/web   # E2E con Playwright (levanta API y web con precios de prueba)
```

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

![Arquitectura final de MealMate](docs/diagrams/arquitectura-v2-final.png)

La versión original (1 de diciembre) está en [`arquitectura-v1-original.png`](docs/diagrams/arquitectura-v1-original.png); los cambios y sus motivos, en la sección de cambios de [`architecture.md`](docs/specs/architecture.md).

Detalle en [`docs/specs/architecture.md`](docs/specs/architecture.md).

## Stack

| Capa | Tecnología |
|---|---|
| Frontend | React 19 + TypeScript + Tailwind CSS 4 (Vite 8, React Router 7, TanStack Query) |
| API | Node.js 22 + NestJS 11 + TypeScript |
| Datos | Archivos JSON locales (planes y precios; ver ADR-09). Modelo objetivo: PostgreSQL + Prisma |
| Scraping | fetch + Cheerio, respetando robots.txt y 2 s entre peticiones |
| Autenticación | Google Identity Services o correo, con la sesión en el navegador |
| IA generativa | Servidor **MCP** propio (`@modelcontextprotocol/sdk`) para Claude Code y Claude Desktop |
| Pruebas | Vitest, Testing Library y Playwright (E2E y API) |
| CI | GitHub Actions |
| Desarrollo con IA | Claude Code con 8 agentes (`.claude/agents`) y 2 skills (`.claude/skills`) |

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
| [Entregables](docs/entregables.md) | Requisitos del curso y su evidencia |

## Autoría

| Rol | Responsable |
|---|---|
| Directora del proyecto | Estudiante del grupo 1GS-241 (proyecto individual) |
| Equipo de agentes de IA | Ver [AGENTS.md](AGENTS.md) |

Profesor: Regis Rivera.

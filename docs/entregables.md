# Entregables y requisitos del curso

Requisitos del documento *Proyecto Final – Tópicos Especiales II* (Prof. Regis Rivera, 1GS-241, II 2026) y dónde está la evidencia en este repositorio.

Pregunta guía del curso: *¿Cómo podemos utilizar IA con multiagentes para acelerar el ciclo completo de desarrollo de software sin sacrificar calidad?*

## Aspectos funcionales

| Requisito | Cómo se cumple | Evidencia |
|---|---|---|
| Tema libre que resuelve una necesidad definida | Armar el menú y la compra de la semana sin pasarse del presupuesto, con precios reales de supermercados de Panamá. | [outcome.md](specs/outcome.md) |
| Basado en un diagrama de arquitectura de alto nivel | Diagrama original del 1 de diciembre y diagrama final, con los cambios explicados. | [architecture.md](specs/architecture.md), [diagrams/](diagrams/) |
| Ciclo completo: idea, descubrimiento, requerimientos, backlog, UX/UI, arquitectura, desarrollo, code review, testing, deployment, feedback y mejoras | Cada fase tiene un documento, un agente responsable y una entrada en el AI log. | Tabla de fases en el [README](../README.md#estado-del-proyecto), [ai-log.md](specs/ai-log.md) |

## Aspectos técnicos

| Requisito | Cómo se cumple | Evidencia |
|---|---|---|
| Multiagentes con un rol por agente | 8 agentes: product owner, UX designer, arquitecto, frontend, backend, scraper engineer, QA tester y code reviewer. Cada uno tiene herramientas y responsabilidades propias. | [.claude/agents/](../.claude/agents/), [AGENTS.md](../AGENTS.md) |
| La estudiante es la directora y los agentes apoyan por fases | La directora decide alcance, diseño y prioridades; aprueba los cambios que entran por PR. Sus decisiones quedan en el AI log. | [CLAUDE.md](../CLAUDE.md), sección "Decisión humana" de cada entrada del [AI log](specs/ai-log.md) |
| LLMs | Claude (Anthropic) mediante Claude Code. | [AI log](specs/ai-log.md) |
| IA local, nube o combinación | Combinación: los agentes trabajan en la nube y el scraper, la API y la web corren en la PC de la directora, porque las tiendas bloquean las IP de nube (ADR-13). | [architecture.md](specs/architecture.md#decisiones-agregadas-en-la-versión-final) |
| MCP para integrar con IA generativa | Servidor MCP propio con 7 herramientas sobre precios reales y la API, registrado en `.mcp.json`. | [packages/mcp](../packages/mcp), [mcp.md](specs/mcp.md) |
| Skills y Markdown | Skills `conventional-commit` y `new-store-adapter`; instrucciones del repositorio y specs en Markdown, revisadas con markdownlint en el CI. | [.claude/skills/](../.claude/skills/), [CLAUDE.md](../CLAUDE.md), [specs/](specs/) |
| Cualquier lenguaje | TypeScript en frontend, API, scraper y MCP (ADR-01). | [architecture.md](specs/architecture.md) |

## Entregables

| Entregable | Evidencia |
|---|---|
| Repositorio Git con uso de ramas | `main` (estable), `qa` (pruebas), `dev` (integración) y ramas `agent/<rol>/<issue>-<tema>`. Flujo en [CONTRIBUTING.md](../CONTRIBUTING.md). |
| Issues | Historias de usuario y tareas con plantillas: [issues](https://github.com/fabianagcre/mealmate/issues), [.github/ISSUE_TEMPLATE](../.github/ISSUE_TEMPLATE) |
| Commits identificables (humano, agente) | Autora: la directora. Los commits hechos con un agente llevan los trailers `Agent: <rol>` y `Co-Authored-By: Claude`. Ver con `git log --format='%h %an %(trailers:key=Agent,valueonly)'`. |
| PRs (humano y/o agente) | Un PR por cambio hacia `dev`, y PRs de promoción `dev → qa → main`: [pull requests](https://github.com/fabianagcre/mealmate/pulls?q=is%3Apr) |
| Pruebas automatizadas | GitHub Actions en cada PR: specs, markdownlint, lint, pruebas, build y E2E. [ci.yml](../.github/workflows/ci.yml) |
| Pruebas unitarias | 80 pruebas con Vitest: motor de planificación, scraper, MCP y frontend. |
| Pruebas E2E | 9 pruebas con Playwright: flujo principal en escritorio y móvil, y la API contra BR-01, BR-02, BR-04, BR-05 y BR-13. [apps/web/e2e](../apps/web/e2e) |
| Historial de cambios | [CHANGELOG.md](../CHANGELOG.md) |
| AI Development Log | [ai-log.md](specs/ai-log.md) |
| Modelo de datos | [data-model.md](specs/data-model.md): implementación entregada y modelo objetivo |
| Diagrama de arquitectura (final) | [arquitectura-v2-final.png](diagrams/arquitectura-v2-final.png) |
| README | [README.md](../README.md) |
| Specs | [outcome](specs/outcome.md), [architecture](specs/architecture.md), [business-rules](specs/business-rules.md), [api](specs/api.md), [acceptance-criteria](specs/acceptance-criteria.md), [ai-log](specs/ai-log.md), y además [data-model](specs/data-model.md) y [mcp](specs/mcp.md) |

## Presentación (máximo 4 minutos y 5 láminas)

Propuesta de orden, según lo que pide el documento:

1. **Problema y solución**: la necesidad y lo que hace MealMate.
2. **Arquitectura**: original y final, con los cambios.
3. **Cómo se trabajó con agentes**: roles, MCP y skills.
4. **Cuatro entregables**: ramas y PRs, commits identificables, pruebas automatizadas y specs.
5. **AI Development Log**, y luego la demo.

Entrega en MS Teams a más tardar el **16 de diciembre a las 5:30 p. m.**; presentación ese día a las 6:30 p. m. en el salón 3-320.

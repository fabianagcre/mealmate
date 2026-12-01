# Agentes de MealMate

MealMate es un proyecto **individual**. La estudiante es la **directora del proyecto**: define el problema, prioriza el backlog, aprueba cada PR y toma las decisiones finales. Los agentes de IA son su equipo: cada uno tiene un rol y apoya en distintas fases del ciclo.

Las definiciones completas de cada agente están en [`.claude/agents/`](.claude/agents/) y las habilidades reutilizables en [`.claude/skills/`](.claude/skills/).

## Roles

| Agente | Archivo | Fases | Responsabilidad |
|---|---|---|---|
| Product Owner | `product-owner.md` | Descubrimiento, requerimientos, backlog | Convierte ideas en historias de usuario, criterios de aceptación e issues |
| UX/UI Designer | `ux-designer.md` | UX/UI | Diseña pantallas y mantiene la consistencia visual |
| Arquitecto | `architect.md` | Arquitectura | Mantiene el diagrama, el modelo de datos, la API y las decisiones técnicas |
| Frontend Dev | `frontend-dev.md` | Desarrollo | Implementa la app React a partir del diseño |
| Backend Dev | `backend-dev.md` | Desarrollo | Implementa la API NestJS, el motor de planificación y la base de datos |
| Scraper Engineer | `scraper-engineer.md` | Desarrollo | Construye los adaptadores de scraping y el normalizador de precios |
| QA Tester | `qa-tester.md` | Testing | Escribe pruebas unitarias, de integración y E2E a partir de los criterios |
| Code Reviewer | `code-reviewer.md` | Code review | Revisa cada PR contra las specs, reglas de negocio y convenciones |

## Flujo de trabajo

```text
Directora (estudiante)
   │  crea o aprueba el issue
   ▼
Product Owner ──► criterios de aceptación en el issue
   ▼
Arquitecto ─────► actualiza specs si cambia el diseño técnico
   ▼
Dev (Frontend / Backend / Scraper) ──► rama agent/<rol>/<issue>-<tema>, commits, PR
   ▼
QA Tester ──────► pruebas en el mismo PR
   ▼
Code Reviewer ──► comentarios en el PR
   ▼
Directora ───────► revisa, pide cambios o aprueba y hace merge
```

## Reglas para todos los agentes

1. **Trabajar siempre sobre un issue.** Nada se implementa sin un issue que lo justifique.
2. **Nunca hacer commit directo a `main`, `qa` ni `dev`.** Toda contribución entra por PR a `dev`.
3. **Commits identificables.** Cada commit de agente lleva los trailers `Agent:` y `Co-Authored-By:` (ver [CONTRIBUTING.md](CONTRIBUTING.md)).
4. **Respetar las specs.** Si una tarea contradice `docs/specs/`, se detiene y se avisa al humano en lugar de improvisar.
5. **Registrar el trabajo.** Cada sesión relevante agrega una entrada en [`docs/specs/ai-log.md`](docs/specs/ai-log.md).
6. **Pruebas primero en la lógica de negocio.** El motor de planificación, el normalizador y el cálculo de presupuesto llevan pruebas unitarias.
7. **Scraping responsable.** Respetar `robots.txt`, términos de uso y límites de frecuencia (regla BR-08).
8. **Sin secretos en el repo.** Las claves van en `.env`, nunca en el código.

## Modelos y herramientas

- **Modelo principal:** Claude (Anthropic), usado en la nube mediante Claude Code y la Claude API.
- **MCP:** el servidor `packages/mcp-server` expone los precios y recetas como herramientas MCP para que el modelo los consulte al generar recetas e instrucciones.
- **Skills:** convenciones reutilizables en `.claude/skills/`.

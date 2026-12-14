# Instrucciones para Claude en este repositorio

Lee primero [AGENTS.md](AGENTS.md) y [CONTRIBUTING.md](CONTRIBUTING.md). Las specs en `docs/specs/` son la fuente de verdad.

- Idioma del proyecto: español (código, nombres de variables y comentarios técnicos pueden ir en inglés).
- Antes de implementar, identifica el issue y el agente responsable de `.claude/agents/`.
- Usa la skill `conventional-commit` para cada commit.
- Agrega una entrada en `docs/specs/ai-log.md` al terminar una tarea relevante.
- Nunca hagas commit en `main`, `qa` ni `dev`; trabaja en `agent/<rol>/<issue>-<tema>` y abre el PR hacia `dev`.
- La autora de todos los commits es la directora del proyecto; tu participación se marca con los trailers `Agent:` y `Co-Authored-By:`.

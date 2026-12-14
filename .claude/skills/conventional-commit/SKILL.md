---
name: conventional-commit
description: Usa esta skill antes de cada commit en MealMate para escribir un mensaje Conventional Commits en español y marcar si lo hizo un agente.
---

# Commit identificable en MealMate

## 1. Verifica la rama

- Nunca hagas commit en `main`, `qa` ni `dev`.
- Agentes: `agent/<rol>/<issue>-<tema>`. Personas: `feat|fix|docs/<issue>-<tema>`.

## 2. Escribe el mensaje

```text
<tipo>(<alcance>): <descripción en presente, minúscula inicial, sin punto final>

<cuerpo opcional: qué y por qué, no cómo>

Refs #<issue>
```

- Tipos: `feat`, `fix`, `docs`, `test`, `refactor`, `chore`, `ci`, `style`, `perf`.
- Alcances: `web`, `api`, `scraper`, `mcp`, `db`, `specs`, `design`, `agents`, `readme`, `contributing`, `repo`.
- Verbo en presente, tercera persona: "agrega", "corrige", "actualiza".
- Título claro y profesional, de 72 caracteres o menos. Nada de "cambios", "update" o "wip".
- Nunca repitas tipo y alcance (`docs(docs)` está mal).

## 3. Autoría y trailers

El autor del commit es **siempre la directora del proyecto**: usa la identidad configurada en el repositorio (`git config user.name` y `user.email`) y nunca un nombre de agente. Lo que identifica tu participación son estos trailers:

```text
Agent: <rol>
Co-Authored-By: Claude <noreply@anthropic.com>
```

`<rol>` es uno de: `product-owner`, `ux-designer`, `architect`, `frontend-dev`, `backend-dev`, `scraper-engineer`, `qa-tester`, `code-reviewer`.

## Ejemplo

```text
feat(api): agrega validación del presupuesto mínimo en POST /plans

Rechaza presupuestos menores a $10.00 con 422 BUDGET_TOO_LOW (BR-02).

Refs #18

Agent: backend-dev
Co-Authored-By: Claude <noreply@anthropic.com>
```

## 4. Un commit, un cambio lógico

Si el diff mezcla cosas distintas (por ejemplo, una funcionalidad y un cambio de formato), haz commits separados.

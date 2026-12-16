# Cómo contribuir

## Ramas

El código avanza por tres ramas de ambiente, siempre mediante pull requests:

```text
agent/... o feat/...  ──PR──►  dev  ──PR──►  qa  ──PR──►  main
```

| Rama | Ambiente | Qué recibe |
|---|---|---|
| `dev` | Desarrollo | Todo PR de trabajo (funcionalidades, correcciones, documentación). Es la rama de integración. |
| `qa` | Pruebas | Promociones desde `dev` cuando un bloque de trabajo está listo para probarse completo (pruebas E2E y revisión manual). |
| `main` | Producción | Promociones desde `qa` ya validadas. Es la versión estable, desplegada y la que se entrega. |

Ramas de trabajo (salen de `dev` y vuelven a `dev`):

| Rama | Uso |
|---|---|
| `feat/<issue>-<tema>` | Funcionalidad hecha por la directora del proyecto |
| `fix/<issue>-<tema>` | Corrección hecha por la directora del proyecto |
| `docs/<issue>-<tema>` | Documentación hecha por la directora del proyecto |
| `agent/<rol>/<issue>-<tema>` | Cualquier trabajo preparado por un agente de IA |

Ejemplos: `feat/12-pantalla-login`, `agent/backend-dev/18-motor-planificacion`.

El prefijo `agent/` permite distinguir de un vistazo qué ramas y PRs vienen de un agente.

**Promociones:** el PR `dev → qa` se titula `release: promueve dev a qa (<fecha o versión>)` y el PR `qa → main` se titula `release: vX.Y.Z`. Cada promoción a `main` actualiza `CHANGELOG.md` con su versión.

## Commits

Usamos [Conventional Commits](https://www.conventionalcommits.org/es/v1.0.0/):

```text
<tipo>(<alcance>): <descripción>

<cuerpo opcional: qué cambia y por qué>

Refs #<issue>
```

### Reglas para el título

- **Claro y profesional:** describe el cambio, no el proceso. Que se entienda sin abrir el diff.
- **Verbo en presente, tercera persona:** "agrega", "corrige", "elimina", "actualiza".
- **Minúscula inicial, sin punto final y de 72 caracteres o menos.**
- **Un cambio lógico por commit.**
- **Sin palabras vagas:** nada de "cambios", "arreglos varios", "update", "wip".

| Bien | Mal |
|---|---|
| `feat(api): agrega validación del presupuesto mínimo` | `feat: cambios en api` |
| `fix(web): corrige el total cuando se cambia de día` | `fix: arreglo` |
| `docs(specs): actualiza el contrato de POST /plans` | `docs(docs): update` |

**Tipos:** `feat`, `fix`, `docs`, `test`, `refactor`, `chore`, `ci`, `style`, `perf`.

**Alcances:** `web`, `api`, `scraper`, `mcp`, `db`, `specs`, `design`, `agents`, `readme`, `contributing`, `repo`. Se omite si el cambio es transversal (por ejemplo `ci: ...`).

### Autoría

**La autora de todos los commits es la directora del proyecto.** Los agentes nunca firman commits a su nombre: preparan el cambio y el commit sale con la identidad de la autora del repositorio.

### Commits identificables: humano o agente

Como la autora siempre es la misma, lo que distingue un commit hecho con ayuda de un agente son los **trailers** al final del mensaje.

**Commit humano:** sin trailers de agente.

```text
feat(web): agrega validación al formulario de presupuesto

Refs #14
```

**Commit asistido por un agente:** incluye el rol del agente y el coautor.

```text
feat(api): agrega el endpoint POST /plans

Refs #18

Agent: backend-dev
Co-Authored-By: Claude <noreply@anthropic.com>
```

Así se puede filtrar el historial:

```bash
git log --grep="Agent:"                  # commits asistidos por agentes
git log --invert-grep --grep="Agent:"    # commits hechos solo por la directora
git log --grep="Agent: backend-dev"      # commits de un agente concreto
```

## Pull Requests

1. Todo PR de trabajo apunta a `dev` y referencia su issue (`Closes #N`). Solo los PRs de promoción apuntan a `qa` o `main`.
2. Usa la plantilla de PR y marca si lo hizo la directora, un agente o ambos.
3. Los PRs de agentes llevan la etiqueta `agent` y la del rol (por ejemplo `agent:backend-dev`).
4. La directora del proyecto revisa y aprueba **todo** PR antes del merge.
5. El CI debe pasar (lint, pruebas y build).

## Issues

- Usa las plantillas: **Historia de usuario**, **Tarea técnica** o **Bug**.
- Cada historia lleva criterios de aceptación en formato Gherkin.
- Etiquetas por área (`web`, `api`, `scraper`, `mcp`, `docs`), tipo y prioridad (`p1`, `p2`, `p3`).

## AI Development Log

Cada sesión relevante de trabajo con IA se registra en [`docs/specs/ai-log.md`](docs/specs/ai-log.md): fecha, agente, objetivo, prompt resumido, resultado, decisión humana y enlaces a commits o PRs.

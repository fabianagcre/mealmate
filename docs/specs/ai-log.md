# AI Development Log

Bitácora del trabajo con IA en MealMate. Cada entrada registra qué agente trabajó, con qué objetivo, qué produjo y **qué decidió la directora del proyecto** (la estudiante, que trabaja de forma individual).

| Campo | Contenido |
|---|---|
| Fecha | Día de la sesión |
| Agente / modelo | Rol del agente y modelo usado |
| Fase | Fase del ciclo (idea, requerimientos, UX/UI, arquitectura, desarrollo, review, testing, deploy, feedback) |
| Objetivo | Qué se le pidió |
| Resultado | Qué produjo |
| Decisión humana | Qué se aceptó, cambió o rechazó |
| Evidencia | Commits, PRs, issues o archivos |

---

## 2026-11-27 · Propuesta visual (v1)

- **Agente / modelo:** UX/UI Designer · Claude Opus 5.5 (Claude Design)
- **Fase:** UX/UI
- **Objetivo:** diseñar identidad visual y 8 pantallas: landing, acceso, dashboard, configuración, generación, menú, lista de compras y comparador.
- **Resultado:** identidad con verde bosque, lima y papaya, tipografía Manrope + Inter, platos ilustrados como motivo de marca.
- **Decisión humana:** **rechazada.** La directora pidió más impacto visual y un estilo "como si lo hubiera hecho un diseñador de Apple en Figma".
- **Evidencia:** [`docs/design/README.md`](../design/README.md)

## 2026-11-27 · Propuesta visual (v2, estilo Apple)

- **Agente / modelo:** UX/UI Designer · Claude Opus 5.5 (Claude Design)
- **Fase:** UX/UI
- **Objetivo:** rehacer la identidad y las pantallas con lenguaje visual de Apple.
- **Resultado:** tipografía SF Pro, fondos negro, blanco y #F5F5F7, tres colores de señal (verde presupuesto, mandarina nutrición, frambuesa ahorro), anillos de progreso, iconos estilo SF Symbols, tarjetas tipo bento. Pantallas interactivas con datos de demostración.
- **Decisión humana:** aprobada. El agente cambió el nombre de la marca a "MealMate" en vez de "MEALMATE"; la directora lo mantuvo.
- **Evidencia:** [`docs/design/README.md`](../design/README.md)

## 2026-12-01 · Diagrama de arquitectura (v1) y outcome

- **Agente / modelo:** Arquitecto y Product Owner · Claude Opus 5.5
- **Fase:** Arquitectura y requerimientos
- **Objetivo:** diagrama de arquitectura de alto nivel que incluya el scraping, y el texto de problema y outcome para entregar al profesor.
- **Resultado:** diagrama de 4 capas (experiencia, servicios, datos, ingesta de precios) y documento de outcome con métricas de éxito.
- **Decisión humana:** aprobado y enviado al profesor por MS Teams. Las métricas de éxito quedan como metas propuestas.
- **Evidencia:** [`docs/diagrams/arquitectura-v1-original.png`](../diagrams/arquitectura-v1-original.png), [`outcome.md`](outcome.md)

## 2026-12-01 · Creación del repositorio y specs

- **Agente / modelo:** Arquitecto y Product Owner · Claude Opus 5.5 (Claude Code)
- **Fase:** Requerimientos, backlog y arquitectura
- **Objetivo:** crear la estructura del repositorio, las specs, los roles de los agentes, las plantillas de GitHub y el backlog inicial.
- **Resultado:** monorepo con `apps/` y `packages/`; specs de arquitectura, reglas de negocio, modelo de datos, API y criterios de aceptación; 8 agentes y 2 skills; plantillas de issues y PRs; CI; backlog en GitHub Issues.
- **Decisión humana:** pendiente de revisión en el PR inicial.
- **Evidencia:** PR `agent/architect/1-bootstrap-repo`

## 2026-12-01 · Reglas de autoría y estilo de commits

- **Agente / modelo:** Arquitecto · Claude Opus 5.5 (Claude Code)
- **Fase:** Proceso de desarrollo
- **Objetivo:** aplicar tres reglas de la directora: títulos de commit claros y profesionales, ella como autora de todos los commits, y un flujo de ramas `dev → qa → main`.
- **Resultado:** se reescribieron los commits del PR inicial con su autoría y títulos revisados; las reglas quedaron documentadas en `CONTRIBUTING.md`, `AGENTS.md` y la skill `conventional-commit`. La rama `develop` se renombró a `dev` y se creó `qa`. La participación de los agentes se sigue identificando con los trailers `Agent:` y `Co-Authored-By:`.
- **Decisión humana:** reglas definidas por la directora.
- **Evidencia:** PR #20

## 2026-12-08 · Frontend: scaffold y las 8 pantallas (#3)

- **Agente / modelo:** Frontend Dev · Claude Opus 5.5 (Claude Code)
- **Fase:** Desarrollo
- **Objetivo:** crear `apps/web` con el sistema de diseño aprobado y las rutas de las 8 pantallas, usando datos mock con la forma de `docs/specs/api.md`.
- **Resultado:** app React 19 + Tailwind 4 con tokens del diseño, componentes base, las 8 pantallas navegables y responsive (probadas a 1440 px y 390 px), capa de servicios tipada con cambio a la API real por `VITE_USE_MOCKS`, y 24 pruebas.
- **Ajustes respecto al diseño:**
  - El selector de presupuesto baja hasta $10 y el aviso de "ajustado" sale con menos de $3.00 por persona por día, como dicen BR-02 y BR-03 (el diseño usaba $20 y $5).
  - Colores de Xtra y Riba Smith más oscuros para que las iniciales blancas cumplan contraste 4.5:1.
  - En móvil la barra lateral pasa a un menú desplegable en lugar de apilarse encima del contenido.
  - Los datos de demostración salen de una sola canasta, así que la lista, el comparador y el plan suman lo mismo.
  - `api.md` documenta ahora las respuestas de menú, lista de compras y progreso, que faltaban.
- **Decisión humana:** pendiente de revisión en el PR.
- **Evidencia:** rama `agent/frontend-dev/3-web-scaffold`

## 2026-12-13 · Scraping, API y motor de planificación (#4, #6, #7, #10–#13)

- **Agente / modelo:** Scraper Engineer, Backend Dev y Frontend Dev · Claude Opus 5.5 (Claude Code)
- **Fase:** Desarrollo
- **Objetivo:** obtener precios reales de supermercados de Panamá y terminar el flujo completo para la entrega del 16 de diciembre.
- **Resultado:**
  - Evaluación de tiendas: Super 99 (Magento, precios en el HTML) y Riba Smith (precios en el HTML) permiten el scraping según su `robots.txt`. El Rey no tiene tienda web propia en Panamá y Xtra no respondió.
  - `packages/scraper` con robots.txt, pausa de 2.5 s, tres estrategias de extracción, normalizador y cuarentena (17 pruebas).
  - `apps/api` con NestJS y un motor de planificación que nunca supera el presupuesto (16 pruebas).
  - Frontend conectado a la API, con estados de plan fallido, sin plan y precio de referencia.
  - Flujo completo probado en navegador: crear plan, generar, menú, lista, comparador y presupuesto insuficiente.
- **Limitación:** desde los entornos del agente no se puede llegar a los sitios de los supermercados (proxy), así que el scraper se prueba con HTML de muestra y la primera corrida real la hace la directora con `npm run scrape`.
- **Decisión humana:** la directora aprobó recortar el alcance (sin Redis, BullMQ, Sentry, Grafana ni Apple) y priorizar el scraping real.
- **Evidencia:** rama `agent/backend-dev/10-api-scraper`

## 2026-12-13 · Primera corrida real del scraper

- **Agente / modelo:** Scraper Engineer · Claude Opus 5.5 (Claude Code)
- **Fase:** Desarrollo y pruebas
- **Objetivo:** correr el scraper contra las tiendas reales desde la computadora de la directora y corregir lo que fallara.
- **Resultado:**
  - Riba Smith: el nombre con la presentación estaba en el `<h3>` de la tarjeta, no en el enlace de la imagen, que a veces traía "OFERTA". Corregido: 40 de 40 productos por página con presentación.
  - Super 99: el precio venía como texto y los listados de categoría se arman con JavaScript. Se cambió a leer el sitemap de la tienda y la página de cada producto.
  - El límite de páginas se reparte entre categorías para cubrir lácteos, carnes y verduras.
- **Decisión humana:** la directora pidió levantar el servidor local en su computadora; se hizo con un lanzador (`iniciar-mealmate.cmd`).
- **Evidencia:** commits `fix(scraper)` y `feat(scraper)` del 2026-12-13 en la rama `agent/backend-dev/10-api-scraper`

## 2026-12-13 · Logos, fotos de productos, animación y presupuesto a mano

- **Agente / modelo:** Frontend Dev y Scraper Engineer · Claude Opus 5.5 (Claude Code)
- **Fase:** Desarrollo (UX)
- **Objetivo:** pedido de la directora: usar los logos de las tiendas, mostrar la foto de cada producto recomendado, cambiar la animación de "Generando" por una de cocina y permitir escribir el presupuesto.
- **Resultado:** logos en la lista, el comparador y la landing (la landing solo nombra las tiendas de las que se toman precios); foto de cada producto desde la tienda; olla al fuego con vapor, cuchara, salero e ingredientes que caen, con un ícono por paso; campo de presupuesto editable con validación de BR-02.
- **Decisión humana:** la directora entregó los logos de Super 99, Riba Smith, El Rey y Xtra.
- **Evidencia:** commits `feat(web)` y `feat(scraper)` del 2026-12-13 en la rama `agent/backend-dev/10-api-scraper`

## 2026-12-13 · Sesión con Google y rediseño en claro

- **Agente / modelo:** Frontend Dev · Claude Opus 5.5 (Claude Code)
- **Fase:** Desarrollo (UX)
- **Objetivo:** pedido de la directora: quitar el negro de la landing, mostrar solo las tiendas que se pueden consultar, dejar el acceso solo con Google y correo, y mejorar la app por dentro.
- **Resultado:**
  - Acceso con Google Identity Services (`VITE_GOOGLE_CLIENT_ID`) o con correo; sesión guardada en el navegador, cierre de sesión y rutas protegidas. Se quitó Apple.
  - Nueva identidad visual: verde, mango y achiote sobre fondo claro; tipografías Bricolage Grotesque e Instrument Sans; el resumen de la semana es un tiquete de súper.
  - La landing solo muestra Super 99 y Riba Smith. Machetazo, El Fuerte, El Rey y Xtra no tienen una tienda web con precios que se pueda consultar.
- **Decisión humana:** la directora pidió no poner tiendas como "Próximamente".
- **Evidencia:** commits `feat(web)` del 2026-12-13 en la rama `agent/backend-dev/10-api-scraper`

## 2026-12-13 · Fotos en planes guardados y filas de la lista

- **Agente / modelo:** Frontend Dev y Backend Dev · Claude Opus 5.5 (Claude Code)
- **Fase:** Desarrollo (corrección)
- **Objetivo:** la directora reportó que la lista de compras no mostraba las fotos de los productos.
- **Resultado:** los planes creados antes de agregar fotos no tenían `image_url`; la API ahora la calcula desde la URL del producto al servir la lista. Cada fila muestra el ingrediente, el producto en minúsculas legibles y un botón para abrirlo en la tienda.
- **Decisión humana:** la directora prefirió mantener el diseño actual de la landing en lugar de uno nuevo.
- **Evidencia:** commit `fix(api)` del 2026-12-13 en la rama `agent/backend-dev/10-api-scraper`

## 2026-12-13 · Vuelta al diseño anterior, en claro y con animaciones

- **Agente / modelo:** Frontend Dev · Claude Opus 5.5 (Claude Code)
- **Fase:** Desarrollo (UX)
- **Objetivo:** pedido de la directora: volver al diseño anterior (estilo iOS), sin fondos negros, y agregar animaciones a la landing y a la app.
- **Resultado:**
  - Se restauró el diseño anterior y las superficies negras pasaron a verde menta; la selección negra pasó a verde.
  - Se conservaron el acceso con Google o correo, la sesión, solo Super 99 y Riba Smith, y los arreglos de la lista.
  - Animaciones: entradas al aparecer en pantalla, montos que cuentan, anillos que se dibujan, barras que crecen, platos que flotan, manchas de color en movimiento y entrada escalonada de cada pantalla. Se apagan con movimiento reducido.
- **Decisión humana:** la directora prefirió el diseño anterior al rediseño "tiquete del súper".
- **Evidencia:** commit `feat(web)` del 2026-12-13 en la rama `agent/backend-dev/10-api-scraper`

## 2026-12-13 · Menú lateral animado y modo cocina en "Mi menú"

- **Agente / modelo:** Frontend Dev · Claude Opus 5.5 (Claude Code)
- **Fase:** Desarrollo (UX)
- **Objetivo:** pedido de la directora: mejorar el menú lateral y sus animaciones, y la sección de preparación de las recetas.
- **Resultado:**
  - Menú lateral con indicador que se desliza a la sección activa, íconos animados, tarjeta de la semana con barra de gasto y cajón móvil que entra deslizándose.
  - Receta en pestañas "Ingredientes" y "Preparación": porciones ajustables que recalculan cantidades, ingredientes que se marcan como "lo tengo", pasos en línea de tiempo con el paso actual resaltado, botón "Listo" y temporizador cuando el paso indica minutos.
  - Pruebas nuevas para el escalado de cantidades y la lectura de minutos.
- **Decisión humana:** la directora pidió el cambio después de revisar la app.
- **Evidencia:** commit `feat(web)` del 2026-12-13 en la rama `agent/backend-dev/10-api-scraper`

## 2026-12-13 · Nuevas ilustraciones de los platos

- **Agente / modelo:** Frontend Dev · Claude Opus 5.5 (Claude Code)
- **Fase:** Desarrollo (UX)
- **Objetivo:** pedido de la directora: mejorar las figuras de las comidas.
- **Resultado:** cada una de las 23 recetas tiene su propio dibujo vista desde arriba con los alimentos reales (arroz con granos, lentejas, frijoles, tajadas de maduro, huevo frito, tortillas de maíz, pasta con salsa, ensaladas) y el sancocho, la sopa y la avena se sirven en tazón. Los detalles salen de un generador con semilla, así cada plato se ve siempre igual.
- **Decisión humana:** la directora pidió el cambio después de revisar la app.
- **Evidencia:** commit `feat(web)` del 2026-12-13 en la rama `agent/backend-dev/10-api-scraper`

## 2026-12-13 · Nueva experiencia mientras se genera el plan

- **Agente / modelo:** Frontend Dev · Claude Opus 5.5 (Claude Code)
- **Fase:** Desarrollo (UX)
- **Objetivo:** pedido de la directora: la olla no se veía bien y la pantalla tenía mucho espacio vacío a los lados.
- **Resultado:** pantalla en dos columnas. A la izquierda, un sartén de cobre que saltea y lanza ingredientes, y la cuadrícula "Tu semana" que se llena de platos según el avance. A la derecha, el porcentaje, los pasos con su estado y datos de cómo decide MealMate (reglas BR-01, BR-05, BR-09, BR-10 y BR-12). Las animaciones se apagan con movimiento reducido.
- **Decisión humana:** la directora pidió el cambio después de revisar la app.
- **Evidencia:** PR de `agent/frontend-dev/10-experiencia-generando` hacia `dev`

## 2026-12-13 · Servidor MCP de precios, recetas y planes

- **Agente / modelo:** Backend Dev · Claude Opus 5.5 (Claude Code)
- **Fase:** Desarrollo
- **Objetivo:** cumplir el requisito técnico de integrar con IA generativa mediante MCP (issue #15).
- **Resultado:** paquete `packages/mcp` con 7 herramientas (`buscar_productos`, `listar_recetas`, `ver_receta`, `crear_plan`, `ver_menu`, `lista_de_compras`, `comparar_supermercados`) sobre la API y los precios reales; registrado en `.mcp.json` y documentado en `docs/specs/mcp.md`. Seis pruebas conectan un cliente MCP real en memoria, y se probó por stdio contra la API.
- **Decisión humana:** la directora pidió cubrir todos los requisitos técnicos del documento del curso.
- **Evidencia:** PR de `agent/backend-dev/15-servidor-mcp` hacia `dev`

## 2026-12-13 · Pruebas E2E y de integración de la API

- **Agente / modelo:** QA Tester · Claude Opus 5.5 (Claude Code)
- **Fase:** Testing
- **Objetivo:** cumplir el entregable de pruebas automatizadas del documento del curso (issue #17).
- **Resultado:** Playwright con dos archivos. `flujo-principal.spec.ts` recorre en escritorio y en móvil: sesión obligatoria, crear cuenta, generar un plan, marcar un paso de receta, marcar un producto de la lista y abrir el comparador. `api.spec.ts` prueba la API real y verifica BR-01, BR-02, BR-04, BR-05 y BR-13. Nuevo trabajo "Pruebas E2E" en el CI con el reporte como artefacto si falla.
- **Hallazgo:** las pruebas detectaron claves repetidas en la actividad reciente del resumen cuando dos planes tienen el mismo nombre; se corrigió.
- **Decisión humana:** la directora pidió cubrir todos los entregables del documento.
- **Evidencia:** PR de `agent/qa-tester/17-pruebas-e2e` hacia `dev`

## 2026-12-13 · Arquitectura final, modelo de datos y matriz de entregables

- **Agente / modelo:** Arquitecto · Claude Opus 5.5 (Claude Code)
- **Fase:** Documentación y cierre
- **Objetivo:** dejar el repositorio con todos los requisitos del documento del curso (issue #19).
- **Resultado:** diagrama `arquitectura-v2-final` (PNG y SVG editable) con el mismo estilo del original; `architecture.md` con la versión final y las decisiones ADR-11 a ADR-13; `data-model.md` con la implementación entregada en JSON y el modelo objetivo; README actualizado (estado por fase, stack real, Google, MCP y pruebas); nueva `docs/entregables.md` que relaciona cada requisito con su evidencia.
- **Decisión humana:** la directora pidió reorganizar las ramas y revisar el repositorio contra el documento del curso.
- **Evidencia:** PR de `agent/architect/19-entregables-finales` hacia `dev`

## 2026-12-16 · Despliegue en Railway con Docker

- **Agente / modelo:** Arquitecto · Claude Opus 5.5 (Claude Code)
- **Fase:** Deployment
- **Objetivo:** pedido de la directora: desplegar la app en Railway y validar que se pueda iniciar sesión sin Google (issue #18).
- **Resultado:** `Dockerfile` de un solo contenedor (la API sirve la web), `railway.json` con health check y `deploy/precios.json` con los precios reales del 13 de diciembre. Probado en modo producción: la app pide sesión, la cuenta con correo funciona sin Google y se genera un plan.
- **Decisión humana:** la directora eligió Railway.
- **Evidencia:** rama `agent/architect/18-despliegue-railway`


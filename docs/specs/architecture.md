# Arquitectura

Versión: **v1 (original)**, 1 de diciembre de 2026. Si la arquitectura cambia durante el desarrollo, se agrega `arquitectura-v2-final.png` y una sección de cambios al final de este documento.

![Arquitectura de alto nivel](../diagrams/arquitectura-v1-original.png)

## Vista general

El sistema tiene cuatro capas y dos recorridos principales:

- **Petición del usuario (azul):** el usuario configura un plan en el frontend, la API lo recibe y el motor de planificación arma el menú usando precios y recetas.
- **Ingesta de precios (verde):** un proceso programado consulta los sitios de los supermercados, normaliza los productos y guarda precios limpios en la base de datos.

## Componentes

### Experiencia

| Componente | Tecnología | Responsabilidad |
|---|---|---|
| Frontend web | React 19, TypeScript, Tailwind CSS, Vite, React Router, TanStack Query | Las 8 pantallas del diseño. Consume la API REST. Desplegado en Vercel. |

### Servicios (backend)

| Componente | Tecnología | Responsabilidad |
|---|---|---|
| API REST | Node.js 22, NestJS, Zod | Punto de entrada único. Valida peticiones, verifica el JWT y orquesta los servicios. |
| Autenticación | Supabase Auth | Registro e inicio de sesión con correo, Google y Apple. Emite JWT. |
| Motor de planificación | Módulo NestJS + solver de programación lineal (`javascript-lp-solver`) | Elige recetas y porciones que cumplan preferencias, restricciones y electrodomésticos, minimizando el costo sin superar el presupuesto. |
| Servicio de precios | Módulo NestJS | Calcula el precio de cada ingrediente por tienda, arma la lista de compras y la comparación entre supermercados. |
| Recetas y nutrición | Módulo NestJS + Claude API vía MCP | Base de recetas propia. El modelo adapta pasos a los electrodomésticos disponibles y estima la nutrición. |

### Datos

| Componente | Tecnología | Responsabilidad |
|---|---|---|
| PostgreSQL | PostgreSQL 16 + Prisma ORM | Fuente de verdad: usuarios, planes, recetas, productos e historial de precios. Ver [modelo de datos](data-model.md). |
| Redis | Redis 7 + BullMQ | Caché de precios vigentes y cola de trabajos de scraping. |
| Almacenamiento | Supabase Storage | Imágenes de recetas. |
| Programador | Cron (BullMQ repeatable jobs) | Encola el scraping diario a las 5:00 a. m. y permite ejecuciones bajo demanda. |

### Ingesta de precios (scraping)

| Componente | Tecnología | Responsabilidad |
|---|---|---|
| Workers de scraping | Crawlee + Playwright | Un **adaptador por tienda** (Super 99, Riba Smith, El Rey, Xtra) que extrae nombre, presentación, precio, disponibilidad y oferta. |
| Normalizador | TypeScript | Convierte presentaciones a unidad base (kg, L, unidad), calcula precio por unidad base y empareja cada producto con un ingrediente canónico. |
| Control de calidad | TypeScript | Detecta cambios de precio anómalos (más de 40 %), productos sin stock y fallas de extracción. Pone en cuarentena lo sospechoso. |
| Observabilidad | Sentry + Grafana | Errores, métricas por corrida y alertas si un scraper falla. |

## Integración con IA generativa (MCP)

Según los requisitos del curso, toda integración con IA generativa usa **MCP**:

- `packages/mcp-server` es un servidor MCP propio que expone herramientas como `search_products`, `get_ingredient_prices`, `get_recipe` y `list_appliances`.
- El servicio de recetas llama a la Claude API con ese servidor MCP conectado, de modo que el modelo consulta precios y recetas reales en lugar de inventarlos.
- Los agentes de desarrollo (ver [AGENTS.md](../../AGENTS.md)) también pueden usar el mismo servidor para probar datos durante el desarrollo.

## Flujo: generar un plan

1. El usuario envía su configuración desde **Configuración del plan**.
2. `POST /plans` crea el plan en estado `generating` y responde `202`.
3. El motor de planificación filtra recetas por restricciones y electrodomésticos, obtiene precios vigentes desde Redis (o PostgreSQL si no hay caché) y resuelve la optimización.
4. El servicio de recetas adapta instrucciones y estima nutrición mediante Claude + MCP.
5. El servicio de precios arma la lista de compras y la comparación.
6. El plan pasa a `ready`. El frontend, que consulta `GET /plans/:id`, muestra el resultado.

## Flujo: actualizar precios

1. El programador encola un trabajo por tienda en BullMQ.
2. Cada worker recorre las categorías relevantes respetando `robots.txt` y un retraso mínimo entre peticiones.
3. El normalizador convierte y empareja productos.
4. Control de calidad valida y guarda un `PriceSnapshot` por producto; refresca la caché de Redis.
5. La corrida queda registrada en `ScrapeRun` con su resultado.

## Decisiones técnicas

| ID | Decisión | Motivo |
|---|---|---|
| ADR-01 | TypeScript en todo el sistema | Un solo lenguaje para frontend, API y scraper; tipos compartidos. |
| ADR-02 | Monorepo con npm workspaces | Un repositorio, specs y CI compartidos, fácil de entregar. |
| ADR-03 | Programación lineal para el plan | Garantiza matemáticamente que el costo no supere el presupuesto (BR-01). |
| ADR-04 | Precios guardados como historial (`PriceSnapshot`) | Permite detectar anomalías y mostrar tendencias. |
| ADR-05 | Generación de plan asíncrona (`202` + consulta) | La optimización y la IA pueden tardar varios segundos. |
| ADR-06 | MCP para la IA generativa | Requisito del curso y evita que el modelo invente precios. |
| ADR-07 | Sin Redis ni BullMQ por ahora | La generación dura segundos; basta un proceso en memoria con consulta de progreso. Menos piezas para desplegar. |
| ADR-08 | Planificador por búsqueda voraz con niveles de variedad | Prueba primero con más variedad y, si no cabe, permite repetir hasta el límite de BR-05. Si aun así no cabe, rechaza el plan: nunca entrega uno sobre el presupuesto (BR-01). Reemplaza a ADR-03 para esta entrega. |
| ADR-09 | Persistencia local en JSON mientras no esté Prisma | `PlansStore` y el archivo de precios tienen la misma interfaz que tendrán con PostgreSQL (#5). |
| ADR-10 | Scraping de Super 99 y Riba Smith | Son las dos tiendas con tienda web y precios en el HTML. En Super 99 los listados se cargan con JavaScript, así que se usa su sitemap y la página de cada producto. El Rey no tiene tienda web propia en Panamá y Xtra queda pendiente de evaluar. |

## Cambios respecto a la versión original

Decididos por la directora el 2026-12-13 para llegar a la entrega del 16 de diciembre:

- Se quitan Redis, BullMQ, Sentry y Grafana (ADR-07).
- El login con Apple sale del alcance; quedan correo y Google con Supabase Auth (#8).
- El motor usa búsqueda voraz en lugar de programación lineal (ADR-08). La garantía de BR-01 se mantiene porque el plan se rechaza si no cabe.
- Mientras no se integre Prisma, los planes se guardan en `apps/api/data/plans.json` (ADR-09).
- Tiendas con precios reales: Super 99 y Riba Smith (ADR-10). Lo que no se encuentra en línea usa un **precio de referencia** marcado como estimado.

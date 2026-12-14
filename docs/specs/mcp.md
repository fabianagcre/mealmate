# Servidor MCP de MealMate

MealMate expone sus datos y su motor de planificación a asistentes de IA mediante el
[Model Context Protocol](https://modelcontextprotocol.io). Así un agente (Claude Code, Claude
Desktop u otro cliente MCP) puede consultar precios reales y armar planes sin conocer la API REST.

- Código: `packages/mcp`
- Transporte: stdio
- Registro en el repositorio: `.mcp.json` (Claude Code lo detecta al abrir el proyecto)

## Herramientas

| Herramienta | Qué hace | Fuente | Reglas |
| --- | --- | --- | --- |
| `buscar_productos` | Busca productos por texto y tienda, del más barato al más caro | `packages/scraper/data/prices.json` | BR-16 |
| `listar_recetas` | Recetas con costo por porción de hoy, filtrables por comida | `GET /recipes` | BR-14 |
| `ver_receta` | Ingredientes, pasos y nutrición estimada | `GET /recipes/:id` | BR-15 |
| `crear_plan` | Crea un plan y espera a que esté listo | `POST /plans`, `GET /plans/:id` | BR-01 a BR-07 |
| `ver_menu` | Menú día por día | `GET /plans/:id/menu` | BR-04 |
| `lista_de_compras` | Qué comprar, cuánto y dónde | `GET /plans/:id/shopping-list` | BR-11, BR-12 |
| `comparar_supermercados` | Compra combinada contra una sola tienda | `GET /plans/:id/comparison` | BR-13 |

Los montos se reciben en dólares y se envían a la API en centavos. Las validaciones de entrada
repiten los límites de BR-02 (presupuesto mínimo de $10, de 1 a 30 días y de 1 a 10 personas).

## Cómo usarlo

1. Levanta la API: `npm run dev` (o `iniciar-mealmate.cmd` en Windows).
2. Abre el repositorio con Claude Code: el servidor `mealmate` aparece en `/mcp`.
3. Pide, por ejemplo: "Arma un plan de 7 días para 3 personas con $150 y dime cuánto sobra".

Para otro cliente MCP, el comando es:

```bash
npx tsx packages/mcp/src/server.ts
```

Variables opcionales:

- `MEALMATE_API_URL`: dirección de la API (por defecto `http://localhost:3000/api/v1`).
- `PRICES_FILE`: archivo de precios (por defecto el que deja el scraper).

## Pruebas

`packages/mcp/src/server.test.ts` conecta un cliente MCP real al servidor en memoria y verifica la
lista de herramientas, la búsqueda de precios, la creación de un plan, el rechazo de presupuestos
menores a $10 y la comparación de supermercados.

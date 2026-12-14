#!/usr/bin/env -S npx tsx
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { httpApi, type Api } from './api.js';
import { loadProducts, searchProducts, type Product } from './products.js';

const STORES = { 'super-99': 'Super 99', 'riba-smith': 'Riba Smith' } as const;
const MEALS = { desayuno: 'breakfast', almuerzo: 'lunch', cena: 'dinner' } as const;
const MEAL_LABEL: Record<string, string> = { breakfast: 'Desayuno', lunch: 'Almuerzo', dinner: 'Cena' };
const APPLIANCES = ['estufa', 'horno', 'microondas', 'freidora', 'arrocera', 'licuadora', 'presion', 'tostadora'] as const;
const RESTRICTIONS = ['sin-gluten', 'sin-lacteos', 'sin-mariscos', 'sin-mani', 'sin-cerdo'] as const;

const usd = (cents: number) => `$${(cents / 100).toFixed(2)}`;
const storeName = (id: string) => STORES[id as keyof typeof STORES] ?? id;
const text = (t: string) => ({ content: [{ type: 'text' as const, text: t }] });
const fail = (e: unknown) => ({ ...text(e instanceof Error ? e.message : String(e)), isError: true });

interface PlanSummary {
  id: string;
  status: 'generating' | 'ready' | 'failed';
  name: string;
  budget_cents: number;
  total_cents: number;
  savings_cents: number;
  days: number;
  people: number;
  meals_count: number;
  distinct_recipes: number;
  avg_kcal_per_day: number;
  warnings: string[];
  error?: { message: string };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Crea el servidor con sus herramientas. Se separa de `main` para poder probarlo en memoria. */
export function createServer({ api = httpApi(), products = loadProducts, pollMs = 500 }: { api?: Api; products?: typeof loadProducts; pollMs?: number } = {}) {
  const server = new McpServer({ name: 'mealmate', version: '0.1.0' });

  server.registerTool(
    'buscar_productos',
    {
      title: 'Buscar productos y precios',
      description:
        'Busca productos en los precios reales tomados de Super 99 y Riba Smith (Panamá), del más barato al más caro. Útil para saber cuánto cuesta un ingrediente hoy.',
      inputSchema: {
        texto: z.string().min(2).describe('Palabras del producto, por ejemplo "arroz" o "pechuga de pollo".'),
        tienda: z.enum(['super-99', 'riba-smith']).optional().describe('Limitar a una tienda.'),
        limite: z.number().int().min(1).max(25).default(8),
      },
    },
    async ({ texto, tienda, limite }) => {
      try {
        const { generated_at, products: all } = await products();
        const found = searchProducts(all, texto, tienda, limite);
        if (!found.length) return text(`No encontré productos con "${texto}"${tienda ? ` en ${storeName(tienda)}` : ''}.`);
        const line = (p: Product) =>
          `- ${p.name} · ${storeName(p.store)} · ${usd(p.price_cents)}${p.size ? ` (${p.size.amount} ${p.size.unit})` : ''}${p.on_sale ? ' · oferta' : ''}\n  ${p.url}`;
        return text(`Precios tomados el ${generated_at ?? 'día del último scraping'}:\n${found.map(line).join('\n')}`);
      } catch (e) {
        return fail(e);
      }
    },
  );

  server.registerTool(
    'listar_recetas',
    {
      title: 'Listar recetas',
      description: 'Lista las recetas de MealMate con su costo por porción calculado con los precios de hoy (BR-14).',
      inputSchema: { comida: z.enum(['desayuno', 'almuerzo', 'cena']).optional() },
    },
    async ({ comida }) => {
      try {
        const q = comida ? `?meal_type=${MEALS[comida]}` : '';
        const list = await api.get<{ id: string; name: string; meal: string[]; prep_minutes: number; kcal: number; cost_per_serving_cents: number }[]>(`/recipes${q}`);
        return text(
          list
            .map((r) => `- ${r.name} (${r.id}) · ${r.meal.map((m) => MEAL_LABEL[m]).join(', ')} · ${r.prep_minutes} min · ${r.kcal} kcal · ${usd(r.cost_per_serving_cents)} por porción`)
            .join('\n'),
        );
      } catch (e) {
        return fail(e);
      }
    },
  );

  server.registerTool(
    'ver_receta',
    {
      title: 'Ver una receta',
      description: 'Ingredientes, pasos y nutrición estimada de una receta.',
      inputSchema: { id: z.string().describe('Id de la receta, por ejemplo "sancocho".') },
    },
    async ({ id }) => {
      try {
        const r = await api.get<{ name: string; prep_minutes: number; kcal: number; ingredients: { name: string; quantity: string }[]; steps: string[] }>(
          `/recipes/${encodeURIComponent(id)}`,
        );
        return text(
          `${r.name} (${r.prep_minutes} min, ${r.kcal} kcal por porción, estimado)\n\nIngredientes:\n${r.ingredients
            .map((i) => `- ${i.name}: ${i.quantity}`)
            .join('\n')}\n\nPreparación:\n${r.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}`,
        );
      } catch (e) {
        return fail(e);
      }
    },
  );

  server.registerTool(
    'crear_plan',
    {
      title: 'Crear un plan de comidas',
      description:
        'Arma un menú de 3 comidas al día que no supera el presupuesto (BR-01), con la compra más barata entre Super 99 y Riba Smith. Devuelve el id del plan para consultar menú, lista y comparación.',
      inputSchema: {
        presupuesto: z.number().min(10).describe('Presupuesto total en dólares (mínimo $10, BR-02).'),
        dias: z.number().int().min(1).max(30).default(7),
        personas: z.number().int().min(1).max(10).default(1),
        electrodomesticos: z.array(z.enum(APPLIANCES)).default(['estufa', 'microondas', 'arrocera']),
        restricciones: z.array(z.enum(RESTRICTIONS)).default([]),
        preferencias: z.array(z.string()).default([]),
      },
    },
    async ({ presupuesto, dias, personas, electrodomesticos, restricciones, preferencias }) => {
      try {
        const { id } = await api.post<{ id: string }>('/plans', {
          budget_cents: Math.round(presupuesto * 100),
          days: dias,
          people: personas,
          start_date: new Date().toISOString().slice(0, 10),
          appliances: electrodomesticos,
          restrictions: restricciones,
          preferences: preferencias,
        });
        let plan: PlanSummary | null = null;
        for (let i = 0; i < 60; i++) {
          plan = await api.get<PlanSummary>(`/plans/${id}`);
          if (plan.status !== 'generating') break;
          await sleep(pollMs);
        }
        if (!plan || plan.status === 'generating') return text(`El plan ${id} se sigue generando. Consúltalo en unos segundos con ver_menu.`);
        if (plan.status === 'failed') return { ...text(`No se pudo armar el plan: ${plan.error?.message ?? 'error desconocido'}`), isError: true };
        const left = plan.budget_cents - plan.total_cents;
        return text(
          [
            `Plan listo: ${plan.name} (id ${plan.id})`,
            `${plan.meals_count} comidas para ${plan.people} ${plan.people === 1 ? 'persona' : 'personas'}, ${plan.distinct_recipes} recetas distintas.`,
            `Costo ${usd(plan.total_cents)} de ${usd(plan.budget_cents)}: sobran ${usd(left)}.`,
            `Ahorro frente a comprar todo en la tienda más cara: ${usd(plan.savings_cents)}.`,
            `Promedio ${plan.avg_kcal_per_day} kcal por persona al día (estimado).`,
            ...plan.warnings.map((w) => `Aviso: ${w}`),
          ].join('\n'),
        );
      } catch (e) {
        return fail(e);
      }
    },
  );

  server.registerTool(
    'ver_menu',
    {
      title: 'Ver el menú de un plan',
      description: 'Menú día por día de un plan ya generado.',
      inputSchema: { plan_id: z.string() },
    },
    async ({ plan_id }) => {
      try {
        const m = await api.get<{ days: { date: string; meals: { meal_type: string; recipe: { name: string; cost_per_serving_cents: number } }[] }[] }>(
          `/plans/${encodeURIComponent(plan_id)}/menu`,
        );
        return text(
          m.days
            .map((d) => `${d.date}\n${d.meals.map((x) => `  ${MEAL_LABEL[x.meal_type]}: ${x.recipe.name} (${usd(x.recipe.cost_per_serving_cents)} por porción)`).join('\n')}`)
            .join('\n'),
        );
      } catch (e) {
        return fail(e);
      }
    },
  );

  server.registerTool(
    'lista_de_compras',
    {
      title: 'Lista de compras',
      description: 'Qué comprar, cuánto y en qué supermercado, ya redondeado a la presentación de la tienda (BR-11).',
      inputSchema: { plan_id: z.string() },
    },
    async ({ plan_id }) => {
      try {
        const l = await api.get<{ total_cents: number; stores: { store: string; subtotal_cents: number; items: { ingredient: string; product_name: string; quantity: string; price_cents: number }[] }[] }>(
          `/plans/${encodeURIComponent(plan_id)}/shopping-list`,
        );
        return text(
          [
            ...l.stores.map(
              (s) => `${storeName(s.store)} · ${usd(s.subtotal_cents)}\n${s.items.map((i) => `  - ${i.ingredient}: ${i.product_name}, ${i.quantity} · ${usd(i.price_cents)}`).join('\n')}`,
            ),
            `Total estimado: ${usd(l.total_cents)}`,
          ].join('\n'),
        );
      } catch (e) {
        return fail(e);
      }
    },
  );

  server.registerTool(
    'comparar_supermercados',
    {
      title: 'Comparar supermercados',
      description: 'Cuánto cuesta la misma compra combinando tiendas o comprando todo en una sola (BR-13).',
      inputSchema: { plan_id: z.string() },
    },
    async ({ plan_id }) => {
      try {
        const c = await api.get<{ recommended: { total_cents: number }; single_store: { store: string; total_cents: number; complete: boolean; missing: number }[] }>(
          `/plans/${encodeURIComponent(plan_id)}/comparison`,
        );
        return text(
          [
            `Combinando tiendas: ${usd(c.recommended.total_cents)}`,
            ...c.single_store.map((s) => `Solo ${storeName(s.store)}: ${usd(s.total_cents)}${s.complete ? '' : ` (le faltan ${s.missing} productos)`}`),
          ].join('\n'),
        );
      } catch (e) {
        return fail(e);
      }
    },
  );

  return server;
}

async function main() {
  const server = createServer();
  await server.connect(new StdioServerTransport());
}

const isMain = (() => {
  try {
    return realpathSync(process.argv[1] ?? '') === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
})();
if (isMain) void main();

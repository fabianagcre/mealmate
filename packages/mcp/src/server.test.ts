import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { describe, expect, it } from 'vitest';
import type { Api } from './api.js';
import { searchProducts, type Product } from './products.js';
import { createServer } from './server.js';

const PRODUCTS: Product[] = [
  { store: 'super-99', name: 'Arroz Blanco 5 lb', url: 'https://www.super99.com/1-arroz', price_cents: 425, scraped_at: '2026-12-13T22:00:00Z' },
  { store: 'riba-smith', name: 'ARROZ PRECOCIDO 2 LB', url: 'https://www.ribasmith.com/producto/arroz-2', price_cents: 219, scraped_at: '2026-12-13T22:00:00Z' },
  { store: 'riba-smith', name: 'Lentejas 1 lb', url: 'https://www.ribasmith.com/producto/lentejas-1', price_cents: 149, scraped_at: '2026-12-13T22:00:00Z' },
];

function fakeApi(): Api & { posted: unknown[] } {
  const posted: unknown[] = [];
  let polls = 0;
  return {
    posted,
    post: async <T,>(_path: string, body: unknown) => {
      posted.push(body);
      return { id: 'p1', status: 'generating' } as T;
    },
    get: async <T,>(path: string) => {
      if (path === '/plans/p1') {
        polls++;
        return (polls < 2
          ? { id: 'p1', status: 'generating' }
          : { id: 'p1', status: 'ready', name: 'Plan de prueba', budget_cents: 15000, total_cents: 8394, savings_cents: 1700, days: 7, people: 3, meals_count: 21, distinct_recipes: 18, avg_kcal_per_day: 1340, warnings: [] }) as T;
      }
      if (path === '/plans/p1/comparison') {
        return { recommended: { total_cents: 8394 }, single_store: [{ store: 'super-99', total_cents: 10135, complete: true, missing: 0 }] } as T;
      }
      throw new Error(`ruta inesperada ${path}`);
    },
  };
}

async function connect(api: Api) {
  const server = createServer({ api, products: async () => ({ generated_at: '2026-12-13T22:46:22Z', products: PRODUCTS }), pollMs: 1 });
  const [a, b] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: 'prueba', version: '1.0.0' });
  await Promise.all([server.connect(a), client.connect(b)]);
  return client;
}

const firstText = (r: Awaited<ReturnType<Client['callTool']>>) => (r.content as { type: string; text: string }[])[0]!.text;

describe('servidor MCP de MealMate', () => {
  it('expone las herramientas', async () => {
    const client = await connect(fakeApi());
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name).sort()).toEqual(
      ['buscar_productos', 'comparar_supermercados', 'crear_plan', 'lista_de_compras', 'listar_recetas', 'ver_menu', 'ver_receta'].sort(),
    );
  });

  it('busca productos reales del más barato al más caro', async () => {
    const client = await connect(fakeApi());
    const out = firstText(await client.callTool({ name: 'buscar_productos', arguments: { texto: 'arroz' } }));
    expect(out.indexOf('PRECOCIDO')).toBeLessThan(out.indexOf('Blanco'));
    expect(out).toContain('$2.19');
    expect(out).not.toContain('Lentejas');
  });

  it('crea un plan en centavos y espera a que esté listo', async () => {
    const api = fakeApi();
    const client = await connect(api);
    const out = firstText(await client.callTool({ name: 'crear_plan', arguments: { presupuesto: 150, dias: 7, personas: 3 } }));
    expect(api.posted[0]).toMatchObject({ budget_cents: 15000, days: 7, people: 3 });
    expect(out).toContain('sobran $66.06');
  });

  it('rechaza presupuestos por debajo del mínimo (BR-02)', async () => {
    const client = await connect(fakeApi());
    const r = await client.callTool({ name: 'crear_plan', arguments: { presupuesto: 5 } });
    expect(r.isError).toBe(true);
  });

  it('compara supermercados', async () => {
    const client = await connect(fakeApi());
    const out = firstText(await client.callTool({ name: 'comparar_supermercados', arguments: { plan_id: 'p1' } }));
    expect(out).toContain('Combinando tiendas: $83.94');
    expect(out).toContain('Solo Super 99: $101.35');
  });
});

describe('searchProducts', () => {
  it('ignora mayúsculas y tildes y filtra por tienda', () => {
    expect(searchProducts(PRODUCTS, 'ARROZ', 'super-99').map((p) => p.name)).toEqual(['Arroz Blanco 5 lb']);
  });
});

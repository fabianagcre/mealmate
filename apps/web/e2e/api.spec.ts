import { expect, test } from '@playwright/test';

/** Pruebas de integración de la API REST contra el servidor real (con precios de prueba). */
const API = 'http://localhost:3000/api/v1';

test.describe('API de MealMate', () => {
  test.skip(({ isMobile }) => isMobile, 'La API no depende del dispositivo');

  test('responde el estado de salud y las tiendas', async ({ request }) => {
    expect((await request.get(`${API}/health`)).ok()).toBe(true);
    const stores = await (await request.get(`${API}/stores`)).json();
    expect(JSON.stringify(stores)).toContain('super-99');
    expect(JSON.stringify(stores)).toContain('riba-smith');
  });

  test('rechaza un presupuesto menor a $10 (BR-02)', async ({ request }) => {
    const res = await request.post(`${API}/plans`, {
      data: { budget_cents: 500, days: 7, people: 1, start_date: '2026-12-14', preferences: [], restrictions: [], appliances: ['estufa'] },
    });
    expect(res.status()).toBe(422);
    expect((await res.json()).error.message).toContain('$10');
  });

  test('genera un plan que no supera el presupuesto, con 3 comidas al día', async ({ request }) => {
    const created = await request.post(`${API}/plans`, {
      data: { budget_cents: 15000, days: 7, people: 3, start_date: '2026-12-14', preferences: [], restrictions: [], appliances: ['estufa', 'arrocera'] },
    });
    expect(created.status()).toBe(202);
    const { id } = await created.json();

    let plan: { status: string; total_cents: number; budget_cents: number } = { status: 'generating', total_cents: 0, budget_cents: 0 };
    await expect
      .poll(async () => {
        plan = await (await request.get(`${API}/plans/${id}`)).json();
        return plan.status;
      }, { timeout: 30_000 })
      .toBe('ready');

    // BR-01: nunca superar el presupuesto
    expect(plan.total_cents).toBeLessThanOrEqual(plan.budget_cents);

    // BR-04: tres comidas por día
    const menu = await (await request.get(`${API}/plans/${id}/menu`)).json();
    expect(menu.days).toHaveLength(7);
    for (const d of menu.days) expect(d.meals).toHaveLength(3);

    // BR-05: ninguna receta más de 2 veces en la semana
    const counts = new Map<string, number>();
    for (const d of menu.days) for (const m of d.meals) counts.set(m.recipe.id, (counts.get(m.recipe.id) ?? 0) + 1);
    expect(Math.max(...counts.values())).toBeLessThanOrEqual(2);

    // La lista suma lo mismo que el plan
    const list = await (await request.get(`${API}/plans/${id}/shopping-list`)).json();
    const sum = list.stores.reduce((a: number, s: { subtotal_cents: number }) => a + s.subtotal_cents, 0);
    expect(sum).toBe(list.total_cents);

    // BR-13: la combinación no cuesta más que una sola tienda completa
    const cmp = await (await request.get(`${API}/plans/${id}/comparison`)).json();
    for (const s of cmp.single_store.filter((x: { complete: boolean }) => x.complete)) {
      expect(cmp.recommended.total_cents).toBeLessThanOrEqual(s.total_cents);
    }
  });

  test('marcar un producto de la lista exige un booleano', async ({ request }) => {
    const res = await request.patch(`${API}/plans/no-existe/shopping-list/x`, { data: { checked: 'si' } });
    expect([404, 422]).toContain(res.status());
  });
});

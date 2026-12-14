import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiError } from '../common/api-error';
import { INGREDIENT_BY_KEY } from '../domain/ingredients';
import { costPerServing } from '../domain/planner';
import { formatAmount } from '../domain/pricing';
import { RECIPES } from '../domain/recipes';
import { PricesService } from '../prices/prices.service';

export const APPLIANCES = [
  { id: 'estufa', name: 'Estufa' },
  { id: 'horno', name: 'Horno' },
  { id: 'microondas', name: 'Microondas' },
  { id: 'freidora', name: 'Freidora de aire' },
  { id: 'arrocera', name: 'Olla arrocera' },
  { id: 'licuadora', name: 'Licuadora' },
  { id: 'presion', name: 'Olla de presión' },
  { id: 'tostadora', name: 'Tostadora' },
];

@Controller()
export class CatalogController {
  constructor(private readonly prices: PricesService) {}

  @Get('health')
  health() {
    const idx = this.prices.get();
    return { status: 'ok', prices_generated_at: idx.file?.generated_at ?? null, stores_with_prices: idx.stores };
  }

  @Get('stores')
  stores() {
    const file = this.prices.get().file;
    return (file?.stores ?? []).map((s) => ({ id: s.id, name: s.name, prices_updated_at: s.prices_updated_at, products: s.products, error: s.error }));
  }

  @Get('appliances')
  appliances() {
    return APPLIANCES;
  }

  /** Cobertura: qué ingredientes se encontraron en cada tienda (útil para revisar los adaptadores). */
  @Get('prices/coverage')
  coverage() {
    return this.prices.get().coverage();
  }

  @Get('recipes')
  recipes(@Query('meal_type') mealType?: string) {
    const idx = this.prices.get();
    return RECIPES.filter((r) => !mealType || r.meal.includes(mealType as never)).map((r) => ({
      id: r.id,
      name: r.name,
      meal: r.meal,
      prep_minutes: r.prep_minutes,
      tags: r.tags,
      kcal: r.kcal,
      cost_per_serving_cents: costPerServing(r, idx),
    }));
  }

  @Get('recipes/:id')
  recipe(@Param('id') id: string) {
    const r = RECIPES.find((x) => x.id === id);
    if (!r) throw new ApiError(404, 'NOT_FOUND', 'La receta no existe.');
    return {
      ...r,
      ingredients: r.ingredients.map(([key, amount]) => {
        const ing = INGREDIENT_BY_KEY.get(key)!;
        return { name: ing.name, quantity: formatAmount(amount, ing.unit) };
      }),
      cost_per_serving_cents: costPerServing(r, this.prices.get()),
    };
  }
}

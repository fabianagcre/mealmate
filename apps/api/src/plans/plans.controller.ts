import { Body, Controller, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import { ApiError } from '../common/api-error';
import type { PlanConfig } from '../domain/planner';
import { PlansService } from './plans.service';

@Controller('plans')
export class PlansController {
  constructor(private readonly plans: PlansService) {}

  @Post()
  @HttpCode(202)
  create(@Body() body: Partial<PlanConfig>) {
    return this.plans.create(body ?? {});
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.plans.summary(id);
  }

  @Get(':id/menu')
  menu(@Param('id') id: string) {
    const p = this.plans.ready(id);
    return { plan_id: p.id, days: p.result.menu };
  }

  @Get(':id/shopping-list')
  shoppingList(@Param('id') id: string) {
    return this.plans.shoppingList(id);
  }

  @Patch(':id/shopping-list/:itemId')
  toggle(@Param('id') id: string, @Param('itemId') itemId: string, @Body() body: { checked?: unknown }) {
    if (typeof body?.checked !== 'boolean') throw new ApiError(422, 'VALIDATION_ERROR', 'Envía { "checked": true | false }.');
    return this.plans.toggle(id, decodeURIComponent(itemId), body.checked);
  }

  @Get(':id/comparison')
  comparison(@Param('id') id: string) {
    return this.plans.ready(id).result.comparison;
  }
}

import { Module } from '@nestjs/common';
import { CatalogController } from './catalog/catalog.controller';
import { MeController } from './me/me.controller';
import { PlansController } from './plans/plans.controller';
import { PlansService } from './plans/plans.service';
import { PlansStore } from './plans/plans.store';
import { PricesService } from './prices/prices.service';

@Module({
  controllers: [CatalogController, PlansController, MeController],
  providers: [PricesService, PlansStore, PlansService],
})
export class AppModule {}

import { Module } from '@nestjs/common';
import { ProductsModule } from '../products/products.module.js';
import { InventoryController } from './inventory.controller.js';
import { InventoryQueryService } from './inventory-query.service.js';
import { InventoryService } from './inventory.service.js';

@Module({
  imports: [ProductsModule],
  controllers: [InventoryController],
  providers: [InventoryService, InventoryQueryService],
  exports: [InventoryService],
})
export class InventoryModule {}

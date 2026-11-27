import { Module } from '@nestjs/common';
import { ImagesModule } from '../images/images.module.js';
import { InventoryModule } from '../inventory/inventory.module.js';
import { ProductsModule } from '../products/products.module.js';
import { PosController, PublicReceiptsController, SalesController } from './sales.controller.js';
import { PosProductsService } from './pos-products.service.js';
import { ReceiptsService } from './receipts.service.js';
import { SalesQueryService } from './sales-query.service.js';
import { SalesService } from './sales.service.js';

@Module({
  imports: [InventoryModule, ProductsModule, ImagesModule],
  controllers: [PosController, SalesController, PublicReceiptsController],
  providers: [SalesService, SalesQueryService, PosProductsService, ReceiptsService],
})
export class SalesModule {}

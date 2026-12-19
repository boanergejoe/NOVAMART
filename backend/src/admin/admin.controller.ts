import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ProductsService } from '../products/products.service.js';
import { AdminAuthGuard } from './admin-auth.guard.js';

@ApiTags('admin')
@Controller('api/admin')
@UseGuards(AdminAuthGuard)
export class AdminController {
  constructor(private readonly products: ProductsService) {}

  @Get('overview')
  overview() {
    return {
      catalog: this.products.getAdminSummary(),
      generatedAt: new Date().toISOString(),
    };
  }
}

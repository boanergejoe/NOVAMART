import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ProductsService } from '../products/products.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { AdminAuthGuard } from './admin-auth.guard.js';

@ApiTags('admin')
@Controller('api/admin')
@UseGuards(AdminAuthGuard)
export class AdminController {
  constructor(
    private readonly products: ProductsService,
    private readonly prisma: PrismaService,
  ) {}

  @Get('overview')
  async overview() {
    const [catalog, userCount, orderCount] = await Promise.all([
      this.products.getAdminSummary(),
      this.prisma.user.count(),
      this.prisma.order.count(),
    ]);
    return {
      catalog,
      users: userCount,
      orders: orderCount,
      generatedAt: new Date().toISOString(),
    };
  }
}

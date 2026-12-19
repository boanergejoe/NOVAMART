import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ProductsModule } from '../products/products.module.js';
import { AdminAuthController } from './admin-auth.controller.js';
import { AdminAuthService } from './admin-auth.service.js';
import { AdminController } from './admin.controller.js';
import { AdminAuthGuard } from './admin-auth.guard.js';

@Module({
  imports: [JwtModule.register({}), ProductsModule],
  controllers: [AdminAuthController, AdminController],
  providers: [AdminAuthService, AdminAuthGuard],
})
export class AdminModule {}

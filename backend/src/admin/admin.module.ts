import { Module } from '@nestjs/common';
import { ProductsModule } from '../products/products.module.js';
import { UploadsModule } from '../uploads/uploads.module.js';
import { AdminAuthModule } from './admin-auth.module.js';
import { AdminAuthController } from './admin-auth.controller.js';
import { AdminController } from './admin.controller.js';

@Module({
  imports: [AdminAuthModule, ProductsModule, UploadsModule],
  controllers: [AdminAuthController, AdminController],
})
export class AdminModule {}

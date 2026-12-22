import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { CreateOrderInput } from './orders.service.js';
import { OrdersService } from './orders.service.js';

@ApiTags('orders')
@Controller('api/orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Post()
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  async create(@Body() body: CreateOrderInput) {
    return this.orders.create(body ?? {});
  }
}

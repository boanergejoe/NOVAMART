import { BadRequestException, Injectable, OnModuleInit } from '@nestjs/common';
import { Prisma, type OrderStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';

export type CreateOrderInput = {
  customerName?: unknown;
  customerEmail?: unknown;
  paymentMethod?: unknown;
  delivery?: unknown;
  items?: unknown;
};

const sampleOrders: Array<{ daysAgo: number; status: string; lines: Array<[string, number]> }> = [
  { daysAgo: 13, status: 'DELIVERED', lines: [['novasound-pro', 1], ['smart-coffee-maker', 1]] },
  { daysAgo: 12, status: 'DELIVERED', lines: [['nova-x5-smartphone', 1]] },
  { daysAgo: 10, status: 'DELIVERED', lines: [['classic-minimal-watch', 1], ['pulse-bluetooth-speaker', 1]] },
  { daysAgo: 9, status: 'SHIPPED', lines: [['studio-14-laptop', 1]] },
  { daysAgo: 7, status: 'DELIVERED', lines: [['novafit-smart-watch', 2], ['velocity-runner-sneakers', 1]] },
  { daysAgo: 6, status: 'PROCESSING', lines: [['nova-x5-smartphone', 1], ['pulse-bluetooth-speaker', 2]] },
  { daysAgo: 4, status: 'PAID', lines: [['studio-14-laptop', 1], ['classic-minimal-watch', 1]] },
  { daysAgo: 3, status: 'DELIVERED', lines: [['smart-coffee-maker', 2]] },
  { daysAgo: 2, status: 'SHIPPED', lines: [['novasound-pro', 1], ['novafit-smart-watch', 1]] },
  { daysAgo: 1, status: 'PENDING', lines: [['velocity-runner-sneakers', 1], ['pulse-bluetooth-speaker', 1]] },
];

const sampleCustomers = [
  { name: 'Aline Mukamana', email: 'aline.mukamana@example.com' },
  { name: 'Eric Niyonzima', email: 'eric.niyonzima@example.com' },
  { name: 'Grace Uwimana', email: 'grace.uwimana@example.com' },
  { name: 'Samuel Habimana', email: 'samuel.habimana@example.com' },
  { name: 'Diane Ingabire', email: 'diane.ingabire@example.com' },
];

@Injectable()
export class OrdersService implements OnModuleInit {
  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    await this.seedSampleOrders();
  }

  private async seedSampleOrders() {
    if ((await this.prisma.order.count()) > 0) return;
    const products = await this.prisma.product.findMany();
    const bySlug = new Map(products.map((p) => [p.slug, p]));
    if (bySlug.size === 0) return;

    const customers = [];
    for (const c of sampleCustomers) {
      customers.push(
        await this.prisma.user.upsert({
          where: { email: c.email },
          update: {},
          create: { ...c, password: 'not-used', role: 'CUSTOMER' },
        }),
      );
    }

    for (let i = 0; i < sampleOrders.length; i++) {
      const sample = sampleOrders[i];
      const customer = customers[i % customers.length];
      const items = sample.lines
        .map(([slug, quantity]) => {
          const product = bySlug.get(slug);
          return product ? { productId: product.id, quantity, price: product.price } : null;
        })
        .filter((item): item is { productId: string; quantity: number; price: Prisma.Decimal } => item !== null);
      if (items.length === 0) continue;
      const total = items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0) + 2500;
      const createdAt = new Date(Date.now() - sample.daysAgo * 86_400_000);
      await this.prisma.order.create({
        data: {
          userId: customer.id,
          status: sample.status as OrderStatus,
          total: new Prisma.Decimal(total),
          createdAt,
          items: { create: items },
        },
      });
    }
  }

  async create(input: CreateOrderInput) {
    const name =
      typeof input.customerName === 'string' && input.customerName.trim()
        ? input.customerName.trim().slice(0, 120)
        : 'NOVAMART Customer';
    const email =
      typeof input.customerEmail === 'string' && input.customerEmail.includes('@') && input.customerEmail.length <= 254
        ? input.customerEmail.trim().toLowerCase()
        : `guest-${Date.now().toString(36)}@novamart.local`;
    const delivery =
      typeof input.delivery === 'number' && Number.isFinite(input.delivery) && input.delivery >= 0 && input.delivery <= 100000
        ? Math.round(input.delivery)
        : 0;

    if (!Array.isArray(input.items) || input.items.length === 0 || input.items.length > 50) {
      throw new BadRequestException('Your basket is empty or too large.');
    }

    const requested = new Map<string, number>();
    for (const entry of input.items) {
      if (!entry || typeof entry !== 'object') throw new BadRequestException('Invalid order item.');
      const item = entry as { productId?: unknown; quantity?: unknown };
      if (typeof item.productId !== 'string' || !item.productId) throw new BadRequestException('Invalid product.');
      const quantity = Number(item.quantity);
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
        throw new BadRequestException('Invalid quantity.');
      }
      requested.set(item.productId, (requested.get(item.productId) ?? 0) + quantity);
    }

    const products = await this.prisma.product.findMany({
      where: { id: { in: [...requested.keys()] } },
    });
    if (products.length !== requested.size) {
      throw new BadRequestException('One or more products are no longer available.');
    }
    for (const product of products) {
      const quantity = requested.get(product.id) ?? 0;
      if (product.stock < quantity) {
        throw new BadRequestException(`Only ${product.stock} unit(s) of ${product.name} left.`);
      }
    }

    const lines = products.map((product) => {
      const quantity = requested.get(product.id) ?? 0;
      return { productId: product.id, quantity, price: product.price };
    });
    const subtotal = lines.reduce((sum, line) => sum + Number(line.price) * line.quantity, 0);
    const total = subtotal + delivery;

    const customer = await this.prisma.user.upsert({
      where: { email },
      update: { name },
      create: { email, name, password: 'not-used', role: 'CUSTOMER' },
    });

    const order = await this.prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          userId: customer.id,
          status: 'PENDING',
          total: new Prisma.Decimal(total),
          items: { create: lines },
        },
        include: { items: { include: { product: true } }, user: true },
      });
      for (const line of lines) {
        await tx.product.update({
          where: { id: line.productId },
          data: { stock: { decrement: line.quantity } },
        });
      }
      return created;
    });

    return {
      id: order.id,
      customer: order.user?.name ?? name,
      status: order.status,
      total: Number(order.total),
      items: order.items.map((item) => ({
        productId: item.productId,
        name: item.product.name,
        quantity: item.quantity,
        price: Number(item.price),
      })),
      createdAt: order.createdAt.toISOString(),
    };
  }
}

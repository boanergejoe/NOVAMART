import { BadRequestException, Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Prisma } from '@prisma/client';
import { ProductsService } from '../products/products.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { AdminAuthGuard } from './admin-auth.guard.js';
import { UploadsService } from '../uploads/uploads.service.js';

type ProductBody = {
  name?: unknown; description?: unknown; price?: unknown; compareAt?: unknown;
  stock?: unknown; imageUrl?: unknown; featured?: unknown; category?: unknown; seller?: unknown;
};

const statuses = ['PENDING', 'PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED'];
const excludedFromRevenue = new Set(['CANCELLED', 'REFUNDED']);

function asString(v: unknown, name: string, max = 200) {
  if (typeof v !== 'string' || !v.trim() || v.length > max) throw new BadRequestException(`Invalid ${name}.`);
  return v.trim();
}
function asNumber(v: unknown, name: string, min = 0) {
  const n = typeof v === 'number' ? v : typeof v === 'string' ? Number(v) : NaN;
  if (!Number.isFinite(n) || n < min) throw new BadRequestException(`Invalid ${name}.`);
  return n;
}
function slugify(v: string) {
  return v.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 60) || 'item';
}

@ApiTags('admin')
@Controller('api/admin')
@UseGuards(AdminAuthGuard)
export class AdminController {
  constructor(
    private readonly products: ProductsService,
    private readonly prisma: PrismaService,
    private readonly uploads: UploadsService,
  ) {}

  @Get('overview')
  async overview() {
    const [catalog, users, orders, categories, userRows] = await Promise.all([
      this.products.getAdminSummary(),
      this.prisma.user.count(),
      this.prisma.order.findMany({
        include: { items: { include: { product: true } }, user: true },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.category.findMany({
        include: { _count: { select: { products: true } }, products: { select: { price: true, stock: true } } },
        orderBy: { name: 'asc' },
      }),
      this.prisma.user.findMany({ select: { id: true, name: true, email: true } }),
    ]);

    const totalStock = catalog.products.reduce((s, p) => s + (p.stock ?? 0), 0);
    const inventoryValue = catalog.products.reduce((s, p) => s + p.price * (p.stock ?? 0), 0);
    const categoryBreakdown = categories.map((c) => ({
      name: c.name,
      products: c._count.products,
      stock: c.products.reduce((s, p) => s + p.stock, 0),
      value: c.products.reduce((s, p) => s + Number(p.price) * p.stock, 0),
    }));
    const lowStock = catalog.products
      .filter((p) => (p.stock ?? 0) <= 10)
      .sort((a, b) => (a.stock ?? 0) - (b.stock ?? 0))
      .slice(0, 8);

    const orderRows = orders.map((o) => ({
      id: o.id,
      customer: o.user?.name ?? o.user?.email ?? 'Customer',
      status: o.status,
      total: Number(o.total),
      items: o.items.reduce((s, i) => s + i.quantity, 0),
      lines: o.items.map((i) => ({
        name: i.product.name,
        quantity: i.quantity,
        price: Number(i.price),
      })),
      createdAt: o.createdAt.toISOString(),
    }));
    const activeOrders = orderRows.filter((o) => !excludedFromRevenue.has(o.status));
    const revenue = activeOrders.reduce((s, o) => s + o.total, 0);
    const statusBreakdown = statuses
      .map((status) => ({
        status,
        count: orderRows.filter((o) => o.status === status).length,
        total: orderRows.filter((o) => o.status === status).reduce((s, o) => s + o.total, 0),
      }))
      .filter((s) => s.count > 0 || ['PENDING', 'PAID', 'DELIVERED'].includes(s.status));

    // Last 14 days revenue/order trend (deterministic UTC day buckets)
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const salesTrend = Array.from({ length: 14 }, (_, index) => {
      const day = new Date(today.getTime() - (13 - index) * 86_400_000);
      const key = day.toISOString().slice(0, 10);
      const dayOrders = activeOrders.filter((o) => o.createdAt.slice(0, 10) === key);
      return {
        date: key,
        label: day.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', timeZone: 'UTC' }),
        revenue: dayOrders.reduce((s, o) => s + o.total, 0),
        orders: dayOrders.length,
      };
    });

    // Top-selling items from all active orders
    const productSales = new Map<string, { name: string; units: number; revenue: number }>();
    for (const order of orders) {
      if (excludedFromRevenue.has(order.status)) continue;
      for (const item of order.items) {
        const current = productSales.get(item.productId) ?? {
          name: item.product.name,
          units: 0,
          revenue: 0,
        };
        current.units += item.quantity;
        current.revenue += Number(item.price) * item.quantity;
        productSales.set(item.productId, current);
      }
    }
    const topProducts = [...productSales.values()]
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 8);

    // Customer spend leaderboard
    const spendByCustomer = new Map<string, { name: string; email: string; orders: number; total: number }>();
    for (const order of activeOrders) {
      const customer = order.customer;
      const current = spendByCustomer.get(customer) ?? { name: customer, email: '', orders: 0, total: 0 };
      current.orders += 1;
      current.total += order.total;
      spendByCustomer.set(customer, current);
    }
    for (const row of userRows) {
      const entry = spendByCustomer.get(row.name);
      if (entry) entry.email = row.email;
    }
    const customers = [...spendByCustomer.values()]
      .sort((a, b) => b.total - a.total)
      .slice(0, 6);

    return {
      catalog,
      users,
      orders: orderRows.length,
      revenue,
      totalStock,
      inventoryValue,
      categoryBreakdown,
      statusBreakdown,
      salesTrend,
      topProducts,
      customers,
      lowStock,
      recentOrders: orderRows.slice(0, 50),
      generatedAt: new Date().toISOString(),
    };
  }

  @Get('orders')
  async orders() {
    const orders = await this.prisma.order.findMany({
      include: { items: { include: { product: true } }, user: true },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
    return orders.map((o) => ({
      id: o.id,
      customer: o.user?.name ?? o.user?.email ?? 'Customer',
      status: o.status,
      total: Number(o.total),
      items: o.items.map((i) => ({ name: i.product.name, quantity: i.quantity, price: Number(i.price) })),
      createdAt: o.createdAt.toISOString(),
    }));
  }

  @Patch('orders/:id/status')
  async updateOrderStatus(@Param('id') id: string, @Body() body: { status?: unknown }) {
    if (typeof body.status !== 'string' || !statuses.includes(body.status)) {
      throw new BadRequestException('Invalid status.');
    }
    const order = await this.prisma.order.update({ where: { id }, data: { status: body.status as any } });
    return { id: order.id, status: order.status };
  }

  @Post('products')
  async createProduct(@Body() body: ProductBody) {
    const name = asString(body.name, 'name');
    const description = asString(body.description, 'description', 1000);
    const price = asNumber(body.price, 'price', 0);
    const stock = Math.round(asNumber(body.stock ?? 0, 'stock', 0));
    const imageUrl = asString(body.imageUrl, 'imageUrl', 500);
    const categoryName = asString(body.category ?? 'General', 'category', 80);
    const sellerName = typeof body.seller === 'string' && body.seller.trim() ? body.seller.trim().slice(0, 80) : 'NovaMart Official';
    const compareAt = body.compareAt == null || body.compareAt === '' ? null : asNumber(body.compareAt, 'compareAt', 0);
    const featured = Boolean(body.featured);
    const category = await this.prisma.category.upsert({
      where: { slug: slugify(categoryName) },
      update: { name: categoryName },
      create: { name: categoryName, slug: slugify(categoryName) },
    });
    const owner = await this.prisma.user.upsert({
      where: { email: 'seller@novamart.local' },
      update: {},
      create: { email: 'seller@novamart.local', name: 'NovaMart Seller', password: 'not-used', role: 'SELLER' as any },
    });
    const store = await this.prisma.store.upsert({
      where: { slug: slugify(sellerName) },
      update: { name: sellerName, ownerId: owner.id },
      create: { name: sellerName, slug: slugify(sellerName), ownerId: owner.id },
    });
    const slug = `${slugify(name)}-${Date.now().toString(36).slice(-4)}`;
    const product = await this.prisma.product.create({
      data: {
        name, slug, description,
        price: new Prisma.Decimal(price),
        compareAt: compareAt == null ? null : new Prisma.Decimal(compareAt),
        stock, imageUrl, featured,
        categoryId: category.id, storeId: store.id,
      },
      include: { category: true, store: true },
    });
    return this.products.toDto(product, 0);
  }

  @Patch('products/:id')
  async updateProduct(@Param('id') id: string, @Body() body: ProductBody) {
    const existing = await this.prisma.product.findUnique({ where: { id } });
    if (!existing) throw new BadRequestException('Product not found.');
    const data: any = {};
    if (body.name !== undefined) data.name = asString(body.name, 'name');
    if (body.description !== undefined) data.description = asString(body.description, 'description', 1000);
    if (body.price !== undefined) data.price = new Prisma.Decimal(asNumber(body.price, 'price', 0));
    if (body.compareAt !== undefined) data.compareAt = body.compareAt === null || body.compareAt === '' ? null : new Prisma.Decimal(asNumber(body.compareAt, 'compareAt', 0));
    if (body.stock !== undefined) data.stock = Math.round(asNumber(body.stock, 'stock', 0));
    if (body.imageUrl !== undefined) data.imageUrl = asString(body.imageUrl, 'imageUrl', 500);
    if (body.featured !== undefined) data.featured = Boolean(body.featured);
    if (body.category !== undefined) {
      const categoryName = asString(body.category, 'category', 80);
      const category = await this.prisma.category.upsert({ where: { slug: slugify(categoryName) }, update: { name: categoryName }, create: { name: categoryName, slug: slugify(categoryName) } });
      data.categoryId = category.id;
    }
    const product = await this.prisma.product.update({ where: { id }, data, include: { category: true, store: true } });
    if (data.imageUrl && data.imageUrl !== existing.imageUrl) {
      await this.uploads.remove(existing.imageUrl);
    }
    return this.products.toDto(product, 0);
  }

  @Delete('products/:id')
  async deleteProduct(@Param('id') id: string) {
    const existing = await this.prisma.product.findUnique({ where: { id } });
    await this.prisma.orderItem.deleteMany({ where: { productId: id } }).catch(() => undefined);
    await this.prisma.product.delete({ where: { id } });
    if (existing?.imageUrl) await this.uploads.remove(existing.imageUrl);
    return { success: true };
  }
}

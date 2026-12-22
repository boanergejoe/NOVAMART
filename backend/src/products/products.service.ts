import { Injectable, OnModuleInit } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';

export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  compareAt?: number;
  rating: number;
  reviewCount: number;
  category: string;
  imageUrl: string;
  featured: boolean;
  stock: number;
  seller: string;
};

const seedProducts = [
  { slug: 'novasound-pro', name: 'NovaSound Pro', description: 'Premium wireless headphones with adaptive noise cancellation and 30-hour battery life.', price: 84500, compareAt: 99000, stock: 24, imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=85', featured: true, categorySlug: 'audio', categoryName: 'Audio', rating: 4.9, reviewCount: 128, seller: 'Nova Digital' },
  { slug: 'classic-minimal-watch', name: 'Classic Minimal Watch', description: 'A timeless everyday watch with a brushed steel case and sapphire crystal.', price: 42000, compareAt: 52500, stock: 18, imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=85', featured: false, categorySlug: 'accessories', categoryName: 'Accessories', rating: 4.7, reviewCount: 84, seller: 'Kigali Styles' },
  { slug: 'smart-coffee-maker', name: 'Smart Coffee Maker', description: 'Connected brewing with precise temperature control and a mobile companion app.', price: 68900, compareAt: null, stock: 12, imageUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=85', featured: false, categorySlug: 'home-kitchen', categoryName: 'Home & Kitchen', rating: 4.8, reviewCount: 62, seller: 'Home Nova' },
  { slug: 'novafit-smart-watch', name: 'NovaFit Smart Watch', description: 'Health, fitness and everyday connectivity in a lightweight aluminum body.', price: 79900, compareAt: 94000, stock: 30, imageUrl: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=85', featured: true, categorySlug: 'wearables', categoryName: 'Wearables', rating: 4.6, reviewCount: 97, seller: 'Nova Digital' },
  { slug: 'velocity-runner-sneakers', name: 'Velocity Runner Sneakers', description: 'Responsive everyday runners with breathable knit uppers and cushioned soles.', price: 56500, compareAt: 68000, stock: 40, imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=85', featured: false, categorySlug: 'fashion', categoryName: 'Fashion', rating: 4.7, reviewCount: 143, seller: 'Urban Step' },
  { slug: 'nova-x5-smartphone', name: 'Nova X5 Smartphone', description: 'A bright 120Hz display, triple camera system and all-day battery.', price: 385000, compareAt: null, stock: 15, imageUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=85', featured: true, categorySlug: 'phones-tablets', categoryName: 'Phones & Tablets', rating: 4.8, reviewCount: 210, seller: 'Nova Digital' },
  { slug: 'studio-14-laptop', name: 'Studio 14 Laptop', description: 'A slim 14-inch laptop built for study, coding and creative work.', price: 690000, compareAt: 745000, stock: 9, imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=85', featured: true, categorySlug: 'computers', categoryName: 'Computers', rating: 4.9, reviewCount: 76, seller: 'Tech Hub RW' },
  { slug: 'pulse-bluetooth-speaker', name: 'Pulse Bluetooth Speaker', description: 'Room-filling sound, waterproof casing and 18 hours of playback.', price: 74000, compareAt: 89000, stock: 33, imageUrl: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=85', featured: false, categorySlug: 'audio', categoryName: 'Audio', rating: 4.6, reviewCount: 54, seller: 'Nova Digital' },
];

@Injectable()
export class ProductsService implements OnModuleInit {
  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    await this.seed();
  }

  private async seed() {
    const owner = await this.prisma.user.upsert({
      where: { email: 'seller@novamart.local' },
      update: {},
      create: {
        email: 'seller@novamart.local',
        name: 'NovaMart Seller',
        password: 'not-used',
        role: 'SELLER',
      },
    });

    const store = await this.prisma.store.upsert({
      where: { slug: 'novamart-official' },
      update: { ownerId: owner.id },
      create: { name: 'NovaMart Official', slug: 'novamart-official', ownerId: owner.id },
    });

    for (const p of seedProducts) {
      const category = await this.prisma.category.upsert({
        where: { slug: p.categorySlug },
        update: { name: p.categoryName },
        create: { name: p.categoryName, slug: p.categorySlug },
      });

      await this.prisma.product.upsert({
        where: { slug: p.slug },
        update: {
          name: p.name,
          description: p.description,
          price: new Prisma.Decimal(p.price),
          compareAt: p.compareAt ? new Prisma.Decimal(p.compareAt) : null,
          stock: p.stock,
          imageUrl: p.imageUrl,
          featured: p.featured,
          categoryId: category.id,
          storeId: store.id,
        },
        create: {
          name: p.name,
          slug: p.slug,
          description: p.description,
          price: new Prisma.Decimal(p.price),
          compareAt: p.compareAt ? new Prisma.Decimal(p.compareAt) : null,
          stock: p.stock,
          imageUrl: p.imageUrl,
          featured: p.featured,
          categoryId: category.id,
          storeId: store.id,
        },
      });
    }
  }

  async findAll(search?: string, category?: string) {
    const query = search?.trim();
    const rows = await this.prisma.product.findMany({
      where: {
        ...(query
          ? {
              OR: [
                { name: { contains: query, mode: 'insensitive' } },
                { description: { contains: query, mode: 'insensitive' } },
                { category: { name: { contains: query, mode: 'insensitive' } } },
              ],
            }
          : {}),
        ...(category ? { category: { name: { equals: category, mode: 'insensitive' } } } : {}),
      },
      include: { category: true, store: true },
      orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
    });
    return rows.map((row, index) => this.toDto(row, index));
  }

  async findOne(id: string) {
    const row = await this.prisma.product.findUnique({
      where: { id },
      include: { category: true, store: true },
    });
    if (!row) return undefined;
    return this.toDto(row, 0);
  }

  async getAdminSummary() {
    const [productCount, featuredCount, categories, products] = await Promise.all([
      this.prisma.product.count(),
      this.prisma.product.count({ where: { featured: true } }),
      this.prisma.category.count(),
      this.prisma.product.findMany({ include: { category: true, store: true }, orderBy: { createdAt: 'desc' }, take: 20 }),
    ]);
    return {
      productCount,
      featuredCount,
      categories,
      products: products.map((row, index) => this.toDto(row, index)),
    };
  }

  private toDto(
    row: {
      id: string;
      name: string;
      description: string;
      price: Prisma.Decimal;
      compareAt: Prisma.Decimal | null;
      stock: number;
      imageUrl: string;
      featured: boolean;
      category: { name: string };
      store: { name: string };
    },
    index: number,
  ): Product {
    const meta = seedProducts.find((p) => p.name === row.name);
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      price: Number(row.price),
      compareAt: row.compareAt ? Number(row.compareAt) : undefined,
      rating: meta?.rating ?? 4.6 + ((index % 4) / 10),
      reviewCount: meta?.reviewCount ?? 30 + index * 7,
      category: row.category.name,
      imageUrl: row.imageUrl,
      featured: row.featured,
      stock: row.stock,
      seller: row.store.name,
    };
  }
}

import { Injectable } from '@nestjs/common';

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
};

const products: Product[] = [
  { id: '1', name: 'NovaSound Pro', description: 'Premium wireless headphones', price: 84500, rating: 4.9, reviewCount: 128, category: 'Electronics', imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=85', featured: true },
  { id: '2', name: 'Classic Minimal Watch', description: 'A timeless everyday watch', price: 42000, compareAt: 52500, rating: 4.7, reviewCount: 84, category: 'Accessories', imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=85', featured: false },
  { id: '3', name: 'Smart Coffee Maker', description: 'Connected brewing for every morning', price: 68900, rating: 4.8, reviewCount: 62, category: 'Home & Kitchen', imageUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=85', featured: false },
  { id: '4', name: 'NovaFit Smart Watch', description: 'Health, fitness and everyday connectivity', price: 79900, compareAt: 94000, rating: 4.6, reviewCount: 97, category: 'Wearables', imageUrl: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=600&q=85', featured: true },
];

@Injectable()
export class ProductsService {
  findAll(search?: string, category?: string) {
    const query = search?.trim().toLowerCase();
    return products.filter((product) => {
      const matchesSearch = !query || `${product.name} ${product.description} ${product.category}`.toLowerCase().includes(query);
      const matchesCategory = !category || product.category.toLowerCase() === category.toLowerCase();
      return matchesSearch && matchesCategory;
    });
  }

  findOne(id: string) {
    return products.find((product) => product.id === id);
  }

  getAdminSummary() {
    return {
      productCount: products.length,
      featuredCount: products.filter((product) => product.featured).length,
      categories: new Set(products.map((product) => product.category)).size,
      products,
    };
  }
}

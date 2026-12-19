import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('categories')
@Controller('api/categories')
export class CategoriesController {
  @Get()
  findAll() {
    return [
      { id: '1', name: 'Phones & Tablets', productCount: 248 },
      { id: '2', name: 'Computers', productCount: 196 },
      { id: '3', name: 'Fashion', productCount: 1200 },
      { id: '4', name: 'Home & Living', productCount: 824 },
    ];
  }
}

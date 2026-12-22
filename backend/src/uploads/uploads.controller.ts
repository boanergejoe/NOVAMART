import { Controller, Post, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags } from '@nestjs/swagger';
import { AdminAuthGuard } from '../admin/admin-auth.guard.js';
import type { UploadedImage } from './uploads.service.js';
import { UploadsService } from './uploads.service.js';

@ApiTags('admin')
@Controller('api/admin/uploads')
@UseGuards(AdminAuthGuard)
export class UploadsController {
  constructor(private readonly uploads: UploadsService) {}

  @Post('image')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 5 * 1024 * 1024 } }))
  async uploadImage(@UploadedFile() file?: UploadedImage) {
    return this.uploads.saveImage(file);
  }
}

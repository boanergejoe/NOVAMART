import { BadRequestException, Injectable, OnModuleInit } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';

export const uploadsDir = path.resolve(process.cwd(), 'uploads');

const imageTypes: Record<string, { ext: string; match: (b: Buffer) => boolean }> = {
  'image/png': { ext: 'png', match: (b) => b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) },
  'image/jpeg': { ext: 'jpg', match: (b) => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  'image/webp': { ext: 'webp', match: (b) => b.length > 12 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP' },
  'image/gif': { ext: 'gif', match: (b) => b.length > 6 && ['GIF87a', 'GIF89a'].includes(b.toString('ascii', 0, 6)) },
};

export type UploadedImage = {
  buffer: Buffer;
  originalname?: string;
  mimetype?: string;
  size?: number;
};

@Injectable()
export class UploadsService implements OnModuleInit {
  async onModuleInit() {
    await mkdir(uploadsDir, { recursive: true });
  }

  async saveImage(file?: UploadedImage) {
    if (!file?.buffer || file.buffer.length === 0) {
      throw new BadRequestException('Select an image file to upload.');
    }
    if (file.buffer.length > 5 * 1024 * 1024) {
      throw new BadRequestException('Image must be 5 MB or smaller.');
    }
    const type = imageTypes[file.mimetype ?? ''];
    if (!type || !type.match(file.buffer)) {
      throw new BadRequestException('Only PNG, JPG, WEBP and GIF images are supported.');
    }
    await this.onModuleInit();
    const filename = `${Date.now().toString(36)}-${randomUUID().slice(0, 8)}.${type.ext}`;
    await writeFile(path.join(uploadsDir, filename), file.buffer);
    return {
      url: `/uploads/${filename}`,
      filename,
      size: file.buffer.length,
      mimeType: file.mimetype,
    };
  }

  async remove(url?: string | null) {
    if (!url?.startsWith('/uploads/')) return;
    const filename = path.basename(url);
    await unlink(path.join(uploadsDir, filename)).catch(() => undefined);
  }
}

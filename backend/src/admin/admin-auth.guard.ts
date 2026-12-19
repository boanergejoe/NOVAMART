import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { AdminAuthService } from './admin-auth.service.js';

type AdminRequest = Request & {
  admin?: { email: string; role: string };
};

@Injectable()
export class AdminAuthGuard implements CanActivate {
  constructor(private readonly auth: AdminAuthService) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AdminRequest>();
    const token = request.cookies?.novamart_admin;
    if (!token) throw new UnauthorizedException('Admin sign-in required.');
    request.admin = await this.auth.verify(token);
    return true;
  }
}

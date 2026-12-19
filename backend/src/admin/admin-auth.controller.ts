import {
  Body,
  Controller,
  Get,
  HttpCode,
  BadRequestException,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { AdminAuthGuard } from './admin-auth.guard.js';
import { AdminAuthService } from './admin-auth.service.js';

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: 8 * 60 * 60 * 1000,
});

@Controller('api/auth')
export class AdminAuthController {
  constructor(private readonly auth: AdminAuthService) {}

  @Post('login')
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async login(
    @Body() body: { email?: unknown; password?: unknown },
    @Res({ passthrough: true }) response: Response,
  ) {
    if (
      typeof body?.email !== 'string' ||
      typeof body?.password !== 'string' ||
      body.email.length > 254 ||
      body.password.length > 200
    ) {
      throw new BadRequestException('Enter a valid email and password.');
    }
    const session = await this.auth.signIn(body.email, body.password);
    response.cookie('novamart_admin', session.token, cookieOptions());
    return { admin: session.admin, expiresIn: session.expiresIn };
  }

  @Get('me')
  @UseGuards(AdminAuthGuard)
  me(@Req() request: Request & { admin?: { email: string; role: string } }) {
    return { admin: request.admin };
  }

  @Post('logout')
  @HttpCode(200)
  logout(@Res({ passthrough: true }) response: Response) {
    response.clearCookie('novamart_admin', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });
    return { success: true };
  }
}

import {
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare } from 'bcryptjs';

const SESSION_SECONDS = 8 * 60 * 60;

@Injectable()
export class AdminAuthService {
  constructor(private readonly jwt: JwtService) {}

  async signIn(email: string, password: string) {
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const passwordHash = process.env.ADMIN_PASSWORD_HASH;
    const jwtSecret = process.env.JWT_SECRET;

    if (!adminEmail || !passwordHash || !jwtSecret) {
      throw new ServiceUnavailableException(
        'Admin login is not configured on this server.',
      );
    }

    const passwordMatches = await compare(password, passwordHash);
    if (email.trim().toLowerCase() !== adminEmail || !passwordMatches) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    const token = await this.jwt.signAsync(
      { sub: adminEmail, role: 'ADMIN' },
      { secret: jwtSecret, expiresIn: SESSION_SECONDS },
    );

    return {
      token,
      expiresIn: SESSION_SECONDS,
      admin: { email: adminEmail, role: 'ADMIN' },
    };
  }

  async verify(token: string) {
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      throw new ServiceUnavailableException(
        'Admin login is not configured on this server.',
      );
    }

    try {
      const payload = await this.jwt.verifyAsync<{
        sub: string;
        role: string;
      }>(token, { secret: jwtSecret });
      if (
        payload.role !== 'ADMIN' ||
        payload.sub !== process.env.ADMIN_EMAIL?.trim().toLowerCase()
      ) {
        throw new UnauthorizedException('Admin session is invalid.');
      }
      return { email: payload.sub, role: payload.role };
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw new UnauthorizedException('Admin session is invalid.');
    }
  }
}

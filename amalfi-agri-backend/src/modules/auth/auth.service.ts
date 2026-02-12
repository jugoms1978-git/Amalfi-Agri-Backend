import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../db/prisma.service';
import { LoginDto, RegisterDto } from './auth.dto';
import * as bcrypt from 'bcrypt';
import { Role } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService, private readonly jwt: JwtService) {}

  async register(dto: RegisterDto) {
    const tenant = await this.prisma.tenant.create({ data: { name: dto.tenantName } });
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({ data: { tenantId: tenant.id, email: dto.email, name: dto.name, passwordHash, role: Role.OWNER } });
    return this.issueTokens(user);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { tenantId_email: { tenantId: dto.tenantId, email: dto.email } } });
    if (!user || !user.isActive || !(await bcrypt.compare(dto.password, user.passwordHash))) throw new UnauthorizedException();
    return this.issueTokens(user);
  }

  async refresh(refreshToken: string) {
    const payload = this.jwt.verify(refreshToken, { secret: process.env.JWT_REFRESH_SECRET });
    const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user?.refreshTokenHash || !(await bcrypt.compare(refreshToken, user.refreshTokenHash))) throw new UnauthorizedException();
    return this.issueTokens(user);
  }

  async logout(userId: string) { await this.prisma.user.update({ where: { id: userId }, data: { refreshTokenHash: null } }); return { ok: true }; }

  async me(userId: string) { return this.prisma.user.findUnique({ where: { id: userId }, select: { id: true, tenantId: true, email: true, role: true, name: true } }); }

  private async issueTokens(user: any) {
    const payload = { sub: user.id, tenantId: user.tenantId, role: user.role, email: user.email };
    const accessToken = await this.jwt.signAsync(payload, { secret: process.env.JWT_ACCESS_SECRET, expiresIn: process.env.JWT_ACCESS_TTL });
    const refreshToken = await this.jwt.signAsync(payload, { secret: process.env.JWT_REFRESH_SECRET, expiresIn: process.env.JWT_REFRESH_TTL });
    await this.prisma.user.update({ where: { id: user.id }, data: { refreshTokenHash: await bcrypt.hash(refreshToken, 10) } });
    return { accessToken, refreshToken, user: payload };
  }
}

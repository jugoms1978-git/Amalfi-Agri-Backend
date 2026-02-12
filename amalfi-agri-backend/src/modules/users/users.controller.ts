import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { PrismaService } from '../../db/prisma.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser, JwtUser } from '../../common/decorators/current-user.decorator';
import { CreateUserDto } from '../auth/auth.dto';
import * as bcrypt from 'bcrypt';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly prisma: PrismaService) {}
  @Get() list(@CurrentUser() u: JwtUser) { return this.prisma.user.findMany({ where: { tenantId: u.tenantId, isActive: true } }); }
  @Post() async create(@CurrentUser() u: JwtUser, @Body() dto: CreateUserDto) { return this.prisma.user.create({ data: { tenantId: u.tenantId, email: dto.email, name: dto.name, role: dto.role, passwordHash: await bcrypt.hash(dto.password, 10) } }); }
  @Get(':id') get(@CurrentUser() u: JwtUser, @Param('id') id: string) { return this.prisma.user.findFirst({ where: { id, tenantId: u.tenantId } }); }
  @Patch(':id') patch(@CurrentUser() u: JwtUser, @Param('id') id: string, @Body() dto: any) { return this.prisma.user.update({ where: { id }, data: { ...dto, tenantId: u.tenantId } }); }
  @Delete(':id') delete(@CurrentUser() u: JwtUser, @Param('id') id: string) { return this.prisma.user.update({ where: { id }, data: { isActive: false } }); }
}

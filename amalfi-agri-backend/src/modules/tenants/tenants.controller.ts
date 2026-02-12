import { Controller, Get, UseGuards } from '@nestjs/common';
import { PrismaService } from '../../db/prisma.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser, JwtUser } from '../../common/decorators/current-user.decorator';

@Controller('tenants')
@UseGuards(JwtAuthGuard)
export class TenantsController {
  constructor(private readonly prisma: PrismaService) {}
  @Get('current') current(@CurrentUser() user: JwtUser) { return this.prisma.tenant.findUnique({ where: { id: user.tenantId } }); }
}
